import { describe, it, expect } from "vitest";
import { createApi } from "../src/api";
import { studioProject } from "../src/interaction/carcass";
import {
  addInteriorModule,
  removeInteriorModule,
  updateInteriorModule,
  workspaceForCabinet,
} from "../src/interaction/interior";
import {
  addSectionDoors,
  updateSectionDoors,
  removeSectionDoors,
} from "../src/interaction/section-doors";
import { generateParts, generateCutlist } from "../src/engine";
import {
  resolveSectionDoors,
  resolveProjectSectionDoors,
  inspectSectionDoorMotion,
} from "../src/engine/cabinet/section-doors";
import { valueOf } from "../src/hardware/schema";
import { parseSupportedProject } from "../src/domain/schema";
import { createModel } from "../src/render/model";
import { createEquipmentLayer } from "../src/render/equipment";
import { Box3, Vector3 } from "three";
import { exportModel } from "../src/export/model";
import old from "../examples/cabinet-mounted-interior.v3.json";
import example from "../examples/cabinet-section-doors.v3.json";
import Ajv2020 from "ajv/dist/2020";
import { renderSheetSvg } from "../src/hardware/technology/drawing";

function setup() {
  const api = createApi(studioProject());
  const project = () => api.getSnapshot().project;
  const module = (target: string, kind: "shelf" | "partition") => {
    const a = addInteriorModule(project(), "corpus-1", target, kind);
    expect(api.execute(a.command).ok).toBe(true);
    return a.moduleId;
  };
  const add = (target = "root", kind: "single" | "double" = "single") => {
    const a = addSectionDoors(project(), "corpus-1", target, kind);
    expect(api.execute(a.command).ok).toBe(true);
    return a.frontId;
  };
  const set = (id: string, patch: Parameters<typeof updateSectionDoors>[3]) =>
    api.execute(updateSectionDoors(project(), "corpus-1", id, patch));
  return {
    api,
    project,
    module,
    add,
    set,
    parts: () => generateParts(project()),
    resolve: () => resolveSectionDoors(project(), "corpus-1"),
  };
}
describe("section doors: shared Cabinet, real plates and existing hardware", () => {
  it("validates the documented short example with both current JSON Schema and semantic validator", () => {
    expect(parseSupportedProject(JSON.stringify(example)).ok).toBe(true);
    const api = setup().api;
    expect(
      new Ajv2020({ strict: false }).compile(api.getSchemaV3().project)(
        example,
      ),
    ).toBe(true);
    expect(JSON.stringify(api.getSchemaV2())).not.toContain("frontPolicy");
  });
  it("keeps total depth, creates an independent overlay and exact v1-sized front", () => {
    const s = setup();
    const id = s.add();
    const p = s.parts();
    const f = p.find((p) => p.role === "door")!;
    expect(f.id).toBe(`corpus-1/fronts/${id}/a`);
    expect([f.width, f.height, f.thickness]).toEqual([794, 1794, 18]);
    expect(f.position).toEqual([3, 3, 532]);
    expect(p.find((p) => p.role === "side-left")!.width).toBe(529);
    expect(s.project().objects[0].params).toMatchObject({ depth: 550 });
    expect(generateCutlist(s.project())).toHaveLength(6);
  });
  it("resolves the documented NF15 K4 H0 set and paired cup/plate bores", () => {
    const s = setup();
    s.add();
    const r = s.resolve();
    expect(r.requirements.find((q) => q.role === "hinges")?.status).toBe(
      "resolved",
    );
    expect(
      r.billOfMaterials.hardware.find((b) => b.product.sku === "ZM-FCHC090BEO")
        ?.instances,
    ).toBe(2);
    const cup = r.technology.operations.find((o) => o.kind === "cup")!;
    expect(valueOf(cup.uv)).toEqual([21.5, 100]);
    expect(valueOf(cup.diameter)).toBe(35);
    expect(valueOf(cup.depth)).toBe(12);
    const plate = r.technology.operations.filter(
      (o) => o.partId === "corpus-1/side-left/0",
    );
    expect(plate).toHaveLength(4);
    expect(plate.map((o) => valueOf(o.uv))).toEqual([
      [492, 87],
      [492, 119],
      [492, 1681],
      [492, 1713],
    ]);
    expect(
      plate.every(
        (o) => valueOf(o.diameter) === 2 && o.depth.state === "unknown",
      ),
    ).toBe(true);
    expect(r.productionReady).toBe(false);
  });
  it("mirrors a single right door on the actual right side with stable part ID", () => {
    const s = setup();
    const id = s.add();
    const before = s.parts().find((p) => p.role === "door")!;
    expect(s.set(id, { hand: "right" }).ok).toBe(true);
    const r = s.resolve();
    expect(s.parts().find((p) => p.role === "door")!.id).toBe(before.id);
    expect(
      r.technology.operations.filter(
        (o) => o.partId === "corpus-1/side-right/0",
      ),
    ).toHaveLength(4);
    expect(
      valueOf(r.technology.operations.find((o) => o.kind === "cup")!.uv),
    ).toEqual([772.5, 100]);
  });
  it("makes two front panels separated by3mm without duplicating plates or bill entries", () => {
    const s = setup();
    s.add("root", "double");
    const r = s.resolve();
    expect(
      r.parts
        .filter((p) => p.role === "door")
        .map((p) => [p.width, p.position[0]]),
    ).toEqual([
      [395.5, 3],
      [395.5, 401.5],
    ]);
    expect(new Set(r.technology.scene.colliders.map((c) => c.id)).size).toBe(
      r.technology.scene.colliders.length,
    );
    expect(
      r.billOfMaterials.hardware
        .filter((b) => b.product.sku === "ZM-FCHC090BEO")
        .reduce((n, b) => n + b.instances, 0),
    ).toBe(4);
  });
  it("allows shelving behind a root front without forcing a front split", () => {
    const s = setup();
    s.add();
    const m = s.module("root", "shelf");
    const w = workspaceForCabinet(s.project(), "corpus-1");
    expect(w.fronts).toHaveLength(1);
    expect(w.fronts[0].space.id).toBe("root");
    expect(s.parts().find((p) => p.id.endsWith(`/interior/${m}`))!.height).toBe(
      529,
    );
    const r = s.resolve();
    expect(r.mounting.mounts).toHaveLength(4);
    expect(r.technology.operations).toHaveLength(24);
    expect(new Set(r.technology.operations.map((o) => o.id)).size).toBe(24);
  });
  it("uses half shared plate overlays and reports unsupported K instead of silently resizing", () => {
    const s = setup();
    const m = s.module("root", "partition");
    const id = s.add(`${m}.left`);
    s.add(`${m}.right`);
    const doors = s.parts().filter((p) => p.role === "door");
    expect(doors.map((p) => [p.position[0], p.width])).toEqual([
      [3, 395.5],
      [401.5, 395.5],
    ]);
    expect(
      s
        .resolve()
        .requirements.filter((r) => r.role === "hinges")
        .every((r) => r.status === "resolved"),
    ).toBe(true);
    expect(s.set(id, { hand: "right" }).ok).toBe(true);
    const r = s.resolve();
    expect(r.requirements.filter((r) => r.role === "hinges")[0].status).toBe(
      "incompatible",
    );
    expect(r.parts.find((p) => p.id === doors[0].id)!.width).toBe(395.5);
    expect(
      r.technology.operations.filter((o) => o.kind === "cup"),
    ).toHaveLength(2);
  });
  it("prevents overlapping fronts and dangling target deletion atomically", () => {
    const s = setup();
    const m = s.module("root", "shelf");
    s.add(`${m}.above`);
    const before = s.project();
    const overlap = addSectionDoors(before, "corpus-1", "root", "double");
    expect(s.api.execute(overlap.command).ok).toBe(false);
    expect(s.project()).toBe(before);
    expect(s.api.execute(removeInteriorModule(before, "corpus-1", m)).ok).toBe(
      false,
    );
    expect(s.project()).toBe(before);
  });
  it("recalculates fronts and paired drilling after partition moves while retaining operation IDs", () => {
    const s = setup();
    const m = s.module("root", "partition");
    s.add(`${m}.left`);
    const a = s.resolve();
    expect(
      s.api.execute(
        updateInteriorModule(s.project(), "corpus-1", m, {
          position: { mode: "offset", value: 300 },
        }),
      ).ok,
    ).toBe(true);
    const b = s.resolve();
    expect(b.parts.find((p) => p.role === "door")!.width).toBe(322.5);
    expect(b.technology.operations.map((o) => o.id)).toEqual(
      a.technology.operations.map((o) => o.id),
    );
  });
  it("preserves incompatible manual choices and generic/none without fictitious bores", () => {
    const s = setup();
    const id = s.add();
    const hinges = {
      mode: "manual" as const,
      product: { manufacturer: "GTV", sku: "NOT-IN-LIBRARY", version: 1 },
    };
    s.set(id, { hinges });
    let r = s.resolve();
    expect(r.requirements.find((r) => r.role === "hinges")?.status).toBe(
      "incompatible",
    );
    expect(
      workspaceForCabinet(s.project(), "corpus-1").fronts[0].definition.hinges,
    ).toEqual(hinges);
    s.set(id, { hinges: { mode: "generic" }, opening: "edge" });
    r = s.resolve();
    expect(r.technology.operations).toHaveLength(0);
    expect(r.technology.scene.visual).toHaveLength(0);
    expect(() =>
      inspectSectionDoorMotion(r, r.parts.find((p) => p.role === "door")!.id),
    ).toThrow(/Brak dopasowanego/);
  });
  it("rejects unknown fields, invalid counts/materials/depth, and preserves v1/v2 schema", () => {
    const s = setup();
    const id = s.add();
    const before = s.project();
    expect(() => s.set(id, { hingeCount: 1 })).toThrow();
    expect(s.set(id, { materialId: "missing" }).ok).toBe(false);
    expect(
      s.api.execute({
        op: "update_params",
        payload: { id: "corpus-1", params: { depth: 20 } },
      }).ok,
    ).toBe(false);
    expect(s.project()).toBe(before);
    const invalid = JSON.parse(s.api.serializeProject());
    invalid.layouts[0].fronts[0].code = "bad";
    expect(parseSupportedProject(JSON.stringify(invalid)).ok).toBe(false);
    expect(JSON.stringify(s.api.getSchema())).not.toContain("frontPolicy");
  });
  it("inherits/overrides materials and keeps movement outside document history", () => {
    const s = setup();
    const id = s.add();
    const p = s.project();
    const rev = s.api.getSnapshot().revision;
    s.api.execute({
      op: "set_door_angle",
      payload: { id: "corpus-1", angle: 90 },
    });
    expect(s.project()).toBe(p);
    expect(s.api.getSnapshot().revision).toBe(rev);
    s.set(id, { materialId: "white" });
    expect(s.parts().find((p) => p.role === "door")!.materialId).toBe("white");
    s.api.execute({ op: "undo", payload: {} });
    expect(s.project()).toEqual(p);
    s.api.execute({ op: "redo", payload: {} });
    expect(s.parts().find((p) => p.role === "door")!.materialId).toBe("white");
  });
  it("keeps layout2 unchanged until explicit upgrade and round trips all front settings", () => {
    const s = createApi(old);
    const before = generateParts(s.getSnapshot().project);
    const cabinetId = old.objects[0].id;
    const a = addSectionDoors(
      s.getSnapshot().project,
      cabinetId,
      "root",
      "double",
    );
    expect(s.execute(a.command).ok).toBe(true);
    expect(parseSupportedProject(s.serializeProject())).toMatchObject({
      ok: true,
      data: s.getSnapshot().project,
    });
    s.execute({ op: "undo", payload: {} });
    expect(generateParts(s.getSnapshot().project)).toEqual(before);
    s.execute({ op: "redo", payload: {} });
    expect(
      generateParts(s.getSnapshot().project).filter((p) => p.role === "door"),
    ).toHaveLength(2);
  });
  it("duplicates and removes the cabinet without orphaned target, hardware or front IDs", () => {
    const s = setup();
    s.add();
    expect(
      s.api.execute({
        op: "duplicate_object",
        payload: { id: "corpus-1", newId: "copy" },
      }).ok,
    ).toBe(true);
    const copy = resolveSectionDoors(s.project(), "copy");
    expect(copy.parts.every((p) => p.id.startsWith("copy/"))).toBe(true);
    expect(
      copy.technology.operations.every((o) => o.partId.startsWith("copy/")),
    ).toBe(true);
    s.api.execute({ op: "remove_object", payload: { id: "corpus-1" } });
    expect(
      resolveProjectSectionDoors(s.project()).map((r) => r.cabinetId),
    ).toEqual(["copy"]);
  });
  it("produces combined A/B UVN drawings with sources and explicit unknown data", () => {
    const s = setup();
    s.module("root", "shelf");
    s.add();
    const r = s.resolve();
    const d = r.drawings.find((d) => d.partId === "corpus-1/side-left/0")!;
    expect(d.views).toHaveLength(6);
    expect(d.operations).toHaveLength(8);
    expect(d.operations.every((o) => o.entry.state === "known")).toBe(true);
    expect(
      r.technology.operations
        .filter((o) => o.kind === "cup")
        .every((o) => o.sources.includes("workshop-section-doors-v1")),
    ).toBe(true);
    expect(renderSheetSvg(d)).toContain("?");
    expect(renderSheetSvg(d, { callouts: true })).toContain("U=492; V=87 mm");
    expect(d.productionReady).toBe(false);
  });
  it("moves front and handle together with the existing surrogate, keeps dimensions and clamps angle", () => {
    const s = setup();
    s.add();
    const r = s.resolve();
    const model = createModel(s.project(), 1);
    const layer = createEquipmentLayer(model, [r]);
    layer.setAngles({ "corpus-1": 0 });
    model.root.updateMatrixWorld(true);
    const door = model.partMeshes.get(
      r.parts.find((p) => p.role === "door")!.id,
    )!;
    const before = new Box3().setFromObject(door).getSize(new Vector3());
    layer.setAngles({ "corpus-1": 96 });
    model.root.updateMatrixWorld(true);
    const after = new Box3().setFromObject(door).getSize(new Vector3());
    expect(after.z).toBeGreaterThan(700);
    expect(before.z).toBeCloseTo(18);
    expect(r.parts.find((p) => p.role === "door")!.width).toBe(794);
    const handle = model.meshes.find((m) => m.name.includes("-handle/"))!;
    expect(new Box3().setFromObject(handle).min.z).toBeGreaterThan(600);
    layer.dispose();
    model.dispose();
  });
  it("runs conservative motion inspection including a neighbouring cabinet", () => {
    const s = setup();
    s.add();
    s.api.execute({
      op: "duplicate_object",
      payload: { id: "corpus-1", newId: "other" },
    });
    const r = s.resolve();
    expect(r.external.length).toBeGreaterThan(0);
    const motion = inspectSectionDoorMotion(
      r,
      r.parts.find((p) => p.role === "door")!.id,
    );
    expect(motion.samples).toHaveLength(25);
    expect(motion.clearanceCertified).toBe(false);
  });
  it("queries a captured revision and exports physical fronts, hinges and handle", async () => {
    const s = setup();
    const id = s.add();
    const rev = s.api.getSnapshot().revision;
    const promise = s.api.resolveSectionDoors("corpus-1");
    s.set(id, { kind: "double" });
    const q = await promise;
    expect(q.ok && q.revision).toBe(rev);
    expect(q.ok && q.data.parts.filter((p) => p.role === "door").length).toBe(
      1,
    );
    const file = await exportModel(s.project(), "obj");
    const obj = await file.text();
    expect(obj).toContain(`/fronts/${id}/a`);
    expect(obj).toContain("-hinges/");
    expect(obj).toContain("-handle/");
  });
  it("retains manufacturing UV coordinates after a translated90-degree cabinet rotation", () => {
    const s = setup();
    s.add();
    const a = s.resolve();
    expect(
      s.api.execute({
        op: "set_transform",
        payload: {
          id: "corpus-1",
          position: [1000, 200, 75],
          rotationYDeg: 90,
        },
      }).ok,
    ).toBe(true);
    const b = s.resolve();
    expect(b.technology.operations.map((o) => [o.id, o.uv])).toEqual(
      a.technology.operations.map((o) => [o.id, o.uv]),
    );
    const d = b.drawings.find((d) => d.partId.includes("/fronts/"))!;
    d.worldFrame.origin.forEach((v, i) =>
      expect(v).toBeCloseTo([1532, 203, 72][i], 6),
    );
  });
  it("keeps hardware IDs independent of other front deletion or ordering", () => {
    const s = setup();
    const m = s.module("root", "shelf");
    const lower = s.add(`${m}.below`),
      upper = s.add(`${m}.above`);
    const before = s
      .resolve()
      .technology.operations.filter((o) =>
        o.hardwareId.includes(`front-${upper}-`),
      )
      .map((o) => o.id);
    s.api.execute(removeSectionDoors(s.project(), "corpus-1", lower));
    expect(
      s
        .resolve()
        .technology.operations.filter((o) =>
          o.hardwareId.includes(`front-${upper}-`),
        )
        .map((o) => o.id),
    ).toEqual(before);
  });
  it("does not reuse mutable caller results and frees depth on removing the last front", () => {
    const s = setup();
    const id = s.add();
    const mutable = structuredClone(s.project());
    const a = resolveProjectSectionDoors(mutable);
    mutable.objects[0].params.width = 1000;
    const b = resolveProjectSectionDoors(mutable);
    expect(b[0].parts.find((p) => p.role === "door")!.width).toBe(994);
    expect(a).not.toBe(b);
    s.api.execute(removeSectionDoors(s.project(), "corpus-1", id));
    expect(s.parts().find((p) => p.role === "side-left")!.width).toBe(547);
    expect(s.parts().filter((p) => p.role === "door")).toHaveLength(0);
  });
});
