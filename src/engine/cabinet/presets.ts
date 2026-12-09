import { CABINET_V1_DEFAULTS as v1 } from "../../domain/cabinet-defaults";
import { cabinetPresetSchema, freezeDeep, type CabinetModules } from "./model";

export const cabinetModuleDefaults = freezeDeep<CabinetModules>({
  dimensions: { width: v1.width, height: v1.height, depth: v1.depth },
  carcass: { thickness: v1.thickness },
  back: { enabled: true, thickness: v1.backThickness },
  crowns: { mode: "between-sides" },
  shelves: { count: v1.shelfCount },
  fronts: { enabled: true, count: v1.doorCount, gap: v1.gap },
  materials: {
    carcass: v1.materialId,
    fronts: v1.frontMaterialId,
    back: v1.backMaterialId,
  },
});
const presets = [
  { id: "basic", label: "Szafka podstawowa", settings: {} },
  {
    id: "base",
    label: "Szafka podblatowa",
    extends: { id: "basic", version: 1 },
    settings: {
      modules: {
        dimensions: { width: 600, height: 720, depth: 560 },
        shelves: { count: 1 },
        fronts: { count: 1 },
      },
    },
  },
  {
    id: "wall",
    label: "Szafka wisząca",
    extends: { id: "basic", version: 1 },
    settings: {
      modules: {
        dimensions: { width: 800, height: 720, depth: 320 },
        shelves: { count: 2 },
      },
    },
  },
  {
    id: "tall",
    label: "Słupek",
    extends: { id: "basic", version: 1 },
    settings: {
      modules: {
        dimensions: { width: 600, height: 2200, depth: 600 },
        shelves: { count: 6 },
      },
    },
  },
  {
    id: "dresser",
    label: "Komoda z drzwiami",
    extends: { id: "basic", version: 1 },
    settings: {
      modules: {
        dimensions: { width: 900, height: 800, depth: 450 },
        shelves: { count: 1 },
      },
    },
  },
  {
    id: "bookcase",
    label: "Regał",
    extends: { id: "basic", version: 1 },
    settings: {
      modules: {
        dimensions: { width: 800, height: 1800, depth: 300 },
        fronts: { enabled: false },
      },
    },
  },
  {
    id: "wardrobe",
    label: "Szafa z półkami",
    extends: { id: "basic", version: 1 },
    settings: {},
  },
].map((preset) =>
  cabinetPresetSchema.parse({ schemaVersion: 1, version: 1, ...preset }),
);
const builtIns = freezeDeep(presets);
/** Copies, never live mutable references to pinned profile definitions. */
export function listCabinetPresets() {
  return structuredClone(builtIns) as typeof presets;
}
