import { z } from "zod";
import type { ResolvedCabinet } from "../model";
import { freezeDeep } from "../model";

/**
 * Source-backed GTV AXIS PRO A–D panel calculation used by the shared Drawer v5
 * resolver. Persisted family intent and Studio controls are defined in layout.ts.
 */
export const systemDrawerInputSchema = z.strictObject({
  key: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,39}$/),
  type: z.enum(["A", "B", "C", "D"]),
  nominalLength: z.number().int().min(250).max(600).multipleOf(50),
  floorY: z.number().finite().min(0),
  backMount: z.enum(["behind-bottom", "on-bottom"]).default("behind-bottom"),
  boardThickness: z.literal(16).default(16),
});

const TYPE_DATA = {
  A: { sideHeight: 86, minOpening: 115, backBehind: 84, backOn: 68 },
  B: { sideHeight: 120, minOpening: 147, backBehind: 116, backOn: 100 },
  C: { sideHeight: 168, minOpening: 198, backBehind: 167, backOn: 151 },
  D: { sideHeight: 200, minOpening: 230, backBehind: 199, backOn: 183 },
} as const;

/** Source-backed cut dimensions for the standard 16 mm AXIS PRO drawer box. */
export function resolveAxisProPanels(cabinet: ResolvedCabinet, input: unknown) {
  const params = systemDrawerInputSchema.parse(input);
  const type = TYPE_DATA[params.type];
  const innerWidth = cabinet.metrics.innerWidth;
  const minimumDepth = params.nominalLength + 10;
  if (params.floorY + type.minOpening > cabinet.effective.height - cabinet.effective.thickness)
    throw new Error("Brak wymaganej wysokości montażowej dla AXIS PRO.");
  if (cabinet.metrics.bodyDepth < minimumDepth)
    throw new Error("Głębokość korpusu mniejsza niż NL+10 mm dla AXIS PRO.");
  if (innerWidth > params.nominalLength)
    throw new Error("Szerokość szuflady przekracza nominalną długość AXIS PRO.");
  const backHeight = params.backMount === "behind-bottom" ? type.backBehind : type.backOn;
  return freezeDeep({
    cabinetId: cabinet.id,
    cabinetSignature: JSON.stringify(cabinet.effective),
    key: params.key,
    family: "GTV AXIS PRO" as const,
    type: params.type,
    nominalLength: params.nominalLength,
    boardThickness: params.boardThickness,
    backMount: params.backMount,
    fit: {
      innerWidth,
      drawerWidth: innerWidth,
      minimumDepth,
      minimumOpening: type.minOpening,
      sideHeight: type.sideHeight,
    },
    panels: [
      {
        role: "drawer-bottom" as const,
        width: innerWidth - 75,
        height: params.nominalLength - (params.backMount === "behind-bottom" ? 24 : 10),
        thickness: params.boardThickness,
      },
      {
        role: "drawer-back" as const,
        width: innerWidth - 87,
        height: backHeight,
        thickness: params.boardThickness,
      },
    ],
    includedSet: {
      skuPattern: `PB-AXISPRO-KPL{NL}${params.type}{finishSuffix}`,
      railsAndSidesIncluded: true,
      fastenersA: params.type === "C" || params.type === "D" ? 8 : 4,
      fastenersB: 18,
      sourceBacked: true,
    },
    sources: [
      "https://files.gtv.com.pl/resource/assets/attachments/instrukcja/Instrukcja%20aktualna%20soft_2026_3.pdf",
      "https://gtv.com.pl/wp-content/uploads/2025/08/drawer-system-AXIS-PRO-EN_UK.pdf#page=30",
    ],
    limitations: [
      "Wymiary formatek są danymi producenta dla standardowego AXIS PRO i płyty 16 mm.",
      "Pozycje otworów, BOM wkrętów do korpusu, frontu zewnętrznego oraz ruch nie są jeszcze podłączone do publicznego edytora.",
    ],
    productionReady: false as const,
  });
}

const axisProP2oSchema = z.strictObject({
  type: z.enum(["A", "B", "C", "D"]),
  nominalLength: z.union([250, 300, 350, 400, 450, 500, 550, 600].map((n) => z.literal(n))),
  finish: z.enum(["anthracite", "white"]),
  innerCabinetWidth: z.number().finite().min(1),
  synchronize: z.boolean().default(false),
});

/** Internal source-backed selector for the documented GTV AXIS PRO P2O drawer set. */
export function resolveAxisProP2o(input: unknown) {
  const params = axisProP2oSchema.parse(input);
  const finishSuffix = params.finish === "white" ? "1" : "";
  const kitSku = `PB-AXISPRO-P2O-KPL${params.nominalLength}${params.type}${finishSuffix}`;
  const synchronizationCutLength = params.innerCabinetWidth - 127;
  if (params.synchronize && (synchronizationCutLength <= 0 || synchronizationCutLength > 1200))
    throw new Error("Długość poprzeczki synchronizującej AXIS PRO P2O musi mieścić się w zakresie 1–1200 mm.");
  return freezeDeep({
    family: "GTV AXIS PRO P2O" as const,
    type: params.type,
    nominalLength: params.nominalLength,
    finish: params.finish,
    kitSku,
    fit: {
      innerCabinetWidth: params.innerCabinetWidth,
      synchronizationCutLength: params.synchronize ? synchronizationCutLength : null,
      minimumDepthClearance: 2.5,
    },
    recommendedFrontGap: 3.5,
    bom: [
      { sku: kitSku, quantity: 1, unit: "set" as const, role: "drawer sides, runners and included fasteners" },
      ...(params.synchronize
        ? [{ sku: "PB-AXISPRO-SYNCHRO-P2O", quantity: 1, unit: "set" as const, role: "1200 mm synchronization bar with two mounts", cutLength: synchronizationCutLength }]
        : []),
    ],
    includedFasteners: { A: 4, B: 18 },
    sources: [
      "https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/Axis_Pro_karta%20techniczna_7.pdf#page=3",
      "https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/Axis_Pro_karta%20techniczna_7.pdf#page=11",
      "https://gtv.com.pl/produkt/PB-AXISPRO-SYNCHRO-P2O/",
    ],
    notes: [
      "SKU zestawu obejmuje wybraną wysokość A–D, długość 250–600 mm w krokach 50 mm oraz wersję antracytową lub białą.",
      "Karta podaje SPP=LW−127 i pręt nominalny 1200 mm; pozycje punktów mocowania i pełna kwalifikacja minimalnej szerokości korpusu nie są jeszcze wyznaczane.",
      "Nie generuje operacji technologicznych, ruchu ani publicznych pól/UI/zapisu. Wkręty A×4 i B×18 są ilościami elementów zestawu, nie osobną kwalifikacją ich pozycji.",
    ],
    productionReady: false as const,
  });
}

const modernSlideSoftMoveSchema = z.strictObject({
  nominalLength: z.union([z.literal(450), z.literal(500)]),
  cabinetWidth: z.number().finite().min(1).max(1000),
  boardThickness: z.number().finite().min(16).max(19),
});

/** Internal SKU/BOM selection for the GTV MODERN SLIDE PRO Soft Move 2-in-1 system. */
export function resolveModernSlideSoftMove(input: unknown) {
  const params = modernSlideSoftMoveSchema.parse(input);
  if (params.cabinetWidth < 520)
    throw new Error("Nie ma udokumentowanego zestawu poprzeczki Soft Move dla szerokości korpusu poniżej 520 mm.");
  const crossbarSku = params.cabinetWidth <= 600
    ? "PB-2IN1-SYNCHROPRO-520-600"
    : params.cabinetWidth <= 820
      ? "PB-2IN1-SYNCHROPRO-600-820"
      : "PB-2IN1-SYNCHROPRO-820-1000";
  const railSku = `PB-2IN1-3D0SHX18-${params.nominalLength}-PRO`;
  return freezeDeep({
    family: "GTV MODERN SLIDE PRO Soft Move" as const,
    nominalLength: params.nominalLength,
    cabinetWidth: params.cabinetWidth,
    boardThickness: params.boardThickness,
    loadLimit: 35,
    testedCycles: 50_000,
    fullExtension: true,
    adjustments: { vertical: [0, 3] as const, lateral: [-1.5, 1.5] as const, depth: [0, 6] as const },
    bom: [
      { sku: railSku, quantity: 1, unit: "set" as const, role: "left-right undermount runners and clutches" },
      { sku: "PB-2IN1-MOTION", quantity: 1, unit: "piece" as const, role: "combined push-to-open and soft-close mechanism" },
      { sku: crossbarSku, quantity: 1, unit: "piece" as const, role: "2-in-1 mechanism mounting crossbar for cabinet width range" },
    ],
    sources: [
      "https://gtv.com.pl/produkt/PB-2IN1-3D0SHX18-500-PRO/",
      "https://gtv.com.pl/produkt/PB-2IN1-MOTION/",
      "https://assets.gtv.com.pl/assets/attachments/instrukcja/PB-2IN1-3D0SHX18-..-PRO__Instrukcja.pdf#page=1",
    ],
    limitations: [
      "Producent podaje system jako przeznaczony dla korpusów 350–1000 mm, ale dedykowane SKU poprzeczek w dostępnej tabeli zaczynają się od 520 mm; zakres 350–519 mm nie jest automatycznie rozwiązywany.",
      "Brak obliczeń formatek i pozycji mocowania poprzeczki/mechanizmu w Cabinet; istniejący moduł Drawer oraz osobna kwalifikacja technologii pozostają wymagane.",
      "Dane dotyczą wariantu 2w1 push-to-open + soft-close, nie samego PRO P2O PB-3D0FPO18.",
    ],
    productionReady: false as const,
  });
}

const modernSlideProP2oSchema = z.strictObject({
  nominalLength: z.union([250, 300, 350, 400, 450, 500, 550, 600].map((n) => z.literal(n))),
  innerCabinetWidth: z.number().finite().min(50),
  bodyDepth: z.number().finite().min(0),
  boardThickness: z.number().finite().min(16).max(19),
  drawerKind: z.enum(["standard", "inner"]).default("standard"),
  innerFrontThickness: z.number().finite().min(1).max(30).optional(),
  synchronize: z.boolean().default(false),
});

/** Internal GTV MODERN SLIDE PRO P2O sizing; separate from 2-in-1 Soft Move. */
export function resolveModernSlideProP2o(input: unknown) {
  const params = modernSlideProP2oSchema.parse(input);
  if (params.drawerKind === "inner" && params.innerFrontThickness === undefined)
    throw new Error("Dla szuflady wewnętrznej wymagaj grubości frontu X.");
  const minimumDepth = params.nominalLength + (params.drawerKind === "inner" ? params.innerFrontThickness! + 5 : 5);
  if (params.bodyDepth < minimumDepth)
    throw new Error(`Głębokość korpusu mniejsza niż ${params.drawerKind === "inner" ? "NL+X+5" : "NL+5"} mm dla MODERN SLIDE PRO P2O.`);
  const drawerInnerWidth = params.innerCabinetWidth - 49;
  if (drawerInnerWidth <= 0)
    throw new Error("Wewnętrzna szerokość szuflady MODERN SLIDE PRO musi być dodatnia (LW−49).");
  const sku = `PB-3D0FPO18-${params.nominalLength}-PRO`;
  return freezeDeep({
    family: "GTV MODERN SLIDE PRO P2O" as const,
    nominalLength: params.nominalLength,
    boardThickness: params.boardThickness,
    drawerKind: params.drawerKind,
    fit: {
      innerCabinetWidth: params.innerCabinetWidth,
      drawerInnerWidth,
      drawerLength: params.nominalLength - 10,
      minimumDepth,
      maximumDrawerSideThickness: 19,
    },
    loadLimit: 35,
    testedCycles: 60_000,
    fullExtension: true,
    adjustments: { vertical: [0, 3] as const, lateral: [-1.5, 1.5] as const },
    bom: [
      { sku, quantity: 1, unit: "set" as const, role: "left-right undermount P2O slides, clutches and included clutch screws" },
      ...(params.synchronize
        ? [{ sku: "PB-SYNCHROP2O-PRO", quantity: 1, unit: "piece" as const, role: "optional 1100 mm P2O synchronizer" }]
        : []),
    ],
    sources: [
      "https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/MODERN_SLIDE_PRO_P2O_karta_produktowa_24_5.pdf",
      "https://gtv.com.pl/produkt/PB-3D0FPO18-450-PRO/",
    ],
    limitations: [
      "Zatwierdzono tylko źródłowo opisaną szerokość wewnętrzną LW−49, długość NL−10 oraz minimalną głębokość standard NL+5 / inner NL+X+5.",
      "Synchronizator PB-SYNCHROP2O-PRO jest opcjonalny; jego lokalne pozycje i warunki przycięcia nie są wyliczane.",
      "Pozycje otworów, wymagane wkręty do korpusu, mechanika wysuwu i pełne płyty szuflady nie są generowane; brak publicznego UI/zapisu.",
    ],
    productionReady: false as const,
  });
}

export type ResolvedAxisProPanels = ReturnType<typeof resolveAxisProPanels>;

const MODERN_BOX_DATA = {
  A: { sideHeight: 83, backHeight: 84, minLength: 250 },
  B: { sideHeight: 146, backHeight: 135, minLength: 300 },
  C: { sideHeight: 210, backHeight: 199, minLength: 250 },
} as const;

const modernBoxInputSchema = z.strictObject({
  key: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,39}$/),
  type: z.enum(["A", "B", "C"]),
  nominalLength: z.number().int().min(250).max(550).multipleOf(50),
  floorY: z.number().finite().min(0),
  boardThickness: z.literal(16).default(16),
});

/**
 * Internal E2 cut-list calculation for the classic GTV MODERN BOX (not PRO).
 * Formulas are intentionally separate from AXIS PRO because the board widths
 * and minimum depth are different.
 */
export function resolveModernBoxPanels(cabinet: ResolvedCabinet, input: unknown) {
  const params = modernBoxInputSchema.parse(input);
  const type = MODERN_BOX_DATA[params.type];
  const innerWidth = cabinet.metrics.innerWidth;
  const minimumDepth = params.nominalLength + 5;
  if (params.nominalLength < type.minLength)
    throw new Error(`MODERN BOX ${params.type} zaczyna się od długości NL ${type.minLength} mm.`);
  if (cabinet.metrics.bodyDepth < minimumDepth)
    throw new Error("Głębokość korpusu mniejsza niż NL+5 mm dla MODERN BOX.");
  if (innerWidth > params.nominalLength)
    throw new Error("Szerokość szuflady przekracza nominalną długość MODERN BOX.");
  return freezeDeep({
    cabinetId: cabinet.id,
    cabinetSignature: JSON.stringify(cabinet.effective),
    key: params.key,
    family: "GTV MODERN BOX" as const,
    type: params.type,
    nominalLength: params.nominalLength,
    boardThickness: params.boardThickness,
    fit: { innerWidth, drawerWidth: innerWidth, minimumDepth, sideHeight: type.sideHeight },
    panels: [
      {
        role: "drawer-bottom" as const,
        width: innerWidth - 86,
        height: params.nominalLength - 24,
        thickness: params.boardThickness,
      },
      {
        role: "drawer-back" as const,
        width: innerWidth - 97,
        height: type.backHeight,
        thickness: params.boardThickness,
      },
    ],
    includedSet: {
      skuPattern: `PB-D-KPL{NL}${params.type}{finishSuffix}`,
      railsAndSidesIncluded: true,
      fastenersA: null,
      fastenersB: null,
      sourceBacked: true,
    },
    sources: [
      "https://files.gtv.com.pl/resource/assets/attachments/karta_techniczna/Karta_techniczna_2020_206-213.pdf#page=5",
      "https://files.gtv.com.pl/resource/assets/attachments/karta_techniczna/Karta_techniczna_2020_190-197.pdf",
    ],
    limitations: [
      "Wymiary formatek są danymi producenta dla klasycznego MODERN BOX i płyty 16 mm.",
      "Dokładna minimalna wysokość otworu, pozycje mocowań, piloty i liczba wkrętów wymagają przypięcia do właściwej rewizji zestawu.",
      "MODERN BOX PRO jest inną rodziną i nie jest obsługiwany przez tę funkcję.",
    ],
    productionReady: false as const,
  });
}

const modernBoxP2oSchema = z.strictObject({
  key: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,39}$/),
  type: z.enum(["A", "C"]),
  nominalLength: z.union([250, 300, 350, 400, 450, 500, 550].map((n) => z.literal(n))),
  floorY: z.number().finite().min(0),
  addRecommendedStabilizer: z.boolean().default(false),
});

/** Internal source-backed selector for the classic GTV MODERN BOX P2O sets. */
export function resolveModernBoxP2o(cabinet: ResolvedCabinet, input: unknown) {
  const params = modernBoxP2oSchema.parse(input);
  const panels = resolveModernBoxPanels(cabinet, {
    key: params.key,
    type: params.type,
    nominalLength: params.nominalLength,
    floorY: params.floorY,
    boardThickness: 16,
  });
  const sku = `PB-D-P2O${params.nominalLength}${params.type}`;
  return freezeDeep({
    cabinetId: cabinet.id,
    key: params.key,
    family: "GTV MODERN BOX P2O" as const,
    type: params.type,
    nominalLength: params.nominalLength,
    finish: "grey" as const,
    panels: panels.panels,
    fit: { ...panels.fit, loadLimit: 40, testedCycles: 60_000 },
    bom: [
      { sku, quantity: 1, unit: "set" as const, role: "drawer kit including left-right slides, metal sides, connectors and fasteners" },
      ...(params.addRecommendedStabilizer
        ? [{ sku: "PB-D-MBSTAB-00", quantity: 1, unit: "set" as const, role: "optional left-right P2O stabilizer" }]
        : []),
    ],
    sources: [
      "https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/Karta_techniczna_2020_190-197.pdf#page=1",
      "https://gtv.com.pl/produkt/PB-D-P2O500A/",
    ],
    notes: [
      "Producent wymienia warianty P2O A i C, kolor szary, NL250–550 co 50 mm; brak wariantu B P2O w tabeli SKU.",
      "Wymiary dna i drewnianego tyłu są liczone tym samym źródłowym profilem klasycznego MODERN BOX: płyta16, dno LW−86 × NL−24, tył LW−97 × H, minimalna głębokość NL+5.",
      "Stabilizator PB-D-MBSTAB-00 jest opcjonalny i zalecany szczególnie dla szerokich szuflad; katalog nie podaje w tym źródle progu szerokości ani jego współrzędnych montażowych.",
      "Nie generuje otworów, pozycji mocowań ani ruchu. To przygotowanie E2 bez publicznego UI/zapisu.",
    ],
    productionReady: false as const,
  });
}

export type ResolvedModernBoxPanels = ReturnType<typeof resolveModernBoxPanels>;

const BLUM_BOX_DATA = {
  "LEGRABOX": {
    N: { backHeight: 39, backWidthReduction: 38, baseWidthReduction: 38, lengthReduction: 10 },
    M: { backHeight: 63, backWidthReduction: 38, baseWidthReduction: 38, lengthReduction: 10 },
    K: { backHeight: 101, backWidthReduction: 38, baseWidthReduction: 38, lengthReduction: 10 },
    C: { backHeight: 148, backWidthReduction: 38, baseWidthReduction: 38, lengthReduction: 10 },
    F: { backHeight: 212, backWidthReduction: 38, baseWidthReduction: 38, lengthReduction: 10 },
  },
  "TANDEMBOX": {
    N: { backHeight: 69, backWidthReduction: 87, baseWidthReduction: 75, lengthReduction: 24 },
    M: { backHeight: 84, backWidthReduction: 87, baseWidthReduction: 75, lengthReduction: 24 },
    K: { backHeight: 116, backWidthReduction: 87, baseWidthReduction: 75, lengthReduction: 24 },
    C: { backHeight: 167, backWidthReduction: 87, baseWidthReduction: 75, lengthReduction: 24 },
    D: { backHeight: 199, backWidthReduction: 87, baseWidthReduction: 75, lengthReduction: 24 },
  },
} as const;

const blumSystemInputSchema = z.strictObject({
  key: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,39}$/),
  family: z.enum(["LEGRABOX", "TANDEMBOX"]),
  type: z.string().regex(/^[NMKCFD]$/),
  nominalLength: z.number().int().min(270).max(650).multipleOf(50),
  floorY: z.number().finite().min(0),
  boardThickness: z.literal(16).default(16),
});

/** Internal E2 cut-list calculations for the selected standard Blum box families. */
export function resolveBlumSystemDrawerPanels(cabinet: ResolvedCabinet, input: unknown) {
  const params = blumSystemInputSchema.parse(input);
  const family = BLUM_BOX_DATA[params.family] as Record<string, {
    backHeight: number; backWidthReduction: number; baseWidthReduction: number; lengthReduction: number;
  }>;
  const type = family[params.type];
  if (!type) throw new Error(`Nieobsługiwany wariant ${params.family} ${params.type}.`);
  const innerWidth = cabinet.metrics.innerWidth;
  const minimumDepth = params.nominalLength + 3;
  if (params.floorY + type.backHeight > cabinet.effective.height - cabinet.effective.thickness)
    throw new Error(`Brak miejsca na ściankę ${params.family} ${params.type}.`);
  if (cabinet.metrics.bodyDepth < minimumDepth)
    throw new Error(`Głębokość korpusu mniejsza niż NL+3 mm dla ${params.family}.`);
  const baseWidth = innerWidth - type.baseWidthReduction;
  const backWidth = innerWidth - type.backWidthReduction;
  const panelLength = params.nominalLength - type.lengthReduction;
  if (baseWidth <= 0 || backWidth <= 0 || panelLength <= 0)
    throw new Error("Wewnętrzny wymiar korpusu jest za mały dla formatek szuflady.");
  return freezeDeep({
    cabinetId: cabinet.id,
    cabinetSignature: JSON.stringify(cabinet.effective),
    key: params.key,
    family: `Blum ${params.family}` as const,
    type: params.type,
    nominalLength: params.nominalLength,
    boardThickness: params.boardThickness,
    fit: { innerWidth, minimumDepth },
    panels: [
      { role: "drawer-bottom" as const, width: baseWidth, height: panelLength, thickness: params.boardThickness },
      { role: "drawer-back" as const, width: backWidth, height: type.backHeight, thickness: params.boardThickness },
    ],
    includedSet: {
      family: params.family,
      type: params.type,
      nominalLength: params.nominalLength,
      sourceBacked: true,
      exactRailAndSetSkuSelected: false,
    },
    sources: params.family === "LEGRABOX"
      ? ["https://publications.blum.com/2026/catalogue/pl/197/", "https://publications.blum.com/2026/catalogue/pl/199/", "https://publications.blum.com/2026/catalogue/pl/203/", "https://publications.blum.com/2026/catalogue/pl/207/", "https://publications.blum.com/2026/catalogue/pl/213/"]
      : ["https://publications.blum.com/2026/catalogue/pl/298/", "https://publications.blum.com/2026/catalogue/pl/300/", "https://publications.blum.com/2026/catalogue/pl/304/", "https://publications.blum.com/2026/catalogue/pl/308/", "https://publications.blum.com/2026/catalogue/pl/312/"],
    limitations: [
      "Formatki drewniane są wyliczane dla płyty 16 mm według katalogu producenta.",
      "Nie wybrano dokładnego zestawu prowadnic/SKU ani wariantu nośności; pozycje mocowań, pełny BOM i ruch nie są gotowe.",
      "To wewnętrzne przygotowanie E2 bez publicznego zapisu, UI i operacji technologicznych.",
    ],
    productionReady: false as const,
  });
}

export type ResolvedBlumSystemDrawerPanels = ReturnType<typeof resolveBlumSystemDrawerPanels>;

const legraboxTipOnSchema = z.strictObject({
  nominalLength: z.number().int().min(270).max(650).multipleOf(50),
  capacity: z.union([z.literal(40), z.literal(70)]),
  innerCabinetWidth: z.number().finite().min(1),
  synchronize: z.boolean().default(false),
});

/** Source-backed, internal TIP-ON set selection for the LEGRABOX system. */
export function resolveLegraboxTipOn(input: unknown) {
  const params = legraboxTipOnSchema.parse(input);
  const available = params.capacity === 40
    ? params.nominalLength >= 270 && params.nominalLength <= 600
    : params.nominalLength >= 450 && params.nominalLength <= 650;
  if (!available)
    throw new Error("Nie ma prowadnicy LEGRABOX TIP-ON o tej długości i nośności.");
  if (params.innerCabinetWidth > 1389)
    throw new Error("Szerokość korpusu przekracza zakres drążka synchronizującego LEGRABOX.");
  const family = params.capacity === 40 ? "750" : "753";
  const runnerSku = `${family}.${params.nominalLength}1T`;
  const synchronized = params.synchronize;
  const syncItems = synchronized
    ? [
        { sku: "T57.7400.01", quantity: 1, unit: "set" as const },
        {
          sku: "ZST.1160W",
          quantity: 1,
          unit: "piece" as const,
          cutLength: params.innerCabinetWidth - 229,
          maximumCabinetWidth: 1389,
        },
      ]
    : [];
  if (synchronized && params.innerCabinetWidth <= 229)
    throw new Error("Korpus jest za wąski dla drążka synchronizującego.");
  return freezeDeep({
    family: "Blum LEGRABOX TIP-ON" as const,
    nominalLength: params.nominalLength,
    capacity: params.capacity,
    recommendedFrontGap: 3.5,
    synchronization: synchronized,
    bom: [
      { sku: runnerSku, quantity: 2, unit: "piece" as const, role: "left-right cabinet profiles" },
      ...syncItems,
    ],
    sources: [
      "https://publications.blum.com/2026/catalogue/pl/414/",
      "https://publications.blum.com/2026/catalogue/pl/415/",
    ],
    notes: [
      "Dane dotyczą wariantu TIP-ON bez BLUMOTION; nie są zamienne z TIP-ON BLUMOTION.",
      "Producent zaleca synchronizację dla optymalnego działania; montaż i współrzędne mocowań nadal wymagają osobnego przekroju.",
    ],
    productionReady: false as const,
  });
}

const tandemboxTipOnBlumotionSchema = z.strictObject({
  nominalLength: z.union([270, 300, 350, 400, 450, 500, 550, 600, 650].map((n) => z.literal(n))),
  loadedWeight: z.number().finite().min(0).max(65),
  innerCabinetWidth: z.number().finite().min(1),
  synchronize: z.boolean().default(false),
  overBottomOrCrossmember: z.boolean().default(false),
});

/**
 * Source-backed internal selector for TANDEMBOX TIP-ON BLUMOTION. It only
 * selects the drawer profile pair and the documented activation set; mounting
 * operations and public drawer integration remain out of scope here.
 */
export function resolveTandemboxTipOnBlumotion(input: unknown) {
  const params = tandemboxTipOnBlumotionSchema.parse(input);
  const { nominalLength, loadedWeight, innerCabinetWidth } = params;
  let unit: "S0" | "S1" | "L1" | "L3" | "L5";
  let setSku: string;
  let railCapacity: 30 | 65;

  if (nominalLength <= 300) {
    if (loadedWeight <= 10) { unit = "S0"; setSku = "T60B3030"; }
    else if (loadedWeight <= 20) { unit = "S1"; setSku = "T60B3130"; }
    else throw new Error("Dla TANDEMBOX TIP-ON BLUMOTION NL270–300 zalecane obciążenie zestawu wynosi maks. 20 kg.");
    railCapacity = 30;
  } else if (nominalLength <= 600) {
    if (loadedWeight <= 20) { unit = "L1"; setSku = "T60B3330"; }
    else if (loadedWeight <= 30) { unit = "L3"; setSku = "T60B3530"; }
    else if (nominalLength >= 450 && loadedWeight <= 65) { unit = "L5"; setSku = "T60B3560"; }
    else throw new Error("Dla tej długości TANDEMBOX TIP-ON BLUMOTION nie ma zalecanego zestawu dla podanej masy.");
    railCapacity = unit === "L5" ? 65 : 30;
  } else {
    if (loadedWeight <= 30)
      throw new Error("Dla TANDEMBOX TIP-ON BLUMOTION NL650 zestaw L5 ma zalecany zakres obciążenia powyżej 30 kg.");
    unit = "L5";
    setSku = "T60B3560";
    railCapacity = 65;
  }

  let synchronization: { kind: "none" } | { kind: "round-linkage"; sku: "T60.1125W"; cutLength: number; adapters: number } | { kind: "square-unit"; sku: "T60.300D"; cutLength: number };
  const bom: Array<{ sku: string; quantity: number; unit: "piece" | "set"; role: string; cutLength?: number; maximumInnerWidth?: number }> = [
    { sku: `578.${nominalLength}1M`, quantity: 2, unit: "piece", role: "left-right 30 kg TANDEMBOX profiles" },
    { sku: setSku, quantity: 1, unit: "set", role: `TIP-ON BLUMOTION ${unit} activation set` },
  ];
  if (unit === "L5") {
    bom[0] = { sku: `576.${nominalLength}1M`, quantity: 2, unit: "piece", role: "left-right 65 kg TANDEMBOX profiles" };
  }

  if (params.synchronize) {
    if (innerCabinetWidth >= 287) {
      if (innerCabinetWidth > 1365)
        throw new Error("Szerokość wewnętrzna przekracza zakres drążka synchronizującego TANDEMBOX (1365 mm).");
      synchronization = { kind: "round-linkage", sku: "T60.1125W", cutLength: innerCabinetWidth - 240, adapters: 2 };
      bom.push(
        { sku: "T60.1125W", quantity: 1, unit: "piece", role: "TIP-ON BLUMOTION synchronization linkage", cutLength: innerCabinetWidth - 240, maximumInnerWidth: 1365 },
        { sku: "T60.000D", quantity: 2, unit: "piece", role: "synchronization linkage adapters" },
      );
    } else if (innerCabinetWidth >= 238) {
      synchronization = { kind: "square-unit", sku: "T60.300D", cutLength: innerCabinetWidth - 214 };
      bom.push({ sku: "T60.300D", quantity: 1, unit: "piece", role: "TIP-ON BLUMOTION square synchronization unit", cutLength: innerCabinetWidth - 214 });
    } else {
      throw new Error("Synchronizacja TANDEMBOX TIP-ON BLUMOTION wymaga szerokości wewnętrznej co najmniej 238 mm.");
    }
  } else {
    synchronization = { kind: "none" };
  }

  if (params.synchronize && params.overBottomOrCrossmember && innerCabinetWidth >= 750) {
    bom.push(
      { sku: "T60B000H", quantity: 1, unit: "piece", role: "synchronization linkage support" },
      { sku: "Z96.2011", quantity: 1, unit: "piece", role: "drawer base support bracket" },
    );
  }
  bom.push({ sku: "Z96.10E1", quantity: params.innerCabinetWidth >= 750 ? 2 : 1, unit: "piece", role: "front/base stabilizer" });

  return freezeDeep({
    family: "Blum TANDEMBOX TIP-ON BLUMOTION" as const,
    nominalLength,
    unit,
    loadedWeight,
    railCapacity,
    recommendedFrontGap: 2.5,
    synchronization,
    bom,
    sources: [
      "https://publications.blum.com/2026/catalogue/pl/408/",
      "https://publications.blum.com/2026/catalogue/pl/409/",
      "https://publications.blum.com/2026/catalogue/pl/410/",
    ],
    notes: [
      "Zestaw dobierany według zalecanych zakresów masy producenta; L1/L3 zalecane z prowadnicą 30 kg, L5 z prowadnicą 65 kg.",
      "Korpusy o szerokości wewnętrznej 238–286 mm używają synchronizatora T60.300D; od 287 mm okrągłego drążka z 2 adapterami.",
      "Mocowania, otwory, technologia, geometria aktywacji i ruch nie są generowane; to wewnętrzne przygotowanie E2 bez publicznego UI/zapisu.",
    ],
    productionReady: false as const,
  });
}

const tandem560fTipOnSchema = z.strictObject({
  nominalLength: z.union([250, 270, 300, 350, 400, 450, 500, 550, 600].map((n) => z.literal(n))),
  innerCabinetWidth: z.number().finite().min(1),
  bodyDepth: z.number().finite().min(0),
  boardThickness: z.union([z.literal(17), z.literal(18), z.literal(19)]),
  synchronize: z.boolean().default(false),
  addFrontAdjusters: z.boolean().default(false),
});

/** Internal SKU/BOM selection for Blum 560F wooden drawer runners with TIP-ON. */
export function resolveTandem560fTipOn(input: unknown) {
  const params = tandem560fTipOnSchema.parse(input);
  const minimumDepth = params.nominalLength + 3;
  if (params.bodyDepth < minimumDepth)
    throw new Error("Głębokość korpusu mniejsza niż NL+3 mm dla TANDEM 560F TIP-ON.");
  if (params.innerCabinetWidth <= 39)
    throw new Error("Szerokość wewnętrzna nie pozwala obliczyć długości profilu szuflady.");
  const synchronizationCutLength = params.innerCabinetWidth - 39;
  if (params.synchronize && params.innerCabinetWidth > 1179)
    throw new Error("Szerokość wewnętrzna przekracza zakres drążka synchronizującego 560F TIP-ON (1179 mm).");
  const nominalLength = params.nominalLength;
  const bom = [
    { sku: `560F${nominalLength}0T`, quantity: 2, unit: "piece" as const, role: "left-right 30 kg TANDEM 560F TIP-ON runners" },
    { sku: "T51.1700.04", quantity: 2, unit: "piece" as const, role: "left-right locking devices" },
    ...(params.addFrontAdjusters
      ? [{ sku: "295.1000", quantity: 2, unit: "piece" as const, role: "optional left-right front adjusters" }]
      : []),
    ...(params.synchronize
      ? [{ sku: "T57.1140S", quantity: 1, unit: "piece" as const, role: "TIP-ON synchronization linkage", cutLength: synchronizationCutLength, maximumInnerWidth: 1179 }]
      : []),
  ];
  return freezeDeep({
    family: "Blum TANDEM 560F TIP-ON" as const,
    nominalLength,
    boardThickness: params.boardThickness,
    fit: { minimumDepth, innerCabinetWidth: params.innerCabinetWidth, synchronizationCutLength: params.synchronize ? synchronizationCutLength : null },
    recommendedFrontGap: 3.5,
    synchronization: params.synchronize,
    bom,
    sources: [
      "https://publications.blum.com/2026/catalogue/pl/536/",
      "https://publications.blum.com/2026/catalogue/pl/537/",
    ],
    notes: [
      "Prowadnica 560F TIP-ON 30 kg do drewnianych boków 17–19 mm; katalog podaje skok pełny oraz minimalną głębokość NL+3 mm.",
      "Zestaw T51.1700.04 zamawia się lewy/prawy. Synchronizacja T57.1140S jest zalecana, nie obowiązkowa; długość cięcia LW−39 mm, maksymalna LW1179 mm.",
      "Nie są generowane pozycje mocowań, wiercenia prowadnicy/sprzęgła, pełna skrzynka ani ruch. To przygotowanie E2 bez publicznego UI/zapisu.",
    ],
    productionReady: false as const,
  });
}
