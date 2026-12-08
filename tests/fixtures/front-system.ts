import { frontSystemSchema } from "../../src/hardware/authoring/front-system-schema";
/** SYNTHETIC/workshop fixture: exercises the generic compiler; never OEM evidence. */
export function syntheticFrontSystem() {
  const parameters: Record<string, unknown> = {};
  for (const [k, v] of Object.entries({
    halfGap: 1.5,
    one: 1,
    angle: 90,
    foldAngle: 180,
    d: 3,
    boreDepth: 6,
    length: 16,
    head: 6,
    headHeight: 2,
    stack: 1,
    x: 40,
    y: 40,
  }))
    parameters[k] = {
      status: "workshop",
      value: v,
      unit:
        k === "one"
          ? "count"
          : k.includes("Angle") || k === "angle"
            ? "deg"
            : "mm",
      source: "synthetic",
    };
  return frontSystemSchema.parse({
    authoringVersion: 2,
    product: {
      manufacturer: "SYNTHETIC",
      sku: "TEST-FOLD-SET",
      version: 1,
      label: "Synthetic folding authoring test",
    },
    template: { id: "front.system", version: 1 },
    units: "mm",
    sources: [
      {
        id: "synthetic",
        kind: "workshop",
        title: "Independent synthetic workshop fixture — no OEM qualification",
        checkedAt: "2026-12-08",
      },
    ],
    parameters,
    compatibility: { mechanisms: ["fold-up"], fits: ["full"], ranges: [] },
    components: [
      {
        id: "set",
        product: {
          manufacturer: "SYNTHETIC",
          sku: "TEST-FOLD-SET",
          version: 1,
        },
        label: "Synthetic test set",
        quantity: "one",
        required: true,
        role: "mechanism",
      },
    ],
    mechanics: {
      mode: "conceptual",
      note: "Synthetic rigid board graph, not a manufacturer mechanism",
      joints: [
        {
          id: "upper",
          panel: "a",
          axis: "x",
          pivot: {
            role: "panel.a",
            face: "B",
            uvn: [0, { ref: "pAHeight" }, 0],
          },
          angle: "angle",
          direction: 1,
        },
        {
          id: "lower",
          parent: "upper",
          panel: "b",
          axis: "x",
          pivot: {
            role: "panel.b",
            face: "B",
            uvn: [
              0,
              { op: "add", args: [{ ref: "pBHeight" }, { ref: "halfGap" }] },
              0,
            ],
          },
          angle: "foldAngle",
          direction: -1,
        },
      ],
    },
    geometry: [
      {
        id: "member",
        anchor: { role: "panel.b", face: "B", uvn: [25, 30, -8] },
        shape: "box",
        size: [30, 10, 5],
        control: true,
        accuracy: "visual",
      },
    ],
    operations: ["panel.a", "support.left"].map((role, i) => ({
      id: "pilot-" + i,
      anchor: { role, face: "B", uvn: [{ ref: "x" }, { ref: "y" }, 0] },
      kind: "pilot",
      diameter: "d",
      depth: "boreDepth",
      through: false,
      source: "synthetic",
      fastener: {
        diameter: "d",
        length: "length",
        headDiameter: "head",
        headHeight: "headHeight",
        hardwareThickness: "stack",
        lengthConvention: "under-head",
      },
    })),
    notes: ["SYNTHETIC — not an available product"],
  });
}
