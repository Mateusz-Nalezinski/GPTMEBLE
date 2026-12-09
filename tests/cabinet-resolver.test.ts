import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  resolveCabinet,
  resolveCabinetV1,
  generateResolvedCabinet,
  listCabinetPresets,
  reconcileCabinetKeys,
} from "../src/engine/cabinet";
import { generateParts, generateCutlist, generateObject } from "../src/engine";
import { exampleProject, registry } from "../src/library";
import { benchmarkSuite } from "../src/benchmarks/catalog";
import { fingerprint } from "../src/ai/contract";
import { validateProject, type CabinetParams } from "../src/domain/schema";
import type { CabinetInput } from "../src/engine/cabinet";

const golden = JSON.parse(
  readFileSync("tests/fixtures/cabinet-v1.golden.json", "utf8"),
);
const projectCase = (id: string) => {
  const test = benchmarkSuite.cases.find((c) => c.id === id)!;
  if (test.expectation.kind !== "project") throw new Error("Expected project");
  return test.expectation.project;
};
const basic = () => exampleProject().objects[0];

describe("full v1 compatibility captured before the P1 refactor", () => {
  it("keeps all 50 original prompts and oracles byte-semantically unchanged", () => {
    expect(Object.keys(golden.caseFingerprints)).toHaveLength(50);
    for (const [id, hash] of Object.entries(golden.caseFingerprints))
      expect(
        fingerprint(benchmarkSuite.cases.find((c) => c.id === id)),
        id,
      ).toBe(hash);
  });
  it("matches every part, hinge, edge, ID and complete cutlist for all 30 valid original projects", () => {
    expect(golden.sourceCommit).toBe(
      "0e3997c86a1a22f15fd6eb96dfd6655cb9a01601",
    );
    expect(Object.keys(golden.cases)).toHaveLength(30);
    for (const [id, expected] of Object.entries(golden.cases)) {
      const project = projectCase(id);
      expect(
        { parts: generateParts(project), cutlist: generateCutlist(project) },
        id,
      ).toEqual(expected);
    }
  });
  it("adapts complete v1 snapshots with legacy IDs, transforms and no input mutation", () => {
    for (const id of Object.keys(golden.cases)) {
      for (const object of projectCase(id).objects) {
        if (object.type !== "cabinet.basic") continue;
        const before = structuredClone(object),
          resolved = resolveCabinetV1(object);
        expect(resolved.effective).toEqual(object.params);
        expect(resolved.position).toEqual(object.position);
        expect(resolved.rotationYDeg).toBe(object.rotationYDeg);
        expect(resolved.identityMode).toBe("legacy-v1");
        expect(generateResolvedCabinet(resolved)).toEqual(
          generateObject(object),
        );
        expect(object).toEqual(before);
      }
    }
  });
});

describe("defaults, layers and pinned cabinet profiles", () => {
  it("resolves a minimal input into a deeply immutable complete cabinet", () => {
    const resolved = resolveCabinet({ id: "my-cabinet" });
    expect(resolved.effective).toEqual(registry["cabinet.basic"].defaults);
    expect(resolved.metrics).toMatchObject({
      bodyDepth: 379,
      innerWidth: 864,
      doorWidth: 445.5,
      partCount: 12,
    });
    expect(resolved.profile).toEqual({ id: "basic", version: 1 });
    expect(Object.isFrozen(resolved.modules.dimensions)).toBe(true);
    expect(Object.isFrozen(resolved.bindings[0].edges)).toBe(true);
    expect(() =>
      Object.assign(resolved.modules.dimensions, { width: 1 }),
    ).toThrow();
    expect(resolved.provenance["modules.dimensions.width"]).toBe("defaults@1");
  });
  it("merges closed fields in defaults < inherited presets < project < instance order", () => {
    const input: CabinetInput = {
      id: "c",
      profile: { id: "workshop", version: 1 },
      project: {
        modules: {
          dimensions: { width: 700, height: 900 },
          materials: { carcass: "oak" },
        },
      },
      instance: {
        modules: {
          dimensions: { width: 650 },
          shelves: { count: 0 },
          fronts: { gap: 0 },
          back: { enabled: false },
        },
      },
    };
    const before = structuredClone(input);
    const resolved = resolveCabinet(input, {
      presets: [
        {
          schemaVersion: 1,
          id: "workshop",
          version: 1,
          label: "Warsztat",
          extends: { id: "base", version: 1 },
          settings: { modules: { carcass: { thickness: 20 } } },
        },
      ],
    });
    expect(resolved.effective).toMatchObject({
      width: 650,
      height: 900,
      depth: 560,
      thickness: 20,
      shelfCount: 0,
      backThickness: 0,
      gap: 0,
      materialId: "oak",
      doorCount: 1,
    });
    expect(resolved.modules.back.thickness).toBe(3);
    expect(resolved.provenance).toMatchObject({
      "modules.dimensions.width": "instance",
      "modules.dimensions.height": "project",
      "modules.dimensions.depth": "preset:base@1",
      "modules.carcass.thickness": "preset:workshop@1",
    });
    expect(input).toEqual(before);
  });
  it.each([
    ["basic", 900, 2100, 400, 12, 379],
    ["base", 600, 720, 560, 7, 539],
    ["wall", 800, 720, 320, 9, 299],
    ["tall", 600, 2200, 600, 13, 579],
    ["dresser", 900, 800, 450, 8, 429],
    ["bookcase", 800, 1800, 300, 10, 297],
    ["wardrobe", 900, 2100, 400, 12, 379],
  ] as const)(
    "uses the single generator for %s@1",
    (id, width, height, depth, count, bodyDepth) => {
      const resolved = resolveCabinet({ id: "c", profile: { id, version: 1 } });
      expect(resolved.modules.dimensions).toEqual({ width, height, depth });
      expect(resolved.metrics.bodyDepth).toBe(bodyDepth);
      const parts = generateResolvedCabinet(resolved);
      expect(parts).toHaveLength(count);
      expect(parts[0].size).toEqual([18, height, bodyDepth]);
      const v1 = basic();
      if (v1.type !== "cabinet.basic") throw new Error();
      v1.id = "c";
      v1.params = structuredClone(resolved.effective) as CabinetParams;
      // Both entrances use the same generator; identity policy is the only difference.
      expect(parts.map((part) => ({ ...part, id: "" }))).toEqual(
        generateObject(v1).map((part) => ({ ...part, id: "" })),
      );
    },
  );
  it("pins exact versions and protects built-in definitions from mutation or replacement", () => {
    const presets = [1, 2].map((version) => ({
      schemaVersion: 1,
      id: "custom",
      version,
      label: "Wersja",
      settings: {
        modules: { carcass: { thickness: version === 1 ? 20 : 22 } },
      },
    }));
    const first = resolveCabinet(
      { id: "c", profile: { id: "custom", version: 1 } },
      { presets },
    );
    const second = resolveCabinet(
      { id: "c", profile: { id: "custom", version: 2 } },
      { presets },
    );
    expect(first.effective.thickness).toBe(20);
    expect(second.effective.thickness).toBe(22);
    expect(() =>
      resolveCabinet(
        { id: "c", profile: { id: "custom", version: 3 } },
        { presets },
      ),
    ).toThrow("Nieznany preset");
    const definitions = listCabinetPresets();
    definitions[0].settings = { modules: { carcass: { thickness: 99 } } };
    expect(resolveCabinet({ id: "c" }).effective.thickness).toBe(18);
    expect(() =>
      resolveCabinet({ id: "c" }, { presets: [definitions[0]] }),
    ).toThrow("Powtórzona wersja");
  });
  it("rejects cyclic, missing and excessively deep preset dependencies", () => {
    const preset = (id: string, parent: string) => ({
      schemaVersion: 1,
      id,
      version: 1,
      label: id,
      extends: { id: parent, version: 1 },
      settings: {},
    });
    expect(() =>
      resolveCabinet(
        { id: "c" },
        { presets: [preset("a", "b"), preset("b", "a")] },
      ),
    ).toThrow("Cykl");
    expect(() =>
      resolveCabinet({ id: "c" }, { presets: [preset("a", "absent")] }),
    ).toThrow("Nieznany preset");
    expect(() =>
      resolveCabinet(
        { id: "c" },
        {
          presets: Array.from({ length: 18 }, (_, i) =>
            preset(`p${i}`, i === 17 ? "basic" : `p${i + 1}`),
          ),
        },
      ),
    ).toThrow("16 poziomów");
  });
  it.each([
    { drawers: { count: 3 } },
    { carcass: { thickness: null } },
    { dimensions: { width: NaN } },
    { dimensions: { width: 36 } },
    { shelves: { count: 100 }, dimensions: { height: 1000 } },
    { fronts: { count: 3 } },
    { crowns: { mode: "overlay" } },
    { back: { thickness: -1 } },
  ])("rejects invalid or unsupported module data %#", (modules) => {
    expect(() => resolveCabinet({ id: "c", instance: { modules } })).toThrow();
  });
  it("checks material references including disabled modules and inactive overrides when supplied a project catalog", () => {
    expect(() =>
      resolveCabinet({ id: "c" }, { materialIds: ["white", "cream"] }),
    ).toThrow("hdf");
    expect(() =>
      resolveCabinet(
        { id: "c", instance: { modules: { back: { enabled: false } } } },
        { materialIds: ["white", "cream"] },
      ),
    ).toThrow("hdf");
    expect(() =>
      resolveCabinet(
        {
          id: "c",
          instance: {
            partOverrides: { "root/back/main": { materialId: "missing" } },
            modules: { back: { enabled: false } },
          },
        },
        { materialIds: ["white", "cream", "hdf"] },
      ),
    ).toThrow("missing");
  });
});

describe("stable keys and individual production overrides", () => {
  it("preserves IDs on dimensional changes and never reuses removed native keys when the state is carried forward", () => {
    const a = resolveCabinet({
      id: "c",
      instance: { modules: { shelves: { count: 2 } } },
    });
    const nextInput: CabinetInput = {
      id: "c",
      keys: a.keys,
      instance: {
        modules: { dimensions: { width: 1200 }, shelves: { count: 2 } },
      },
    };
    const resized = resolveCabinet(nextInput);
    expect(resized.bindings.map((b) => b.id)).toEqual(
      a.bindings.map((b) => b.id),
    );
    const removed = resolveCabinet({
      id: "c",
      keys: a.keys,
      instance: { modules: { shelves: { count: 0 }, fronts: { count: 1 } } },
    });
    const restored = resolveCabinet({
      id: "c",
      keys: removed.keys,
      instance: { modules: { shelves: { count: 2 } } },
    });
    expect(restored.keys.shelves).toEqual(["s-2", "s-3"]);
    expect(restored.keys.doors).toEqual(["d-0", "d-2"]);
    expect(a.keys.shelves).toEqual(["s-0", "s-1"]);
  });
  it("keeps keys and settings when fronts are temporarily disabled", () => {
    const initial = resolveCabinet({ id: "c" });
    const disabled = resolveCabinet({
      id: "c",
      keys: initial.keys,
      instance: { modules: { fronts: { enabled: false } } },
    });
    expect(disabled.effective.doorCount).toBe(0);
    expect(disabled.modules.fronts.count).toBe(2);
    expect(disabled.keys).toEqual(initial.keys);
    expect(disabled.metrics.bodyDepth).toBe(397);
    expect(
      resolveCabinet({ id: "c", keys: disabled.keys }).bindings.map(
        (b) => b.id,
      ),
    ).toEqual(initial.bindings.map((b) => b.id));
  });
  it("attaches overrides to keys through list reordering and merges individual edges across layers", () => {
    const initial = resolveCabinet({ id: "c" });
    const resolved = resolveCabinet({
      id: "c",
      keys: { ...initial.keys, shelves: [...initial.keys.shelves].reverse() },
      project: {
        partOverrides: {
          "root/shelf/s-0": {
            materialId: "cream",
            edges: { top: "ABS 2 mm", left: "Dąb" },
          },
        },
      },
      instance: {
        partOverrides: {
          "root/shelf/s-0": {
            grainAxis: "none",
            name: "Półka specjalna",
            edges: { top: null, right: "" },
          },
        },
      },
    });
    const parts = generateResolvedCabinet(resolved),
      part = parts.find((p) => p.id === "c/root/shelf/s-0")!;
    expect(part).toMatchObject({
      materialId: "cream",
      grainAxis: "none",
      name: "Półka specjalna",
      edges: { left: "Dąb", right: "" },
    });
    expect(part.edges).not.toHaveProperty("top");
    expect(part.position[1]).toBe(
      parts.filter((p) => p.role === "shelf").at(-1)!.position[1],
    );
    expect(
      parts
        .filter((p) => p.role === "shelf" && p.id !== part.id)
        .every((p) => p.materialId === "white" && p.grainAxis === "width"),
    ).toBe(true);
    expect(resolved.provenance["partOverrides.root/shelf/s-0.edges.left"]).toBe(
      "project",
    );
    expect(resolved.provenance["partOverrides.root/shelf/s-0.edges.top"]).toBe(
      "instance",
    );
    part.edges.left = "changed";
    expect(
      generateResolvedCabinet(resolved).find((p) => p.id === part.id)!.edges
        .left,
    ).toBe("Dąb");
  });
  it("retains dormant overrides for allocated keys but rejects unknown keys and geometric overrides", () => {
    const initial = resolveCabinet({ id: "c" });
    const resolved = resolveCabinet({
      id: "c",
      keys: initial.keys,
      instance: {
        modules: { shelves: { count: 0 } },
        partOverrides: { "root/shelf/s-0": { name: "Zachowana" } },
      },
    });
    expect(resolved.inactiveOverrideKeys).toEqual(["root/shelf/s-0"]);
    expect(resolved.partOverrides["root/shelf/s-0"]).toEqual({
      name: "Zachowana",
    });
    expect(Object.isFrozen(resolved.partOverrides["root/shelf/s-0"])).toBe(
      true,
    );
    expect(() =>
      resolveCabinet({
        id: "c",
        instance: { partOverrides: { "root/shelf/s-999": { name: "Brak" } } },
      }),
    ).toThrow("nieznanego klucza");
    for (const override of [
      { width: 1 },
      { thickness: 4 },
      { hinge: {} },
      { materialId: null },
      { edges: { diagonal: "ABS" } },
    ])
      expect(() =>
        resolveCabinet({
          id: "c",
          instance: { partOverrides: { "root/top/main": override } },
        }),
      ).toThrow();
  });
  it("rejects malformed, duplicate or rewound key states without mutating input", () => {
    const keys = reconcileCabinetKeys(2, 1);
    const copy = structuredClone(keys);
    expect(() =>
      reconcileCabinetKeys(2, 1, { ...keys, shelves: ["s-0", "s-0"] }),
    ).toThrow();
    expect(() =>
      reconcileCabinetKeys(2, 1, { ...keys, nextShelf: 0 }),
    ).toThrow();
    expect(() =>
      reconcileCabinetKeys(2, 1, { ...keys, shelves: ["s-00"] }),
    ).toThrow();
    expect(() => reconcileCabinetKeys(-1, 0)).toThrow();
    expect(keys).toEqual(copy);
  });
  it("keeps the public project v1 strict: internal modules, keys, profiles and part overrides are not silently imported", () => {
    for (const field of ["modules", "keys", "profile", "partOverrides"]) {
      const project = exampleProject();
      Object.assign(project.objects[0].params, { [field]: {} });
      expect(validateProject(project).ok).toBe(false);
    }
    const project = exampleProject();
    Object.assign(project.objects[0], { type: "cabinet" });
    expect(validateProject(project).ok).toBe(false);
  });
});
