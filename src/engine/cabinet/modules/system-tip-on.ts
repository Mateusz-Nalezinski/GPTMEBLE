import { z } from "zod";
import { freezeDeep } from "../model";

/** Internal E2 preparation only. No public project fields or drilling locations are emitted. */
const hkTopTipOnSchema = z.strictObject({
  powerFactor: z.number().finite().min(0),
});

const hkTopTipOnRanges = [
  { sku: "22K2300T", min: 420, max: 1610, maxOpeningAngle: 107 },
  { sku: "22K2500T", min: 930, max: 2800, maxOpeningAngle: 107 },
  { sku: "22K2700T", min: 1730, max: 5200, maxOpeningAngle: 100 },
  { sku: "22K2900T", min: 3200, max: 9000, maxOpeningAngle: 100 },
] as const;

/** Selects a documented AVENTOS HK top TIP-ON force set by the manufacturer's LF range. */
export function resolveAventosHkTopTipOn(input: unknown) {
  const { powerFactor } = hkTopTipOnSchema.parse(input);
  const selected = hkTopTipOnRanges.find((range) => powerFactor >= range.min && powerFactor <= range.max);
  if (!selected) throw new Error("Współczynnik mocy nie mieści się w tabeli AVENTOS HK top TIP-ON.");
  return freezeDeep({
    family: "Blum AVENTOS HK top TIP-ON" as const,
    powerFactor,
    setSku: selected.sku,
    openingAngle: { minimum: 75, maximum: selected.maxOpeningAngle },
    bom: [{ sku: selected.sku, quantity: 1, unit: "set" as const, role: "paired lift mechanisms with TIP-ON" }],
    sources: ["https://publications.blum.com/2026/catalogue/pl/42/"],
    limitations: [
      "Selection only; the manufacturer's drilling and fastening coordinates are not emitted.",
      "The open pose is not evaluated here; use the cabinet lift-system resolver and verify the corresponding hinge angle.",
    ],
    productionReady: false as const,
  });
}

const hkXsTipOnSchema = z.strictObject({
  powerFactorPerSide: z.number().finite().min(0),
  sides: z.union([z.literal(1), z.literal(2)]).default(1),
});

const hkXsTipOnRanges = [
  { sku: "20K1101T", min: 180, max: 800 },
  { sku: "20K1301T", min: 500, max: 1200 },
  { sku: "20K1501T", min: 800, max: 1600 },
] as const;

/** Selects HK-XS TIP-ON by LF; with two mechanisms Blum doubles the effective LF. */
export function resolveAventosHkXsTipOn(input: unknown) {
  const params = hkXsTipOnSchema.parse(input);
  const effectivePowerFactor = params.powerFactorPerSide * params.sides;
  const selected = hkXsTipOnRanges.find((range) => effectivePowerFactor >= range.min && effectivePowerFactor <= range.max);
  if (!selected) throw new Error("Współczynnik mocy nie mieści się w tabeli AVENTOS HK-XS TIP-ON.");
  return freezeDeep({
    family: "Blum AVENTOS HK-XS TIP-ON" as const,
    powerFactorPerSide: params.powerFactorPerSide,
    sides: params.sides,
    effectivePowerFactor,
    setSku: selected.sku,
    openingAngle: 105,
    bom: [
      { sku: selected.sku, quantity: params.sides, unit: "piece" as const, role: "TIP-ON lift mechanism" },
      { sku: "20K5101", quantity: params.sides, unit: "piece" as const, role: "cabinet fixing bracket" },
      { sku: "20K4101", quantity: params.sides, unit: "piece" as const, role: "wooden-front fixing bracket" },
    ],
    sources: ["https://publications.blum.com/2026/catalogue/pl/54/"],
    limitations: [
      "Selection only; hinge SKU compatibility and the manufacturer's drilling coordinates are not emitted.",
      "The documented TIP-ON lift mechanism is paired with compatible unsprung hinges; their fit remains to be resolved by the cabinet assembly.",
    ],
    productionReady: false as const,
  });
}

const doorTipOnSchema = z.strictObject({
  frontHeight: z.number().finite().positive(),
  hingeSpring: z.enum(["unsprung", "sprung"]),
  springStrength: z.enum(["standard", "strong"]).default("standard"),
  catchPlate: z.enum(["screw", "knock-in", "adhesive"]).default("screw"),
});

/** Selects a documented TIP-ON comfort door variant. Mount coordinates remain intentionally unknown. */
export function resolveBlumDoorTipOn(input: unknown) {
  const params = doorTipOnSchema.parse(input);
  let tipOnSku: string;
  let actuationDistance: number;
  let nominalBoreDepth: number;
  let magneticCatchPlate: boolean;
  if (params.hingeSpring === "sprung") {
    tipOnSku = params.springStrength === "strong" ? "958A1006+" : "958A1006";
    actuationDistance = 38;
    nominalBoreDepth = 76;
    magneticCatchPlate = false;
  } else {
    if (params.springStrength === "strong") throw new Error("Mocna sprężyna TIP-ON do drzwi jest udokumentowana dla zawiasu ze sprężyną.");
    const long = params.frontHeight > 1300;
    tipOnSku = long ? "958A1002" : "958.1002";
    actuationDistance = long ? 38 : 17;
    nominalBoreDepth = long ? 76 : 50;
    magneticCatchPlate = true;
  }
  const plateSku = params.catchPlate === "screw" ? "958.1008S"
    : params.catchPlate === "knock-in" ? "958.1008D" : "955.1008";
  return freezeDeep({
    family: "Blum TIP-ON comfort for doors" as const,
    tipOnSku,
    catchPlateSku: magneticCatchPlate ? plateSku : null,
    hingeSpring: params.hingeSpring,
    frontHeight: params.frontHeight,
    actuationDistance,
    bore: { diameter: 10, minimumDepth: nominalBoreDepth },
    adjustment: { minimum: -1, maximum: 4 },
    bom: [
      { sku: tipOnSku, quantity: 1, unit: "piece" as const, role: "door TIP-ON unit" },
      ...(magneticCatchPlate ? [{ sku: plateSku, quantity: 1, unit: "piece" as const, role: "magnetic catch plate" }] : []),
    ],
    sources: ["https://publications.blum.com/2026/catalogue/pl/186/", "https://publications.blum.com/2026/catalogue/pl/187/"],
    limitations: [
      "Catalogue gives bore diameter and minimum depth, but this selector does not invent the bore axis or mounting coordinates.",
      "Catch-plate position depends on the selected front overlap and hinge setup; no drilling operation is generated.",
      "Adhesive catch plate is unsuitable for powder-coated, waxed or oiled surfaces.",
    ],
    productionReady: false as const,
  });
}

const horizonP2oSchema = z.strictObject({
  frontHeight: z.number().finite().min(300).max(650),
  frontMass: z.number().finite().positive(),
  handleMass: z.number().finite().min(0).default(0),
  frontThickness: z.union([z.literal(16), z.literal(19), z.literal(22), z.literal(26)]),
  finish: z.enum(["white", "anthracite"]),
});

const horizonP2oModels = [
  { strength: "light", sku: "LIGHT", minimumHeight: 300, maximumHeight: 450, minimumFactor: 500, maximumFactor: 1350, minimumMass: 2, maximumMass: 5 },
  { strength: "medium", sku: "MEDIUM", minimumHeight: 300, maximumHeight: 650, minimumFactor: 1100, maximumFactor: 2250, minimumMass: 2.8, maximumMass: 7 },
  { strength: "strong", sku: "STRONG", minimumHeight: 350, maximumHeight: 650, minimumFactor: 2000, maximumFactor: 4050, minimumMass: 4.5, maximumMass: 10 },
  { strength: "strong-plus", sku: "STRONG-PLUS", minimumHeight: 400, maximumHeight: 650, minimumFactor: 3500, maximumFactor: 5200, minimumMass: 8, maximumMass: 12 },
] as const;

function resolveHorizonSizing(params: { frontHeight: number; frontMass: number; handleMass: number }) {
  const effectiveMass = params.frontMass + params.handleMass * 2;
  const powerFactor = params.frontHeight * effectiveMass;
  const selected = horizonP2oModels.find((model) =>
    params.frontHeight >= model.minimumHeight && params.frontHeight <= model.maximumHeight
    && effectiveMass >= model.minimumMass && effectiveMass <= model.maximumMass
    && powerFactor >= model.minimumFactor && powerFactor <= model.maximumFactor,
  );
  if (!selected) throw new Error("Nie znaleziono zestawu HORIZON zgodnego z wysokością, masą i współczynnikiem F frontu.");
  return { effectiveMass, powerFactor, selected };
}

/** Internal selector for the source-backed GTV HORIZON P2O lift set. */
export function resolveGtvHorizonP2o(input: unknown) {
  const params = horizonP2oSchema.parse(input);
  const { effectiveMass, powerFactor, selected } = resolveHorizonSizing(params);
  const finishSuffix = params.finish === "white" ? "10" : "80";
  const setSku = `PD-H-P2O-${selected.sku}-${finishSuffix}`;
  return freezeDeep({
    family: "GTV HORIZON P2O" as const,
    setSku,
    strength: selected.strength,
    frontHeight: params.frontHeight,
    frontThickness: params.frontThickness,
    effectiveMass,
    powerFactor,
    geometry: {
      mechanismCount: 2,
      frontConnectorCount: 2,
      openingAngle: { minimum: 90, maximum: 105 },
      frontOffsetX: ({ 16: 70, 19: 58, 22: 49, 26: 35 } as const)[params.frontThickness],
      frontOffsetY: params.frontHeight * 0.29 - 6,
      maximumWidth: 1200,
    },
    bom: [{ sku: setSku, quantity: 1, unit: "set" as const, role: "paired lift mechanisms, front connectors, stops and included screws" }],
    includedFasteners: { cabinet: 6, front: 8, exactSkuAndCoordinates: "unknown" as const },
    sources: [
      "https://files.gtv.com.pl/resource/assets/attachments/karta_techniczna/PD-H_podnosnik_Horizon_P2O_instrukcja_22.pdf#page=2",
      "https://files.gtv.com.pl/resource/assets/attachments/karta_techniczna/PD-H_podnosnik_Horizon_P2O_instrukcja_22.pdf#page=3",
      "https://gtv.com.pl/produkt/PD-H-P2O-LIGHT-10/",
      "https://gtv.com.pl/produkt/PD-H-P2O-MEDIUM-80/",
      "https://gtv.com.pl/produkt/PD-H-P2O-STRONG-20/",
    ],
    limitations: [
      "The technical drawing gives X/Y mounting relations and kit screw counts, but the assembly frame/anchor coordinates are not resolved against a Cabinet side or top panel.",
      "Maximum 1200 mm span and 90–105 degree angle come from the technical instruction; movement remains illustrative.",
      "The set is a lift mechanism and does not require separate hinges; no production drilling is generated.",
    ],
    productionReady: false as const,
  });
}

const horizonScSchema = z.strictObject({
  frontHeight: z.number().finite().min(300).max(650),
  frontMass: z.number().finite().positive(),
  handleMass: z.number().finite().min(0).default(0),
  frontThickness: z.union([z.literal(16), z.literal(19), z.literal(22), z.literal(26)]),
  finish: z.enum(["white", "anthracite"]),
});

/** Internal source-backed selector for the GTV HORIZON soft-close (SC) lift set. */
export function resolveGtvHorizonSc(input: unknown) {
  const params = horizonScSchema.parse(input);
  const { effectiveMass, powerFactor, selected } = resolveHorizonSizing(params);
  const finishSuffix = params.finish === "white" ? "10" : "80";
  const setSku = `PD-H-${selected.sku}-${finishSuffix}`;
  return freezeDeep({
    family: "GTV HORIZON SC" as const,
    setSku,
    strength: selected.strength,
    frontHeight: params.frontHeight,
    frontThickness: params.frontThickness,
    effectiveMass,
    powerFactor,
    geometry: {
      mechanismCount: 2,
      frontConnectorCount: 2,
      openingAngle: { minimum: 90, maximum: 105 },
      frontOffsetX: ({ 16: 70, 19: 58, 22: 49, 26: 35 } as const)[params.frontThickness],
      frontOffsetY: params.frontHeight * 0.29 - 6,
      maximumWidth: 1200,
    },
    bom: [{ sku: setSku, quantity: 1, unit: "set" as const, role: "paired soft-close lift mechanisms, front connectors and included screws" }],
    includedFasteners: {
      cabinet: { quantity: 6, diameterMm: 4, lengthMm: 38, sku: "unknown" as const },
      front: { quantity: 8, diameterMm: 3.5, lengthMm: 16, sku: "unknown" as const },
      axesAndBoardFit: "unknown" as const,
    },
    sources: [
      "https://api2.gtv.com.pl/pimcore/assets/attachments/instrukcja/PD-H_podnosnik_Horizon_SC_instrukcja_7.pdf#page=1",
      "https://api2.gtv.com.pl/pimcore/assets/attachments/instrukcja/PD-H_podnosnik_Horizon_SC_instrukcja_7.pdf#page=2",
      "https://gtv.com.pl/produkt/PD-H-MEDIUM-10/",
    ],
    limitations: [
      "The SC instruction identifies included wood screws (6 × Ø4×38 cabinet, 8 × Ø3.5×16 front), but not a verified SKU or resolved Cabinet axes; do not assign them to a board face until the assembly frame is established.",
      "The catalog describes an approximate opening range of 90–105 degrees and stay-at-any-position; motion remains illustrative.",
      "No production drilling is generated; the set does not require separate hinges.",
    ],
    productionReady: false as const,
  });
}

const gtvPushDoorSchema = z.strictObject({
  mounting: z.enum(["surface", "recessed"]),
  plunger: z.enum(["short-rubber", "long-rubber", "long-magnetic"]),
  hingeAction: z.enum(["push-to-open", "unsprung", "spring-closing", "reverse-spring"]),
  availableGap: z.number().finite().min(0),
});

const gtvPushDoorProducts = {
  "surface:long-magnetic": { sku: "AM-PL-DL-MAG", minimumGap: 2.5, includedScrews: 2, suitableActions: ["push-to-open", "reverse-spring"] },
  "surface:long-rubber": { sku: "AM-PLA-DLU-0", minimumGap: 4.5, includedScrews: "unknown", suitableActions: ["push-to-open", "unsprung", "spring-closing"] },
  "recessed:short-rubber": { sku: "AM-OWM-KR-GM-30", minimumGap: 3.5, includedScrews: 0, suitableActions: ["push-to-open", "unsprung", "spring-closing"] },
  "recessed:long-magnetic": { sku: "AM-OWM-DL-GM-30A", minimumGap: 3.5, includedScrews: 0, suitableActions: ["push-to-open", "reverse-spring"] },
} as const;

/** Internal GTV push-door selector; gaps and hinge action are checked without inventing mounting points. */
export function resolveGtvPushDoor(input: unknown) {
  const params = gtvPushDoorSchema.parse(input);
  const product = gtvPushDoorProducts[`${params.mounting}:${params.plunger}` as keyof typeof gtvPushDoorProducts];
  if (!product) throw new Error("Nie ma zweryfikowanego wariantu odbojnika GTV dla tego sposobu montażu i końcówki.");
  if (!product.suitableActions.includes(params.hingeAction as never))
    throw new Error("Wybrany odbojnik GTV nie jest potwierdzony dla tego sposobu pracy zawiasu.");
  if (params.availableGap < product.minimumGap)
    throw new Error(`Odbojnik GTV ${product.sku} wymaga szczeliny co najmniej ${product.minimumGap} mm.`);
  return freezeDeep({
    family: "GTV push-to-open door bumper" as const,
    sku: product.sku,
    mounting: params.mounting,
    plunger: params.plunger,
    hingeAction: params.hingeAction,
    minimumGap: product.minimumGap,
    availableGap: params.availableGap,
    plungerDiameter: 10,
    includedScrews: product.includedScrews,
    bom: [{ sku: product.sku, quantity: 1, unit: "piece" as const, role: "door push-to-open bumper" }],
    sources: [
      "https://gtv.com.pl/produkt/AM-PL-DL-MAG/",
      "https://gtv.com.pl/produkt/AM-PLA-DLU-0/",
      "https://gtv.com.pl/produkt/AM-OWM-KR-GM-30/",
      "https://gtv.com.pl/produkt/AM-OWM-DL-GM-30A/",
    ],
    limitations: [
      "Product selection and minimum gap are source-backed; bumper mounting coordinates and the matching cabinet-side contact point remain unknown.",
      "Recessed-product bore diameter/depth and exact fastener SKU are not emitted.",
      "This component does not define the hinge itself and is not a complete hardware assembly.",
    ],
    productionReady: false as const,
  });
}

const blumPlus45Schema = z.strictObject({
  installationSituation: z.enum(["9", "24"]),
});

/** Planning-only selection for the two documented +45° II corner-cabinet setups. */
export function resolveBlumPlus45Hinge(input: unknown) {
  const params = blumPlus45Schema.parse(input);
  const situation = params.installationSituation === "9"
    ? { plateSku: "173H7100", plateDistance: 0, referenceDimensions: [74, 45.5, 32.5] as const }
    : { plateSku: "175H7190.22", plateDistance: 18, referenceDimensions: [84.5, 56, 31] as const };
  return freezeDeep({
    family: "Blum CLIP top BLUMOTION +45° II" as const,
    hingeSku: "79B3558",
    installationSituation: params.installationSituation,
    constructionAngle: 45,
    openingAngle: 110,
    mountingPlate: { sku: situation.plateSku, distance: situation.plateDistance },
    sourceDimensionSet: { values: situation.referenceDimensions, axes: "unassigned" as const },
    bom: [
      { sku: "79B3558", quantity: 1, unit: "piece" as const, role: "+45 degree corner hinge with BLUMOTION" },
      { sku: situation.plateSku, quantity: 1, unit: "piece" as const, role: "mounting plate for selected Blum situation" },
    ],
    sources: [
      "https://publications.blum.com/2026/catalogue/pl/120/",
      "https://publications.blum.com/2026/catalogue/pl/121/",
    ],
    limitations: [
      "The catalog specifies separate situation 9 (MD0) and situation 24 (MD18); these are not interchangeable based on angle alone.",
      "The Cabinet model has no matching angled corner support plane/datum. Do not project these raw drawing dimensions onto a flat side or emit fastening/drilling operations.",
      "Factory-default dimensions only; deviations require a trial fitting. Visualization must not imply OEM kinematics or collision clearance.",
    ],
    productionReady: false as const,
  });
}
