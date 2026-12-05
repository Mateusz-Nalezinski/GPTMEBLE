import { describe, it, expect } from "vitest";
import { loadCatalogue } from "../src/hardware/catalogue/library";
import { gtvCatalogueInput } from "../src/hardware/catalogue/gtv";
import { catalogueExample } from "../src/hardware/catalogue/examples";
import {
  createTechnologySession,
  createTechnologySessionFromResolved,
} from "../src/hardware/technology/session";
import {
  resolveCabinetV1,
  generateResolvedCabinet,
} from "../src/engine/cabinet";
import { technologyExample } from "../src/hardware/technology/examples";
import { poseAssembly } from "../src/hardware/motion";
import { valueOf } from "../src/hardware/schema";
import { inspectTechnologyCollisions } from "../src/hardware/technology/validate";
import { checkCollisions, type Collider } from "../src/hardware/collision";
import { identityFrame } from "../src/hardware/math";
import { validateProject } from "../src/domain/schema";
import { exampleProject } from "../src/library";
const lib = loadCatalogue(gtvCatalogueInput()),
  ref = (sku: string) => ({ manufacturer: "GTV", sku, version: 1 });
describe("cross-family integration and conservative collisions", () => {
  it("starts confirmat shafts at the outer face and does not invent a cam placement", () => {
    const e = technologyExample("confirmats"),
      r = createTechnologySession(e.cabinet, e.plan, lib).result,
      shaft = r.scene.visual.find(
        (v) => v.ownerId === "confirmat/station-0" && v.id.endsWith("shaft"),
      )!;
    expect(shaft.frame.origin[0]).toBe(0);
    const c = technologyExample("cams-dowels"),
      cam = createTechnologySession(c.cabinet, c.plan, lib).result;
    expect(cam.scene.visual.some((v) => v.ownerId.startsWith("cam/"))).toBe(
      false,
    );
    expect(cam.readiness.visual).toBe(false);
  });
  it("preserves v1 part identity, geometry and material on project attachment and resize", () => {
    const object = exampleProject().objects.find(
      (o) => o.type === "cabinet.basic",
    )!;
    if (object.type !== "cabinet.basic") throw Error();
    const resolved = resolveCabinetV1(object),
      s = createTechnologySessionFromResolved(
        resolved,
        {
          hardwareSchemaVersion: 2,
          cabinetId: object.id,
          legacyIntents: [],
          mounts: [],
          workshopOperations: [],
        },
        lib,
      );
    expect(s.result.scene.parts).toEqual(generateResolvedCabinet(resolved));
    expect(s.identityMode).toBe("legacy-v1");
    const ids = s.result.scene.parts.map((p) => p.id),
      r = s.execute({ type: "resize", width: object.params.width + 100 });
    expect(r.scene.parts.map((p) => p.id)).toEqual(ids);
    expect(object.params.width).not.toBe(
      s.cabinet.instance?.modules?.dimensions?.width,
    );
  });
  it("every family AI example resolves, binds actual plates and keeps unknowns explicit", () => {
    for (const family of new Set(lib.search().map((p) => p.family))) {
      const p = lib.get(lib.search({ family })[0]).product,
        e = catalogueExample(p);
      const r = createTechnologySession(e.cabinet, e.plan, lib).result;
      expect(r.operations.length).toBeGreaterThan(0);
      expect(r.productionReady).toBe(false);
    }
  });
  it("supports a custom manufacturer's immutable catalogue without SKU-specific code", () => {
    const raw = gtvCatalogueInput(),
      p = structuredClone(raw.products.find((p) => p.family === "handle.bar")!);
    p.manufacturer = "synthetic-workshop";
    p.sku = "TEST-HANDLE";
    raw.products = [p];
    const custom = loadCatalogue(raw),
      e = technologyExample("resize");
    e.plan.mounts[0].product = {
      manufacturer: p.manufacturer,
      sku: p.sku,
      version: p.version,
    };
    const r = createTechnologySession(e.cabinet, e.plan, custom).result;
    expect(r.operations).toHaveLength(2);
    expect(r.operations.every((o) => o.diameter.state === "unknown")).toBe(
      true,
    );
    expect(custom.search({ manufacturer: "GTV" })).toHaveLength(0);
  });
  it("a knob attached to the existing moving door follows the hinge motion", () => {
    const e = technologyExample("two-hinges"),
      door = e.plan.legacyIntents[0];
    if (door.kind !== "hinge") throw Error();
    e.plan.mounts.push({
      id: "knob",
      kind: "attach",
      product: ref("GZ-CRPB20-01"),
      bindings: { front: door.doorId },
      face: "B",
      anchor: [0.8, 0.5],
      offset: [0, 0],
      angle: 0,
    });
    const r = createTechnologySession(e.cabinet, e.plan, lib).result,
      primitive = r.scene.visual.find((v) => v.ownerId === "knob")!;
    expect(primitive.motionId).toBe(r.scene.motions[0].id);
    const closed = poseAssembly(r.scene, {}).visual.find(
        (v) => v.id === primitive.id,
      )!,
      open = poseAssembly(r.scene, { [r.scene.motions[0].id]: 1 }).visual.find(
        (v) => v.id === primitive.id,
      )!;
    expect(closed.frame.origin).not.toEqual(open.frame.origin);
    expect(r.fastenings.map((f) => f.instances)).toEqual([2, 1]);
  });
  it.each([16, 18, 19, 22, 25])(
    "validates the specific cam application on %s mm board",
    (thickness) => {
      const e = technologyExample("cams-dowels");
      e.cabinet = {
        ...e.cabinet,
        instance: {
          ...e.cabinet.instance,
          modules: { ...e.cabinet.instance?.modules, carcass: { thickness } },
        },
      };
      const r = createTechnologySession(e.cabinet, e.plan, lib).result;
      expect(r.diagnostics.some((d) => d.code === "BOARD_THICKNESS")).toBe(
        thickness !== 18,
      );
    },
  );
  it("rejects ambiguous local intent IDs and non-contact joints without mutating state", () => {
    const e = technologyExample("confirmats"),
      s = createTechnologySession(e.cabinet, e.plan, lib),
      old = s.result;
    expect(() =>
      s.execute({
        type: "replace-plan",
        plan: {
          ...e.plan,
          mounts: [{ ...e.plan.mounts[0], id: "bad/ambiguous" }],
        },
      }),
    ).toThrow();
    expect(s.result).toBe(old);
    const m = e.plan.mounts[0];
    if (m.kind !== "joint") throw Error();
    expect(() =>
      s.execute({
        type: "replace-plan",
        plan: { ...e.plan, mounts: [{ ...m, crossId: m.sideId }] },
      }),
    ).toThrow();
  });
  it("marks push orientation, activation clearance and missing kinematics separately", () => {
    const e = catalogueExample(lib.get(ref("AM-SVW-KR-MG-10")).product),
      r = createTechnologySession(e.cabinet, e.plan, lib).result;
    expect(r.diagnostics.some((d) => d.code === "PUSH_ACTIVATION_SPACE")).toBe(
      true,
    );
    expect(r.diagnostics.some((d) => d.code === "PUSH_MECHANISM_UNKNOWN")).toBe(
      true,
    );
    expect(
      r.operations.find((o) => o.templateKey === "counterpart")!.uv.state,
    ).toBe("unknown");
    expect(r.operations.find((o) => o.templateKey === "body")!.face).toBe("U1");
  });
  it("catches screws crossing a cup and other screws using distinct control bodies", () => {
    const e = technologyExample("two-hinges"),
      r = createTechnologySession(e.cabinet, e.plan, lib).result,
      cup = r.operations.find((o) => o.kind === "cup")!,
      entry = valueOf(cup.entry)!;
    const screw: Collider = {
      id: "test-screw",
      ownerId: "fixture",
      kind: "screw",
      frame: {
        ...identityFrame,
        origin: [entry[0] - 1, entry[1] - 1, entry[2] - 10],
      },
      size: [2, 2, 12],
      confidence: "approximate",
    };
    const check = inspectTechnologyCollisions(r.scene.parts, r.operations, [
      screw,
      { ...screw, id: "second-screw", ownerId: "second" },
    ]);
    expect(
      check.collision.collisions.some((c) => [c.a, c.b].includes(cup.id)),
    ).toBe(true);
    expect(
      check.collision.collisions.some(
        (c) => c.a === "test-screw" || c.b === "test-screw",
      ),
    ).toBe(true);
    expect(check.clearanceCertified).toBe(false);
  });
  it("classifies hardware versus shelf/partition conflicts and bounded intended contacts", () => {
    const cube = (
      id: string,
      kind: Collider["kind"],
      confidence: Collider["confidence"] = "exact-box",
    ): Collider => ({
      id,
      ownerId: id,
      kind,
      frame: identityFrame,
      size: [10, 10, 10],
      confidence,
    });
    const bodies = [
      cube("shelf", "plate"),
      cube("hinge", "hardware", "partial"),
      cube("partition", "plate"),
      cube("rail", "hardware", "approximate"),
    ];
    const r = checkCollisions(bodies, [
      {
        a: "shelf",
        b: "hinge",
        region: { min: [0, 0, 0], max: [10, 10, 10] },
        reason: "Known fixture contact",
      },
    ]);
    expect(
      r.collisions.some(
        (c) => c.status === "intended" && (c.a === "shelf" || c.b === "shelf"),
      ),
    ).toBe(true);
    expect(
      r.collisions.some(
        (c) => [c.a, c.b].includes("rail") && [c.a, c.b].includes("partition"),
      ),
    ).toBe(true);
  });
  it("technological input never becomes silently accepted public project v1", () => {
    const project = exampleProject();
    expect(
      validateProject({ ...project, hardwareSchemaVersion: 2, mounts: [] }),
    ).toMatchObject({ ok: false });
    // Unknown drilling diameter is never replaced with an arbitrary nominal value.
    const p = lib.get(ref("KOL-DREW-6X20")).product;
    expect(
      p.family === "joint.dowel" && p.profile.boreDiameter.state === "unknown",
    ).toBe(true);
  });
});
