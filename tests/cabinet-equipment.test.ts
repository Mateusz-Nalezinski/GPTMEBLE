import { describe, expect, it } from "vitest";
import Ajv2020 from "ajv/dist/2020";
import { createApi } from "../src/api";
import {
  parseSupportedProject,
  projectSchema,
  type Project,
} from "../src/domain/schema";
import {
  cabinetEquipmentSchema,
  resolveDoorSettings,
} from "../src/domain/equipment";
import { generateCutlist, generateParts } from "../src/engine";
import {
  componentForPart,
  resolveProjectEquipment,
} from "../src/engine/cabinet/equipment";
import {
  equipmentProjectExample,
  getEquipmentContract,
  createEquipmentInstructions,
} from "../src/ai/equipment-contract";
import {
  buildSheetDrawing,
  renderSheetSvg,
} from "../src/hardware/technology/drawing";
import { poseAssembly } from "../src/hardware/motion";
import { createModel } from "../src/render/model";
import { createEquipmentLayer } from "../src/render/equipment";
import { Vector3 } from "three";
import { resolveCabinetV1 } from "../src/engine/cabinet";
import { resolveHardware } from "../src/hardware/assembly";

const product = (sku: string) => ({ manufacturer: "GTV", sku, version: 1 });
function fixture(gap = 1, doorCount = 1, width = 450) {
  return createApi({
    ...structuredClone(equipmentProjectExample),
    objects: [
      {
        id: "cabinet",
        type: "cabinet.basic",
        params: {
          width,
          height: 720,
          depth: 560,
          shelfCount: 1,
          doorCount,
          gap,
        },
      },
    ],
  });
}
const result = (api: ReturnType<typeof createApi>) =>
  resolveProjectEquipment(api.getSnapshot().project)[0];
const update = (
  api: ReturnType<typeof createApi>,
  params: Record<string, unknown>,
) => {
  expect(
    api.execute({ op: "update_params", payload: { id: "cabinet", params } }).ok,
  ).toBe(true);
};

describe("explicit project v2 and the same command/history pipeline", () => {
  it("normalizes sparse AI intent and publishes an input schema accepting that JSON", () => {
    const api = createApi(equipmentProjectExample);
    const ajv = new Ajv2020({ strict: false });
    expect(
      ajv.compile(api.getSchemaV2().project)(equipmentProjectExample),
    ).toBe(true);
    const p = api.getSnapshot().project;
    expect(p.schemaVersion).toBe(2);
    expect(p.objects[0].params).toMatchObject({
      thickness: 18,
      gap: 3,
      backThickness: 3,
    });
    expect(p.objects[0].position).toEqual([0, 0, 0]);
    expect(p.materials.map((m) => m.id)).toEqual([
      "white",
      "cream",
      "hdf",
      "oak",
    ]);
    expect(parseSupportedProject(api.serializeProject())).toMatchObject({
      ok: true,
      data: p,
    });
  });
  it("keeps explicit zero values and rejects unknown behavior, versions and orphan overrides atomically", () => {
    const api = fixture(0, 0);
    expect(api.getSnapshot().project.objects[0].params).toMatchObject({
      gap: 0,
      doorCount: 0,
    });
    const before = api.serializeProject();
    for (const payload of [
      { cabinetId: "missing" },
      { cabinetId: "cabinet", policy: "future@1" },
      { cabinetId: "cabinet", eval: "alert(1)" },
      { cabinetId: "cabinet", doorOverrides: [{ partId: "other/door/0" }] },
      {
        cabinetId: "cabinet",
        doorOverrides: [
          { partId: "cabinet/door/0" },
          { partId: "cabinet/door/0" },
        ],
      },
    ])
      expect(api.execute({ op: "set_cabinet_equipment", payload }).ok).toBe(
        false,
      );
    expect(api.serializeProject()).toBe(before);
  });
  it("preserves strict project/command v1 schemas", () => {
    const api = createApi();
    expect(
      projectSchema.safeParse({ ...api.getSnapshot().project, equipment: [] })
        .success,
    ).toBe(false);
    expect(
      new Ajv2020({ strict: false }).compile(api.getSchema().command)({
        op: "upgrade_project_v2",
        payload: {},
      }),
    ).toBe(false);
    expect(
      api.execute({
        op: "set_cabinet_equipment",
        payload: { cabinetId: api.getSnapshot().project.objects[0].id },
      }).ok,
    ).toBe(false);
    expect(api.getSnapshot().project.schemaVersion).toBe(1);
  });
  it("previews an identity migration, keeps geometry and cutlist, and undoes the entire upgrade in one step", () => {
    const api = createApi();
    const project = api.getSnapshot().project,
      before = api.serializeProject();
    const parts = generateParts(project),
      cutlist = generateCutlist(project);
    expect(api.previewUpgradeV2()).toMatchObject({
      from: 1,
      to: 2,
      geometryChanged: false,
    });
    expect(api.previewUpgradeV2().partIdMapping).toEqual(
      parts.map((p) => ({ from: p.id, to: p.id })),
    );
    expect(
      api.execute({
        op: "batch",
        payload: [
          { op: "upgrade_project_v2", payload: {} },
          {
            op: "set_cabinet_equipment",
            payload: { cabinetId: project.objects[0].id },
          },
        ],
      }).ok,
    ).toBe(true);
    expect(generateParts(api.getSnapshot().project)).toEqual(parts);
    expect(generateCutlist(api.getSnapshot().project)).toEqual(cutlist);
    api.execute({ op: "undo", payload: {} });
    expect(api.serializeProject()).toBe(before);
    api.execute({ op: "redo", payload: {} });
    expect(api.getSnapshot().project.schemaVersion).toBe(2);
  });
  it("rolls back a batch containing an invalid equipment reference", () => {
    const api = createApi(),
      before = api.serializeProject();
    expect(
      api.execute({
        op: "batch",
        payload: [
          { op: "upgrade_project_v2", payload: {} },
          { op: "set_cabinet_equipment", payload: { cabinetId: "missing" } },
        ],
      }).ok,
    ).toBe(false);
    expect(api.serializeProject()).toBe(before);
  });
  it("duplicates and removes equipment with its cabinet, preserving door binding ownership", () => {
    const api = fixture();
    api.execute({
      op: "set_cabinet_equipment",
      payload: {
        cabinetId: "cabinet",
        doorOverrides: [{ partId: "cabinet/door/0", handle: { mode: "none" } }],
      },
    });
    expect(
      api.execute({
        op: "duplicate_object",
        payload: { id: "cabinet", newId: "copy" },
      }).ok,
    ).toBe(true);
    const p = api.getSnapshot().project;
    if (p.schemaVersion !== 2) throw new Error();
    expect(p.equipment[1]).toMatchObject({
      cabinetId: "copy",
      doorOverrides: [{ partId: "copy/door/0" }],
    });
    expect(resolveProjectEquipment(p)).toHaveLength(2);
    expect(
      api.execute({ op: "remove_object", payload: { id: "copy" } }).ok,
    ).toBe(true);
    expect(resolveProjectEquipment(api.getSnapshot().project)).toHaveLength(1);
    api.execute({ op: "undo", payload: {} });
    expect(resolveProjectEquipment(api.getSnapshot().project)).toHaveLength(2);
  });
  it("exposes deterministic results through the public asynchronous API with captured revision", async () => {
    const api = fixture();
    const r = await api.resolveEquipment("cabinet");
    expect(r).toMatchObject({
      ok: true,
      revision: 0,
      data: { cabinetId: "cabinet", productionReady: false },
    });
    expect((await api.resolveEquipment("missing")).ok).toBe(false);
    expect(Object.isFrozen(result(api).technology.scene)).toBe(true);
  });
});

describe("door requirements, inheritance and honest compatibility", () => {
  it("applies defaults, cabinet fields and per-door overrides; removing an override resets inheritance", () => {
    const e = cabinetEquipmentSchema.parse({
      cabinetId: "cabinet",
      doors: { hingeCount: 3, handle: { mode: "none" } },
      doorOverrides: [
        { partId: "cabinet/door/0", hingeCount: 4, handle: { mode: "auto" } },
      ],
    });
    expect(resolveDoorSettings(e, "cabinet/door/0")).toMatchObject({
      hingeCount: 4,
      handle: { mode: "auto" },
      provenance: { handle: "door", hinges: "basic-door@1" },
    });
    e.doorOverrides = [];
    expect(resolveDoorSettings(e, "cabinet/door/0")).toMatchObject({
      hingeCount: 3,
      handle: { mode: "none" },
    });
  });
  it("selects an existing verified NF17 mounting profile without increasing the catalogue", () => {
    const r = result(fixture());
    expect(r.technology.plan.legacyIntents.map((i) => i.product.sku)).toEqual([
      "ZM-DCHCB09-3DBEO",
      "UZ-G1-128-05",
    ]);
    expect(r.parts).toHaveLength(7);
    expect(r.technology.operations).toHaveLength(12);
    expect(
      r.technology.operations.filter((o) => o.kind === "cup").map((o) => o.uv),
    ).toEqual([
      expect.objectContaining({ state: "known", value: [20.5, 100] }),
      expect.objectContaining({ state: "known", value: [20.5, 618] }),
    ]);
    expect(r.productionReady).toBe(false);
    expect(r.requirements.find((q) => q.role === "fastenings")?.status).toBe(
      "unknown",
    );
  });
  it("reports the real 18mm/3mm gap blocker without changing geometry or substituting K", () => {
    const api = fixture(3),
      before = api.serializeProject(),
      r = result(api);
    expect(r.requirements.find((q) => q.role === "hinges")).toMatchObject({
      status: "incompatible",
      message: expect.stringContaining("Brak potwierdzonego"),
    });
    expect(
      r.technology.plan.legacyIntents.every((i) => i.kind !== "hinge"),
    ).toBe(true);
    expect(r.technology.operations.some((o) => o.kind === "cup")).toBe(false);
    expect(
      r.technology.plan.legacyIntents.some((i) => i.kind === "handle"),
    ).toBe(true);
    expect(api.serializeProject()).toBe(before);
    expect(r.parts).toEqual(generateParts(api.getSnapshot().project));
  });
  it("keeps manual selection after resize and reports its incompatibility instead of replacing it", () => {
    const api = fixture();
    api.execute({
      op: "set_cabinet_equipment",
      payload: {
        cabinetId: "cabinet",
        doors: {
          hinges: { mode: "manual", product: product("ZM-DCHCB09-3DBEO") },
        },
      },
    });
    update(api, { gap: 3 });
    const r = result(api);
    expect(r.equipment.doors.hinges).toEqual({
      mode: "manual",
      product: product("ZM-DCHCB09-3DBEO"),
    });
    expect(r.requirements.find((q) => q.role === "hinges")?.status).toBe(
      "incompatible",
    );
    api.execute({ op: "undo", payload: {} });
    expect(result(api).technology.scene.motions).toHaveLength(1);
  });
  it.each(["NOT-A-SKU", "UZ-G1-128-05"])(
    "does not silently replace invalid manual hinge %s",
    (sku) => {
      const api = fixture();
      api.execute({
        op: "set_cabinet_equipment",
        payload: {
          cabinetId: "cabinet",
          doors: { hinges: { mode: "manual", product: product(sku) } },
        },
      });
      expect(
        result(api).requirements.find((q) => q.role === "hinges")?.status,
      ).toBe("incompatible");
      expect(result(api).technology.scene.motions).toHaveLength(0);
    },
  );
  it("preserves explicit none and generic as separate unresolved modes without generated holes", () => {
    const api = fixture();
    api.execute({
      op: "set_cabinet_equipment",
      payload: {
        cabinetId: "cabinet",
        doors: { hinges: { mode: "none" }, handle: { mode: "generic" } },
      },
    });
    const r = result(api);
    expect(r.requirements.find((q) => q.role === "hinges")?.status).toBe(
      "disabled",
    );
    expect(r.requirements.find((q) => q.role === "handle")?.status).toBe(
      "unknown",
    );
    expect(r.technology.operations).toHaveLength(0);
    expect(r.technology.scene.visual).toHaveLength(0);
    expect(r.productionReady).toBe(false);
  });
  it("rejects a handle body extending beyond a short door even when its hole pitch fits", () => {
    const api = fixture();
    update(api, { height: 135, shelfCount: 0 });
    api.execute({
      op: "set_cabinet_equipment",
      payload: {
        cabinetId: "cabinet",
        doors: { handle: { mode: "manual", product: product("UZ-G1-128-05") } },
      },
    });
    const r = result(api);
    expect(r.requirements.find((q) => q.role === "handle")?.status).toBe(
      "incompatible",
    );
    expect(
      r.technology.plan.legacyIntents.some((i) => i.kind === "handle"),
    ).toBe(false);
    expect(r.technology.scene.motions).toHaveLength(1);
  });
  it("keeps inactive door overrides across disabling and restoring fronts", () => {
    const api = fixture();
    api.execute({
      op: "set_cabinet_equipment",
      payload: {
        cabinetId: "cabinet",
        doorOverrides: [{ partId: "cabinet/door/0", handle: { mode: "none" } }],
      },
    });
    update(api, { doorCount: 0 });
    expect(result(api).components.some((c) => c.kind === "door")).toBe(false);
    update(api, { doorCount: 1 });
    expect(
      result(api).requirements.find((q) => q.role === "handle")?.status,
    ).toBe("disabled");
  });
  it("uses stable subobject/plate/operation IDs through resize and exposes unsupported shelf support", () => {
    const api = fixture(),
      before = result(api);
    update(api, { width: 600, height: 900 });
    const after = result(api);
    expect(after.parts.map((p) => p.id)).toEqual(before.parts.map((p) => p.id));
    expect(after.components.map((p) => p.id)).toEqual(
      before.components.map((p) => p.id),
    );
    expect(after.technology.operations.map((o) => o.id)).toEqual(
      before.technology.operations.map((o) => o.id),
    );
    expect(componentForPart(after, "cabinet/shelf/0")?.kind).toBe("shelf");
    expect(
      after.requirements.find((q) => q.role === "shelf-support")?.status,
    ).toBe("unknown");
    expect(after.parts.find((p) => p.role === "shelf")?.width).toBe(564);
  });
  it("resolves mirrored two-door hinges and prevents overlapping cup layouts on a tiny front", () => {
    const r = result(fixture(1, 2, 900));
    expect(
      r.technology.plan.legacyIntents
        .filter((i) => i.kind === "hinge")
        .map((i) => i.hand),
    ).toEqual(["left", "right"]);
    expect(
      r.technology.operations.filter((o) => o.kind === "cup"),
    ).toHaveLength(4);
    const api = fixture();
    update(api, { height: 60, shelfCount: 0 });
    expect(
      result(api).requirements.find((q) => q.role === "hinges")?.status,
    ).toBe("incompatible");
  });
});

describe("shared production drawing and motion adapters", () => {
  it("rejects cups wider than the front and mounting centers beyond its vertical edges in both entry paths", () => {
    expect(
      result(fixture(1, 2, 70))
        .requirements.filter((q) => q.role === "hinges")
        .every((q) => q.status === "incompatible"),
    ).toBe(true);
    const short = fixture();
    update(short, { height: 82, shelfCount: 0 });
    expect(
      result(short).requirements.find((q) => q.role === "hinges")?.status,
    ).toBe("incompatible");
    const api = fixture(),
      r = result(api),
      plan = structuredClone(r.technology.scene.plan);
    const hinge = plan.intents.find((i) => i.kind === "hinge")!;
    if (hinge.kind !== "hinge") throw new Error();
    hinge.mounts[0].y = 20; // cup centre is 19 mm above the front base: 35 cup fits, 45 pitch does not.
    const cabinet = api.getSnapshot().project.objects[0];
    if (cabinet.type !== "cabinet.basic") throw new Error();
    expect(() => resolveHardware(resolveCabinetV1(cabinet), plan)).toThrow(
      "punkty mocowania poza frontem",
    );
  });
  it("derives drawings from exactly the resolved technology, retaining unknown pilots and false readiness", () => {
    const r = result(fixture()),
      part = r.parts.find((p) => p.role === "door")!;
    const drawing = buildSheetDrawing(
      part,
      r.technology.operations,
      r.technology.scene.world,
    );
    expect(drawing.operations).toHaveLength(8);
    expect(drawing.operations.map((o) => o.id).sort()).toEqual(
      r.technology.operations
        .filter((o) => o.partId === part.id)
        .map((o) => o.id)
        .sort(),
    );
    expect(
      drawing.operations
        .filter((o) => o.kind === "pilot")
        .every((o) => o.diameter.state === "unknown"),
    ).toBe(true);
    expect(drawing.productionReady).toBe(false);
    expect(renderSheetSvg(drawing)).toContain("<svg");
    expect(r.technology.scene.parts).toBe(r.parts);
    expect(
      drawing.operations.every(
        (o) =>
          o.authority === "workshop" &&
          o.sources.includes("workshop-basic-door-v1"),
      ),
    ).toBe(true);
  });
  it("counts each hinge/plate configuration once and multiplies fastening requirements without inventing SKUs", () => {
    const r = result(fixture());
    expect(
      r.billOfMaterials.hardware.map((h) => [h.product.sku, h.instances]),
    ).toEqual([
      ["ZM-DCHCB09-3DBEO", 2],
      ["UZ-G1-128-05", 1],
    ]);
    expect(r.billOfMaterials.fastenings.map((f) => f.quantity)).toEqual([
      4, 4, 2,
    ]);
    expect(
      r.billOfMaterials.fastenings.every(
        (f) => f.requirement.product.state === "unknown",
      ),
    ).toBe(true);
    expect(r.billOfMaterials.orderingReady).toBe(false);
    const two = result(fixture(1, 2, 900));
    expect(two.billOfMaterials.hardware.map((h) => h.instances)).toEqual([
      4, 2,
    ]);
  });
  it("renders the same posed front and handle as collision geometry, applying the cabinet transform once", () => {
    const api = fixture();
    api.execute({
      op: "set_transform",
      payload: { id: "cabinet", position: [120, 10, 50], rotationYDeg: 90 },
    });
    const r = result(api),
      model = createModel(api.getSnapshot().project, 1);
    const layer = createEquipmentLayer(model, [r]);
    try {
      layer.setAngles({ cabinet: 105 });
      model.root.updateMatrixWorld(true);
      const front = r.parts.find((p) => p.role === "door")!;
      const posed = poseAssembly(r.technology.scene, {
        [r.technology.scene.motions[0].id]: 1,
      });
      const collider = posed.colliders.find((c) => c.id === front.id)!;
      const actual = model.partMeshes
        .get(front.id)!
        .getWorldPosition(new Vector3());
      const expected = new Vector3(...collider.frame.origin)
        .addScaledVector(new Vector3(...collider.frame.x), front.size[0] / 2)
        .addScaledVector(new Vector3(...collider.frame.y), front.size[1] / 2)
        .addScaledVector(new Vector3(...collider.frame.z), front.size[2] / 2);
      expect(actual.distanceTo(expected)).toBeLessThan(1e-8);
      const handle = posed.visual.find((v) =>
        v.ownerId.endsWith("door-0-handle"),
      )!;
      expect(model.meshes.some((m) => m.name === handle.id)).toBe(true);
    } finally {
      layer.dispose();
      model.dispose();
    }
  });
  it("generates an explicit v2 AI guide from actual schema/defaults and never claims complete production", () => {
    const contract = getEquipmentContract(),
      guide = createEquipmentInstructions();
    expect(contract.products).toHaveLength(35);
    expect(guide).toContain(JSON.stringify(contract.projectSchema, null, 2));
    expect(guide).toContain("NF15/K");
    expect(guide).toContain("nie są jeszcze częścią tego kontraktu");
    const p = JSON.parse(
      JSON.stringify(fixture().getSnapshot().project),
    ) as Project;
    const first = resolveProjectEquipment(p);
    p.objects[0].params.width = 600;
    expect(resolveProjectEquipment(p)[0].parts).not.toEqual(first[0].parts);
    Object.freeze(p);
    const second = resolveProjectEquipment(p);
    p.objects[0].params.width = 700;
    expect(resolveProjectEquipment(p)[0].parts).not.toEqual(second[0].parts);
  });
});
