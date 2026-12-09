import type { CabinetParams } from "./schema";

/** Trusted definitions shared by validation, production geometry and generated AI documentation. */
export const cabinetMetrics = {
  innerWidth: {
    label: "Szerokość wnętrza",
    dependsOn: ["width", "thickness"],
    formula: "width - 2 * thickness",
    compute: (p: CabinetParams) => p.width - 2 * p.thickness,
  },
  bodyDepth: {
    label: "Głębokość korpusu",
    dependsOn: ["depth", "backThickness", "doorCount", "thickness"],
    formula: "depth - backThickness - (doorCount > 0 ? thickness : 0)",
    compute: (p: CabinetParams) =>
      p.depth - p.backThickness - (p.doorCount > 0 ? p.thickness : 0),
  },
  shelfClearance: {
    label: "Światło między półkami",
    dependsOn: ["height", "shelfCount", "thickness"],
    formula: "(height - (shelfCount + 2) * thickness) / (shelfCount + 1)",
    compute: (p: CabinetParams) =>
      (p.height - (p.shelfCount + 2) * p.thickness) / (p.shelfCount + 1),
  },
  doorWidth: {
    label: "Szerokość frontu",
    dependsOn: ["width", "doorCount", "gap"],
    formula:
      "doorCount > 0 ? (width - (doorCount + 1) * gap) / doorCount : null",
    compute: (p: CabinetParams) =>
      p.doorCount > 0
        ? (p.width - (p.doorCount + 1) * p.gap) / p.doorCount
        : null,
  },
  doorHeight: {
    label: "Wysokość frontu",
    dependsOn: ["height", "doorCount", "gap"],
    formula: "doorCount > 0 ? height - 2 * gap : null",
    compute: (p: CabinetParams) =>
      p.doorCount > 0 ? p.height - 2 * p.gap : null,
  },
  partCount: {
    label: "Liczba części",
    dependsOn: ["shelfCount", "doorCount", "backThickness"],
    formula: "4 + shelfCount + doorCount + (backThickness > 0 ? 1 : 0)",
    compute: (p: CabinetParams) =>
      4 + p.shelfCount + p.doorCount + (p.backThickness > 0 ? 1 : 0),
  },
} as const;
export function deriveCabinet(p: CabinetParams) {
  return {
    innerWidth: cabinetMetrics.innerWidth.compute(p),
    bodyDepth: cabinetMetrics.bodyDepth.compute(p),
    shelfClearance: cabinetMetrics.shelfClearance.compute(p),
    doorWidth: cabinetMetrics.doorWidth.compute(p),
    doorHeight: cabinetMetrics.doorHeight.compute(p),
    partCount: cabinetMetrics.partCount.compute(p),
  };
}
type Metrics = ReturnType<typeof deriveCabinet>;
export const cabinetConstraints = [
  {
    id: "inner-width",
    path: "width",
    description: "Szerokość musi przekraczać dwie grubości boku.",
    condition: "innerWidth > 0",
    valid: (m: Metrics) => m.innerWidth > 0,
  },
  {
    id: "shelf-clearance",
    path: "shelfCount",
    description: "Półki nie mieszczą się w wysokości korpusu.",
    condition: "shelfClearance > 0",
    valid: (m: Metrics) => m.shelfClearance > 0,
  },
  {
    id: "body-depth",
    path: "depth",
    description: "Brak dodatniej głębokości korpusu.",
    condition: "bodyDepth > 0",
    valid: (m: Metrics) => m.bodyDepth > 0,
  },
  {
    id: "front-clearance",
    path: "gap",
    description: "Szczeliny nie pozostawiają miejsca na fronty.",
    condition: "doorCount = 0 lub (doorWidth > 0 i doorHeight > 0)",
    valid: (m: Metrics) =>
      m.doorWidth === null || (m.doorWidth > 0 && m.doorHeight! > 0),
  },
] as const;
