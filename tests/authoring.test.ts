import { describe, it, expect } from "vitest";
import {
  compileDefinition,
  canonicalDefinition,
  fingerprint,
} from "../src/hardware/authoring/compiler";
import {
  hingeDefinition,
  syntheticDefinition,
  authoringExample,
} from "../src/hardware/authoring/examples";
import {
  AuthoringError,
  type HardwareBundle,
} from "../src/hardware/authoring/schema";
import {
  acceptDefinition,
  getHardwareBundle,
  documentValue,
  validateDocument,
  localDefinitions,
} from "../src/hardware/authoring/document";
import { poseAssembly } from "../src/hardware/motion";
import { point, rotateY, compose } from "../src/hardware/math";
import { valueOf } from "../src/hardware/schema";
import { localPoint } from "../src/hardware/technology/frames";
import { resolveCabinet, generateResolvedCabinet } from "../src/engine/cabinet";
import {
  resolveAuthored,
  authoredLibrary,
} from "../src/hardware/authoring/resolve";
import { extendedDefinition } from "../src/hardware/authoring/examples";
import { faceSpace } from "../src/hardware/technology/frames";
import { createApi } from "../src/api";
import { generateParts } from "../src/engine";
import { exampleProject } from "../src/library";
import { buildSheetDrawing } from "../src/hardware/technology/drawing";
import { saveLocalProject, loadLocalProject } from "../src/api/storage";
import { hardwareAiContract } from "../src/hardware/authoring/contract";
const near = (a: number[], b: number[]) =>
  a.forEach((v, i) => expect(v).toBeCloseTo(b[i], 7));
function memory() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => m.set(k, v),
    removeItem: (k: string) => m.delete(k),
    clear: () => m.clear(),
    key: () => null,
    get length() {
      return m.size;
    },
  } as Storage;
}
function projectBundle() {
  const api = createApi(exampleProject()),
    project = api.getSnapshot().project,
    parts = generateParts(project),
    door = parts.find((p) => p.role === "door")!,
    side = parts.find((p) => p.role === "side-left")!;
  const definition = hingeDefinition();
  const bundle: HardwareBundle = {
    bundleVersion: 1,
    definitions: [definition],
    bindings: [
      {
        id: "test-hinge",
        kind: "hinge",
        cabinetId: door.objectId,
        product: {
          manufacturer: "GTV",
          sku: definition.product.sku,
          version: definition.product.version,
        },
        partId: door.id,
        sideId: side.id,
        hand: "left",
      },
    ],
  };
  return { api, project, bundle };
}
describe("authoring compiler", () => {
  it("compiles the exact reference with NF15/K4 and unknown screws, not the similarly named SKU", () => {
    const c = compileDefinition(hingeDefinition());
    expect(c.product.sku).toBe("ZM-FCHC090BEO");
    expect(c.n("k")).toBe(4);
    expect(c.readiness.production).toBe(false);
    expect(c.product.fastenings[0].length.state).toBe("unknown");
  });
  it.each(["left", "right"] as const)("keeps unqualified cup screw marks on their documented entries (%s)", (hand) => {
    const definition = hingeDefinition();
    expect(definition.parameters.cupPilotDiameter.status).toBe("unknown");
    const result = authoringExample(definition, hand);
    const cupPilots = result.operations.filter((op) => op.templateKey.startsWith("cup-pilot"));
    expect(cupPilots).toHaveLength(2);
    expect(result.scene.colliders.some((item) => item.kind === "screw")).toBe(false);
    for (const op of cupPilots) {
      expect(op.diameter.state).toBe("unknown");
      const screw = result.fastenings.find((item) => item.id === op.id + "/fastener")!;
      expect(screw.status).toBe("partial");
      expect(screw.head).toEqual(valueOf(op.entry));
      expect(screw.partId).toBe(op.partId);
    }
  });
  it("accepts a partial visual draft without promoting it to placement", () => {
    const d = hingeDefinition();
    delete d.parameters.cupDepth;
    const c = compileDefinition(d);
    expect(c.readiness.placement).toBe(false);
    expect(c.product.profile).toHaveProperty("cupDepth.state", "unknown");
  });
  it("resolves dimensional AST and inherited unknowns", () => {
    const d = hingeDefinition();
    d.parameters.double = {
      status: "derived",
      unit: "mm",
      source: d.sources[0].id,
      expr: { op: "mul", args: [{ ref: "k" }, 2] },
    };
    expect(compileDefinition(d).n("double")).toBe(8);
    d.parameters.k = { status: "unknown", reason: "Missing" };
    expect(compileDefinition(d).n("double")).toBeUndefined();
  });
  it.each([
    "cycle",
    "ref",
    "zero",
    "unit",
    "source",
    "authority",
    "limit",
    "script",
    "prototype",
    "deep",
  ])("atomically rejects %s", (kind) => {
    const d = hingeDefinition();
    const src = d.sources[0].id;
    if (kind === "cycle")
      d.parameters.k = {
        status: "derived",
        unit: "mm",
        source: src,
        expr: { ref: "k" },
      };
    if (kind === "ref")
      d.parameters.k = {
        status: "derived",
        unit: "mm",
        source: src,
        expr: { ref: "absent" },
      };
    if (kind === "zero")
      d.parameters.k = {
        status: "derived",
        unit: "mm",
        source: src,
        expr: { op: "div", args: [{ ref: "cupDepth" }, 0] },
      };
    if (kind === "unit")
      d.parameters.k = {
        status: "documented",
        unit: "deg",
        source: src,
        value: 4,
      };
    if (kind === "source")
      (d.parameters.k as { source: string }).source = "absent";
    if (kind === "authority") d.sources[0].kind = "design";
    if (kind === "limit")
      for (let i = 0; i < 130; i++)
        d.parameters["x" + i] = { status: "unknown", reason: "?" };
    if (kind === "script") Object.assign(d, { script: "alert(1)" });
    if (kind === "prototype")
      Object.defineProperty(d.parameters, "__proto__", {
        value: { status: "unknown", reason: "?" },
        enumerable: true,
      });
    if (kind === "deep") {
      let x: unknown = 1;
      for (let i = 0; i < 30; i++) x = { op: "add", args: [x, 1] };
      d.parameters.k = {
        status: "derived",
        unit: "mm",
        source: src,
        expr: x as never,
      };
    }
    expect(() => compileDefinition(d)).toThrow(AuthoringError);
  });
  it("rejects unsafe URLs, wrong family/version, large JSON and cyclic JS objects", () => {
    const d = hingeDefinition();
    d.sources[0].url = "javascript:alert(1)";
    expect(() => compileDefinition(d)).toThrow();
    expect(() =>
      compileDefinition({
        ...hingeDefinition(),
        template: { id: "flap", version: 1 },
      }),
    ).toThrow();
    expect(() => compileDefinition(" ".repeat(256001))).toThrow();
    const o: Record<string, unknown> = {};
    o.self = o;
    expect(() => compileDefinition(o)).toThrow();
  });
  it("canonical identity ignores property order; local conflicts never overwrite old versions", () => {
    const d = hingeDefinition(),
      storage = memory();
    acceptDefinition(d, storage);
    acceptDefinition(d, storage);
    expect(localDefinitions(storage)).toHaveLength(1);
    const changed = hingeDefinition();
    changed.notes.push("changed");
    expect(() => acceptDefinition(changed, storage)).toThrow(/CONFLICT/);
    expect(localDefinitions(storage)[0]).toEqual(d);
    changed.product.version = 3;
    acceptDefinition(changed, storage);
    expect(localDefinitions(storage)).toHaveLength(2);
    expect(fingerprint(d)).toBe(
      fingerprint({
        ...d,
        parameters: Object.fromEntries(Object.entries(d.parameters).reverse()),
      }),
    );
    expect(canonicalDefinition(d)).not.toBe(canonicalDefinition(changed));
  });
  it("standalone generated contract contains real schema, limits, examples and supported families", () => {
    const text = hardwareAiContract();
    expect(text).toContain('"authoringVersion"');
    expect(text).toContain('"additionalProperties": false');
    expect(text).toContain("slide.ball@1");
    expect(text).toContain("NOT_RUN");
    expect(text).toContain("pilotDiameter");
  });
});
describe("shared mounting, movement, UVN and BOM", () => {
  it.each(["left", "right"] as const)(
    "keeps %s cup and screws attached to their real board through all motion samples",
    (hand) => {
      const r = authoringExample(hingeDefinition(), hand),
        scene = r.scene,
        m = scene.motions[0];
      expect(r.fastenings).toHaveLength(4);
      expect(r.operations).toHaveLength(5);
      const start = poseAssembly(scene, { [m.id]: 0 });
      for (const t of [0, 0.2, 0.5, 0.75, 1]) {
        const p = poseAssembly(scene, { [m.id]: t });
        for (const screw of r.fastenings) {
          const board = p.colliders.find((c) => c.id === screw.partId)!,
            closed = start.colliders.find((c) => c.id === screw.partId)!,
            head = p.visual.find((v) => v.id === screw.id + "/head")!;
          expect(head).toBeDefined();
          const closedHead = start.visual.find((v) => v.id === head.id)!;
          const center = point(
            head.frame,
            head.size.map((v) => v / 2) as [number, number, number],
          );
          const relative = localPoint(
            closed.frame,
            point(
              closedHead.frame,
              closedHead.size.map((v) => v / 2) as [number, number, number],
            ),
          );
          near(center, point(board.frame, relative));
          if (screw.partId === m.partIds[0]) {
            expect(board.frame).not.toBeUndefined();
            expect(head.motionId).toBe(m.id);
          } else near(board.frame.origin, closed.frame.origin);
        }
        const links = p.visual.filter((v) => v.linkageProxy);
        expect(links).toHaveLength(2);
        for (const l of links) expect(l.size[1]).toBeGreaterThan(0);
      }
      for (const op of r.operations) {
        const part = scene.parts.find((p) => p.id === op.partId)!;
        const uv = valueOf(op.uv)!;
        near(valueOf(op.entry)!, faceSpace(part, op.face, uv).entry);
        near(valueOf(op.direction)!, faceSpace(part, op.face, uv).inward);
        const screw = r.fastenings.find((f) => f.id === op.id + "/fastener");
        if (screw) {
          near(screw.entry, valueOf(op.entry)!);
          expect(screw.product).toBeNull();
        }
      }
      expect(r.readiness.production).toBe(false);
    },
  );
  it.each(["left", "right"] as const)(
    "replicates asymmetric geometry and keeps four screws per station for %s hinges",
    (hand) => {
      const d = hingeDefinition();
      d.geometry = [
        {
          id: "contour",
          component: "cup",
          shape: "polygon",
          size: [3, 2, 4],
          origin: [5, -2, 1],
          points: [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5]],
          accuracy: "visual",
        },
        {
          id: "rail",
          component: "plate",
          shape: "box",
          size: [3, 2, 4],
          origin: [5, 0, 1],
          accuracy: "visual",
        },
      ];
      const example = authoringExample(d, hand),
        plan = structuredClone(example.plan),
        intent = plan.intents[0];
      if (intent.kind !== "hinge") throw Error("Expected hinge");
      intent.mounts = [
        { key: "lower", y: 100 },
        { key: "upper", y: 260 },
      ];
      const r = resolveAuthored(
          example.cabinet,
          plan,
          [compileDefinition(d)],
          generateResolvedCabinet(example.cabinet),
        ),
        visual = r.scene.visual,
        motion = r.scene.motions[0];
      const details = visual.filter((v) => v.id.includes("/custom/"));
      expect(details).toHaveLength(4);
      expect(new Set(details.map((v) => v.id)).size).toBe(4);
      expect(r.operations).toHaveLength(10);
      expect(r.fastenings).toHaveLength(8);
      for (const station of intent.mounts) {
        const cup = r.operations.find(
          (o) => o.kind === "cup" && o.hardwareId.endsWith("/" + station.key),
        )!;
        const detail = details.find(
          (v) => v.id.endsWith("/" + station.key + "/custom/contour"),
        )!;
        const plate = details.find(
          (v) => v.id.endsWith("/" + station.key + "/fixed/custom/rail"),
        )!;
        expect(detail.frame.origin[0] - valueOf(cup.entry)![0]).toBeCloseTo(
          hand === "left" ? -12.5 : 9.5,
        );
        expect(Boolean(detail.authoringGeometry?.mirrorX)).toBe(hand === "right");
        expect(detail.mountedPartId).toBe(intent.doorId);
        expect(plate.mountedPartId).toBe(intent.sideId);
        expect(detail.motionId).toBe(motion.id);
        expect(plate.motionId).toBeUndefined();
      }
      const open = poseAssembly(r.scene, { [motion.id]: 1 });
      for (const screw of r.fastenings) {
        const closedHead = visual.find((v) => v.id === screw.id + "/head")!;
        const openHead = open.visual.find((v) => v.id === closedHead.id)!;
        expect(closedHead.mountedPartId).toBe(screw.partId);
        expect(visual.find((v) => v.id === screw.id + "/shaft")?.mountedPartId)
          .toBe(screw.partId);
        expect(visual.find((v) => v.id === screw.id + "/tip")?.mountedPartId)
          .toBe(screw.partId);
        if (screw.partId === intent.sideId)
          near(openHead.frame.origin, closedHead.frame.origin);
        else expect(openHead.frame.origin).not.toEqual(closedHead.frame.origin);
      }
      expect(r.readiness.production).toBe(false);
    },
  );
  it("rejects physically impossible fastening dimensions without promoting unknown data", () => {
    const d = hingeDefinition();
    d.parameters.invalidLength = {
      status: "documented",
      value: -1,
      unit: "mm",
      source: d.sources[0].id,
    };
    d.fastenings[0].length = "invalidLength";
    expect(() => compileDefinition(d)).toThrow(/SIZE/);
    d.parameters.invalidLength = {
      status: "unknown",
      unit: "mm",
      reason: "Not dimensioned",
    };
    expect(() => compileDefinition(d)).not.toThrow();
  });
  it("draws actual A/B faces and stable operation ids without creating pilot depths", () => {
    const a = authoringExample(hingeDefinition()),
      b = authoringExample(hingeDefinition());
    expect(a.operations.map((o) => o.id)).toEqual(
      b.operations.map((o) => o.id),
    );
    for (const p of a.scene.parts) {
      const d = buildSheetDrawing(p, a.operations);
      expect(d.views).toHaveLength(6);
      expect(d.operations.every((o) => o.partId === p.id)).toBe(true);
    }
    expect(
      a.operations
        .filter((o) => o.kind === "pilot")
        .every((o) => o.depth.state === "unknown"),
    ).toBe(true);
  });
  it("world rotation transforms head and entry once, not twice", () => {
    const a = authoringExample(hingeDefinition());
    a.scene.world = rotateY([123, 44, 55], 90);
    const pose = poseAssembly(a.scene);
    for (const v of a.scene.visual) {
      if (v.linkageProxy) continue;
      const p = pose.visual.find((x) => x.id === v.id)!;
      near(p.frame.origin, compose(a.scene.world, v.frame).origin);
    }
  });
  it("known screw uses distinct shaft, metal, pilot and depth with breakthrough diagnostics", () => {
    const d = hingeDefinition();
    d.sources.push({
      id: "workshop",
      kind: "workshop",
      title: "Synthetic workshop test, not GTV recommendation",
      checkedAt: "2026-12-07",
    });
    for (const [k, v] of Object.entries({
      screwD: 3.5,
      screwL: 16,
      headD: 7,
      headH: 2,
      metal: 2,
      seat: 0,
      pilotD: 2,
      pilotDepth: 12,
      anchorage: 8,
    }))
      d.parameters[k] = {
        status: "workshop",
        value: v,
        unit: "mm",
        source: "workshop",
      };
    d.fastenings = [
      {
        mount: "cup",
        diameter: "screwD",
        length: "screwL",
        headDiameter: "headD",
        headHeight: "headH",
        hardwareThickness: "metal",
        seatingDepth: "seat",
        pilotDiameter: "pilotD",
        pilotDepth: "pilotDepth",
        minimumAnchorage: "anchorage",
        lengthConvention: "under-head",
      },
    ];
    let a = authoringExample(d);
    const screw = a.fastenings.find((f) => f.id.includes("cup-pilot"))!;
    expect(screw.penetration).toBe(14);
    expect(
      valueOf(
        a.operations.find((o) => o.id + "/fastener" === screw.id)!.diameter,
      ),
    ).toBe(2);
    expect(
      a.scene.diagnostics.some((d) => d.code === "FASTENER_BREAKTHROUGH"),
    ).toBe(false);
    d.parameters.screwL = {
      status: "workshop",
      value: 30,
      unit: "mm",
      source: "workshop",
    };
    a = authoringExample(d);
    expect(
      a.scene.diagnostics.some((d) => d.code === "FASTENER_BREAKTHROUGH"),
    ).toBe(true);
    expect(a.readiness.production).toBe(false);
  });
  it("does not generate slide screws where vertical drilling references are unknown", () => {
    const r = authoringExample(syntheticDefinition("slide.ball"));
    expect(
      r.scene.visual.filter((v) => v.authoringGeometry?.kind === "U"),
    ).toHaveLength(6);
    expect(r.fastenings).toHaveLength(0);
    const m = r.scene.motions[0],
      a = poseAssembly(r.scene),
      b = poseAssembly(r.scene, { [m.id]: 1 });
    for (const v of a.visual.filter((v) => v.id.endsWith("/fixed")))
      near(v.frame.origin, b.visual.find((x) => x.id === v.id)!.frame.origin);
    expect(
      b.visual.find((v) => v.id.endsWith("/moving"))!.frame.origin[2],
    ).toBeGreaterThan(
      a.visual.find((v) => v.id.endsWith("/moving"))!.frame.origin[2],
    );
  });
  it("handle has two board-linked fasteners and real through holes", () => {
    const r = authoringExample(syntheticDefinition("handle.bar"));
    expect(r.fastenings).toHaveLength(2);
    expect(r.operations.every((o) => o.through)).toBe(true);
    expect(r.fastenings.every((f) => f.status === "partial")).toBe(true);
  });
});
describe("versioned runtime project dependencies", () => {
  it("applies through API history and survives serialization in an empty library", () => {
    const { api, bundle } = projectBundle(),
      before = api.serializeProject();
    expect(api.applyHardware(bundle, 0).ok).toBe(true);
    const serialized = api.serializeProject();
    expect(JSON.parse(serialized).hardwareProjectVersion).toBe(1);
    expect(api.execute({ op: "undo", payload: {} }).ok).toBe(true);
    expect(api.serializeProject()).toBe(before);
    expect(api.execute({ op: "redo", payload: {} }).ok).toBe(true);
    expect(api.serializeProject()).toBe(serialized);
    const restored = createApi(JSON.parse(serialized));
    expect(restored.serializeProject()).toBe(serialized);
    expect(
      getHardwareBundle(restored.getSnapshot().project)!.definitions[0].product
        .version,
    ).toBe(bundle.definitions[0].product.version);
  });
  it("preserves embedded definitions on resize, blocks stale revision and bad dependencies atomically", () => {
    const { api, bundle } = projectBundle();
    expect(api.applyHardware(bundle, 0).ok).toBe(true);
    const state = api.serializeProject();
    expect(api.applyHardware(bundle, 0).ok).toBe(false);
    expect(api.serializeProject()).toBe(state);
    const raw = JSON.parse(state);
    raw.hardware.definitions = [];
    expect(api.importText(JSON.stringify(raw)).ok).toBe(false);
    expect(api.serializeProject()).toBe(state);
    const current = api.getSnapshot().project.objects[0];
    expect(
      api.execute({
        op: "update_params",
        payload: { id: current.id, params: { height: 2200 } },
      }).ok,
    ).toBe(true);
    expect(
      JSON.parse(api.serializeProject()).hardware.definitions,
    ).toHaveLength(1);
  });
  it("local storage saves the explicit envelope, while naked v1/v2/v3 schemas remain unchanged", () => {
    const { api, bundle } = projectBundle(),
      storage = memory();
    api.applyHardware(bundle, 0);
    expect(saveLocalProject(api.getSnapshot().project, storage)).toBeNull();
    const load = loadLocalProject(storage);
    expect(load?.ok).toBe(true);
    if (load?.ok) {
      expect(createApi(load.data).serializeProject()).toBe(
        api.serializeProject(),
      );
      expect(documentValue(load.data)).toEqual(
        JSON.parse(api.serializeProject()),
      );
    }
    expect(
      validateDocument({
        ...JSON.parse(api.serializeProject()),
        hardwareProjectVersion: 99,
      }).ok,
    ).toBe(false);
    expect(Object.isFrozen(getHardwareBundle(api.getSnapshot().project))).toBe(
      true,
    );
  });
});

describe("authoring application boundaries", () => {
  it.each([16, 18, 19])(
    "respects documented front thickness %s with unchanged NF15",
    (thickness) => {
      const d = hingeDefinition(),
        c = compileDefinition(d),
        cabinet = resolveCabinet({
          id: "t",
          instance: {
            modules: {
              dimensions: { width: 450, height: 360, depth: 300 },
              carcass: { thickness },
              shelves: { count: 0 },
              fronts: { count: 1, gap: thickness - 15 },
            },
          },
        }),
        parts = generateResolvedCabinet(cabinet),
        door = parts.find((p) => p.role === "door")!,
        side = parts.find((p) => p.role === "side-left")!;
      const plan = {
        hardwareSchemaVersion: 1 as const,
        cabinetId: "t",
        intents: [
          {
            id: "test",
            product: {
              manufacturer: d.product.manufacturer,
              sku: d.product.sku,
              version: d.product.version,
            },
            sectionId: "root",
            kind: "hinge" as const,
            hand: "left" as const,
            doorId: door.id,
            sideId: side.id,
            mounts: [{ key: "middle", y: 180 }],
          },
        ],
      };
      if (thickness === 19)
        expect(() => resolveAuthored(cabinet, plan, [c], parts)).toThrow(
          /Grubość/,
        );
      else {
        const r = resolveAuthored(cabinet, plan, [c], parts);
        expect(r.fastenings).toHaveLength(4);
        expect(r.scene.motions[0].conceptual).toBe(true);
        expect(r.readiness.motion).toBe("conceptual");
      }
    },
  );
  it("extended visual AST generates additions without changing holes or their IDs", () => {
    const a = authoringExample(syntheticDefinition("handle.bar")),
      b = authoringExample(extendedDefinition());
    expect(b.scene.visual.some((v) => v.id.includes("/custom/"))).toBe(true);
    expect(
      b.operations.map((o) => ({ kind: o.kind, uv: valueOf(o.uv) })),
    ).toEqual(a.operations.map((o) => ({ kind: o.kind, uv: valueOf(o.uv) })));
  });
  it("namespace source IDs per product so two manufacturers may use source1 safely", () => {
    const a = hingeDefinition(),
      b = hingeDefinition();
    b.product.manufacturer = "SECOND";
    b.sources[0].title = "Different evidence, same local source id";
    const c = compileDefinition(b);
    const lib = authoredLibrary([compileDefinition(a), c]);
    const refs = lib.products
      .filter((p) => p.sku === a.product.sku && p.version === a.product.version)
      .map((p) =>
        p.family === "hinge.cup" ? p.profile.cupDiameter.sources[0] : undefined,
      );
    expect(new Set(refs).size).toBe(2);
    expect(refs.every((id) => lib.sources.some((s) => s.id === id))).toBe(true);
  });
});

it("visual values never become machining coordinates or pilot dimensions", () => {
  const d = syntheticDefinition("handle.bar");
  d.parameters.pitch = {
    status: "visual",
    value: 128,
    unit: "mm",
    source: d.sources[0].id,
  };
  const r = authoringExample(d);
  expect(
    r.operations.every(
      (o) => o.uv.state === "unknown" && o.entry.state === "unknown",
    ),
  ).toBe(true);
  expect(r.fastenings).toHaveLength(0);
  expect(r.readiness.machining).toBe(false);
});
