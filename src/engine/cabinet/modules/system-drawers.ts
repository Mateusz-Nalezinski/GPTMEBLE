import type { DrawerAssemblyV5 } from "../../../domain/layout";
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

const axisFasteners = (type: string) => ({ A: type === "C" || type === "D" ? 8 : 4, B: 18 });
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
      fastenersA: axisFasteners(params.type).A,
      fastenersB: axisFasteners(params.type).B,
      sourceBacked: true,
    },
    sources: [
      "https://files.gtv.com.pl/resource/assets/attachments/instrukcja/Instrukcja%20aktualna%20soft_2026_3.pdf",
      "https://gtv.com.pl/wp-content/uploads/2025/08/drawer-system-AXIS-PRO-EN_UK.pdf#page=30",
    ],
    limitations: [
      "Wymiary formatek są danymi producenta dla standardowego AXIS PRO i płyty 16 mm.",
      "Rysunki, mocowania i ruch rozwiązuje wspólny Drawer na podstawie tych formatek.",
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
    includedFasteners: axisFasteners(params.type),
    sources: [
      "https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/Axis_Pro_karta%20techniczna_7.pdf#page=3",
      "https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/Axis_Pro_karta%20techniczna_7.pdf#page=11",
      "https://gtv.com.pl/produkt/PB-AXISPRO-SYNCHRO-P2O/",
    ],
    notes: [
      "SKU zestawu obejmuje wybraną wysokość A–D, długość 250–600 mm w krokach 50 mm oraz wersję antracytową lub białą.",
      "Karta podaje SPP=LW−127 i pręt nominalny 1200 mm; pozycje punktów mocowania i pełna kwalifikacja minimalnej szerokości korpusu nie są jeszcze wyznaczane.",
      "Liczby elementów zestawu nie wyznaczają pozycji wkręcania. Użyj szablonu do poprzeczki.",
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
      "Położenie poprzeczki i aktywatora jest poglądowe. Montaż obu elementów zgodnie z instrukcją zestawu.",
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
  A: { sideHeight: 83, minOpening: 96.5, backHeight: 84, minLength: 250 },
  B: { sideHeight: 146, minOpening: 160, backHeight: 135, minLength: 300 },
  C: { sideHeight: 210, minOpening: 224, backHeight: 199, minLength: 250 },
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
export function resolveModernBoxPanels(cabinet: ResolvedCabinet, input: unknown, preview = false) {
  const params = modernBoxInputSchema.parse(input);
  const type = MODERN_BOX_DATA[params.type];
  const innerWidth = cabinet.metrics.innerWidth;
  const minimumDepth = params.nominalLength + 5;
  if (params.nominalLength < type.minLength)
    throw new Error(`MODERN BOX ${params.type} zaczyna się od długości NL ${type.minLength} mm.`);
  if (cabinet.metrics.bodyDepth < minimumDepth)
    throw new Error("Głębokość korpusu mniejsza niż NL+5 mm dla MODERN BOX.");
  if (!preview && innerWidth > params.nominalLength)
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
      "Mocowanie i ruch dotyczą wariantów A i C w Studio. Sprawdź aktywację zestawu.",
    ],
    productionReady: false as const,
  });
}

export type ResolvedModernBoxPanels = ReturnType<typeof resolveModernBoxPanels>;

const BLUM_BOX_DATA = {
  "LEGRABOX": {
    N: { backHeight: 39, backWidthReduction: 38, baseWidthReduction: 35, lengthReduction: 10 },
    M: { backHeight: 63, backWidthReduction: 38, baseWidthReduction: 35, lengthReduction: 10 },
    K: { backHeight: 101, backWidthReduction: 38, baseWidthReduction: 35, lengthReduction: 10 },
    C: { backHeight: 148, backWidthReduction: 38, baseWidthReduction: 35, lengthReduction: 10 },
    F: { backHeight: 212, backWidthReduction: 38, baseWidthReduction: 35, lengthReduction: 10 },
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
  nominalLength: z.union([270, 300, 350, 400, 450, 500, 550, 600, 650].map((n) => z.literal(n))),
  floorY: z.number().finite().min(0),
  boardThickness: z.literal(16).default(16),
});

/** Shared source-based panel calculations used by the integrated Blum drawer families. */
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
      "Dobór SKU, otwory i ruch zależą od wariantu wybranego w Studio.",
      "Studio obsługuje LEGRABOX 750.1S i TANDEMBOX 578.1M, skrzynki zewnętrzne.",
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
      "Pozycja aktywatora i ruch w Studio są poglądowe.",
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
      "Skrzynkę i tył oblicza Drawer. Do montażu sprzęgieł użyj T65.1000.02.",
    ],
    productionReady: false as const,
  });
}

// Mounting coordinates in the selected standard wooden-front configuration.
// Each row belongs to its own fixing bracket. All dimensions in mm.
const legra = {
  N: [66.5, 80, 197, [45.5, 61.5], [19]],
  M: [90.5, 106, 199, [51, 83], [19, 51]],
  K: [128.5, 144, 203, [51, 83], [19, 51, 83]],
  C: [177, 193, 207, [51, 83, 179], [19, 51, 115, 131]],
  F: [241, 257, 213, [51, 83, 179, 211, 243], [19, 51, 147, 179]],
} as const;

// antaro C and D use the M steel side with an additional gallery rail.
// The back pattern is measured from the TOP edge, unlike LEGRABOX.
const tandem = {
  N: [68.5, 82.5, 299, [32.5, 64.5], [22, 38], "Z30N000S.04"],
  M: [83.6, 98.5, 301, [47.5, 79.5], [20, 52], "Z30M000S.04"],
  K: [115.6, 130.5, 305, [47.5, 79.5, 111.5], [22, 54, 86], "Z30K000S"],
  C: [83.6, 192, 309, [47.5, 79.5], [39, 71, 103, 135], "Z30C000S"],
  D: [83.6, 224, 313, [47.5, 79.5], [8, 40, 104, 136, 168], "Z30D000SL"],
} as const;
export type BoxConstruction = Exclude<DrawerAssemblyV5["construction"], "wooden-box@1">;
export const boxVariants = {
  "gtv-modern-box@1": ["A", "B", "C"],
  "gtv-axis-pro@1": ["A", "B", "C", "D"],
  "blum-legrabox@1": ["N", "M", "K", "C", "F"],
  "blum-tandembox@1": ["N", "M", "K", "C", "D"],
} as const;
export function boxLengths(family: BoxConstruction, type: string) {
  const lengths = [250, 270, 300, 350, 400, 450, 500, 550, 600];
  if (family.startsWith("gtv-"))
    return lengths.filter(
      (n) => n !== 270 && (family === "gtv-axis-pro@1" || (n <= 550 && (type !== "B" || n >= 300))),
    );
  return lengths.filter(
    (n) =>
      n >= 270 &&
      (type !== "N" || (n >= 400 && n <= 550)) &&
      (family !== "blum-legrabox@1" || ((type !== "F" || n >= 400) && (type !== "K" || n >= 300))),
  );
}
export function boxOpening(family: BoxConstruction, type: string, push = false) {
  switch (family) {
    case "blum-legrabox@1":
      return legra[type as keyof typeof legra][1];
    case "blum-tandembox@1":
      return tandem[type as keyof typeof tandem][1] + (push ? 3 : 0);
    case "gtv-axis-pro@1":
      return TYPE_DATA[type as keyof typeof TYPE_DATA].minOpening;
    case "gtv-modern-box@1":
      return MODERN_BOX_DATA[type as keyof typeof MODERN_BOX_DATA].minOpening;
  }
}
export const boxDepthAllowance = {
  "gtv-modern-box@1": 5,
  "gtv-axis-pro@1": 10,
  "blum-legrabox@1": 3,
  "blum-tandembox@1": 3,
} as const;

/** One length filter for the editor and saved, automatically sized sets. */
export function fittingBoxLengths(family: BoxConstruction, type: string, width: number, depth: number) {
  return boxLengths(family, type).filter(
    (n) => n + boxDepthAllowance[family] <= depth && (!family.startsWith("gtv-") || n >= width),
  );
}

// Catalogue 2027/28 pp. 248, 345: upper row A or A/B. No EURO-only or extra stability positions.
function blumStations(leg: boolean, n: number) {
  if (leg) {
    if (n === 270) return [19, 37, 69, 197];
    if (n <= 350) return [19, 37, 69, 229, 261];
    return [19, 37, 69, 243, 261, 293, ...(n >= 550 ? [357] : [])];
  }
  if (n === 270) return [37, 115, 133];
  if (n <= 350) return [37, 133, 165];
  if (n <= 450) return [37, 165, n === 400 ? 229 : 261];
  return [37, 261, 293];
}

type Component = { sku: string; quantity: number; cutLength?: number };

function legraActivation(n: number, weight: number, width: number): Component[] {
  if (width < 245 || width > 1372 || weight > (n <= 300 ? 20 : 40))
    throw Error("Poza zakresem masy lub szerokości LEGRABOX TIP-ON BLUMOTION.");
  // TIP-ON BLUMOTION (750...1S), distinct from the 750...1T TIP-ON profile.
  const unit = n <= 300 ? (weight <= 10 ? "T60L7040" : "T60L7140") : weight <= 20 ? "T60L7340" : "T60L7540";
  return [
    { sku: unit, quantity: 1 },
    ...(width < 294
      ? [{ sku: "T60.300D", quantity: 1, cutLength: width - 221 }]
      : [
          { sku: "T60.1125W", quantity: 1, cutLength: width - 247 },
          { sku: "T60.000D", quantity: 2 },
        ]),
  ];
}

const gtvRearPitch: Record<number, number> = {
  250: 96,
  300: 128,
  350: 128,
  400: 192,
  450: 224,
  500: 224,
  550: 224,
  600: 224,
};

export function systemProfile(cabinet: ResolvedCabinet, def: DrawerAssemblyV5) {
  const construction = def.construction,
    width = cabinet.metrics.innerWidth,
    push = def.pushToOpen === true,
    weight = def.loadedWeight ?? 15;
  if (construction === "wooden-box@1") throw Error("Wybierz system boków metalowych.");
  const params =
    construction === "blum-legrabox@1"
      ? def.legrabox
      : construction === "blum-tandembox@1"
        ? def.tandembox
        : construction === "gtv-axis-pro@1"
          ? def.axisPro
          : def.modernBox;
  if (!params) throw Error("Wybierz wysokość i długość szuflady.");
  const { type } = params;
  const n = def.autoLength ? fittingBoxLengths(construction,type,width,cabinet.metrics.bodyDepth).at(-1) : params.nominalLength;
  if (!n) throw Error("Brak pasującej długości prowadnicy. Sprawdź głębokość i szerokość korpusu.");
  if (!boxLengths(construction, type).includes(n)) throw Error("Wariant nie występuje w wybranej długości.");
  const input = { ...params, nominalLength:n, key: def.id, floorY: def.floorY };
  const minimumOpening = boxOpening(construction, type, push);
  if (def.floorY + minimumOpening > cabinet.effective.height - cabinet.effective.thickness)
    throw Error(`Brak miejsca na szufladę. Potrzeba ${minimumOpening} mm wolnej wysokości.`);
  if (def.frontSetback) throw Error("Dla szuflady systemowej z frontem zewnętrznym ustaw cofnięcie na 0 mm.");
  if (construction === "gtv-axis-pro@1" || construction === "gtv-modern-box@1") {
    const axis = construction === "gtv-axis-pro@1";
    if (push && !axis && type === "B") throw Error("MODERN BOX na nacisk jest dostępny w wariantach A i C.");
    const calc = axis ? resolveAxisProPanels(cabinet, input) : resolveModernBoxPanels(cabinet, input, true);
    const activation =
      push && axis
        ? resolveAxisProP2o({
            type,
            nominalLength: n,
            finish: "anthracite",
            innerCabinetWidth: width,
            synchronize: true,
          })
        : null;
    const mb = push && !axis ? resolveModernBoxP2o(cabinet, input) : null;
    const kitSku =
      activation?.kitSku ?? mb?.bom[0].sku ?? (axis ? `PB-AXISPRO-KPL${n}${type}` : `PB-D-KPL${n}${type}`);
    const stations = [37, 37 + gtvRearPitch[n], ...(n === 600 ? [389] : [])];
    const backHeight = calc.panels[1].height;
    const back = axis
      ? (type === "A" ? [19, 51] : type === "B" ? [19, 51, 83] : [19, 83, 147]).map((d) => backHeight - d)
      : type === "A"
        ? [32, 64]
        : type === "C"
          ? [32, 64, 96, 160, 192]
          : [];
    const components: Component[] = activation ? activation.bom.slice(1) : [];
    return {
      family: axis ? ("GTV AXIS PRO" as const) : ("GTV MODERN BOX" as const),
      type,
      nominalLength: n,
      minimumOpening,
      calc,
      stations,
      kitSku,
      productSku: kitSku,
      page: axis ? "gtv-axis-pro-p6-8" : "gtv-modern-box-p193-194",
      railPage: axis ? "gtv-axis-pro-p6" : "gtv-modern-box-p193",
      sideHeight: calc.fit.sideHeight,
      sideLength: n - (axis ? 7 : 3),
      sideThickness: 14,
      back,
      rearInset: axis ? 9.5 : 9,
      frontInset: 15.5,
      front: axis && (type === "C" || type === "D") ? [47.5, 79.5, 143.5, 175.5] : [47.5, 79.5],
      railY: axis ? 44 : 33,
      components,
      capacityKg: 40,
      gallery: axis || type === "A" ? null : type === "B" ? 143.5 : 207.5,
      includedFastenersA: calc.includedSet.fastenersA,
      includedFastenersB: calc.includedSet.fastenersB,
      frontClearance: activation?.recommendedFrontGap ?? (push ? 3.5 : 0),
      push,
      weight: null,
      frontFastener: null,
    };
  }
  const leg = construction === "blum-legrabox@1";
  const family = leg ? "LEGRABOX" : "TANDEMBOX";
  const calc = resolveBlumSystemDrawerPanels(cabinet, { ...input, family });
  const [sideHeight, , page, front, rear, holder] = leg
    ? legra[type as keyof typeof legra]
    : tandem[type as keyof typeof tandem];
  const gallery = leg ? null : type === "C" ? 175.5 : type === "D" ? 207.5 : null;
  const productSku = leg ? `770${type}${n}2S` : `378${gallery ? "M" : type}${n}2SA`;
  const railSku = leg ? `750.${n}1S` : `578.${n}1M`;
  const clips = !leg ? ["ZSF.35A2"] : type === "F" ? ["ZF7M7002", "ZF7C7002"] : [`ZF7${type}7002`];
  const components: Component[] = [
    productSku,
    railSku,
    holder ?? `ZB7${type}000S`,
    ...clips,
    ...(gallery ? [`ZRG.${n - 63}RSIC`] : []),
  ].map((sku) => ({ sku, quantity: 2 }));
  if (push) {
    if (leg) components.push(...legraActivation(n, weight, width));
    else {
      if (weight > 30) throw Error("Wybierz obciążenie do 30 kg dla prowadnicy 578.");
      const tip = resolveTandemboxTipOnBlumotion({
        nominalLength: n,
        loadedWeight: weight,
        innerCabinetWidth: width,
        synchronize: true,
        overBottomOrCrossmember: def.floorY <= cabinet.effective.thickness + cabinet.effective.gap,
      });
      components.push(...tip.bom.slice(1));
    }
  }
  return {
    family: calc.family,
    type,
    nominalLength: n,
    minimumOpening,
    calc,
    stations: blumStations(leg, n),
    kitSku: productSku + " + " + railSku,
    productSku,
    page: "blum-2027-p" + page,
    railPage: leg ? "blum-2027-p248" : "blum-2027-p345",
    sideHeight,
    sideLength: n,
    sideThickness: leg ? 12.8 : 14,
    railY: (leg ? 38 : 33) + (push && !leg ? 3 : 0),
    front,
    back: leg ? rear : rear.map((d) => calc.panels[1].height - d),
    gallery,
    rearInset: 9,
    frontInset: leg ? 14 : 15.5,
    components,
    capacityKg: leg ? 40 : 30,
    includedFastenersA: null,
    includedFastenersB: null,
    frontClearance: push ? 2.5 : 0,
    push,
    weight: push ? weight : null,
    frontFastener: leg ? "Blum 609.1500 Ø3,5×15 mm" : null,
  };
}
