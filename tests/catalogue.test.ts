import { describe, it, expect, vi } from "vitest";
import { loadCatalogue } from "../src/hardware/catalogue/library";
import { gtvCatalogueInput } from "../src/hardware/catalogue/gtv";
import { catalogueSchema } from "../src/hardware/catalogue/schema";
import {
  migrateProductV1,
  toLegacyProduct,
} from "../src/hardware/catalogue/adapters";
import { gtvLibrary } from "../src/hardware/gtv";
import { valueOf, librarySchema } from "../src/hardware/schema";
import { familyTemplates } from "../src/hardware/catalogue/templates";
import {
  technologyExample,
  technologyCases,
} from "../src/hardware/technology/examples";
import { createTechnologySession } from "../src/hardware/technology/session";
import { migratePlanV1 } from "../src/hardware/technology/plan";
import { hardwareExample } from "../src/hardware/examples";
import {
  resolveTechnology,
  mountFrame,
} from "../src/hardware/technology/resolve";
import { resolveCabinet, generateResolvedCabinet } from "../src/engine/cabinet";
import { instantiateTemplate } from "../src/hardware/technology/templates";
import { buildSheetDrawing } from "../src/hardware/technology/drawing";
import { point, validFrame } from "../src/hardware/math";
import { inspectMotionRange } from "../src/hardware/motion";
const lib = loadCatalogue(gtvCatalogueInput());
const product = (sku: string) =>
  lib.get({ manufacturer: "GTV", sku, version: 1 }).product;
describe("GTV catalogue load and independent drawing oracles", () => {
  it("loads 95 pinned configurations in 15 families without changing the original five", () => {
    expect(lib.search()).toHaveLength(95);
    expect(new Set(lib.search().map((p) => p.family)).size).toBe(15);
    expect(gtvLibrary.products).toHaveLength(5);
    expect(lib.search({ family: "slide.ball" })).toHaveLength(9);
    expect(lib.search({ family: "handle.bar" })).toHaveLength(25);
    expect(lib.search({ family: "slide.undermount" })).toHaveLength(6);
  });
  it.each(gtvLibrary.products.map((p) => [p.sku, p] as const))(
    "round-trips old facts and identity: %s",
    (_, p) => {
      expect(toLegacyProduct(migrateProductV1(p))).toEqual(p);
    },
  );
  it("rejects duplicate SKUs, absent evidence, extra fields and nonfinite sizes", () => {
    const data = gtvCatalogueInput();
    data.products.push(data.products[0]);
    expect(() => loadCatalogue(data)).toThrow();
    const raw = gtvCatalogueInput();
    raw.sources = [];
    expect(() => loadCatalogue(raw)).toThrow();
    expect(() =>
      loadCatalogue({ ...gtvCatalogueInput(), script: "eval" }),
    ).toThrow();
    const bad = gtvCatalogueInput();
    bad.products[0].dimensions.nominal.height = {
      state: "known",
      value: Infinity,
      verification: "documented",
      sources: [],
      note: "bad",
    };
    expect(() => loadCatalogue(bad)).toThrow();
  });
  it("owns an immutable snapshot, caches entries, and never reparses on cabinet updates", () => {
    const e = technologyExample("resize");
    const data = gtvCatalogueInput(),
      schemaSpy = vi.spyOn(catalogueSchema, "parse"),
      legacySpy = vi.spyOn(librarySchema, "parse");
    const loaded = loadCatalogue(data),
      parsed = schemaSpy.mock.calls.length,
      legacyParsed = legacySpy.mock.calls.length;
    const s = createTechnologySession(e.cabinet, e.plan, loaded);
    for (let i = 0; i < 5; i++)
      s.execute({ type: "resize", width: 450 + i * 10 });
    expect(schemaSpy).toHaveBeenCalledTimes(parsed);
    expect(legacySpy).toHaveBeenCalledTimes(legacyParsed);
    data.products[0].label = "mutated";
    expect(loaded.get(data.products[0]).product.label).not.toBe("mutated");
    expect(Object.isFrozen(loaded.get(data.products[0]).product.profile)).toBe(
      true,
    );
    schemaSpy.mockRestore();
    legacySpy.mockRestore();
  });
  it("filters independently by length, pitch, board, feature, angle and source completeness", () => {
    expect(
      lib
        .search({ manufacturer: "GTV", family: "slide.ball", length: 450 })
        .map((p) => p.sku),
    ).toEqual(["PK-0-H45-450"]);
    expect(lib.search({ family: "handle.bar", pitch: 416 })[0].sku).toBe(
      "UZ-G1-416-05",
    );
    expect(lib.search({ family: "joint.cam", boardThickness: 18 })[0].sku).toBe(
      "WK-CAM-15-13-D",
    );
    expect(
      lib.search({ family: "joint.cam", boardThickness: 25 }),
    ).toHaveLength(0);
    expect(lib.search({ feature: "wood", family: "joint.dowel" })).toHaveLength(
      5,
    );
    expect(lib.search({ angle: 105 }).length).toBeGreaterThan(0);
    expect(lib.search({ complete: "drilling" })).toHaveLength(0);
  });
  it("handle G1 drawing 482 has pitch 416 and envelope 430×22×26", () => {
    const p = product("UZ-G1-416-05");
    expect(p.family).toBe("handle.bar");
    if (p.family !== "handle.bar") throw Error();
    expect(valueOf(p.profile.pitch)).toBe(416);
    expect(valueOf(p.dimensions.drawing.length)).toBe(430);
    expect(valueOf(p.dimensions.drawing.width)).toBe(22);
    expect(valueOf(p.dimensions.drawing.height)).toBe(26);
  });
  it("CRPB card has four diameters and no transferred M4 from CRPJ", () => {
    const p = product("GZ-CRPB40-01");
    if (p.family !== "knob") throw Error();
    expect(valueOf(p.profile.diameter)).toBe(40);
    expect(valueOf(p.profile.height)).toBe(38);
    expect(p.profile.thread.state).toBe("unknown");
  });
  it("uses H45 actual 44.5 and does not invent the diagram-only 650 SKU", () => {
    const p = product("PK-0-H45-700");
    expect(valueOf(p.dimensions.drawing.height)).toBe(44.5);
    expect(lib.search({ sku: "PK-0-H45-650" })).toHaveLength(0);
  });
  it("keeps Modern Slide SKW as INNER and both source conflicts", () => {
    const p = product("PB-3D0SHX18-450-PRO");
    if (p.family !== "slide.undermount") throw Error();
    expect(valueOf(p.profile.insideWidthReduction)).toBe(49);
    expect(valueOf(p.profile.drawerLengthReduction)).toBe(10);
    expect(valueOf(p.profile.extensionLoss)).toBe(30);
    expect(p.load.state).toBe("unknown");
    expect(p.conflicts).toHaveLength(2);
  });
  it("dowel card diameter does not assert bore fit or embedment", () => {
    const p = product("KOL-DREW-KG15-8X35");
    if (p.family !== "joint.dowel") throw Error();
    expect(valueOf(p.profile.diameter)).toBe(8);
    expect(valueOf(p.profile.length)).toBe(35);
    expect(p.profile.boreDiameter.state).toBe("unknown");
    expect(p.profile.boreDepthA.state).toBe("unknown");
  });
  it("distinguishes nominal and drawing cam heights without deriving bore depth", () => {
    const p = product("WK-CAM-15-12-D");
    if (p.family !== "joint.cam") throw Error();
    expect(valueOf(p.dimensions.nominal.height)).toBe(12);
    expect(valueOf(p.profile.height)).toBe(11.5);
    expect(valueOf(p.profile.axisDepth)).toBe(7.5);
    expect(p.profile.boreDepth.state).toBe("unknown");
    expect(valueOf(p.profile.compatibleBolts)).toHaveLength(4);
  });
  it("cam bolt nominal 6.3, thread drawing 6.2 and collar 7.5 are separate", () => {
    const p = product("WK-DOW63X39-D");
    if (p.family !== "joint.cam-bolt") throw Error();
    expect([
      valueOf(p.profile.diameter),
      valueOf(p.profile.drawingThreadDiameter),
      valueOf(p.profile.collarDiameter),
      valueOf(p.profile.length),
    ]).toEqual([6.3, 6.2, 7.5, 39]);
    expect(p.profile.pilotDiameter.state).toBe("unknown");
  });
  it("shelf pin insertion is not the shelf-contact datum", () => {
    const p = product("MR-TDL011-01");
    if (p.family !== "support.shelf") throw Error();
    expect(valueOf(p.profile.pinDiameter)).toBe(5);
    expect(valueOf(p.profile.insertion)).toBe(7.7);
    expect(p.profile.contactHeight.state).toBe("unknown");
  });
  it("MLA footplate outer 80×92 is not the drilling pitch", () => {
    const p = product("NM-MLA-85-125");
    if (p.family !== "leg.adjustable") throw Error();
    expect(valueOf(p.profile.heightRange)).toEqual({ min: 85, max: 125 });
    expect(valueOf(p.profile.hardwareHoleDiameter)).toBe(5);
    expect(p.profile.pattern.state).toBe("unknown");
    expect(p.profile.pilotDiameter.state).toBe("unknown");
  });
  it("R0 hanger dimensions and derived mounting points follow drawing 266", () => {
    const p = product("ZK-ZAW-R0-10");
    if (p.family !== "hanger") throw Error();
    expect([
      valueOf(p.profile.body.length),
      valueOf(p.profile.body.width),
      valueOf(p.profile.body.height),
    ]).toEqual([57.2, 17.4, 37.5]);
    expect(valueOf(p.profile.pattern)).toEqual([
      [6.2, 9.5],
      [38.2, 9.5],
    ]);
    expect(p.profile.pilotDiameter.state).toBe("unknown");
  });
  it("SALTO body diameter 9.8 does not assert a 10mm bore or actuation stroke", () => {
    const p = product("AM-SVW-KR-MG-10");
    if (p.family !== "push") throw Error();
    expect(valueOf(p.profile.bodyDiameter)).toBe(9.8);
    expect(valueOf(p.profile.bodyLength)).toBe(50.3);
    expect(p.profile.boreDiameter.state).toBe("unknown");
    expect(p.profile.stroke.state).toBe("unknown");
  });
  it("DCHC half/inset own pitch is not a transplanted DCHCB overlay table", () => {
    for (const sku of ["ZM-DCHC08-3DBEO", "ZM-DCHC07-3DBEO"]) {
      const p = product(sku);
      if (p.family !== "hinge.cup") throw Error();
      expect(valueOf(p.profile.cupPitch)).toBe(45);
      expect(p.profile.overlayTable.state).toBe("unknown");
      expect(p.profile.cupDepth.state).toBe("unknown");
    }
  });
  it("H0 plate height does not imply a verified wood pilot or 32mm cross pattern", () => {
    const p = product("PZ-HCSL-H0-BEO");
    if (p.family !== "hinge.plate") throw Error();
    expect(valueOf(p.profile.height)).toBe(0);
    expect(p.profile.pattern.state).toBe("unknown");
  });
  it("screw and confirmat keep nominal dimensions distinct from production pilot", () => {
    for (const sku of ["WK-D0325-001", "WK-CF6450-01"]) {
      const p = product(sku);
      if (p.family !== "fastener.screw" && p.family !== "fastener.confirmat")
        throw Error();
      expect(valueOf(p.profile.length)).toBe(sku.includes("CF") ? 50 : 25);
      expect(p.profile.pilotDiameter.state).toBe("unknown");
    }
  });
});
describe("real cabinet technology applications", () => {
  it.each(technologyCases)(
    "acceptance %s produces only actual cabinet plate IDs",
    (key) => {
      const e = technologyExample(key),
        result = createTechnologySession(e.cabinet, e.plan, lib).result;
      expect(result.operations.length).toBeGreaterThan(0);
      expect(result.scene.parts).toEqual(
        generateResolvedCabinet(resolveCabinet(e.cabinet)),
      );
      expect(
        result.operations.every((o) =>
          result.scene.parts.some((p) => p.id === o.partId),
        ),
      ).toBe(true);
      expect(new Set(result.operations.map((o) => o.id)).size).toBe(
        result.operations.length,
      );
      expect(result.productionReady).toBe(false);
    },
  );
  it("hinges touch front and side with five operations each and three mounts retain keys", () => {
    const e = technologyExample("three-hinges"),
      r = createTechnologySession(e.cabinet, e.plan, lib).result;
    expect(r.operations).toHaveLength(15);
    expect(new Set(r.operations.map((o) => o.partId)).size).toBe(2);
    expect(r.operations.some((o) => o.id.includes("/middle/"))).toBe(true);
  });
  it("right hinge cup is at the right edge, not mirrored to the left", () => {
    const e = technologyExample("right-hinge"),
      r = createTechnologySession(e.cabinet, e.plan, lib).result;
    const cup = r.operations.find((o) => o.kind === "cup")!,
      p = r.scene.parts.find((p) => p.id === cup.partId)!;
    expect(valueOf(cup.uv)![0]).toBeGreaterThan(p.width / 2);
  });
  it("resize recomputes anchored holes, preserves IDs and supports transactional undo/redo", () => {
    const e = technologyExample("resize"),
      s = createTechnologySession(e.cabinet, e.plan, lib),
      old = s.result;
    const r = s.execute({ type: "resize", width: 650 });
    expect(r.operations.map((o) => o.id)).toEqual(
      old.operations.map((o) => o.id),
    );
    expect(
      valueOf(r.operations[0].uv)![0] - valueOf(old.operations[0].uv)![0],
    ).toBe(100);
    expect(() =>
      s.execute({
        type: "replace-plan",
        plan: { ...r.plan, cabinetId: "wrong" },
      }),
    ).toThrow();
    expect(s.result).toBe(r);
    expect(s.undo().operations).toEqual(old.operations);
    expect(s.redo().operations).toEqual(r.operations);
  });
  it("coordinates paired dowel bores at the identical contact point with opposed directions", () => {
    const e = technologyExample("cams-dowels"),
      r = createTechnologySession(e.cabinet, e.plan, lib).result;
    const pair = r.operations.filter((o) => o.hardwareId === "dowel/station-0");
    expect(pair).toHaveLength(2);
    expect(valueOf(pair[0].entry)).toEqual(valueOf(pair[1].entry));
    expect(valueOf(pair[0].direction)!.map((n) => (n === 0 ? 0 : -n))).toEqual(
      valueOf(pair[1].direction),
    );
    expect(
      r.operations
        .filter((o) => o.hardwareId.startsWith("cam"))
        .every((o) => o.uv.state === "unknown"),
    ).toBe(true);
  });
  it("row layout is an explicit user grid and unknown pilot is never replaced with pin diameter", () => {
    const e = technologyExample("shelf-row"),
      r = createTechnologySession(e.cabinet, e.plan, lib).result;
    expect(r.operations).toHaveLength(16);
    expect(
      valueOf(r.operations[1].uv)![1] - valueOf(r.operations[0].uv)![1],
    ).toBe(32);
    expect(r.operations.every((o) => o.diameter.state === "unknown")).toBe(
      true,
    );
  });
  it("undermount fit uses SKW inner and reports absent drawer boards without inventing them", () => {
    const e = technologyExample("rails"),
      p = e.plan;
    const old = p.legacyIntents[0];
    if (old.kind !== "slide") throw Error();
    p.legacyIntents = [];
    p.mounts = [
      {
        id: "under",
        kind: "undermount",
        product: {
          manufacturer: "GTV",
          sku: "PB-3D0SHX18-450-PRO",
          version: 1,
        },
        leftId: old.leftId,
        rightId: old.rightId,
        drawerWall: 18,
        height: 100,
        frontSetback: 10,
      },
    ];
    const r = createTechnologySession(e.cabinet, p, lib).result;
    expect(r.drawers[0]).toMatchObject({
      innerWidth: 365,
      outerWidth: 401,
      length: 440,
      travel: 420,
      minimumCabinetDepth: 470,
    });
    expect(r.requirements).toHaveLength(3);
    expect(r.scene.parts.some((p) => p.role.includes("drawer"))).toBe(false);
    expect(r.operations.every((o) => o.uv.state === "unknown")).toBe(true);
  });
  it("detects intentional hole collision, breakthrough, both-face and edge drawings", () => {
    const result = (key: (typeof technologyCases)[number][0]) => {
      const e = technologyExample(key);
      return createTechnologySession(e.cabinet, e.plan, lib).result;
    };
    expect(result("collision").collision.collisions.length).toBeGreaterThan(0);
    expect(
      result("breakthrough").diagnostics.some((d) => d.code === "BREAKTHROUGH"),
    ).toBe(true);
    const r = result("both-faces"),
      d = buildSheetDrawing(
        r.scene.parts.find((p) => p.role === "door")!,
        r.operations,
      );
    expect(new Set(d.operations.map((o) => o.face))).toEqual(
      new Set(["A", "B"]),
    );
    expect(result("edge-drill").operations.some((o) => o.face === "U0")).toBe(
      true,
    );
  });
  it("template points and visual mounting axes agree on opposite faces without mirroring production UV twice", () => {
    const p = hardwareExample().assembly.parts.find((p) => p.role === "door")!,
      t = familyTemplates(product("ZK-ZAW-R0-10"))[0];
    for (const face of ["A", "B", "U0", "U1", "V0", "V1"] as const)
      for (const angle of [0, 90, 180, 270] as const) {
        const op = instantiateTemplate({ ...t, face }, p, "mount", {
            u: 100,
            v: 100,
            angle,
          }),
          frame = mountFrame(p, face, [100, 100], angle);
        expect(validFrame(frame)).toBe(true);
        const expected = point(frame, [6.2, 9.5, 0]),
          actual = valueOf(op.entry)!;
        actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 7));
      }
  });
  it("rotation changes only world transform and keeps manufacturing data local", () => {
    const e = technologyExample("two-hinges"),
      a = createTechnologySession(e.cabinet, e.plan, lib).result;
    const b = resolveTechnology(
      resolveCabinet({
        ...e.cabinet,
        position: [50, 20, -90],
        rotationYDeg: 90,
      }),
      e.plan,
      lib,
    );
    expect(a.operations).toEqual(b.operations);
    const pa = a.scene.parts[0],
      da = buildSheetDrawing(pa, a.operations, a.scene.world),
      db = buildSheetDrawing(pa, b.operations, b.scene.world);
    expect(da.frame).toEqual(db.frame);
    expect(da.worldFrame).not.toEqual(db.worldFrame);
  });
  it("migration reuses the old hinge/rail geometry and full-range motion checks", () => {
    const e = hardwareExample(),
      r = resolveTechnology(e.cabinet, migratePlanV1(e.plan), lib);
    expect(r.scene.parts).toEqual(e.assembly.parts);
    expect(r.scene.visual).toEqual(e.assembly.visual);
    const range = inspectMotionRange(r.scene, r.scene.motions[0].id, [], 12);
    expect(range.samples).toHaveLength(13);
    expect(range.clearanceCertified).toBe(false);
  });
  it("drawing DTO includes pitch dimensions and a hardware/fastener legend", () => {
    const e = technologyExample("handles"),
      r = createTechnologySession(e.cabinet, e.plan, lib).result,
      d = buildSheetDrawing(
        r.scene.parts.find((p) => p.role === "door")!,
        r.operations,
      );
    expect(
      d.dimensions.some((x) => x.kind === "pitch" && x.distance === 128),
    ).toBe(true);
    expect(d.legend).toHaveLength(2);
    expect(d.legend.every((x) => x.fastenings.includes("unknown"))).toBe(true);
  });
});
