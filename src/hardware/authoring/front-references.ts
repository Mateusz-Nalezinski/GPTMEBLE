import { hingeDefinition } from "./examples";
import { basicHingeReferences, useMatrixHingeScrews } from "./basic-hinges";
import { basicLiftReferences } from "./basic-lifts";
import {
  frontSystemSchema,
  type FrontSystemDefinition,
} from "./front-system-schema";
import type { HardwareDefinition } from "./schema";
/** Source-exact rows, separate from historical catalogue entries with similar SKU. */
function cup(
  sku: string,
  fit: "full" | "partial" | "inset",
  overlay: number,
  k: number,
  angle: number,
) {
  const hinge = hingeDefinition();
  hinge.sources[0].title =
    "GTV ZM-FCHC090/080/070BEO — planning and mounting, PDF2";
  hinge.product = {
    manufacturer: "GTV",
    sku,
    version: 3,
    label: sku + " H0 / NF" + overlay + " K" + k,
  };
  for (const [name, value] of Object.entries({
    overlay,
    k,
    openingAngle: angle,
  }))
    hinge.parameters[name] = {
      status: "documented",
      value,
      unit: name === "openingAngle" ? "deg" : "mm",
      source: hinge.sources[0].id,
    };
  hinge.parameters.cupPilotDiameter = {
    status: "unknown",
    reason:
      "Cup screw pilot diameter is not dimensioned; the Ø2 marking belongs to mounting plate installation",
    unit: "mm",
  };
  if (fit === "inset") {
    const source = hinge.sources[0].id;
    hinge.parameters.plateDatum = {
      status: "documented",
      value: 37,
      unit: "mm",
      source,
    };
    hinge.parameters.insetAllowance = {
      status: "documented",
      value: 1.5,
      unit: "mm",
      source,
    };
    hinge.parameters.plateSetback = {
      status: "derived",
      expr: {
        op: "add",
        args: [{ ref: "plateDatum" }, { ref: "insetAllowance" }],
      },
      unit: "mm",
      source,
      note: "GTV A=37+Gf+1.5 from side front; front back is Gf behind it, so the shared assembler datum uses A-Gf. Only this source-backed configuration uses that formula.",
    };
  }
  return frontSystemSchema.parse({
    authoringVersion: 2,
    product: hinge.product,
    template: { id: "front.system", version: 1 },
    units: "mm",
    sources: hinge.sources,
    hingeRows: (fit === "full"
      ? [
          [14, 3],
          [15, 4],
          [16, 5],
        ]
      : fit === "partial"
        ? [
            [5, 3],
            [6, 4],
            [7, 5],
          ]
        : [
            [-2, 4],
            [-1, 5],
            [0, 6],
          ]
    ).map((_, i) => ({ overlay: "nf" + i, k: "edgeK" + i })),
    parameters: {
      ...Object.fromEntries(
        (fit === "full"
          ? [
              [14, 3],
              [15, 4],
              [16, 5],
            ]
          : fit === "partial"
            ? [
                [5, 3],
                [6, 4],
                [7, 5],
              ]
            : [
                [-2, 4],
                [-1, 5],
                [0, 6],
              ]
        ).flatMap(([nf, edgeK], i) => [
          [
            "nf" + i,
            {
              status: "documented",
              value: nf,
              unit: "mm",
              source: hinge.sources[0].id,
            },
          ],
          [
            "edgeK" + i,
            {
              status: "documented",
              value: edgeK,
              unit: "mm",
              source: hinge.sources[0].id,
            },
          ],
        ]),
      ),
      one: {
        status: "documented",
        value: 1,
        unit: "count",
        source: hinge.sources[0].id,
      },
    },
    compatibility: { mechanisms: ["swing"], fits: [fit], ranges: [] },
    components: [
      {
        id: "set",
        product: {
          manufacturer: hinge.product.manufacturer,
          sku: hinge.product.sku,
          version: hinge.product.version,
        },
        label: "Hinge with H0 mounting plate; screws not included",
        quantity: "one",
        required: true,
        role: "hinge",
      },
    ],
    mechanics: {
      mode: "conceptual",
      note: "OEM linkage axes and load selection are not documented. NF/K row is exact; it does not certify motion.",
      joints: [],
    },
    geometry: [],
    operations: [],
    hinge,
    notes: [
      "PDF2: exact table row; no interpolation. Pilot depths, fasteners, load rule and tolerances unknown.",
    ],
  });
}

/** Exact GTV SILENTO PRO 155° overlay row for the supplied adjustable H0 plate.
 * Mounting coordinates come from the exact family installation sheet; the
 * intermediate motion remains the existing conceptual preview. */
function silentoPro155(): FrontSystemDefinition {
  const sku = "ZM-HCSLKT155-3DBEO";
  const definition = cup(sku, "full", 15, 5, 155);
  const sources: HardwareDefinition["sources"] = [
    {
      id: "silento-product",
      kind: "product-page",
      title: "GTV SILENTO PRO 155° exact SKU ZM-HCSLKT155-3DBEO",
      url: "https://gtv.com.pl/en/produkt/ZM-HCSLKT155-3DBEO/",
      checkedAt: "2026-12-13",
    },
    {
      id: "silento-mounting",
      kind: "technical-sheet",
      title: "GTV SILENTO PRO 155° installation sheet, mounting and NF/K tables",
      url: "https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/ZM-HCSLKT155_zawias_Silento_PRO_instrukcja_3.pdf",
      pdfPage: 3,
      checkedAt: "2026-12-13",
    },
    {
      id: "silento-plate",
      kind: "technical-sheet",
      title: "GTV adjustable cross plate PZ-HCSL3D-H0-BE0, listed for SILENTO PRO",
      url: "https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/ZM-HCSLKT155_zawias_Silento_PRO_instrukcja_3.pdf",
      pdfPage: 2,
      checkedAt: "2026-12-13",
    },
  ];
  definition.sources = structuredClone(sources);
  definition.hinge!.sources = structuredClone(sources);
  definition.product = {
    manufacturer: "GTV",
    sku,
    version: 1,
    label: "GTV SILENTO PRO 155° – nakładany H0, regulowana płytka, NF15/K5",
  };
  definition.hinge!.product = { ...definition.product };
  definition.hinge!.parameters = {
    ...definition.hinge!.parameters,
    cupDiameter: { status: "documented", value: 35, unit: "mm", source: "silento-mounting" },
    cupDepth: { status: "documented", value: 12, unit: "mm", source: "silento-mounting" },
    cupPitch: { status: "documented", value: 45, unit: "mm", source: "silento-mounting" },
    cupScrewOffset: { status: "documented", value: 9.5, unit: "mm", source: "silento-mounting" },
    plateHeight: { status: "documented", value: 0, unit: "mm", source: "silento-plate" },
    platePitch: { status: "documented", value: 32, unit: "mm", source: "silento-mounting" },
    plateDatum: { status: "documented", value: 37, unit: "mm", source: "silento-mounting" },
    plateSetback: { status: "documented", value: 37, unit: "mm", source: "silento-mounting" },
    overlay: { status: "documented", value: 15, unit: "mm", source: "silento-mounting" },
    k: { status: "documented", value: 5, unit: "mm", source: "silento-mounting" },
    openingAngle: { status: "documented", value: 155, unit: "deg", source: "silento-product" },
    minFrontThickness: { status: "documented", value: 16, unit: "mm", source: "silento-mounting" },
    maxFrontThickness: { status: "documented", value: 18, unit: "mm", source: "silento-mounting" },
    cupPilotDiameter: {
      status: "unknown",
      reason: "The exact SKU installation sheet does not specify a required cup-screw pilot; no pilot is generated.",
      unit: "mm",
    },
    platePilotDiameter: {
      status: "unknown",
      reason: "The drawing does not identify a pilot for the MATRIX screw mounting used here; no pilot is generated.",
      unit: "mm",
    },
    frontMin: { status: "documented", value: 16, unit: "mm", source: "silento-mounting" },
    frontMax: { status: "documented", value: 18, unit: "mm", source: "silento-mounting" },
  };
  definition.hingeRows = [
    { overlay: "nf0", k: "edgeK0" },
    { overlay: "nf1", k: "edgeK1" },
    { overlay: "nf2", k: "edgeK2" },
  ];
  definition.parameters = {
    nf0: { status: "documented", value: 13, unit: "mm", source: "silento-mounting" },
    edgeK0: { status: "documented", value: 3, unit: "mm", source: "silento-mounting" },
    nf1: { status: "documented", value: 14, unit: "mm", source: "silento-mounting" },
    edgeK1: { status: "documented", value: 4, unit: "mm", source: "silento-mounting" },
    nf2: { status: "documented", value: 15, unit: "mm", source: "silento-mounting" },
    edgeK2: { status: "documented", value: 5, unit: "mm", source: "silento-mounting" },
    one: { status: "documented", value: 1, unit: "count", source: "silento-product" },
    minFrontThickness: { status: "documented", value: 16, unit: "mm", source: "silento-mounting" },
    maxFrontThickness: { status: "documented", value: 18, unit: "mm", source: "silento-mounting" },
  };
  definition.compatibility.ranges = [
    { field: "frontThickness", min: "minFrontThickness", max: "maxFrontThickness" },
  ];
  definition.components = [
    {
      id: "hinge",
      product: { manufacturer: "GTV", sku, version: 1 },
      label: "SILENTO PRO 155° hinge, H0 overlay version",
      quantity: "one",
      required: true,
      role: "hinge",
    },
    {
      id: "plate",
      product: { manufacturer: "GTV", sku: "PZ-HCSL3D-H0-BE0", version: 1 },
      label: "Adjustable cross mounting plate H0, included with this set",
      quantity: "one",
      required: true,
      role: "plate",
    },
  ];
  definition.notes = [
    "Exact GTV installation row: H0 overlay NF15/K5; front thickness 16–18 mm; cup Ø35 × 12 mm; plate A=37 mm and vertical fixing pitch 32 mm.",
    "MATRIX replaces the supplied screw set for this practical project scope. Pilot holes are not inferred. Screw-to-slot seating and physical fit are not qualified.",
    "155° is the documented product maximum. The intermediate preview uses approximate existing Cabinet motion and is not OEM kinematics or a collision guarantee.",
  ];
  definition.hinge!.notes = [...definition.notes];
  const withMatrix = useMatrixHingeScrews(definition, sku, 1);
  withMatrix.product.label = "GTV SILENTO PRO 155° – nakładany H0, NF15/K5, MATRIX";
  if (withMatrix.hinge) withMatrix.hinge.product = { ...withMatrix.product };
  return withMatrix;
}
function hf() {
  const source = "blum-hf-top-td142-p2",
    parameters: FrontSystemDefinition["parameters"] = {};
  for (const [name, value, unit] of [
    ["minHeight", 480, "mm"],
    ["maxHeight", 1200, "mm"],
    ["maxWidth", 1800, "mm"],
    ["minDepth", 264, "mm"],
    ["maxDepth", 100000, "mm"],
    ["minLF", 1350, "kg-mm"],
    ["maxLF", 6750, "kg-mm"],
    ["two", 2, "count"],
  ] as const)
    parameters[name] = { status: "documented", value, unit, source };
  // No max depth is specified: omit that constraint instead of inventing a manufacturer maximum.
  delete parameters.maxDepth;
  delete parameters.minDepth;
  return frontSystemSchema.parse({
    authoringVersion: 2,
    product: {
      manufacturer: "Blum",
      sku: "22F2211-HF-top-reference",
      version: 1,
      label: "AVENTOS HF top 22F2211 — partial planning reference",
    },
    template: { id: "front.system", version: 1 },
    units: "mm",
    sources: [
      {
        id: source,
        kind: "technical-sheet",
        title: "TD-142/3 EN/06.26 AVENTOS HF top, planning PDF2",
        url: "https://www.blum.com/file/me55579279_td_dok_bau?country=eu&language=en",
        pdfPage: 2,
        sha256:
          "ac034abc5ebddc3f2fcd42b352165d802e464e84446259c32aa7ee4c004f5615",
        checkedAt: "2026-12-08",
      },
    ],
    compatibility: {
      mechanisms: ["fold-up"],
      fits: ["full"],
      ranges: [
        { field: "height", min: "minHeight", max: "maxHeight" },
        { field: "width", max: "maxWidth" },
        { field: "powerFactor", min: "minLF", max: "maxLF" },
      ],
      powerFactor: "twice-upper-height-times-total-mass",
      symmetry: "upper-at-least-lower",
    },
    components: [
      {
        id: "lifts",
        product: { manufacturer: "Blum", sku: "22F2211", version: 1 },
        label: "Lift mechanisms (system screw variant)",
        quantity: "two",
        required: true,
        role: "mechanism",
      },
      {
        id: "arms",
        label:
          "22F3201 / 22F3501 / 22F3901 according to KH — selection not yet qualified",
        quantity: "two",
        required: true,
        role: "arm",
      },
      {
        id: "upper",
        label: "70T5550.TL + matching plates; count/load must be resolved",
        quantity: "unknownCount",
        required: true,
        role: "hinge",
      },
      {
        id: "middle",
        label: "78Z5500T + 175H3100; count/load must be resolved",
        quantity: "unknownCount",
        required: true,
        role: "middle-hinge",
      },
    ],
    mechanics: {
      mode: "unknown",
      note: "Missing full OEM axis graph, arm mounting positions, fastening stack and verified closed-loop solution. Uses explicitly conceptual board motion only.",
      joints: [],
    },
    geometry: [],
    operations: [],
    notes: [
      "Internal depth >=264 mm is a separate unresolved check (usable internal depth, not nominal cabinet depth).",
      "LF = KH * total front mass including handle; asymmetric TKH = 2*upper height + gaps. Upper panel must not be smaller.",
    ],
    ...{
      parameters: {
        ...parameters,
        unknownCount: {
          status: "unknown",
          reason:
            "Threshold rule and mounting plate selection require full configuration",
          unit: "count",
        },
      },
    },
  });
}
function hk() {
  const d = hf(),
    source = "blum-hk-top-p2";
  d.product = {
    manufacturer: "Blum",
    sku: "22K2510-HK-top-reference",
    version: 1,
    label: "AVENTOS HK top 22K2510 — partial planning reference",
  };
  d.sources = [
    {
      id: source,
      kind: "technical-sheet",
      title: "AVENTOS HK top technical data / PDF2 (Canadian English edition)",
      url: "https://d2.blum.com/services/BEC003/me171192_td_dok_bau_%24sen-ca_%24aof_%24v1.pdf",
      pdfPage: 2,
      sha256:
        "c6c83b864ec856b2ba21f65195b8694660371b718a88ae710f1da03c838e5e3e",
      checkedAt: "2026-12-08",
    },
  ];
  d.parameters = {};
  for (const [name, value, unit] of [
    ["minLF", 930, "kg-mm"],
    ["maxLF", 2800, "kg-mm"],
    ["maxMass", 18, "kg"],
    ["two", 2, "count"],
  ] as const)
    d.parameters[name] = { status: "documented", value, unit, source };
  d.parameters.unknownCount = {
    status: "unknown",
    reason: "Front fixing specification not yet resolved",
    unit: "count",
  };
  d.compatibility = {
    mechanisms: ["lift-up"],
    openingModes: ["handle", "edge"],
    fits: ["full"],
    ranges: [
      { field: "powerFactor", min: "minLF", max: "maxLF" },
      { field: "massKg", max: "maxMass" },
    ],
    powerFactor: "height-times-mass-plus-handle",
    symmetry: "any",
  };
  d.components = [
    {
      id: "lifts",
      product: { manufacturer: "Blum", sku: "22K2510", version: 1 },
      label: "Standard system-screw lift mechanisms — NOT TIP-ON version",
      quantity: "two",
      required: true,
      role: "mechanism",
    },
    {
      id: "fixings",
      label: "Matching front fixings, covers and fastenings unresolved",
      quantity: "unknownCount",
      required: true,
      role: "accessory",
    },
  ];
  d.mechanics = {
    mode: "unknown",
    note: "107 degree maximum is documented, not a measured axis graph. Conceptual preview only; not a qualified TIP-ON set.",
    joints: [],
  };
  d.notes = [
    "Power factor requires front mass INCLUDING DOUBLE handle weight. Total mass includes handle once; an additional explicit handleMassKg is required.",
    "Ranges and side/front fixings remain to be qualified from the complete planning card; no invented drilling.",
  ];
  return d;
}
function dropStay() {
  const source = "gtv-gpd-p1",
    d = hf();
  d.product = {
    manufacturer: "GTV",
    sku: "PD-GPD03-005-reference",
    version: 1,
    label: "GTV DESIGN PD-GPD03-005 — partial stay reference",
  };
  d.sources = [
    {
      id: source,
      kind: "technical-sheet",
      title: "GTV DESIGN mechanical stay / PDF1 printed80",
      url: "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/Karta_techniczna_2020_82-85.pdf",
      pdfPage: 1,
      printedPage: 80,
      sha256:
        "c6ed699005ca28c26f0f56829189e0d280d426c8a45bafb0576aae3f601655cc",
      checkedAt: "2026-12-08",
    },
  ];
  d.parameters = {
    one: { status: "documented", value: 1, unit: "count", source },
    screwDiameter: { status: "documented", value: 4, unit: "mm", source },
    screwLength: { status: "documented", value: 16, unit: "mm", source },
    hingeCount: {
      status: "unknown",
      reason: "Compatible flap hinge and load/count rule required",
      unit: "count",
    },
  };
  d.compatibility = {
    mechanisms: ["lift-up", "drop-down"],
    openingModes: ["handle", "edge"],
    fits: ["full"],
    ranges: [],
    powerFactor: "none",
    symmetry: "any",
  };
  d.components = [
    {
      id: "stay",
      product: { manufacturer: "GTV", sku: "PD-GPD03-005", version: 1 },
      label: "Stay, two mountings, 4x4x16 screws and Allen key included",
      quantity: "one",
      required: true,
      role: "mechanism",
    },
    {
      id: "hinge",
      label: "Separate compatible flap hinge required",
      quantity: "hingeCount",
      required: true,
      role: "hinge",
    },
  ];
  d.mechanics = {
    mode: "unknown",
    note: "Mechanical stay requires a separate hinge. Approximate angle depends on that hinge; internal axes and exact fastener heads unknown. No invented rigid arm or gas spring.",
    joints: [],
  };
  d.notes = [
    "Manufacturer technical sheet PDF2/printed81: up75/90/100deg, down90deg; H/L and minimum dimensions have separate mounting diagrams. Not converted to drilling before datum validation.",
    "Load graph is approximate; no numeric load interpolation or extrapolation. Screws4x16 do not establish pilot depth, head dimensions or under-head convention.",
  ];
  return d;
}
export function frontReferences() {
  const basicGtv = [
    cup("ZM-FCHC090BEO", "full", 15, 4, 96),
    cup("ZM-FCHC080BEO", "partial", 7, 5, 97),
    cup("ZM-FCHC070BEO", "inset", -2, 4, 97),
  ];
  return [
    silentoPro155(),
    ...basicGtv,
    ...basicGtv.map((definition) =>
      useMatrixHingeScrews(definition, definition.product.sku, 4),
    ),
    hf(),
    hk(),
    dropStay(),
  ];
}

/** Auto uses the standard cup reference, never a wide angle unless requested.
 * Lift variants are filtered by the front intent in the resolver. */
export function automaticFrontReferences() {
  return [
    ...frontReferences().filter((definition) => definition.product.sku !== "ZM-HCSLKT155-3DBEO"),
    ...basicHingeReferences().filter(d=>d.product.sku==="71B3750"),
    ...basicLiftReferences(),
  ];
}
