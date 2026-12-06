import { describe, expect, it } from "vitest";
import { createApi } from "../src/api";
import { studioProject, newCarcass } from "../src/interaction/carcass";
import {
  addInteriorModule,
  isolateCabinet,
  layoutCommand,
  layoutForCabinet,
  removeInteriorModule,
  updateInteriorModule,
  workspaceForCabinet,
} from "../src/interaction/interior";
import { generateParts, generateCutlist } from "../src/engine";
import {
  projectV2Schema,
  validateProject,
  validateSupportedProject,
} from "../src/domain/schema";
import { createModel } from "../src/render/model";
import { resolveCabinetLayout } from "../src/domain/layout";
import { Box3, Vector3 } from "three";
import equipped from "../examples/cabinet-adjustable.v2.json";
import example from "../examples/cabinet-interior.v3.json";
import Ajv2020 from "ajv/dist/2020";

const add = (
  api: ReturnType<typeof createApi>,
  target: string,
  kind: "shelf" | "partition",
) => {
  const result = addInteriorModule(
    api.getSnapshot().project,
    "corpus-1",
    target,
    kind,
  );
  const committed = api.execute(result.command);
  if (!committed.ok) throw Error(JSON.stringify(committed.errors));
  return result.moduleId;
};
describe("cabinet interior uses the existing Cabinet pipeline", () => {
  it("publishes a closed v3 contract, validates the short example and retains strict v1/v2", () => {
    const api = createApi();
    expect(api.validateProjectV2(example).ok).toBe(false);
    expect(api.validateProjectV3(example).ok).toBe(true);
    const schema = api.getSchemaV3();
    const ajv = new Ajv2020({ strict: false });
    expect(ajv.compile(schema.project)(example)).toBe(true);
    expect(
      ajv.compile(schema.command)({ op: "import_project", payload: example }),
    ).toBe(true);
    const imported = createApi(example);
    expect(generateParts(imported.getSnapshot().project)).toHaveLength(7);
    expect(imported.resolveLayout("cabinet")).toMatchObject({
      ok: true,
      data: { spaces: expect.any(Array) },
    });
    expect(imported.previewUpgradeV2().to).toBe(3);
  });
  it("read-only workspace resolution adapts legacy shelves without changing the saved version", () => {
    const p = studioProject();
    if (p.objects[0].type !== "cabinet.basic") throw Error();
    p.objects[0].params.shelfCount = 2;
    const api = createApi(p),
      before = api.getSnapshot();
    const result = api.resolveLayout("corpus-1");
    expect(result).toMatchObject({
      ok: true,
      data: { modules: expect.any(Array) },
    });
    if (result.ok)
      expect(result.data.modules.map((m) => m.partId)).toEqual([
        "corpus-1/shelf/0",
        "corpus-1/shelf/1",
      ]);
    expect(api.getSnapshot()).toBe(before);
  });
  it("counts module boards toward the existing global part limit", () => {
    const p = studioProject();
    const modules = Array.from({ length: 26 }, (_, i) => ({
      id: `s-${i}`,
      kind: "shelf",
      target: i ? `s-${i - 1}.above` : "root",
      position: { mode: "offset", value: 20 },
    }));
    const large = {
      ...p,
      schemaVersion: 3,
      equipment: [],
      objects: Array.from({ length: 200 }, (_, i) => newCarcass(`c-${i}`)),
      layouts: Array.from({ length: 200 }, (_, i) => ({
        layoutVersion: 1,
        cabinetId: `c-${i}`,
        modules,
      })),
    };
    const result = validateSupportedProject(large);
    expect(result.ok).toBe(false);
    if (!result.ok)
      expect(result.errors.some((e) => e.message.includes("5000"))).toBe(true);
  });
  it("scopes the view without changing document, transforms or history", () => {
    const p = studioProject();
    const other = newCarcass("second");
    other.position = [1200, 100, 50];
    p.objects.push(other);
    const api = createApi(p),
      snapshot = api.getSnapshot();
    const scoped = isolateCabinet(snapshot.project, "second");
    expect(scoped.objects.map((o) => o.id)).toEqual(["second"]);
    expect(scoped.objects[0].position).toEqual([1200, 100, 50]);
    expect(validateSupportedProject(scoped).ok).toBe(true);
    expect(api.getSnapshot()).toBe(snapshot);
    expect(snapshot.project.objects).toHaveLength(2);
  });
  it("builds a partition and shelf inside its left space with real boards and cutlist", () => {
    const api = createApi(studioProject());
    const divider = add(api, "root", "partition");
    add(api, `${divider}.left`, "shelf");
    const p = api.getSnapshot().project;
    expect(p.schemaVersion).toBe(3);
    const workspace = workspaceForCabinet(p, "corpus-1");
    expect(workspace.spaces).toHaveLength(3);
    const parts = generateParts(p);
    expect(parts).toHaveLength(7);
    expect(parts.find((b) => b.role === "partition")).toMatchObject({
      position: [391, 18, 3],
      size: [18, 1764, 547],
      grainAxis: "height",
    });
    expect(parts.find((b) => b.role === "shelf")).toMatchObject({
      position: [18, 891, 3],
      size: [373, 18, 547],
      grainAxis: "width",
    });
    expect(generateCutlist(p).find((b) => b.role === "shelf")).toMatchObject({
      width: 373,
      height: 547,
      thickness: 18,
    });
    const model = createModel(p);
    expect(model.partMeshes.size).toBe(7);
    const size = new Box3().setFromObject(model.root).getSize(new Vector3());
    expect(size.toArray()).toEqual([0.8, 1.8, 0.55]);
    model.dispose();
  });
  it("inherits dimensions, material and stable identities after cabinet resize", () => {
    const api = createApi(studioProject());
    const divider = add(api, "root", "partition");
    add(api, `${divider}.left`, "shelf");
    const ids = generateParts(api.getSnapshot().project).map((b) => b.id);
    expect(
      api.execute({
        op: "update_params",
        payload: {
          id: "corpus-1",
          params: {
            width: 1000,
            height: 2000,
            thickness: 21,
            depth: 600,
            materialId: "oak",
          },
        },
      }).ok,
    ).toBe(true);
    const parts = generateParts(api.getSnapshot().project);
    expect(parts.map((b) => b.id)).toEqual(ids);
    expect(parts.find((b) => b.role === "partition")).toMatchObject({
      position: [489.5, 21, 3],
      size: [21, 1958, 597],
      materialId: "oak",
    });
    expect(parts.find((b) => b.role === "shelf")).toMatchObject({
      position: [21, 989.5, 3],
      size: [468.5, 21, 597],
      materialId: "oak",
    });
  });
  it("preserves individual material overrides while the rest inherits the parent", () => {
    const api = createApi(studioProject()),
      id = add(api, "root", "shelf");
    api.execute(
      updateInteriorModule(api.getSnapshot().project, "corpus-1", id, {
        materialId: "cream",
      }),
    );
    api.execute({
      op: "update_params",
      payload: { id: "corpus-1", params: { materialId: "oak" } },
    });
    expect(
      generateParts(api.getSnapshot().project).find((b) => b.role === "shelf")
        ?.materialId,
    ).toBe("cream");
    api.execute(
      updateInteriorModule(api.getSnapshot().project, "corpus-1", id, {
        materialId: undefined,
      }),
    );
    expect(
      generateParts(api.getSnapshot().project).find((b) => b.role === "shelf")
        ?.materialId,
    ).toBe("oak");
  });
  it("previews a module move without publishing and commits one undo step", () => {
    const api = createApi(studioProject()),
      id = add(api, "root", "shelf"),
      before = api.getSnapshot();
    const command = updateInteriorModule(before.project, "corpus-1", id, {
      position: { mode: "offset", value: 500 },
    });
    expect(api.preview(command).ok).toBe(true);
    expect(api.getSnapshot()).toBe(before);
    expect(api.execute(command, { expectedRevision: before.revision }).ok).toBe(
      true,
    );
    expect(
      generateParts(api.getSnapshot().project).find((b) => b.role === "shelf")
        ?.position[1],
    ).toBe(518);
    api.execute({ op: "undo", payload: {} });
    expect(api.getSnapshot().project).toEqual(before.project);
    api.execute({ op: "redo", payload: {} });
    expect(
      generateParts(api.getSnapshot().project).find((b) => b.role === "shelf")
        ?.position[1],
    ).toBe(518);
  });
  it.each([-10, 0, 1800, 20001])(
    "rejects an invalid module offset %s atomically",
    (value) => {
      const api = createApi(studioProject()),
        id = add(api, "root", "shelf"),
        before = api.getSnapshot();
      expect(
        api.preview(
          updateInteriorModule(before.project, "corpus-1", id, {
            position: { mode: "offset", value },
          }),
        ).ok,
      ).toBe(false);
      expect(
        api.execute(
          updateInteriorModule(before.project, "corpus-1", id, {
            position: { mode: "offset", value },
          }),
        ).ok,
      ).toBe(false);
      expect(api.getSnapshot()).toBe(before);
    },
  );
  it("does not reuse deleted IDs and protects dependent children from removal", () => {
    const api = createApi(studioProject()),
      partition = add(api, "root", "partition"),
      shelf = add(api, `${partition}.left`, "shelf");
    expect(() =>
      removeInteriorModule(api.getSnapshot().project, "corpus-1", partition),
    ).toThrow("Najpierw");
    api.execute(
      removeInteriorModule(api.getSnapshot().project, "corpus-1", shelf),
    );
    const replacement = add(api, `${partition}.left`, "shelf");
    expect(replacement).not.toBe(shelf);
    expect(
      generateParts(api.getSnapshot().project).some((b) =>
        b.id.endsWith(`/${shelf}`),
      ),
    ).toBe(false);
    expect(
      generateParts(api.getSnapshot().project).some((b) =>
        b.id.endsWith(`/${partition}`),
      ),
    ).toBe(true);
  });
  it("migrates existing shelves explicitly, preserving geometry and original plate IDs", () => {
    const p = studioProject();
    if (p.objects[0].type !== "cabinet.basic") throw Error();
    p.objects[0].params.shelfCount = 2;
    const api = createApi(p),
      before = generateParts(api.getSnapshot().project);
    const layout = layoutForCabinet(api.getSnapshot().project, "corpus-1");
    expect(api.getSnapshot().project.schemaVersion).toBe(1);
    expect(
      api.execute(layoutCommand(api.getSnapshot().project, layout)).ok,
    ).toBe(true);
    const after = generateParts(api.getSnapshot().project);
    expect(after.map((b) => b.id).sort()).toEqual(
      before.map((b) => b.id).sort(),
    );
    for (const old of before) {
      const current = after.find((b) => b.id === old.id)!;
      expect(current.size).toEqual(old.size);
      current.position.forEach((v, i) =>
        expect(v).toBeCloseTo(old.position[i], 8),
      );
      expect(current.materialId).toBe(old.materialId);
      expect(current.edges).toEqual(old.edges);
    }
    api.execute({ op: "undo", payload: {} });
    expect(api.getSnapshot().project).toEqual(p);
  });
  it("keeps independent legacy cabinet equipment when another cabinet adopts an interior", async () => {
    const api = createApi(equipped);
    api.execute({ op: "add_object", payload: newCarcass("corpus-1") });
    const before = api.getSnapshot().project;
    const hardwareBefore = await api.resolveEquipment("cabinet");
    expect(hardwareBefore.ok).toBe(true);
    expect(api.resolveLayout("cabinet").ok).toBe(false);
    add(api, "root", "shelf");
    const p = api.getSnapshot().project;
    expect(p.objects[1]).toEqual(before.objects[1]);
    expect(validateProject(p).ok).toBe(false);
    expect(projectV2Schema.safeParse(p).success).toBe(false);
    expect(validateSupportedProject(p).ok).toBe(true);
    expect(api.importText(api.serializeProject()).ok).toBe(true);
    expect(
      api.execute({
        op: "set_cabinet_equipment",
        payload: { ...equipped.equipment[0], cabinetId: "corpus-1" },
      }).ok,
    ).toBe(false);
    expect(await api.resolveEquipment("cabinet")).toMatchObject({
      ok: true,
      data: hardwareBefore.ok ? hardwareBefore.data : null,
    });
    expect(() => addInteriorModule(p, "cabinet", "root", "shelf")).toThrow(
      "wyposażenie",
    );
  });
  it("copies/removes layouts together with their owner and restores them through undo", () => {
    const api = createApi(studioProject());
    add(api, "root", "partition");
    expect(
      api.execute({
        op: "duplicate_object",
        payload: { id: "corpus-1", newId: "copy" },
      }).ok,
    ).toBe(true);
    const copy = generateParts(api.getSnapshot().project).filter(
      (b) => b.objectId === "copy",
    );
    expect(copy).toHaveLength(6);
    expect(copy.find((b) => b.role === "partition")?.id).toBe(
      "copy/interior/m-1",
    );
    expect(
      api.execute({ op: "remove_object", payload: { id: "corpus-1" } }).ok,
    ).toBe(true);
    expect(api.getSnapshot().project.schemaVersion === 3).toBeTruthy();
    api.execute({ op: "undo", payload: {} });
    expect(generateParts(api.getSnapshot().project)).toHaveLength(12);
  });
  it("rejects duplicate IDs, occupied or missing spaces, cycles and unknown materials", () => {
    const api = createApi(studioProject());
    add(api, "root", "partition");
    const p = api.getSnapshot().project;
    if (p.schemaVersion !== 3) throw Error();
    for (const modules of [
      [p.layouts[0].modules[0], p.layouts[0].modules[0]],
      [
        ...p.layouts[0].modules,
        {
          id: "extra",
          kind: "shelf",
          target: "root",
          position: { mode: "ratio", value: 0.5 },
        },
      ],
      [
        {
          id: "a",
          kind: "shelf",
          target: "b.above",
          position: { mode: "ratio", value: 0.5 },
        },
        {
          id: "b",
          kind: "shelf",
          target: "a.above",
          position: { mode: "ratio", value: 0.5 },
        },
      ],
      [
        {
          id: "a",
          kind: "shelf",
          target: "root",
          position: { mode: "ratio", value: 0.5 },
          materialId: "missing",
        },
      ],
    ])
      expect(
        validateSupportedProject({
          ...p,
          layouts: [{ ...p.layouts[0], modules }],
        }).ok,
      ).toBe(false);
  });
  it("fits all non-overlapping leaf spaces inside their original parent", () => {
    const api = createApi(studioProject()),
      partition = add(api, "root", "partition");
    add(api, `${partition}.left`, "shelf");
    add(api, `${partition}.right`, "shelf");
    const layout = workspaceForCabinet(api.getSnapshot().project, "corpus-1");
    expect(layout.spaces).toHaveLength(4);
    const area =
      layout.spaces.reduce((sum, s) => sum + s.width * s.height, 0) +
      layout.modules.reduce((sum, m) => sum + m.width * m.height, 0);
    expect(area).toBeCloseTo(764 * 1764);
    expect(() =>
      resolveCabinetLayout(newCarcass("x").params, {
        layoutVersion: 1,
        cabinetId: "x",
        nextId: 1,
        modules: [
          {
            id: "bad",
            kind: "partition",
            target: "root",
            position: { mode: "ratio", value: 0 },
          },
        ],
      }),
    ).toThrow();
  });
});
