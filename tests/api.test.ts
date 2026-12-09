import { describe, expect, it } from "vitest";
import Ajv2020 from "ajv/dist/2020";
import { readFileSync } from "node:fs";
import { createApi } from "../src/api";
import { getCommandSchema } from "../src/api/commands";
import { createGptInstructions } from "../src/api/prompt";
import {
  getProjectSchema,
  parseProject,
  validateProject,
} from "../src/domain/schema";
import { exampleProject, listTypes, makeObject } from "../src/library";

describe("schema and safe import", () => {
  it("validates reference JSON with Zod and JSON Schema 2020-12", () => {
    const example = JSON.parse(readFileSync("examples/cabinet.json", "utf8"));
    expect(validateProject(example).ok).toBe(true);
    const ajv = new Ajv2020({ strict: false });
    expect(ajv.compile(getProjectSchema())(example)).toBe(true);
    expect(
      JSON.parse(readFileSync("public/schema/project.v1.json", "utf8")),
    ).toEqual(getProjectSchema());
    expect(
      JSON.parse(readFileSync("public/schema/command.v1.json", "utf8")),
    ).toEqual(getCommandSchema());
    expect(
      ajv.compile(getCommandSchema())({
        op: "add_object",
        payload: makeObject("panel.rect", "p"),
      }),
    ).toBe(true);
  });
  it.each([
    (p: Record<string, unknown>) => {
      p.schemaVersion = 2;
    },
    (p: Record<string, unknown>) => {
      p.units = "m";
    },
    (p: Record<string, unknown>) => {
      p.script = "alert(1)";
    },
  ])("rejects unknown versions, units and fields", (change) => {
    const p = exampleProject();
    change(p as unknown as Record<string, unknown>);
    expect(validateProject(p).ok).toBe(false);
  });
  it("rejects duplicate IDs, bad references, nonfinite and impossible dimensions", () => {
    let p = exampleProject();
    p.objects.push(structuredClone(p.objects[0]));
    expect(validateProject(p).ok).toBe(false);
    p = exampleProject();
    p.materials.push({ ...p.materials[0] });
    expect(validateProject(p).ok).toBe(false);
    p = exampleProject();
    p.objects[0].params.materialId = "missing";
    expect(validateProject(p).ok).toBe(false);
    for (const value of [-1, 0, NaN, Infinity, 20001]) {
      p = exampleProject();
      p.objects[0].params.width = value;
      expect(validateProject(p).ok).toBe(false);
    }
    p = exampleProject();
    if (p.objects[0].type === "cabinet.basic")
      p.objects[0].params.shelfCount = 100;
    expect(validateProject(p).ok).toBe(true);
    p.objects[0].params.height = 100;
    expect(validateProject(p).ok).toBe(false);
  });
  it("enforces input/object/part limits and safe texture references", () => {
    expect(parseProject(" ".repeat(2 * 1024 * 1024 + 1)).ok).toBe(false);
    const p = exampleProject();
    p.objects = Array.from({ length: 201 }, (_, i) => ({
      ...p.objects[0],
      id: `c-${i}`,
    }));
    expect(validateProject(p).ok).toBe(false);
    p.objects = p.objects
      .slice(0, 50)
      .map((o) =>
        o.type === "cabinet.basic"
          ? { ...o, params: { ...o.params, shelfCount: 100 } }
          : o,
      );
    expect(validateProject(p).ok).toBe(false);
    const q = exampleProject();
    q.materials[0].textureAsset = "https://tracking.example/a";
    expect(validateProject(q).ok).toBe(false);
  });
  it("accepts a single fenced JSON block and reports invalid JSON", () => {
    expect(
      parseProject("```json\n" + JSON.stringify(exampleProject()) + "\n```").ok,
    ).toBe(true);
    expect(parseProject("{no}").ok).toBe(false);
    expect(parseProject("```js\nalert(1)\n```").ok).toBe(false);
  });
});
describe("command facade and transactional history", () => {
  it("exports a consistent snapshot and revision even when edited asynchronously", async () => {
    const api = createApi();
    const pending = api.exportModel("obj");
    api.execute({
      op: "update_params",
      payload: { id: "cabinet-1", params: { width: 1000 } },
    });
    const result = await pending;
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.revision).toBe(0);
      const vertices = (await result.data.text())
        .split("\n")
        .filter((l) => l.startsWith("v "))
        .map((l) => Number(l.split(" ")[1]));
      expect(Math.max(...vertices)).toBeCloseTo(900);
    }
    expect(api.getSnapshot().revision).toBe(1);
  });
  it("round-trips an exported project without losing any data", () => {
    const api = createApi();
    expect(api.importText(api.serializeProject()).ok).toBe(true);
    expect(api.getSnapshot().project).toEqual(exampleProject());
    expect(createGptInstructions()).toContain('"schemaVersion": 1');
    expect(createGptInstructions()).toContain("assumptions");
    expect(listTypes()).toHaveLength(2);
  });
  it("updates, undoes and redoes parameters; failed edits preserve revision and redo", () => {
    const api = createApi();
    expect(
      api.execute({
        op: "update_params",
        payload: { id: "cabinet-1", params: { width: 1000, shelfCount: 3 } },
      }).ok,
    ).toBe(true);
    expect(api.getSnapshot().project.objects[0].params.width).toBe(1000);
    api.execute({ op: "undo", payload: {} });
    expect(api.getSnapshot().project.objects[0].params.width).toBe(900);
    const before = api.getSnapshot();
    expect(
      api.execute({
        op: "update_params",
        payload: { id: "cabinet-1", params: { width: -1 } },
      }).ok,
    ).toBe(false);
    expect(api.getSnapshot()).toBe(before);
    api.execute({ op: "redo", payload: {} });
    expect(api.getSnapshot().project.objects[0].params.width).toBe(1000);
  });
  it("rolls back an entire batch including material edits and forbids nesting", () => {
    const api = createApi(),
      before = api.serializeProject();
    const result = api.execute({
      op: "batch",
      payload: [
        {
          op: "set_material",
          payload: { id: "white", name: "changed", color: "#000000" },
        },
        {
          op: "update_params",
          payload: { id: "cabinet-1", params: { width: 1 } },
        },
      ],
    });
    expect(result.ok).toBe(false);
    expect(api.serializeProject()).toBe(before);
    expect(api.getSnapshot().revision).toBe(0);
    expect(
      api.execute({ op: "batch", payload: [{ op: "batch", payload: [] }] }).ok,
    ).toBe(false);
  });
  it("commits batch as one history entry and does not expose mutable state", () => {
    const api = createApi();
    let calls = 0;
    const unsubscribe = api.subscribe(() => calls++);
    api.execute({
      op: "batch",
      payload: [
        {
          op: "update_params",
          payload: { id: "cabinet-1", params: { width: 1000 } },
        },
        {
          op: "set_transform",
          payload: {
            id: "cabinet-1",
            position: [100, 0, 50],
            rotationYDeg: 90,
          },
        },
      ],
    });
    expect(calls).toBe(1);
    expect(api.getSnapshot().revision).toBe(1);
    expect(() => {
      api.getSnapshot().project.name = "mutated";
    }).toThrow();
    api.execute({ op: "undo", payload: {} });
    expect(api.getSnapshot().project).toEqual(exampleProject());
    unsubscribe();
  });
  it("supports create/add/duplicate/remove/material and all synchronous queries", () => {
    const api = createApi();
    api.execute({ op: "create_project", payload: { id: "new", name: "Nowy" } });
    expect(api.getSnapshot().project.objects).toHaveLength(0);
    expect(
      api.execute({
        op: "add_object",
        payload: makeObject("panel.rect", "panel"),
      }).ok,
    ).toBe(true);
    expect(
      api.execute({
        op: "duplicate_object",
        payload: { id: "panel", newId: "panel-2" },
      }).ok,
    ).toBe(true);
    expect(api.getSnapshot().project.objects[1].position[0]).toBe(700);
    expect(
      api.execute({
        op: "set_material",
        payload: { id: "white", name: "White", color: "#ffffff" },
      }).ok,
    ).toBe(true);
    for (const op of [
      "get_project",
      "get_parts",
      "generate_cutlist",
      "list_types",
    ] as const)
      expect(api.query({ op }).ok).toBe(true);
    expect(api.query({ op: "describe_type", payload: "panel.rect" }).ok).toBe(
      true,
    );
    expect(
      api.query({ op: "validate_project", payload: api.getSnapshot().project })
        .ok,
    ).toBe(true);
    expect(
      api.execute({ op: "remove_object", payload: { id: "panel" } }).ok,
    ).toBe(true);
    expect(api.getSnapshot().project.objects).toHaveLength(1);
    expect(
      api.execute({ op: "remove_object", payload: { id: "missing" } }).ok,
    ).toBe(false);
  });
  it("keeps door view state out of production geometry, JSON, revision and history", () => {
    const api = createApi(),
      before = api.serializeProject(),
      cutlist = api.query({ op: "generate_cutlist" });
    expect(
      api.execute({
        op: "set_door_angle",
        payload: { id: "cabinet-1", angle: 100 },
      }).ok,
    ).toBe(true);
    expect(api.getSnapshot().doorAngles["cabinet-1"]).toBe(100);
    expect(api.getSnapshot().revision).toBe(0);
    expect(api.getSnapshot().canUndo).toBe(false);
    expect(api.serializeProject()).toBe(before);
    expect(api.query({ op: "generate_cutlist" })).toEqual(cutlist);
  });
  it("rejects malformed or unknown object types atomically", () => {
    const api = createApi(),
      before = api.getSnapshot();
    for (const value of [
      "{}",
      "{",
      JSON.stringify({
        ...exampleProject(),
        objects: [{ ...exampleProject().objects[0], type: "script.run" }],
      }),
    ])
      expect(api.importText(value).ok).toBe(false);
    expect(api.getSnapshot()).toBe(before);
    expect(
      api.execute({
        op: "update_params",
        payload: { id: "cabinet-1", params: { grainAxis: "width" } },
      }).ok,
    ).toBe(false);
  });
});
