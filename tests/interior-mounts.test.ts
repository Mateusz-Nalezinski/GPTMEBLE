import { describe, it, expect } from "vitest";
import { createApi } from "../src/api";
import { studioProject, newCarcass } from "../src/interaction/carcass";
import {
  addInteriorModule,
  setInteriorMounting,
  setModuleJointSystem,
  updateInteriorModule,
  removeInteriorModule,
} from "../src/interaction/interior";
import {
  resolveInteriorMounts,
  resolveProjectInteriorMounts,
} from "../src/engine/cabinet/interior-mounts";
import { valueOf } from "../src/hardware/schema";
import { createModel } from "../src/render/model";
import { createInteriorMountLayer } from "../src/render/interior-mounts";
import { point, boxBounds } from "../src/hardware/math";
import { generateParts, generateCutlist } from "../src/engine";
import { parseSupportedProject } from "../src/domain/schema";
import { renderSheetSvg } from "../src/hardware/technology/drawing";
import { exportModel } from "../src/export/model";
import { inspectTechnology } from "../src/hardware/technology/validate";
import oldLayout from "../examples/cabinet-interior.v3.json";
import { MeshStandardMaterial, Vector3, Box3 } from "three";
import Ajv2020 from "ajv/dist/2020";

function setup(partition = false) {
  const api = createApi(studioProject());
  const add = (target: string, kind: "shelf" | "partition") => {
    const a = addInteriorModule(
      api.getSnapshot().project,
      "corpus-1",
      target,
      kind,
    );
    expect(api.execute(a.command).ok).toBe(true);
    return a.moduleId;
  };
  const id = add("root", partition ? "partition" : "shelf");
  return {
    api,
    id,
    add,
    resolve: () => resolveInteriorMounts(api.getSnapshot().project, "corpus-1"),
  };
}
const errors = (r: ReturnType<typeof resolveInteriorMounts>) =>
  r.diagnostics.filter((d) => d.severity === "error");
const set = (
  api: ReturnType<typeof createApi>,
  patch: Parameters<typeof setInteriorMounting>[2],
) =>
  expect(
    api.execute(
      setInteriorMounting(api.getSnapshot().project, "corpus-1", patch),
    ).ok,
  ).toBe(true);
const jointAxis = (
  m: ReturnType<typeof resolveInteriorMounts>["mounts"][number],
) => valueOf(m.axis)!;

describe("fixed cabinet modules instantiate one shared mounting pattern", () => {
  it("adds four confirmats and twelve real operations to a shelf without changing its cutlist", () => {
    const { api, resolve } = setup(),
      r = resolve();
    expect(r.connections).toHaveLength(2);
    expect(r.mounts).toHaveLength(4);
    expect(r.operations).toHaveLength(12);
    expect(r.billOfMaterials).toMatchObject([
      { product: { sku: "WK-CF0750-01", version: 1 }, quantity: 4 },
    ]);
    expect(r.mounts.map((m) => m.station)).toEqual([53, 500, 53, 500]);
    const left = r.operations.filter(
      (o) => o.partId === "corpus-1/side-left/0",
    );
    expect(left.map((o) => o.face)).toEqual(["A", "A", "A", "A"]);
    expect(valueOf(left[0].uv)).toEqual([50, 900]);
    expect(valueOf(left[0].entry)).toEqual([0, 900, 53]);
    expect(valueOf(left[0].direction)).toEqual([1, 0, 0]);
    const edge = r.operations.find(
      (o) => o.partId === "corpus-1/interior/m-1",
    )!;
    expect(edge.face).toBe("U0");
    expect(valueOf(edge.uv)).toEqual([50, 9]);
    expect(valueOf(edge.entry)).toEqual([18, 900, 53]);
    expect(errors(r)).toEqual([]);
    expect(r.placementReady).toBe(true);
    expect(r.machiningReady).toBe(false);
    expect(r.productionReady).toBe(false);
    expect(r.operations.some((o) => o.depth.state === "unknown")).toBe(true);
    expect(
      r.operations.find((o) => o.templateKey === "clearance")?.depth,
    ).toMatchObject({ state: "known", value: 18 });
    expect(generateParts(api.getSnapshot().project)).toHaveLength(6);
    expect(generateCutlist(api.getSnapshot().project)).toHaveLength(6);
    expect(
      r.operations.every((o) => valueOf(o.fastening)?.sku === "WK-CF0750-01"),
    ).toBe(true);
  });
  it("mounts a partition from bottom and top with coordinated V0/V1 holes", () => {
    const { resolve } = setup(true),
      r = resolve();
    expect(r.operations).toHaveLength(12);
    expect(errors(r)).toEqual([]);
    const edge = r.operations.filter(
      (o) => o.partId === "corpus-1/interior/m-1",
    );
    expect(edge.map((o) => o.face)).toEqual(["V0", "V0", "V1", "V1"]);
    expect(valueOf(edge[0].entry)).toEqual([400, 18, 53]);
    expect(valueOf(edge[0].uv)).toEqual([50, 9]);
    expect(valueOf(edge[0].direction)).toEqual([0, 1, 0]);
    expect(valueOf(edge[2].direction)).toEqual([0, -1, 0]);
    expect(jointAxis(r.mounts[0])).toEqual([0, 1, 0]);
    expect(jointAxis(r.mounts[2])).toEqual([0, -1, 0]);
  });
  it("resolves nested shelves and partitions against the actual parent plates", () => {
    const { add, resolve } = setup();
    add("m-1.above", "partition");
    add("m-2.left", "shelf");
    const r = resolve();
    expect(r.mounts).toHaveLength(12);
    expect(errors(r)).toEqual([]);
    expect(
      r.connections.find((c) => c.id.endsWith("m-2/joint/bottom"))?.hostId,
    ).toBe("corpus-1/interior/m-1");
    expect(
      r.connections.find((c) => c.id.endsWith("m-3/joint/right"))?.hostId,
    ).toBe("corpus-1/interior/m-2");
    expect(
      r.operations.every((o) => r.parts.some((p) => p.id === o.partId)),
    ).toBe(true);
  });
  it("automatically selects dowels and staggers opposed joints on a shared partition", () => {
    const { add, resolve } = setup(true);
    add("m-1.left", "shelf");
    add("m-1.right", "shelf");
    const r = resolve();
    const inside = r.mounts.filter((m) => m.hostId === "corpus-1/interior/m-1");
    expect(inside).toHaveLength(4);
    expect(inside.every((m) => m.family === "joint.dowel")).toBe(true);
    expect(inside.some((m) => m.shifted)).toBe(true);
    expect(new Set(inside.map((m) => m.station)).size).toBe(4);
    expect(errors(r)).toEqual([]);
    expect(inside.every((m) => m.reason.includes("zasłonięta"))).toBe(true);
    expect(r.hardwareCollisions.filter((c) => c.status !== "intended")).toEqual(
      [],
    );
  });
  it("keeps an explicit confirmat selection and reports obstructed heads", () => {
    const { api, add, resolve } = setup(true);
    add("m-1.left", "shelf");
    add("m-1.right", "shelf");
    set(api, { system: "confirmat" });
    const r = resolve();
    expect(r.mounts.every((m) => m.family === "fastener.confirmat")).toBe(true);
    expect(errors(r).some((d) => d.code === "ASSEMBLY_ACCESS")).toBe(true);
    expect(r.placementReady).toBe(false);
  });
  it("applies module override, inheritance and none without fake operations", () => {
    const { api, id, resolve } = setup();
    set(api, { system: "dowel" });
    expect(resolve().mounts.every((m) => m.family === "joint.dowel")).toBe(
      true,
    );
    expect(
      api.execute(
        setModuleJointSystem(
          api.getSnapshot().project,
          "corpus-1",
          id,
          "confirmat",
        ),
      ).ok,
    ).toBe(true);
    expect(resolve().operations).toHaveLength(12);
    expect(
      api.execute(
        setModuleJointSystem(api.getSnapshot().project, "corpus-1", id, "none"),
      ).ok,
    ).toBe(true);
    expect(resolve().operations).toHaveLength(0);
    expect(resolve().placementReady).toBe(false);
    expect(
      api.execute(
        setModuleJointSystem(api.getSnapshot().project, "corpus-1", id),
      ).ok,
    ).toBe(true);
    expect(resolve().operations).toHaveLength(8);
  });
  it("combines confirmats and dowels at separate stations and counts every item once", () => {
    const { api, resolve } = setup();
    set(api, { system: "confirmat-dowel" });
    const r = resolve();
    expect(errors(r)).toEqual([]);
    expect(r.mounts).toHaveLength(8);
    expect(r.operations).toHaveLength(20);
    expect(r.billOfMaterials.map((b) => b.quantity)).toEqual([4, 4]);
    expect(
      r.mounts.filter((m) => m.family === "joint.dowel").map((m) => m.station),
    ).toEqual([85, 468, 85, 468]);
  });
  it("does not silently replace an unknown manual SKU or incompatible family", () => {
    const { api, resolve } = setup();
    set(api, {
      confirmat: {
        mode: "manual",
        product: { manufacturer: "GTV", sku: "missing", version: 1 },
      },
    });
    expect(resolve().mounts).toHaveLength(0);
    expect(errors(resolve()).some((d) => d.code === "JOINT_SELECTION")).toBe(
      true,
    );
    set(api, {
      confirmat: {
        mode: "manual",
        product: { manufacturer: "GTV", sku: "KOL-DREW-KG15-8X30", version: 1 },
      },
    });
    expect(resolve().mounts).toHaveLength(0);
    expect(api.serializeProject()).toContain('"mode": "manual"');
  });
  it.each(["generic", "none"] as const)(
    "keeps %s selection conceptual with no invented geometry",
    (mode) => {
      const { api, resolve } = setup();
      set(api, { confirmat: { mode } });
      const r = resolve();
      expect(r.mounts).toEqual([]);
      expect(r.operations).toEqual([]);
      expect(r.placementReady).toBe(false);
    },
  );
  it("rejects insufficient depth and too narrow plates instead of partially pretending support", () => {
    const { api, resolve } = setup();
    expect(
      api.execute({
        op: "update_params",
        payload: { id: "corpus-1", params: { depth: 90 } },
      }).ok,
    ).toBe(true);
    expect(resolve().mounts).toEqual([]);
    expect(errors(resolve()).some((d) => d.code === "JOINT_SPACE")).toBe(true);
  });
  it("auto falls back to a nominally fitting dowel for a very narrow shelf without changing its size", () => {
    const { api, resolve } = setup();
    api.execute({
      op: "update_params",
      payload: { id: "corpus-1", params: { width: 50 } },
    });
    const r = resolve();
    expect(r.mounts).toHaveLength(4);
    expect(
      r.mounts.every(
        (m) => m.family === "joint.dowel" && m.product.sku === "KOL-DREW-6X20",
      ),
    ).toBe(true);
    expect(errors(r)).toEqual([]);
    expect(r.parts.find((p) => p.role === "shelf")?.width).toBe(14);
    expect(r.mounts.every((m) => m.reason.includes("brak konfirmatu"))).toBe(
      true,
    );
    set(api, {
      confirmat: {
        mode: "manual",
        product: { manufacturer: "GTV", sku: "WK-CF0750-01", version: 1 },
      },
    });
    expect(resolve().mounts).toHaveLength(0);
    expect(errors(resolve()).some((d) => d.code === "JOINT_SELECTION")).toBe(
      true,
    );
  });
  it("preserves identities through resizing, position updates and material changes", () => {
    const { api, id, resolve } = setup(),
      a = resolve();
    api.execute({
      op: "update_params",
      payload: {
        id: "corpus-1",
        params: {
          width: 1000,
          height: 2000,
          depth: 600,
          thickness: 21,
          materialId: "oak",
        },
      },
    });
    const b = resolve();
    expect(b.mounts.map((m) => m.id)).toEqual(a.mounts.map((m) => m.id));
    expect(b.operations.map((o) => o.id)).toEqual(
      a.operations.map((o) => o.id),
    );
    expect(b.mounts.map((m) => m.station)).toEqual([53, 550, 53, 550]);
    expect(
      valueOf(b.operations.find((o) => o.partId.endsWith("side-left/0"))!.uv),
    ).toEqual([50, 1000]);
    api.execute(
      updateInteriorModule(api.getSnapshot().project, "corpus-1", id, {
        position: { mode: "offset", value: 500 },
      }),
    );
    const c = resolve();
    expect(
      valueOf(c.operations.find((o) => o.partId.endsWith("side-left/0"))!.uv),
    ).toEqual([50, 531.5]);
    expect(c.mounts.map((m) => m.id)).toEqual(b.mounts.map((m) => m.id));
  });
  it("world translation and rotation affect drawings once, never physical UVN or fastener frames", () => {
    const { api, resolve } = setup(true),
      a = resolve();
    api.execute({
      op: "set_transform",
      payload: { id: "corpus-1", position: [1000, 200, 75], rotationYDeg: 90 },
    });
    const b = resolve();
    expect(b.operations).toEqual(a.operations);
    expect(b.visual).toEqual(a.visual);
    const sheet = b.drawings.find((d) => d.partId.endsWith("bottom/0"))!;
    expect(point(sheet.worldFrame, [0, 0, 0])).toEqual([1003, 218, 57]);
  });
  it("accepts explicit workshop drilling but labels its source separately and catches breakthrough", () => {
    const { api, resolve } = setup();
    set(api, {
      system: "dowel",
      drilling: {
        dowelDiameter: 8,
        dowelHostDepth: 12,
        dowelEdgeDepth: 20,
        tolerance: 0.1,
        minimumEdge: 0,
        minimumRemaining: 1,
      },
    });
    let r = resolve();
    expect(errors(r)).toEqual([]);
    expect(
      r.operations.every(
        (o) => o.diameter.state === "known" && o.depth.state === "known",
      ),
    ).toBe(true);
    expect(r.operations[0].diameter.sources).toEqual([
      "user-workshop-drilling-v1",
    ]);
    expect(r.productionReady).toBe(false);
    set(api, {
      drilling: { dowelDiameter: 8, dowelHostDepth: 25, dowelEdgeDepth: 20 },
    });
    r = resolve();
    expect(errors(r).some((d) => d.code === "BREAKTHROUGH")).toBe(true);
  });
  it("never infers dowel insertion from bore depth; a separate insertion controls the model", () => {
    const { api, resolve } = setup();
    set(api, {
      system: "dowel",
      drilling: { dowelHostDepth: 12, dowelEdgeDepth: 20 },
    });
    const a = resolve();
    const first = a.mounts[0];
    expect(first.insertionInHost).toBeUndefined();
    expect(
      a.diagnostics.some((d) => d.code === "DOWEL_INSERTION_UNKNOWN"),
    ).toBe(true);
    expect(first.visual[0].frame.origin[0]).toBe(3);
    set(api, {
      drilling: {
        dowelHostDepth: 12,
        dowelEdgeDepth: 20,
        dowelHostInsertion: 10,
      },
    });
    const b = resolve();
    expect(b.mounts[0].insertionInHost).toBe(10);
    expect(b.mounts[0].visual[0].frame.origin[0]).toBe(8);
    expect(b.operations.map((o) => o.depth)).toEqual(
      a.operations.map((o) => o.depth),
    );
    set(api, {
      drilling: {
        dowelHostDepth: 12,
        dowelEdgeDepth: 20,
        dowelHostInsertion: 15,
      },
    });
    expect(errors(resolve()).some((d) => d.code === "DOWEL_EMBEDMENT")).toBe(
      true,
    );
  });
  it("exports drawing A/B/edges with dimensions, linked connector and unknown marks", () => {
    const { resolve } = setup(),
      r = resolve();
    const d = r.drawings.find((d) => d.partId === "corpus-1/interior/m-1")!;
    expect(d.views).toHaveLength(6);
    expect(d.dimensions.length).toBeGreaterThan(0);
    expect(
      d.legend.every((l) => l.fastenings.includes("GTV/WK-CF0750-01@1")),
    ).toBe(true);
    const svg = renderSheetSvg(d);
    expect(svg).toContain("?");
    expect(svg).toContain("U0");
    expect(svg).toContain("U1");
    expect(svg).toContain("50");
    expect(
      inspectTechnology(r.parts, r.operations).diagnostics.some(
        (d) => d.code === "DIRECTION_MISMATCH",
      ),
    ).toBe(false);
  });
  it("round-trips explicit v2 layout and undoes system, move and deletion atomically", () => {
    const { api, id, resolve } = setup();
    const initial = api.serializeProject();
    set(api, { system: "dowel" });
    const dowel = api.serializeProject();
    expect(createApi(JSON.parse(dowel)).serializeProject()).toBe(dowel);
    expect(parseSupportedProject(dowel).ok).toBe(true);
    api.execute({ op: "undo", payload: {} });
    expect(api.serializeProject()).toBe(initial);
    api.execute({ op: "redo", payload: {} });
    expect(api.serializeProject()).toBe(dowel);
    api.execute(
      removeInteriorModule(api.getSnapshot().project, "corpus-1", id),
    );
    expect(resolve().mounts).toHaveLength(0);
    api.execute({ op: "undo", payload: {} });
    expect(resolve().mounts).toHaveLength(4);
  });
  it("upgrades old layout only explicitly and preserves all old geometry/IDs", async () => {
    const api = createApi(oldLayout);
    const before = generateParts(api.getSnapshot().project);
    expect((await api.resolveInteriorMounts("cabinet")).ok).toBe(false);
    expect(
      api.execute(setInteriorMounting(api.getSnapshot().project, "cabinet", {}))
        .ok,
    ).toBe(true);
    expect(generateParts(api.getSnapshot().project)).toEqual(before);
    api.execute({ op: "undo", payload: {} });
    expect((await api.resolveInteriorMounts("cabinet")).ok).toBe(false);
  });
  it("validates versions and closed mounting data with the generated public contract", () => {
    const { api } = setup(),
      schema = api.getSchemaV3();
    const ajv = new Ajv2020({ strict: false });
    expect(
      ajv.compile(schema.project)(JSON.parse(api.serializeProject())),
    ).toBe(true);
    const raw = JSON.parse(api.serializeProject());
    raw.layouts[0].mounting.drilling.script = "eval";
    expect(api.validateProjectV3(raw).ok).toBe(false);
    raw.layouts[0].layoutVersion = 1;
    expect(api.validateProjectV3(raw).ok).toBe(false);
  });
  it("duplicates and removes the cabinet without orphaned mounting references", () => {
    const { api } = setup();
    api.execute({
      op: "duplicate_object",
      payload: { id: "corpus-1", newId: "copy" },
    });
    const copy = resolveInteriorMounts(api.getSnapshot().project, "copy");
    expect(
      copy.mounts.every(
        (m) =>
          m.id.startsWith("copy/") &&
          m.hostId.startsWith("copy/") &&
          m.edgeId.startsWith("copy/"),
      ),
    ).toBe(true);
    api.execute({ op: "remove_object", payload: { id: "corpus-1" } });
    expect(
      resolveProjectInteriorMounts(api.getSnapshot().project).map(
        (r) => r.cabinetId,
      ),
    ).toEqual(["copy"]);
  });
  it("only adds mounts to the owning cabinet and caches immutable results per complete snapshot", () => {
    const { api, resolve } = setup();
    api.execute({ op: "add_object", payload: newCarcass("second") });
    const p = api.getSnapshot().project,
      r = resolve();
    const a = resolveProjectInteriorMounts(p);
    expect(a).toBe(resolveProjectInteriorMounts(p));
    expect(Object.isFrozen(a[0].operations)).toBe(true);
    expect(r.parts.every((p) => p.objectId === "corpus-1")).toBe(true);
    expect(a).toHaveLength(1);
  });
  it("recalculates mutable caller input instead of serving stale cached machining", () => {
    const { api } = setup(),
      p = structuredClone(api.getSnapshot().project);
    const a = resolveProjectInteriorMounts(p);
    if (p.objects[0].type !== "cabinet.basic") throw Error();
    p.objects[0].params.height = 2000;
    const b = resolveProjectInteriorMounts(p);
    expect(a).not.toBe(b);
    expect(valueOf(b[0].operations[0].uv)).toEqual([50, 1000]);
  });
  it("reports insufficient dowel embedment and exposes the conflict on exported drawings", () => {
    const { api, resolve } = setup();
    set(api, {
      system: "dowel",
      drilling: { dowelDiameter: 8, dowelHostDepth: 5, dowelEdgeDepth: 5 },
    });
    const r = resolve();
    expect(errors(r).some((d) => d.code === "DOWEL_EMBEDMENT")).toBe(true);
    expect(r.drawings.every((d) => !d.machiningReady)).toBe(true);
  });
  it("the 3D layer consumes the exact frames, keeps board cutlist separate and restores materials", () => {
    const { api, resolve } = setup(true),
      r = resolve(),
      model = createModel(api.getSnapshot().project, 1);
    const board = model.partMeshes.get("corpus-1/top/0")!,
      material = board.material as MeshStandardMaterial,
      opacity = material.opacity;
    const layer = createInteriorMountLayer(model, [r], true);
    expect(layer.count).toBe(r.visual.length);
    expect(material.opacity).toBe(0.16);
    const mesh = model.meshes.find((m) => m.name === r.visual[0].id)!;
    expect(mesh.userData.partId).toBe(r.mounts[0].edgeId);
    expect(mesh.position.toArray()).toEqual(
      point(
        r.visual[0].frame,
        r.visual[0].size.map((n) => n / 2) as [number, number, number],
      ),
    );
    const bounds = boxBounds(r.visual[0].frame, r.visual[0].size);
    model.root.updateMatrixWorld(true);
    const actual = new Box3().setFromObject(mesh);
    expect(actual.min.distanceTo(new Vector3(...bounds.min))).toBeLessThan(
      1e-5,
    );
    layer.dispose();
    expect(material.opacity).toBe(opacity);
    expect(model.meshes).toHaveLength(6);
    model.dispose();
  });
  it("OBJ export contains the same resolved hardware and the API query is read-only", async () => {
    const { api } = setup(),
      before = api.getSnapshot();
    const result = await api.resolveInteriorMounts("corpus-1");
    expect(result.ok).toBe(true);
    expect(api.getSnapshot()).toBe(before);
    const obj = await exportModel(before.project, "obj");
    expect(await obj.text()).toContain("joint/left/confirmat-0/shaft");
  });
});
