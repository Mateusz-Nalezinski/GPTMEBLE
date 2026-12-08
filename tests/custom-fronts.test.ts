import { describe, it, expect } from "vitest";
import { createApi } from "../src/api";
import { studioProject } from "../src/interaction/carcass";
import {
  addInteriorModule,
  workspaceForCabinet,
  removeInteriorModule,
} from "../src/interaction/interior";
import {
  addSectionDoors,
  updateSectionDoors,
  customFrontSize,
} from "../src/interaction/section-doors";
import { generateParts, generateCutlist } from "../src/engine";
import {
  resolveSectionDoors,
  inspectSectionDoorMotion,
} from "../src/engine/cabinet/section-doors";
import { poseAssembly } from "../src/hardware/motion";
import { valueOf } from "../src/hardware/schema";
import { createModel } from "../src/render/model";
import { createEquipmentLayer } from "../src/render/equipment";
import { Box3 } from "three";
import example from "../examples/cabinet-custom-fronts.v3.json";
import Ajv2020 from "ajv/dist/2020";
import { parseSupportedProject } from "../src/domain/schema";
import { exportModel } from "../src/export/model";

function setup() {
  const api = createApi(studioProject()),
    project = () => api.getSnapshot().project;
  const module = (target: string, kind: "shelf" | "partition") => {
    const a = addInteriorModule(project(), "corpus-1", target, kind);
    expect(api.execute(a.command).ok).toBe(true);
    return a.moduleId;
  };
  const add = (
    target: string | string[] = "root",
    kind: "single" | "double" = "single",
  ) => {
    const a = addSectionDoors(project(), "corpus-1", target, kind);
    const r = api.execute(a.command);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    return a.frontId;
  };
  const set = (id: string, patch: Parameters<typeof updateSectionDoors>[3]) =>
    api.execute(updateSectionDoors(project(), "corpus-1", id, patch));
  const parts = () => generateParts(project());
  const front = (id: string) =>
    workspaceForCabinet(project(), "corpus-1").fronts.find(
      (f) => f.definition.id === id,
    )!;
  return {
    api,
    project,
    module,
    add,
    set,
    parts,
    front,
    resolve: () => resolveSectionDoors(project(), "corpus-1"),
  };
}

describe("versioned custom fronts in the shared Cabinet", () => {
  it("validates the documented multi-space inset flap through JSON Schema and the semantic API", () => {
    const parsed = parseSupportedProject(JSON.stringify(example));
    expect(parsed.ok).toBe(true);
    expect(
      new Ajv2020({ strict: false }).compile(setup().api.getSchemaV3().project)(
        example,
      ),
    ).toBe(true);
    if (!parsed.ok) throw Error();
    const api = createApi(parsed.data),
      p = api.query({ op: "get_parts" });
    expect(p.ok && p.data.find((p) => p.role === "door")).toMatchObject({
      width: 700,
      height: 800,
      position: [31, 922, 532],
    });
  });
  it("joins two selected spaces without removing their shelf or changing plate IDs", () => {
    const s = setup(),
      m = s.module("root", "shelf");
    const before = s.parts().map((p) => p.id);
    const id = s.add([`${m}.below`, `${m}.above`]);
    expect(s.front(id).bounds).toEqual({
      x: 3,
      y: 3,
      width: 794,
      height: 1794,
    });
    expect(s.front(id).definition).toMatchObject({
      frontVersion: 2,
      covers: [`${m}.above`],
    });
    expect(
      s
        .parts()
        .filter((p) => p.role !== "door")
        .map((p) => p.id),
    ).toEqual(before);
    expect(s.resolve().mounting.mounts.length).toBe(4);
  });
  it("covers only two neighbouring fields, leaving the third available", () => {
    const s = setup(),
      a = s.module("root", "shelf"),
      b = s.module(`${a}.above`, "shelf");
    const id = s.add([`${b}.below`, `${b}.above`]);
    const f = s.front(id);
    expect(f.bounds.y).toBe(901.5);
    expect(f.bounds.height).toBe(895.5);
    s.add(`${a}.below`);
    expect(s.parts().filter((p) => p.role === "door")).toHaveLength(2);
  });
  it("rejects diagonal coverage and ancestor/descendant duplicates atomically", () => {
    const s = setup(),
      a = s.module("root", "partition"),
      b = s.module(`${a}.left`, "shelf"),
      c = s.module(`${a}.right`, "shelf");
    for (const targets of [
      [`${b}.below`, `${c}.above`],
      ["root", `${b}.below`],
      ["root", "root"],
    ]) {
      const before = s.api.serializeProject(),
        rev = s.api.getSnapshot().revision;
      expect(
        s.api.execute(
          addSectionDoors(s.project(), "corpus-1", targets, "single").command,
        ).ok,
      ).toBe(false);
      expect(s.api.serializeProject()).toBe(before);
      expect(s.api.getSnapshot().revision).toBe(rev);
    }
  });
  it("rejects orphaned additional coverage when a supporting split is removed", () => {
    const s = setup(),
      m = s.module("root", "shelf");
    s.add([`${m}.below`, `${m}.above`]);
    expect(
      s.api.execute(removeInteriorModule(s.project(), "corpus-1", m)).ok,
    ).toBe(false);
  });
  it("keeps explicit custom dimensions and offsets through resizing, history and JSON", () => {
    const s = setup(),
      id = s.add();
    expect(
      s.set(id, {
        size: { offsetX: 10, offsetY: 20, width: 700, height: 1600 },
      }).ok,
    ).toBe(true);
    expect(
      s.api.execute({
        op: "update_params",
        payload: { id: "corpus-1", params: { width: 1000, height: 2000 } },
      }).ok,
    ).toBe(true);
    expect(s.front(id).bounds).toEqual({
      x: 13,
      y: 23,
      width: 700,
      height: 1600,
    });
    expect(
      generateCutlist(s.project()).find((p) => p.id.includes("/fronts/")),
    ).toMatchObject({ width: 700 });
    const saved = s.api.serializeProject();
    expect(parseSupportedProject(saved).ok).toBe(true);
    expect(createApi(s.project()).serializeProject()).toBe(saved);
    s.api.execute({ op: "undo", payload: {} });
    expect(s.front(id).bounds.width).toBe(700);
    s.api.execute({ op: "undo", payload: {} });
    expect(s.front(id).bounds.width).toBe(794);
    s.api.execute({ op: "redo", payload: {} });
    expect(s.front(id).bounds.width).toBe(700);
  });
  it("resizes the west/south edges with the opposite edges fixed and supports reset", () => {
    const s = setup(),
      id = s.add(),
      f = s.front(id);
    expect(s.set(id, { size: customFrontSize(f, "sw", 50, 100) }).ok).toBe(
      true,
    );
    expect(s.front(id).bounds).toEqual({
      x: 53,
      y: 103,
      width: 744,
      height: 1694,
    });
    expect(s.set(id, { size: undefined }).ok).toBe(true);
    expect(s.front(id).bounds).toEqual(f.bounds);
  });
  it("rejects custom overlaps/outside bounds and invalid dimensions without committing", () => {
    const s = setup(),
      m = s.module("root", "partition"),
      id = s.add(`${m}.left`);
    s.add(`${m}.right`);
    const before = s.api.serializeProject();
    expect(
      s.set(id, { size: { offsetX: 0, offsetY: 0, width: 500, height: 1794 } })
        .ok,
    ).toBe(false);
    expect(
      s.set(id, { size: { offsetX: -4, offsetY: 0, width: 300, height: 1794 } })
        .ok,
    ).toBe(false);
    expect(() =>
      s.set(id, { size: { offsetX: 0, offsetY: 0, width: -1, height: 1794 } }),
    ).toThrow();
    expect(s.api.serializeProject()).toBe(before);
  });
  it("splits a custom double front equally and retains first panel ID", () => {
    const s = setup(),
      id = s.add();
    const first = s.front(id).panels[0].id;
    expect(
      s.set(id, {
        kind: "double",
        size: { offsetX: 10, offsetY: 10, width: 700, height: 1500 },
      }).ok,
    ).toBe(true);
    expect(s.front(id).panels.map((p) => p.width)).toEqual([348.5, 348.5]);
    expect(s.front(id).panels[0].id).toBe(first);
    expect(s.front(id).panels[1].x).toBe(364.5);
  });
  it("fits an inset front flush with the full-depth body and sets interior plates back", () => {
    const s = setup();
    s.module("root", "shelf");
    const id = s.add();
    expect(s.set(id, { fit: "inset" }).ok).toBe(true);
    const f = s.parts().find((p) => p.role === "door")!;
    expect(f.position).toEqual([21, 21, 532]);
    expect([f.width, f.height]).toEqual([758, 1758]);
    expect(s.parts().find((p) => p.role === "side-left")!.width).toBe(547);
    const shelf = s.parts().find((p) => p.role === "shelf")!;
    expect(shelf.position[2] + shelf.size[2]).toBe(f.position[2]);
    expect(
      s.resolve().requirements.find((r) => r.role === "hinges"),
    ).toMatchObject({ status: "incompatible" });
    expect(
      s.resolve().technology.operations.some((o) => o.kind === "cup"),
    ).toBe(false);
    expect(
      s.resolve().drawings.find((d) => d.partId === f.id)!.machiningReady,
    ).toBe(false);
    expect(s.project().objects[0].params).toMatchObject({ depth: 550 });
  });
  it("resolves mixed front Z and brings their shared divider to the body face", () => {
    const s = setup(),
      m = s.module("root", "partition"),
      a = s.add(`${m}.left`),
      b = s.add(`${m}.right`);
    expect(s.set(a, { fit: "inset" }).ok).toBe(true);
    expect(s.front(a).panels[0].z).toBe(514);
    expect(s.front(b).panels[0].z).toBe(532);
    const divider = s.parts().find((p) => p.role === "partition")!;
    expect(divider.position[2] + divider.size[2]).toBe(532);
    expect(s.parts().find((p) => p.role === "side-left")!.width).toBe(529);
  });
  it("keeps inset custom bounds inside its opening and rejects an impossible depth", () => {
    const s = setup(),
      id = s.add();
    s.set(id, { fit: "inset" });
    expect(
      s.set(id, { size: { offsetX: -4, offsetY: 0, width: 758, height: 1758 } })
        .ok,
    ).toBe(false);
    expect(
      s.api.execute({
        op: "update_params",
        payload: { id: "corpus-1", params: { depth: 20 } },
      }).ok,
    ).toBe(false);
  });
  for (const hand of ["up", "down"] as const)
    it(`animates ${hand} around X with a moving handle and truthful hinge requirement`, async () => {
      const s = setup(),
        id = s.add();
      expect(s.set(id, { hand }).ok).toBe(true);
      const r = s.resolve(),
        f = r.parts.find((p) => p.role === "door")!,
        scene = r.technology.scene;
      expect(f.hinge!.axis).toBe("x");
      expect(r.technology.readiness.mechanics).toBe(false);
      expect(scene.productionReady).toBe(false);
      expect(
        r.technology.diagnostics.some(
          (d) => d.code === "CONCEPTUAL_FRONT_MOTION",
        ),
      ).toBe(true);
      expect(scene.plan.intents.some((i) => i.kind === "hinge")).toBe(false);
      expect(r.requirements.find((q) => q.role === "hinges")?.status).toBe(
        "incompatible",
      );
      const handleIntent = scene.plan.intents.find((i) => i.kind === "handle")!;
      expect(handleIntent).toMatchObject({
        orientation: "horizontal",
        center: [397, hand === "up" ? 30 : 1764],
      });
      const m = scene.motions.find((m) => m.partIds.includes(f.id))!;
      expect(m).toMatchObject({
        axis: "x",
        conceptual: true,
        approximate: true,
      });
      const pose = poseAssembly(scene, { [m.id]: 1 });
      const c = pose.colliders.find((c) => c.id === f.id)!;
      expect(c.frame.origin[2]).toBeCloseTo(hand === "up" ? 2344 : 550);
      const model = createModel(s.project()),
        layer = createEquipmentLayer(model, [r]);
      model.setAngles({ "corpus-1": 90 });
      layer.setAngles({ "corpus-1": 90 });
      model.root.updateMatrixWorld(true);
      const bounds = new Box3().setFromObject(model.partMeshes.get(f.id)!);
      expect(bounds.max.z).toBeGreaterThan(2.3);
      expect(bounds.max.y - bounds.min.y).toBeCloseTo(0.018);
      const visual = scene.visual.find((v) => v.ownerId.endsWith("-handle"))!;
      expect(visual.motionId).toBe(m.id);
      expect(inspectSectionDoorMotion(r, f.id)).toMatchObject({
        clearanceCertified: false,
        realMechanism: "unknown",
      });
      const obj = await exportModel(s.project(), "obj", { "corpus-1": 90 });
      expect(await obj.text()).toContain(f.id);
      layer.dispose();
      model.dispose();
    });
  it("preserves incompatible manual hinges after changing to inset or a flap", () => {
    const s = setup(),
      id = s.add();
    const hinges = {
      mode: "manual" as const,
      product: { manufacturer: "GTV", sku: "ZM-FCHC090BEO", version: 1 },
    };
    expect(s.set(id, { hinges, hand: "up" }).ok).toBe(true);
    expect(s.front(id).definition.hinges).toEqual(hinges);
    expect(
      s.resolve().requirements.find((q) => q.role === "hinges")?.status,
    ).toBe("incompatible");
    expect(s.set(id, { kind: "double" }).ok).toBe(false);
  });
  it("requires the new version marker for new imported intent, keeping old defaults unchanged", () => {
    const s = setup(),
      id = s.add();
    const p = structuredClone(s.project());
    if (p.schemaVersion !== 3 || p.layouts[0].layoutVersion !== 3)
      throw Error();
    expect(p.layouts[0].fronts[0].frontVersion).toBeUndefined();
    p.layouts[0].fronts[0].fit = "inset";
    expect(parseSupportedProject(JSON.stringify(p)).ok).toBe(false);
    p.layouts[0].fronts[0].frontVersion = 2;
    expect(parseSupportedProject(JSON.stringify(p)).ok).toBe(true);
    expect(s.front(id).bounds.width).toBe(794);
  });
  it("never qualifies a conceptual motion merely because every SKU is explicitly disabled", () => {
    const s = setup(),
      id = s.add();
    expect(
      s.set(id, {
        hand: "down",
        hinges: { mode: "none" },
        handle: { mode: "none" },
      }).ok,
    ).toBe(true);
    const r = s.resolve();
    expect(r.technology.scene.plan.intents).toHaveLength(0);
    expect(r.technology.readiness.mechanics).toBe(false);
    expect(r.technology.scene.productionReady).toBe(false);
    expect(
      r.technology.diagnostics.some(
        (d) => d.code === "CONCEPTUAL_FRONT_MOTION",
      ),
    ).toBe(true);
    expect(r.productionReady).toBe(false);
  });
  it("uses actual inset handle bores on the front and preserves unknown diameters", () => {
    const s = setup(),
      id = s.add();
    s.set(id, { fit: "inset", hand: "down" });
    const r = s.resolve(),
      f = s.front(id).panels[0];
    const ops = r.technology.operations.filter((o) => o.partId === f.id);
    expect(ops).toHaveLength(2);
    expect(
      ops.every((o) => o.sources.includes("workshop-section-fronts-v2")),
    ).toBe(true);
    expect(ops.map((o) => valueOf(o.uv))).toEqual([
      [315, 1728],
      [443, 1728],
    ]);
    expect(ops.every((o) => o.diameter.state === "unknown")).toBe(true);
  });
  for (const boundaryKind of ["partition", "shelf"] as const)
    it(`extends the ${boundaryKind} around an inset front but keeps covered and unrelated modules recessed`, () => {
      const s = setup(),
        boundary = s.module("root", boundaryKind),
        selected = `${boundary}.${boundaryKind === "partition" ? "left" : "below"}`,
        other = `${boundary}.${boundaryKind === "partition" ? "right" : "above"}`,
        inside = s.module(
          selected,
          boundaryKind === "partition" ? "shelf" : "partition",
        ),
        unrelated = s.module(
          other,
          boundaryKind === "partition" ? "shelf" : "partition",
        ),
        f = s.add(selected);
      expect(s.set(f, { fit: "inset" }).ok).toBe(true);
      const end = (id: string) => {
        const p = s.parts().find((p) => p.id === `corpus-1/interior/${id}`)!;
        return p.position[2] + p.size[2];
      };
      expect(end(boundary)).toBe(550);
      expect(end(inside)).toBe(532);
      expect(end(unrelated)).toBe(532);
      const side = s.parts().find((p) => p.role === "side-left")!;
      expect(end(boundary)).toBe(side.position[2] + side.size[2]);
    });
  it("keeps plates behind a multi-space inset front clear while extending its surrounding shelf", () => {
    const s = setup(),
      shelf = s.module("root", "shelf"),
      divider = s.module(`${shelf}.above`, "partition"),
      f = s.add([`${divider}.left`, `${divider}.right`]);
    expect(s.set(f, { fit: "inset" }).ok).toBe(true);
    const parts = s.parts(),
      surrounding = parts.find((p) => p.id.endsWith(`/interior/${shelf}`))!,
      covered = parts.find((p) => p.id.endsWith(`/interior/${divider}`))!;
    expect(surrounding.position[2] + surrounding.size[2]).toBe(550);
    expect(covered.position[2] + covered.size[2]).toBe(s.front(f).panels[0].z);
  });
  it("recalculates the support perimeter after custom resize and restores it through history and import", () => {
    const s = setup(),
      divider = s.module("root", "partition"),
      f = s.add(`${divider}.left`);
    s.set(f, { fit: "inset" });
    const id = `corpus-1/interior/${divider}`,
      end = () => {
        const p = s.parts().find((p) => p.id === id)!;
        return p.position[2] + p.size[2];
      };
    expect(end()).toBe(550);
    expect(
      s.set(f, { size: { offsetX: 20, offsetY: 20, width: 300, height: 1600 } })
        .ok,
    ).toBe(true);
    expect(end()).toBe(532);
    s.api.execute({ op: "undo", payload: {} });
    expect(end()).toBe(550);
    const restored = createApi(JSON.parse(s.api.serializeProject()));
    const row = generateCutlist(restored.getSnapshot().project).find(
      (p) => p.id === id,
    )!;
    expect(row.width).toBe(547);
    const model = createModel(restored.getSnapshot().project);
    model.root.updateMatrixWorld(true);
    const bounds = new Box3().setFromObject(model.partMeshes.get(id)!);
    expect(bounds.max.z).toBeCloseTo(0.55);
    model.dispose();
  });
  it("recalculates support depths, cutlists and drilling drawings from resized real plates", () => {
    const s = setup(),
      divider = s.module("root", "partition"),
      shelf = s.module(`${divider}.left`, "shelf"),
      f = s.add(`${divider}.left`);
    s.set(f, { fit: "inset" });
    s.add(`${divider}.right`);
    const change = {
      op: "update_params" as const,
      payload: { id: "corpus-1", params: { depth: 650, thickness: 20 } },
    };
    const saved = s.api.serializeProject();
    expect(s.api.preview(change).ok).toBe(true);
    expect(s.api.serializeProject()).toBe(saved);
    expect(s.api.execute(change).ok).toBe(true);
    const r = s.resolve(),
      id = `corpus-1/interior/${divider}`,
      boundary = r.parts.find((p) => p.id === id)!,
      behind = r.parts.find((p) => p.id.endsWith(`/interior/${shelf}`))!;
    expect(boundary.position[2] + boundary.size[2]).toBe(630);
    expect(behind.position[2] + behind.size[2]).toBe(610);
    expect(r.drawings.find((d) => d.partId === id)!.width).toBe(627);
    expect(generateCutlist(s.project()).find((p) => p.id === id)!.width).toBe(
      627,
    );
    expect(r.mounting.connections.some((c) => c.moduleId === divider)).toBe(
      true,
    );
  });
});
