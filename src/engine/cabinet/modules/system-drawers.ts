import { z } from "zod";
import type { ResolvedCabinet } from "../model";
import { freezeDeep } from "../model";

/**
 * Internal E2 preparation for the documented GTV AXIS PRO A–D board panels.
 * This is deliberately not a project/API field until FRONT COMPLETE is accepted.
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

export type ResolvedModernBoxPanels = ReturnType<typeof resolveModernBoxPanels>;
