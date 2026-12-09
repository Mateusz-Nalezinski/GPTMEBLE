import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020";
import {
  resolveCabinet,
  generateResolvedCabinet,
  resolveCabinetV1,
} from "../src/engine/cabinet";
import { exampleProject } from "../src/library";
import { validateProject } from "../src/domain/schema";
import {
  productSchema,
  familyModelSchema,
  librarySchema,
  hardwarePlanSchema,
  operationSchema,
  known,
  unknown,
  valueOf,
  type Operation,
  type Product,
  type Vec,
  mountingPointSchema,
  mountingPlaneSchema,
} from "../src/hardware/schema";
import { gtvLibrary, getProduct } from "../src/hardware/gtv";
import { generateFamily, checkFastening } from "../src/hardware/families";
import { resolveHardware } from "../src/hardware/assembly";
import { hardwareExample, demoCabinetInput } from "../src/hardware/examples";
import {
  inspectOperations,
  operationSpace,
  operationBounds,
} from "../src/hardware/operations";
import { checkCollisions, type Collider } from "../src/hardware/collision";
import { identityFrame, rotateY, point, boxBounds } from "../src/hardware/math";
import {
  poseAssembly,
  inspectMotionRange,
  motionFrame,
} from "../src/hardware/motion";
import { inspectMachining } from "../src/hardware/machining";
import { hardwareArtifacts } from "../scripts/hardware-artifacts";
const product = (sku: string) =>
  getProduct({ manufacturer: "GTV", sku, version: 1 });
const hinge = () => product("ZM-DCHCB09-3DBEO");
const board = () =>
  hardwareExample().assembly.parts.find((p) => p.role === "door")!;
const fact = (n: number) => known(n, "test");
function op(patch: Partial<Operation> = {}): Operation {
  return {
    schemaVersion: 1,
    id: "operation",
    partId: board().id,
    hardwareId: "fixture",
    kind: "blind",
    face: "back",
    at: known([50, 50] as [number, number], "test"),
    diameter: fact(5),
    depth: fact(12),
    length: unknown(),
    width: unknown(),
    angle: unknown(),
    axis: "u",
    sources: ["test"],
    ...patch,
  };
}
function cube(
  id: string,
  origin: Vec,
  size: Vec = [10, 10, 10],
  kind: Collider["kind"] = "hardware",
): Collider {
  return {
    id,
    ownerId: id,
    kind,
    frame: { ...identityFrame, origin },
    size,
    confidence: "exact-box",
  };
}

describe("closed hardware contracts, evidence and pinned configurations", () => {
  it("validates five documented profiles and every source reference", () => {
    expect(librarySchema.parse(gtvLibrary).products).toHaveLength(5);
    for (const p of gtvLibrary.products) {
      expect(productSchema.safeParse(p).success).toBe(true);
      const m = generateFamily(p);
      expect(familyModelSchema.safeParse(m).success).toBe(true);
      expect(
        familyModelSchema.safeParse({ ...m, meshCode: "arbitrary" }).success,
      ).toBe(false);
      for (const v of m.mounts)
        expect(mountingPointSchema.safeParse(v).success).toBe(true);
      for (const v of m.planes)
        expect(mountingPlaneSchema.safeParse(v).success).toBe(true);
    }
  });
  it("does not turn absent data into zero, M4, or a guessed pilot", () => {
    const p = product("UZ-G1-128-05");
    if (p.family !== "handle.bar") throw Error();
    expect(p.profile.holeDiameter.state).toBe("unknown");
    expect(p.fastenings[0].thread.state).toBe("unknown");
    expect(
      productSchema.safeParse({
        ...p,
        profile: { ...p.profile, holeDiameter: { state: "unknown", value: 5 } },
      }).success,
    ).toBe(false);
  });
  it("rejects unknown fields, generators, families, nonfinite dimensions and unpinned versions", () => {
    const p = hinge();
    for (const bad of [
      { ...p, script: "evil" },
      { ...p, generatorVersion: 2 },
      { ...p, version: 0 },
      { ...p, family: "table" },
      { ...p, minimumGap: fact(Infinity) },
    ])
      expect(productSchema.safeParse(bad).success).toBe(false);
    expect(() =>
      getProduct({ manufacturer: "GTV", sku: p.sku, version: 2 }),
    ).toThrow();
  });
  it("rejects fake provenance, duplicate versions and source IDs", () => {
    const lib = structuredClone(gtvLibrary);
    lib.products[0].minimumGap = known(1, "missing");
    expect(librarySchema.safeParse(lib).success).toBe(false);
    expect(
      librarySchema.safeParse({
        ...gtvLibrary,
        products: [...gtvLibrary.products, gtvLibrary.products[0]],
      }).success,
    ).toBe(false);
    expect(
      librarySchema.safeParse({
        ...gtvLibrary,
        sources: [...gtvLibrary.sources, gtvLibrary.sources[0]],
      }).success,
    ).toBe(false);
  });
  it("protects the built-in library and returns isolated editable product copies", () => {
    expect(Object.isFrozen(gtvLibrary.products[0].dimensions)).toBe(true);
    const p = hinge();
    p.label = "changed";
    expect(hinge().label).not.toBe("changed");
  });
  it("distinguishes nominal H45 from 44.5 drawing and from unknown measured dimensions", () => {
    const p = product("PK-0-H45-450");
    expect(valueOf(p.dimensions.nominal.height)).toBe(45);
    expect(valueOf(p.dimensions.drawing.height)).toBe(44.5);
    expect(p.dimensions.measured.height.state).toBe("unknown");
  });
  it("does not attribute confirmat dimensions to the wood-screw page", () => {
    const p = product("WK-CF0750-01");
    if (p.family !== "fastener.confirmat") throw Error();
    expect(p.profile.length.sources).toEqual(["cat-confirmat"]);
    expect(valueOf(p.profile.headDiameter)).toBe(10);
  });
  it("rejects invalid overlay tables and handle pitch larger than the handle", () => {
    const p = hinge();
    if (p.family !== "hinge.cup") throw Error();
    expect(
      productSchema.safeParse({
        ...p,
        profile: {
          ...p.profile,
          overlayTable: known(
            [
              { overlay: 17, k: fact(3) },
              { overlay: 17, k: fact(4) },
            ],
            "test",
          ),
        },
      }).success,
    ).toBe(false);
    const h = product("UZ-G1-128-05");
    if (h.family !== "handle.bar") throw Error();
    expect(
      productSchema.safeParse({
        ...h,
        profile: { ...h.profile, pitch: fact(1000) },
      }).success,
    ).toBe(false);
  });
  it("supports another manufacturer by configuration with the same family generator", () => {
    const p = product("UZ-G1-128-05");
    if (p.family !== "handle.bar") throw Error();
    const custom: Product = {
      ...p,
      manufacturer: "Test",
      sku: "TEST-96",
      profile: {
        ...p.profile,
        pitch: known(
          96,
          "g1-page",
          "Synthetic test fixture, not a real product.",
        ),
      },
    };
    const m = generateFamily(custom);
    expect(valueOf(m.mounts[0].position)).toEqual([-48, 0, 0]);
    expect(m.visual.map((v) => v.id)).toContain("TEST-96/bar");
  });
  it("keeps generated files reproducible and JSON schema rejects nested extra properties", () => {
    const artifacts = hardwareArtifacts();
    for (const [path, value] of Object.entries(artifacts))
      expect(readFileSync(path, "utf8").replaceAll("\r\n", "\n"), path).toBe(
        value,
      );
    const ajv = new Ajv2020({ strict: false, validateFormats: false }),
      validate = ajv.compile(
        JSON.parse(artifacts["public/hardware/plan.v1.schema.json"]),
      );
    const plan = hardwareExample().plan;
    expect(validate(plan)).toBe(true);
    expect(
      validate({ ...plan, intents: [{ ...plan.intents[0], eval: "evil" }] }),
    ).toBe(false);
  });
  it("records all 788 pages without copying catalogue text into the audit", () => {
    const a = JSON.parse(
      readFileSync("docs/hardware/catalogue-audit.json", "utf8"),
    );
    expect(a.pdfPages).toBe(788);
    expect(a.pages.map((p: { pdfPage: number }) => p.pdfPage)).toEqual(
      Array.from({ length: 788 }, (_, i) => i + 1),
    );
    expect(a.pages[146]).toMatchObject({
      pdfPage: 147,
      printedPage: 145,
      section: "slides",
    });
    expect(a.pages.every((p: object) => !("text" in p))).toBe(true);
  });
});

describe("cabinet composition, geometry, drilling and stable identities", () => {
  it("preserves the complete cabinet parts and cutlist identity without modifying inputs", () => {
    const { cabinet, plan } = hardwareExample(),
      before = JSON.stringify(cabinet),
      input = structuredClone(plan),
      a = resolveHardware(cabinet, plan);
    expect(a.parts).toEqual(generateResolvedCabinet(cabinet));
    expect(JSON.stringify(cabinet)).toBe(before);
    expect(plan).toEqual(input);
    expect(a.productionReady).toBe(false);
  });
  it("does not silently extend public JSON v1 with a hardware plan", () => {
    const p = exampleProject();
    expect(validateProject({ ...p, hardware: hardwareExample().plan }).ok).toBe(
      false,
    );
  });
  it("keeps legacy v1 IDs when a compatible v1 cabinet is adapted", () => {
    const p = exampleProject().objects[0];
    if (p.type !== "cabinet.basic") throw Error();
    const c = resolveCabinetV1({
        ...p,
        params: { ...p.params, gap: 1, doorCount: 1 },
      }),
      a = resolveHardware(c, {
        hardwareSchemaVersion: 1,
        cabinetId: c.id,
        intents: [],
      });
    expect(a.parts.map((p) => p.id)).toContain(`${c.id}/door/0`);
  });
  it("computes cup centres, 45 mm cup pitch and the inline plate holes at 24/56 mm", () => {
    const a = hardwareExample().assembly,
      cups = a.operations.filter((o) => o.kind === "cup");
    expect(cups.map((o) => valueOf(o.at))).toEqual([
      [20.5, 99],
      [20.5, 619],
    ]);
    expect(valueOf(cups[0].diameter)).toBe(35);
    expect(valueOf(cups[0].depth)).toBe(12);
    const plate = a.operations.filter((o) =>
      o.id.includes("lower/plate-pilot"),
    );
    expect(plate.map((o) => valueOf(o.at))).toEqual([
      [515, 100],
      [483, 100],
    ]);
    const pilots = a.operations.filter((o) => o.id.includes("lower/cup-pilot"));
    expect(pilots.map((o) => valueOf(o.at))).toEqual([
      [11, 76.5],
      [11, 121.5],
    ]);
  });
  it("mirrors the right hinge and its plate mounting face", () => {
    const { cabinet, plan } = hardwareExample();
    const h = plan.intents[0];
    if (h.kind !== "hinge") throw Error();
    h.hand = "right";
    h.sideId = generateResolvedCabinet(cabinet).find(
      (p) => p.role === "side-right",
    )!.id;
    const a = resolveHardware(cabinet, plan);
    expect(valueOf(a.operations[0].at)).toEqual([427.5, 99]);
    expect(a.operations.find((o) => o.id.includes("plate-pilot"))!.face).toBe(
      "back",
    );
  });
  it("refuses unsupported overlay rather than interpolating K or resizing the front", () => {
    const { plan } = hardwareExample(),
      c = resolveCabinet({
        ...demoCabinetInput,
        instance: {
          modules: {
            ...demoCabinetInput.instance.modules,
            fronts: { count: 1, gap: 3 },
          },
        },
      });
    expect(() => resolveHardware(c, plan)).toThrow(/K/);
  });
  it("refuses a conflicting overlay/K and too-thick front", () => {
    const { cabinet, plan } = hardwareExample();
    const h = plan.intents[0];
    if (h.kind !== "hinge") throw Error();
    h.overlay = 18;
    expect(() => resolveHardware(cabinet, plan)).toThrow(/Nałożenie/);
    delete h.overlay;
    h.k = fact(4);
    expect(() => resolveHardware(cabinet, plan)).toThrow(/K/);
    delete h.k;
    const c = resolveCabinet({
      ...demoCabinetInput,
      instance: {
        modules: {
          ...demoCabinetInput.instance.modules,
          carcass: { thickness: 19 },
        },
      },
    });
    expect(() => resolveHardware(c, plan)).toThrow(/Grubość/);
  });
  it("requires valid stable plates, sections, cabinet and matching family", () => {
    for (const mutate of [
      (p: ReturnType<typeof hardwareExample>["plan"]) => {
        p.cabinetId = "other";
      },
      (p: ReturnType<typeof hardwareExample>["plan"]) => {
        p.intents[0].sectionId = "nested";
      },
      (p: ReturnType<typeof hardwareExample>["plan"]) => {
        if (p.intents[0].kind === "hinge") p.intents[0].doorId = "missing";
      },
      (p: ReturnType<typeof hardwareExample>["plan"]) => {
        p.intents[0].product.sku = "UZ-G1-128-05";
      },
    ]) {
      const { cabinet, plan } = hardwareExample();
      mutate(plan);
      expect(() => resolveHardware(cabinet, plan)).toThrow();
    }
  });
  it("counts fastening requirements for each actual hinge, not once for the group", () => {
    const a = hardwareExample().assembly;
    const mounts = a.fastenings.filter((f) => f.hardwareId.includes("hinges"));
    expect(mounts).toHaveLength(2);
    expect(
      mounts
        .flatMap((m) => m.requirements)
        .reduce((sum, r) => sum + (valueOf(r.quantity) ?? 0), 0),
    ).toBe(8);
  });
  it("keeps IDs when hinge mounts are reordered or an existing mount moves", () => {
    const { cabinet, plan, assembly } = hardwareExample();
    const h = plan.intents[0];
    if (h.kind !== "hinge") throw Error();
    h.mounts.reverse();
    h.mounts[0].y = 600;
    const a = resolveHardware(cabinet, plan);
    expect(a.operations.map((o) => o.id).sort()).toEqual(
      assembly.operations.map((o) => o.id).sort(),
    );
    expect(
      valueOf(a.operations.find((o) => o.id.endsWith("upper/cup"))!.at),
    ).toEqual([20.5, 599]);
  });
  it("rejects duplicate intent and mount keys", () => {
    const { plan } = hardwareExample();
    expect(
      hardwarePlanSchema.safeParse({
        ...plan,
        intents: [plan.intents[0], plan.intents[0]],
      }).success,
    ).toBe(false);
    const h = plan.intents[0];
    if (h.kind !== "hinge") throw Error();
    h.mounts.push(h.mounts[0]);
    expect(hardwarePlanSchema.safeParse(plan).success).toBe(false);
  });
  it("computes handle holes and projection and leaves unverified drill diameter unknown", () => {
    const a = hardwareExample().assembly,
      holes = a.operations.filter((o) => o.hardwareId.endsWith("/handle"));
    expect(holes.map((o) => valueOf(o.at))).toEqual([
      [398, 295],
      [398, 423],
    ]);
    expect(
      holes.every(
        (o) => o.diameter.state === "unknown" && o.kind === "through",
      ),
    ).toBe(true);
    const h = a.colliders.find((c) => c.id.endsWith("handle/envelope"))!,
      b = boxBounds(h.frame, h.size);
    expect(b.max[2] - 542 - 18).toBe(26);
    expect(b.max[1] - b.min[1]).toBe(142);
  });
  it("derives drawer mating dimensions and travel from the rail configuration", () => {
    const a = hardwareExample("drawer").assembly;
    expect(a.drawers[0]).toMatchObject({
      outerWidth: 388.6,
      innerWidth: 356.6,
      length: 450,
      sideClearance: 12.7,
      travel: 450,
    });
    expect(
      a.colliders.filter((c) => /\/(fixed|middle|moving)$/.test(c.id)),
    ).toHaveLength(6);
    expect(a.operations.every((o) => o.at.state === "unknown")).toBe(true);
  });
  it("recomputes drawer width on cabinet resize and rejects too-wide/too-shallow carcasses", () => {
    const { plan } = hardwareExample("drawer");
    const input = (width: number, depth = 560) =>
      resolveCabinet({
        ...demoCabinetInput,
        instance: {
          modules: {
            dimensions: { width, height: 720, depth },
            shelves: { count: 0 },
            fronts: { enabled: false, count: 0, gap: 1 },
          },
        },
      });
    expect(resolveHardware(input(500), plan).drawers[0].outerWidth).toBe(438.6);
    expect(() => resolveHardware(input(600), plan)).toThrow(/Szerokość/);
    expect(() => resolveHardware(input(450, 400), plan)).toThrow(/mieści/);
  });
  it("never approves a nominal 4×16 screw for an unknown hinge fastening", () => {
    expect(checkFastening(product("WK-D0416-001"), hinge().fastenings[0])).toBe(
      "unknown",
    );
    expect(checkFastening(product("WK-CF0750-01"), hinge().fastenings[0])).toBe(
      "incompatible",
    );
  });
  it("pins a fastening manufacturer and version and preserves uncertainty of approximate specifications", () => {
    const p = product("WK-D0416-001");
    if (p.family !== "fastener.screw") throw Error();
    p.profile.thread = known("synthetic-thread", "cat-fastener");
    p.profile.headDiameter = fact(8);
    const req: Product["fastenings"][number] = {
      role: "test",
      kind: "wood-screw",
      quantity: fact(1),
      diameter: p.profile.diameter,
      length: p.profile.length,
      headDiameter: p.profile.headDiameter,
      thread: p.profile.thread,
      included: unknown(),
      product: known(
        { manufacturer: p.manufacturer, sku: p.sku, version: p.version },
        "cat-fastener",
      ),
    };
    expect(checkFastening(p, req)).toBe("compatible");
    req.product = known(
      { manufacturer: "Other", sku: p.sku, version: p.version },
      "cat-fastener",
    );
    expect(checkFastening(p, req)).toBe("incompatible");
    req.product = known(
      { manufacturer: p.manufacturer, sku: p.sku, version: 2 },
      "cat-fastener",
    );
    expect(checkFastening(p, req)).toBe("incompatible");
    req.product = known(
      { manufacturer: p.manufacturer, sku: p.sku, version: p.version },
      "cat-fastener",
    );
    req.headDiameter = known(
      8,
      "cat-fastener",
      "synthetic approximate fixture",
      "approximate",
    );
    expect(checkFastening(p, req)).toBe("unknown");
  });
});

describe("shared declarative machining safety", () => {
  it("accepts a fully specified blind hole and derives a through depth from the plate", () => {
    expect(inspectOperations([board()], [op()]).productionReady).toBe(true);
    const o = op({ kind: "through", depth: unknown() });
    expect(inspectOperations([board()], [o]).productionReady).toBe(true);
    expect(
      operationBounds(board(), o)!.max[2] - operationBounds(board(), o)!.min[2],
    ).toBe(18);
  });
  it.each([
    "blind",
    "pilot",
    "cup",
    "counterbore",
    "countersink",
    "groove",
    "edge",
  ] as const)("rejects breakthrough for non-through %s", (kind) => {
    const o = op({
      kind,
      depth: fact(18),
      ...(kind === "edge"
        ? { face: "left", at: known([50, 9] as [number, number], "test") }
        : {}),
      ...(kind === "groove" ? { length: fact(40), width: fact(4) } : {}),
      ...(kind === "countersink" ? { angle: fact(90) } : {}),
    });
    const a = inspectOperations([board()], [o]);
    if (kind === "edge") {
      o.depth = fact(board().width);
      expect(
        inspectOperations([board()], [o]).diagnostics.some(
          (d) => d.code === "BREAKTHROUGH",
        ),
      ).toBe(true);
    } else
      expect(a.diagnostics.some((d) => d.code === "BREAKTHROUGH")).toBe(true);
  });
  it("rejects missing parts, duplicate operations, code and out-of-bounds centres even without a diameter", () => {
    expect(
      inspectOperations([board()], [op({ partId: "absent" })]).diagnostics[0]
        .code,
    ).toBe("PART_NOT_FOUND");
    expect(
      inspectOperations([board()], [op(), op()]).diagnostics.some(
        (d) => d.code === "DUPLICATE_OPERATION",
      ),
    ).toBe(true);
    expect(
      operationSchema.safeParse({ ...op(), code: "subtract()" }).success,
    ).toBe(false);
    expect(
      inspectOperations(
        [board()],
        [
          op({
            diameter: unknown(),
            at: known([-1, 50] as [number, number], "test"),
          }),
        ],
      ).diagnostics.some((d) => d.code === "OUTSIDE_BOARD"),
    ).toBe(true);
  });
  it("checks hole radius, groove endpoints and unknown process readiness", () => {
    expect(
      inspectOperations(
        [board()],
        [op({ at: known([1, 50] as [number, number], "test") })],
      ).diagnostics.some((d) => d.code === "OUTSIDE_BOARD"),
    ).toBe(true);
    const groove = op({
      kind: "groove",
      at: known([20, 20] as [number, number], "test"),
      length: fact(100),
      width: fact(6),
      depth: fact(4),
    });
    expect(inspectOperations([board()], [groove]).productionReady).toBe(true);
    expect(
      operationBounds(board(), groove)!.max[0] -
        operationBounds(board(), groove)!.min[0],
    ).toBe(100);
    groove.length = fact(1000);
    expect(inspectOperations([board()], [groove]).productionReady).toBe(false);
    expect(
      inspectOperations([board()], [op({ diameter: unknown() })])
        .productionReady,
    ).toBe(false);
  });
  it("maps all sheet planes and edge faces without global-coordinate assumptions", () => {
    const a = hardwareExample().assembly,
      side = a.parts.find((p) => p.role === "side-left")!,
      bottom = a.parts.find((p) => p.role === "bottom")!;
    expect(
      operationSpace(side, op({ partId: side.id, face: "front" }))!.inward,
    ).toEqual([-1, 0, 0]);
    expect(
      operationSpace(bottom, op({ partId: bottom.id, face: "front" }))!.inward,
    ).toEqual([0, -1, 0]);
    const edge = op({
      kind: "edge",
      face: "right",
      at: known([100, 9] as [number, number], "test"),
    });
    expect(operationSpace(board(), edge)!.extent).toBe(board().width);
    expect(inspectOperations([board()], [edge]).productionReady).toBe(true);
  });
  it("detects a screw intersecting another bore and reports unresolved bores separately", () => {
    const p = board(),
      o = op(),
      space = operationSpace(p, o)!,
      screw = cube(
        "screw",
        [space.entry[0] - 1, space.entry[1] - 1, space.entry[2]],
        [2, 2, 12],
        "screw",
      );
    const r = inspectMachining(
      [p],
      [o, op({ id: "missing-size", diameter: unknown() })],
      [screw],
    );
    expect(
      r.collision.collisions.some((c) => [c.a, c.b].includes("screw")),
    ).toBe(true);
    expect(r.unknown).toEqual(["missing-size"]);
    expect(r.clearanceCertified).toBe(false);
  });
});

describe("lightweight collisions and full-range approximate motion", () => {
  it("detects an open handle against a neighbouring wall while the closed handle clears it", () => {
    const a = hardwareExample().assembly,
      motion = a.motions[0],
      id = a.colliders.find((c) => c.id.endsWith("handle/envelope"))!.id;
    const open = poseAssembly(a, { [motion.id]: 1 }),
      handle = open.colliders.find((c) => c.id === id)!;
    const wall: Collider = {
      ...handle,
      id: "neighbour-wall",
      ownerId: "neighbour-wall",
      kind: "wall",
    };
    const closed = poseAssembly(a, {}, [wall]),
      opened = poseAssembly(a, { [motion.id]: 1 }, [wall]);
    expect(
      closed.collision.collisions.some(
        (c) => [c.a, c.b].includes(id) && [c.a, c.b].includes(wall.id),
      ),
    ).toBe(false);
    expect(
      opened.collision.collisions.some(
        (c) => [c.a, c.b].includes(id) && [c.a, c.b].includes(wall.id),
      ),
    ).toBe(true);
    expect(
      inspectMotionRange(a, motion.id, [wall], 12).swept.find(
        (s) => s.id === id,
      )!.candidates,
    ).toContain(wall.id);
  });
  it("distinguishes overlap, touching and allowed tolerance", () => {
    expect(
      checkCollisions([cube("a", [0, 0, 0]), cube("b", [9, 0, 0])])
        .collisions[0].status,
    ).toBe("collision");
    expect(
      checkCollisions([cube("a", [0, 0, 0]), cube("b", [10, 0, 0])]).collisions,
    ).toEqual([]);
    expect(
      checkCollisions([cube("a", [0, 0, 0]), cube("b", [9.98, 0, 0])], [], 0.05)
        .collisions,
    ).toEqual([]);
  });
  it("uses OBB SAT to reject false AABB overlap", () => {
    const a = cube("a", [0, 0, 0], [100, 2, 2]);
    a.frame = rotateY([0, 0, 0], 45);
    const b = cube("b", [0, 0, 0], [100, 2, 2]);
    b.frame = rotateY([3, 0, 3], 45);
    expect(checkCollisions([a, b]).collisions).toEqual([]);
  });
  it("limits intended contacts to a named pair and bounded region", () => {
    const a = cube("a", [0, 0, 0]),
      b = cube("b", [9, 0, 0]);
    const contact = {
      a: "a",
      b: "b",
      region: { min: [9, 0, 0] as Vec, max: [10, 10, 10] as Vec },
      reason: "seating",
    };
    expect(checkCollisions([a, b], [contact]).collisions[0].status).toBe(
      "intended",
    );
    b.frame.origin = [5, 0, 0];
    expect(checkCollisions([a, b], [contact]).collisions[0].status).toBe(
      "collision",
    );
  });
  it("rejects malformed control frames, IDs and contact bounds", () => {
    expect(() =>
      checkCollisions([cube("a", [0, 0, 0]), cube("a", [0, 0, 0])]),
    ).toThrow();
    const c = cube("x", [0, 0, 0]);
    c.frame.x = [2, 0, 0];
    expect(() => checkCollisions([c])).toThrow();
    expect(() =>
      checkCollisions(
        [cube("a", [0, 0, 0])],
        [
          {
            a: "a",
            b: "missing",
            region: { min: [0, 0, 0], max: [Infinity, 1, 1] },
            reason: "bad",
          },
        ],
      ),
    ).toThrow();
  });
  it("only exempts a hole from its own host plate", () => {
    const h = cube("hole", [1, 1, 1], [3, 3, 3], "hole");
    h.ownerId = "host";
    expect(
      checkCollisions([h, cube("host", [0, 0, 0], [10, 10, 10], "plate")])
        .collisions,
    ).toEqual([]);
    expect(
      checkCollisions([h, cube("other", [0, 0, 0], [10, 10, 10], "plate")])
        .collisions,
    ).toHaveLength(1);
  });
  it("follows the moving door with its handle regardless of intent ordering", () => {
    const { cabinet, plan } = hardwareExample();
    plan.intents.reverse();
    const a = resolveHardware(cabinet, plan),
      closed = poseAssembly(a),
      open = poseAssembly(a, { [a.motions[0].id]: 1 });
    const id = a.colliders.find((c) => c.id.endsWith("handle/envelope"))!.id;
    expect(open.colliders.find((c) => c.id === id)!.frame.origin).not.toEqual(
      closed.colliders.find((c) => c.id === id)!.frame.origin,
    );
    expect(a.colliders.find((c) => c.id === id)!.motionId).toBe(
      a.motions[0].id,
    );
    expect(motionFrame(a.motions[0], 0)).toEqual(identityFrame);
    expect(a.motions[0].approximate).toBe(true);
  });
  it("keeps stationary slide fixed, moves intermediate halfway and drawer through full travel", () => {
    const a = hardwareExample("drawer").assembly,
      id = a.motions[0].id,
      closed = poseAssembly(a),
      open = poseAssembly(a, { [id]: 1 });
    for (const [suffix, delta] of [
      ["fixed", 0],
      ["middle", 225],
      ["moving", 450],
      ["drawer", 450],
    ] as const) {
      const c = closed.colliders.find((c) => c.id.endsWith(`/${suffix}`))!,
        o = open.colliders.find((x) => x.id === c.id)!;
      expect(o.frame.origin[2] - c.frame.origin[2]).toBe(delta);
    }
  });
  it("applies cabinet rotation and translation exactly once", () => {
    const { plan } = hardwareExample(),
      cabinet = resolveCabinet({
        ...demoCabinetInput,
        position: [1000, 200, 300],
        rotationYDeg: 90,
      }),
      a = resolveHardware(cabinet, plan),
      pose = poseAssembly(a),
      p = a.parts[0];
    expect(pose.colliders.find((c) => c.id === p.id)!.frame.origin).toEqual(
      point(rotateY([1000, 200, 300], 90), p.position),
    );
  });
  it("checks the complete surrogate range including endpoints and a wall in the swept path", () => {
    const a = hardwareExample("drawer").assembly,
      drawer = a.colliders.find((c) => c.kind === "drawer")!,
      wall = cube(
        "wall",
        [drawer.frame.origin[0], drawer.frame.origin[1], 800],
        [10, 100, 10],
        "wall",
      ),
      r = inspectMotionRange(a, a.motions[0].id, [wall], 12);
    expect(r.samples).toHaveLength(13);
    expect(r.samples[0].progress).toBe(0);
    expect(r.samples.at(-1)!.progress).toBe(1);
    expect(
      r.samples.some((s) =>
        s.collisions.some((c) => [c.a, c.b].includes("wall")),
      ),
    ).toBe(true);
    expect(r.swept.find((s) => s.id === drawer.id)!.candidates).toContain(
      "wall",
    );
    expect(r.clearanceCertified).toBe(false);
  });
  it("pads hinge swept envelopes between samples and never claims real-mechanism clearance", () => {
    const a = hardwareExample().assembly,
      r = inspectMotionRange(a, a.motions[0].id, [], 2);
    expect(r.realMechanism).toBe("unknown");
    expect(r.swept.length).toBeGreaterThan(0);
    expect(r.swept.every((s) => s.confidence === "approximate")).toBe(true);
  });
  it("rejects progress, sample counts and unknown motion IDs outside the bounded API", () => {
    const a = hardwareExample().assembly;
    expect(() => poseAssembly(a, { missing: 0.5 })).toThrow();
    expect(() => motionFrame(a.motions[0], NaN)).toThrow();
    expect(() => inspectMotionRange(a, a.motions[0].id, [], 10000)).toThrow();
  });
});
