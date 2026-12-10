import { describe, it, expect } from "vitest";
import { createApi } from "../src/api";
import { studioProject } from "../src/interaction/carcass";
import {
  addFrontAssembly,
  updateSectionDoors,
} from "../src/interaction/section-doors";
import {
  addInteriorModule,
  workspaceForCabinet,
} from "../src/interaction/interior";
import { generateParts, generateCutlist } from "../src/engine";
import { resolveSectionDoors } from "../src/engine/cabinet/section-doors";
import { motionTransform, poseAssembly } from "../src/hardware/motion";
import { point } from "../src/hardware/math";
import { createModel } from "../src/render/model";
import { createEquipmentLayer } from "../src/render/equipment";
import { Box3 } from "three";
function setup(variant: Parameters<typeof addFrontAssembly>[3] = "fold-up") {
  const api = createApi(studioProject()),
    project = () => api.getSnapshot().project;
  api.execute({
    op: "update_params",
    payload: {
      id: "corpus-1",
      params: { height: 700, width: 600, depth: 350 },
    },
  });
  const a = addFrontAssembly(project(), "corpus-1", "root", variant);
  expect(api.execute(a.command).ok).toBe(true);
  const front = () => workspaceForCabinet(project(), "corpus-1").fronts[0];
  const set = (p: Parameters<typeof updateSectionDoors>[3]) =>
    api.execute(updateSectionDoors(project(), "corpus-1", a.frontId, p));
  const parts = () => generateParts(project());
  return {
    api,
    project,
    front,
    set,
    parts,
    id: `corpus-1/fronts/${a.frontId}`,
    resolve: () => resolveSectionDoors(project(), "corpus-1"),
  };
}
describe("explicit FrontAssembly v3 through one Cabinet pipeline", () => {
  it("generates two real horizontal panels and stable cutlist IDs for a folding assembly", () => {
    const s = setup();
    const f = s.front();
    expect(f.panels.map((p) => [p.width, p.height, p.y])).toEqual([
      [594, 345.5, 351.5],
      [594, 345.5, 3],
    ]);
    expect(f.panels.map((p) => p.id)).toEqual([s.id + "/a", s.id + "/b"]);
    expect(
      generateCutlist(s.project()).filter((p) => p.role === "door"),
    ).toHaveLength(2);
  });
  it("preserves rigid panels and the moving centre axis over the whole conceptual fold", () => {
    const s = setup(),
      r = s.resolve(),
      graph = r.technology.scene.motions,
      upper = graph.find((m) => m.partIds.includes(s.id + "/a"))!,
      lower = graph.find((m) => m.partIds.includes(s.id + "/b"))!;
    expect(lower.parentId).toBe(upper.id);
    for (let i = 0; i <= 40; i++) {
      const state = Object.fromEntries(graph.map((m) => [m.id, i / 40]));
      const a = point(motionTransform(graph, upper.id, state), lower.pivot),
        b = point(motionTransform(graph, lower.id, state), lower.pivot);
      expect(Math.hypot(...a.map((v, k) => v - b[k]))).toBeLessThan(1e-8);
      const posed = poseAssembly(r.technology.scene, state);
      expect(posed.colliders.find((p) => p.id === s.id + "/a")!.size).toEqual([
        594, 345.5, 18,
      ]);
    }
    expect(r.technology.scene.productionReady).toBe(false);
  });
  it("uses identical frames in actual Three meshes and the equipment/collision scene", () => {
    const s = setup(),
      r = s.resolve(),
      model = createModel(s.project()),
      layer = createEquipmentLayer(model, [r]);
    const angles = { [s.id]: 45 };
    model.setAngles(angles);
    layer.setAngles(angles);
    model.root.updateMatrixWorld(true);
    const state = Object.fromEntries(
      r.technology.scene.motions.map((m) => [m.id, 0.5]),
    );
    const pose = poseAssembly(r.technology.scene, state);
    for (const p of s.parts().filter((p) => p.role === "door")) {
      const c = pose.colliders.find((c) => c.id === p.id)!;
      const expected = point(
        c.frame,
        p.size.map((v) => v / 2) as [number, number, number],
      );
      const box = new Box3().setFromObject(model.partMeshes.get(p.id)!);
      const center = box.getCenter(box.min.clone());
      expect(center.toArray().map((v) => v * 1000)).toEqual(
        expected.map((v) => expect.closeTo(v, 5)),
      );
    }
    layer.dispose();
    model.dispose();
  });
  it("reserves actual front thickness separately from the carcass and preserves the mixed support rule", () => {
    const s = setup("left");
    expect(s.set({ thickness: 24 }).ok).toBe(true);
    expect(s.parts().find((p) => p.role === "side-left")!.width).toBe(323);
    expect(s.parts().find((p) => p.role === "door")!.size[2]).toBe(24);
    expect(s.parts().find((p) => p.role === "door")!.position[2]).toBe(326);
    expect(s.set({ fit: "inset" }).ok).toBe(true);
    expect(s.front().definition.frontVersion).toBe(3);
    expect(s.parts().find((p) => p.role === "side-left")!.width).toBe(347);
    expect(s.front().panels[0].z).toBe(326);
  });
  it("supports unequal panels, per-edge gaps and individual material/thickness without changing IDs", () => {
    const s = setup(),
      ids = s.front().panels.map((p) => p.id);
    expect(
      s.set({
        division: 0.6,
        gaps: { left: 2, right: 4, top: 5, bottom: 1, between: 4 },
        panelOverrides: {
          a: { thickness: 22 },
          b: { thickness: 16, materialId: "white" },
        },
      }).ok,
    ).toBe(true);
    expect(s.front().panels.map((p) => p.id)).toEqual(ids);
    expect(s.front().bounds).toEqual({ x: 2, y: 1, width: 594, height: 694 });
    expect(s.front().panels.map((p) => p.height)).toEqual([414, 276]);
    expect(s.front().panels.map((p) => p.thickness)).toEqual([22, 16]);
  });
  it("opens double leaves independently and resets overrides when opening the whole cabinet", () => {
    const s = setup("double"),
      revision = s.api.getSnapshot().revision;
    expect(s.api.setFrontOpening(s.id + "/a", 1).ok).toBe(true);
    expect(s.api.getSnapshot().doorAngles).toEqual({ [s.id + "/a"]: 90 });
    const model = createModel(s.project());
    model.setAngles(s.api.getSnapshot().doorAngles);
    model.root.updateMatrixWorld(true);
    const left = new Box3().setFromObject(model.partMeshes.get(s.id + "/a")!),
      right = new Box3().setFromObject(model.partMeshes.get(s.id + "/b")!);
    expect(left.max.z).toBeGreaterThan(0.6);
    expect(right.max.z).toBeCloseTo(0.35);
    expect(s.api.getSnapshot().revision).toBe(revision);
    s.api.execute({
      op: "set_door_angle",
      payload: { id: "corpus-1", angle: 0 },
    });
    expect(s.api.getSnapshot().doorAngles).toEqual({ "corpus-1": 0 });
    model.dispose();
  });
  it("keeps folding members coupled even if the second panel is addressed", () => {
    const s = setup();
    expect(s.api.setFrontOpening(s.id + "/b", 0.5).ok).toBe(true);
    expect(s.api.getSnapshot().doorAngles).toEqual({ [s.id]: 45 });
    expect(s.api.setFrontOpening(s.id, NaN).ok).toBe(false);
  });
  it("distinguishes parallel lift, up-over trajectory and a fixed front", () => {
    const parallel = setup("parallel-up"),
      model = createModel(parallel.project());
    model.setAngles({ [parallel.id + "/a"]: 90 });
    model.root.updateMatrixWorld(true);
    const b = new Box3().setFromObject(
      model.partMeshes.get(parallel.id + "/a")!,
    );
    expect(b.min.y).toBeGreaterThan(0.69);
    expect(b.max.z - b.min.z).toBeCloseTo(0.018);
    model.dispose();
    const over = setup("up-over");
    expect(over.resolve().technology.scene.motions[0].trajectory?.kind).toBe(
      "over",
    );
    const fixed = setup("fixed");
    expect(fixed.resolve().technology.scene.motions).toHaveLength(0);
    expect(fixed.parts().find((p) => p.role === "door")!.hinge).toBeUndefined();
    expect(fixed.api.setFrontOpening(fixed.id, 1).ok).toBe(false);
    expect(fixed.resolve().frontAssemblies[0].missing).toContain(
      "FIXED_MOUNTS_REQUIRED",
    );
  });
  it("never invents density or accessory mass, and reports user mass separately from load approval", () => {
    const s = setup();
    expect(s.resolve().frontAssemblies[0].mass.kg).toBeNull();
    expect(s.set({ densityKgM3: 700 }).ok).toBe(true);
    expect(s.resolve().frontAssemblies[0].mass.kg).toBeNull();
    s.set({ accessoryMassKg: 0.2 });
    const a = s.resolve().frontAssemblies[0];
    expect(a.mass.kg).toBeCloseTo((594 * 691 * 18 * 700) / 1e9 + 0.2);
    expect(a.readiness.production).toBe(false);
    s.set({ massKg: 8 });
    expect(s.resolve().frontAssemblies[0].mass).toEqual({
      kg: 8,
      status: "user-input",
    });
  });
  it("uses real custom handle hole positions and moves them with the lower member", () => {
    const s = setup();
    expect(
      s.set({ handlePlacement: { x: 200, y: 40, orientation: "horizontal" } })
        .ok,
    ).toBe(true);
    const r = s.resolve(),
      handles = r.technology.scene.plan.intents.filter(
        (i) => i.kind === "handle",
      );
    expect(handles).toHaveLength(1);
    expect(handles[0]).toMatchObject({
      partId: s.id + "/b",
      center: [200, 40],
    });
    expect(
      r.technology.operations.filter((o) => o.partId === s.id + "/b" && o.hardwareId.includes("-handle")),
    ).toHaveLength(2);
    expect(
      r.technology.scene.visual
        .filter((v) => v.ownerId.includes("-handle"))
        .every(
          (v) =>
            v.motionId ===
            r.technology.scene.motions.find((m) =>
              m.partIds.includes(s.id + "/b"),
            )?.id,
        ),
    ).toBe(true);
  });
  it("keeps explicit versions, atomic validation, history and JSON portability", () => {
    const s = setup(),
      saved = s.api.serializeProject();
    s.set({ division: 0.65 });
    expect(s.front().panels[0].id).toBe(s.id + "/a");
    s.api.execute({ op: "undo", payload: {} });
    expect(s.api.serializeProject()).toBe(saved);
    expect(createApi(JSON.parse(saved)).serializeProject()).toBe(saved);
    const p = structuredClone(s.project());
    if (p.schemaVersion !== 3 || p.layouts[0].layoutVersion !== 3)
      throw Error();
    p.layouts[0].fronts[0].frontVersion = 2;
    expect(s.api.importText(JSON.stringify(p)).ok).toBe(false);
    expect(s.api.serializeProject()).toBe(saved);
  });
  it("retains interior plates behind a folding inset front and includes both door drawings", () => {
    const api = createApi(studioProject());
    const m = addInteriorModule(
      api.getSnapshot().project,
      "corpus-1",
      "root",
      "shelf",
    );
    api.execute(m.command);
    const a = addFrontAssembly(
      api.getSnapshot().project,
      "corpus-1",
      "root",
      "fold-up",
    );
    api.execute(a.command);
    api.execute(
      updateSectionDoors(api.getSnapshot().project, "corpus-1", a.frontId, {
        fit: "inset",
        thickness: 22,
      }),
    );
    const r = resolveSectionDoors(api.getSnapshot().project, "corpus-1"),
      door = r.parts.find((p) => p.role === "door")!,
      shelf = r.parts.find((p) => p.role === "shelf")!;
    expect(shelf.position[2] + shelf.size[2]).toBe(door.position[2]);
    expect(
      r.drawings.filter((d) => d.partId.includes("/fronts/")),
    ).toHaveLength(2);
  });
});
