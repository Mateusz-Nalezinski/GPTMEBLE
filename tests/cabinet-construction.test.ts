import { describe, expect, it } from "vitest";
import { createApi } from "../src/api";
import { generateParts, generateCutlist } from "../src/engine";
import {
  resolveProjectEquipment,
  coreEquipmentCatalogue,
  equipmentCatalogue,
} from "../src/engine/cabinet/equipment";
import {
  selectEquipment,
  type SelectionTrace,
} from "../src/engine/cabinet/equipment-selection";
import { loadCatalogue } from "../src/hardware/catalogue/library";
import { gtvCoreCatalogueInput } from "../src/hardware/catalogue/gtv-core";
import { buildSheetDrawing } from "../src/hardware/technology/drawing";
import { valueOf } from "../src/hardware/schema";
import { poseAssembly } from "../src/hardware/motion";
import {
  createQuickStart,
  coreEquipmentProjectExamples,
} from "../src/ai/equipment-contract";

const product = (sku: string, version = 1) => ({
  manufacturer: "GTV",
  sku,
  version,
});
const input = () => ({
  schemaVersion: 2,
  objects: [
    {
      id: "cab",
      type: "cabinet.basic",
      params: {
        width: 600,
        height: 720,
        depth: 560,
        shelfCount: 1,
        doorCount: 1,
      },
    },
  ],
  equipment: [
    {
      cabinetId: "cab",
      policy: "cabinet-core@1",
      catalogueVersion: "2.1.0",
      shelves: { kind: "adjustable" },
      carcass: { system: "confirmat" },
    },
  ],
});
const resolved = (api: ReturnType<typeof createApi>) =>
  resolveProjectEquipment(api.getSnapshot().project)[0];
describe("cabinet-core@1 — same parts, new construction intents", () => {
  it("generates a short consumer prompt with valid intent examples from actual definitions", () => {
    const guide = createQuickStart();
    expect(guide.length).toBeLessThan(5000);
    const example = JSON.parse(guide.match(/```json\s+([\s\S]*?)```/)![1]);
    const api = createApi(example);
    expect(api.getSnapshot().project.objects[0].params).toMatchObject({
      thickness: 18,
      gap: 3,
    });
    for (const project of coreEquipmentProjectExamples)
      expect(
        resolved(createApi(project)).requirements.some(
          (r) => r.role === "hinges" && r.status === "resolved",
        ),
      ).toBe(true);
  });
  it("solves real NF15 on T18/gap3 with FCHC090 H0 K4, no furniture adjustment", () => {
    const api = createApi(input()),
      r = resolved(api);
    expect(api.getSnapshot().project.objects[0].params).toMatchObject({
      thickness: 18,
      gap: 3,
    });
    expect(
      r.technology.plan.legacyIntents.find((i) => i.kind === "hinge")?.product
        .sku,
    ).toBe("ZM-FCHC090BEO");
    const cups = r.technology.operations.filter((o) => o.kind === "cup");
    expect(cups).toHaveLength(2);
    expect(valueOf(cups[0].uv)).toEqual([21.5, 100]);
    expect(valueOf(cups[0].depth)).toBe(12);
    const plate = r.technology.operations.filter(
      (o) => o.partId === "cab/side-left/0" && o.hardwareId.includes("hinges"),
    );
    expect(plate.slice(0, 2).map((o) => valueOf(o.uv))).toEqual([
      [502, 87],
      [502, 119],
    ]);
    expect(r.parts).toEqual(generateParts(api.getSnapshot().project));
    expect(r.productionReady).toBe(false);
  });
  it("keeps pinned catalogue2.0.0, policies and old NF15 failure unchanged", () => {
    expect(equipmentCatalogue().data.products).toHaveLength(95);
    expect(coreEquipmentCatalogue().data.products).toHaveLength(97);
    const old = input();
    old.equipment = [{ cabinetId: "cab" }] as typeof old.equipment;
    expect(
      resolved(createApi(old)).requirements.find((r) => r.role === "hinges")
        ?.status,
    ).toBe("incompatible");
    for (const p of equipmentCatalogue().data.products)
      expect(coreEquipmentCatalogue().get(p).product).toEqual(p);
  });
  it("makes 4 supports, a 32mm grid and 20 holes on real sides, never 20 supports", () => {
    const r = resolved(createApi(input()));
    const rows = r.technology.plan.mounts.filter((i) => i.kind === "row");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({
      pitch: 32,
      count: 5,
      occupiedRows: [2],
      face: "B",
    });
    expect(rows[1]).toMatchObject({ face: "A" });
    expect(
      r.billOfMaterials.hardware.find((h) => h.product.sku === "MR-TDL011-01")
        ?.instances,
    ).toBe(4);
    const holes = r.technology.operations.filter((o) =>
      o.hardwareId.startsWith("shelf-"),
    );
    expect(holes).toHaveLength(20);
    expect(
      holes.every(
        (o) => o.diameter.state === "unknown" && o.depth.state === "unknown",
      ),
    ).toBe(true);
    const shelf = r.parts.find((p) => p.role === "shelf")!;
    expect(shelf.width).toBe(562);
    expect(shelf.position[0]).toBe(19);
    expect(
      r.technology.scene.visual.filter((v) => v.ownerId.startsWith("shelf-")),
    ).toHaveLength(4);
    expect(r.technology.staticCollision.clearanceCertified).not.toBe(true);
  });
  it("coordinates confirmat bores on both plates and reports missing production dimensions", () => {
    const api = createApi(input()),
      r = resolved(api);
    const joints = r.technology.plan.mounts.filter((m) => m.kind === "joint");
    expect(joints).toHaveLength(4);
    expect(
      r.billOfMaterials.hardware.find((h) => h.product.sku.startsWith("WK-CF"))
        ?.instances,
    ).toBe(8);
    const ops = r.technology.operations.filter((o) =>
      o.hardwareId.startsWith("joint-"),
    );
    expect(ops).toHaveLength(16);
    expect(new Set(ops.map((o) => o.partId))).toEqual(
      new Set([
        "cab/top/0",
        "cab/bottom/0",
        "cab/side-left/0",
        "cab/side-right/0",
      ]),
    );
    expect(ops.every((o) => o.uv.state === "known")).toBe(true);
    expect(ops.some((o) => o.diameter.state === "unknown")).toBe(true);
    expect(
      generateCutlist(api.getSnapshot().project).find((p) => p.role === "shelf")
        ?.width,
    ).toBe(562);
    const drawing = buildSheetDrawing(
      r.parts.find((p) => p.role === "top")!,
      r.technology.operations,
      r.technology.scene.world,
    );
    expect(drawing.operations).toHaveLength(4);
  });
  it("fixed shelf uses same joint system; changing dimensions preserves IDs and undo restores all geometry", () => {
    const data = input();
    data.equipment[0].shelves.kind = "fixed";
    const api = createApi(data),
      before = resolved(api);
    expect(
      before.technology.plan.mounts.filter((m) => m.kind === "joint"),
    ).toHaveLength(6);
    expect(before.parts.find((p) => p.role === "shelf")?.width).toBe(564);
    expect(
      api.execute({
        op: "update_params",
        payload: { id: "cab", params: { width: 800, height: 820 } },
      }).ok,
    ).toBe(true);
    const after = resolved(api);
    expect(after.parts.map((p) => p.id)).toEqual(before.parts.map((p) => p.id));
    expect(after.technology.operations.map((o) => o.id)).toEqual(
      before.technology.operations.map((o) => o.id),
    );
    expect(after.parts.find((p) => p.role === "shelf")?.width).toBe(764);
    expect(api.execute({ op: "undo", payload: {} }).ok).toBe(true);
    expect(resolved(api)).toEqual(before);
    expect(api.execute({ op: "redo", payload: {} }).ok).toBe(true);
    expect(resolved(api)).toEqual(after);
  });
  it("does not replace incompatible manual hinges or unknown support datums", () => {
    const data = input();
    Object.assign(data.equipment[0], {
      doors: {
        hinges: { mode: "manual", product: product("ZM-DCHCB09-3DBEO") },
      },
      shelves: {
        kind: "adjustable",
        support: { mode: "manual", product: product("MR-TDL011-01") },
      },
    });
    const r = resolved(createApi(data));
    expect(
      r.requirements.filter((n) => n.status === "incompatible").length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      r.billOfMaterials.hardware.some((h) => h.product.sku === "ZM-FCHC090BEO"),
    ).toBe(false);
    expect(r.equipment.shelves?.support).toMatchObject({
      mode: "manual",
      product: product("MR-TDL011-01"),
    });
  });
  it("ranks independently of catalogue order and respects compatible preferences", () => {
    const a = gtvCoreCatalogueInput(),
      b = structuredClone(a);
    b.products.reverse();
    const trace: SelectionTrace[] = [],
      trace2: SelectionTrace[] = [];
    const choice = {
      mode: "auto" as const,
      preferred: [product("UZ-G1-128-05")],
    };
    const selected = selectEquipment(
      loadCatalogue(a),
      choice,
      "handle.bar",
      () => {},
      "test",
      trace,
    );
    const reversed = selectEquipment(
      loadCatalogue(b),
      choice,
      "handle.bar",
      () => {},
      "test",
      trace2,
    );
    expect(selected?.product.sku).toBe("UZ-G1-128-05");
    expect(selected?.product).toEqual(reversed?.product);
    expect(trace).toEqual(trace2);
    expect(trace[0].candidates[0].reason).toContain("kompletności");
  });
  it.each(["dowel", "cam"])(
    "keeps %s limitations explicit without guessing bores",
    (system) => {
      const data = input();
      data.equipment[0].carcass.system = system;
      const r = resolved(createApi(data));
      expect(
        r.technology.plan.mounts.filter((m) => m.kind === "joint"),
      ).toHaveLength(4);
      expect(
        r.technology.operations.some(
          (o) => o.diameter.state === "unknown" || o.uv.state === "unknown",
        ),
      ).toBe(true);
      expect(r.productionReady).toBe(false);
    },
  );
  it("keeps motion and drilling independent, with range boundaries from the new card", () => {
    const r = resolved(createApi(input())),
      before = structuredClone(r.technology.operations);
    expect(r.technology.scene.motions[0].max).toBe(96);
    poseAssembly(r.technology.scene, { [r.technology.scene.motions[0].id]: 1 });
    expect(r.technology.operations).toEqual(before);
  });
  it("previews equipment changes without mutation, includes cutlist consequences and commits one undo step", async () => {
    const data = input();
    data.equipment[0].shelves.kind = "fixed";
    const api = createApi(data),
      json = api.serializeProject(),
      snapshot = api.getSnapshot();
    const next = structuredClone(
      snapshot.project.schemaVersion === 2
        ? snapshot.project.equipment[0]
        : null,
    )!;
    next.shelves!.kind = "adjustable";
    const preview = await api.previewEquipment(next);
    expect(preview.ok).toBe(true);
    if (!preview.ok) throw Error();
    expect(preview.data.changedParts).toEqual(["cab/shelf/0"]);
    expect(
      preview.data.after.find((p) => p.product.sku === "MR-TDL011-01")
        ?.instances,
    ).toBe(4);
    expect(api.serializeProject()).toBe(json);
    expect(api.getSnapshot()).toBe(snapshot);
    expect(
      api.execute({
        op: "set_cabinet_equipment",
        payload: preview.data.equipment,
      }).ok,
    ).toBe(true);
    expect(resolved(api).parts.find((p) => p.role === "shelf")?.width).toBe(
      562,
    );
    api.execute({ op: "undo", payload: {} });
    expect(api.serializeProject()).toBe(json);
  });
  it("does not silently accept new construction fields under the archived policy", () => {
    const data = input();
    data.equipment[0].policy = "basic-door@1";
    data.equipment[0].catalogueVersion = "2.0.0";
    expect(() => createApi(data)).toThrow();
  });
  it("flags shelf grid close to hinge mounting instead of certifying clearance", () => {
    const data = input();
    Object.assign(data.equipment[0], { doors: { hingeCount: 3 } });
    const r = resolved(createApi(data));
    expect(r.constructionConflicts.length).toBeGreaterThan(0);
    expect(r.constructionConflicts.every((c) => c.status === "unknown")).toBe(
      true,
    );
  });
});
