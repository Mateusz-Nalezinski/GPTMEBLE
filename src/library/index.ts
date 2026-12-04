import { z } from "zod";
import example from "../../examples/cabinet.json";
import {
  cabinetParamsSchema,
  panelParamsSchema,
  validateProject,
  type FurnitureObject,
  type Material,
} from "../domain/schema";
import { generateObject } from "../engine";

export type TypeId = FurnitureObject["type"];
export interface FieldHint {
  key: string;
  label: string;
  kind: "number" | "material" | "grain" | "edges";
  min?: number;
  max?: number;
  step?: number;
}
export const builtInMaterials: Material[] = [
  { id: "white", name: "Biała płyta", color: "#f5f5f0" },
  { id: "cream", name: "Kremowy front", color: "#e5d9c4" },
  { id: "hdf", name: "HDF", color: "#d5c6af" },
  { id: "oak", name: "Dąb przykładowy", color: "#b88a55" },
];
const dimensions: FieldHint[] = [
  { key: "width", label: "Szerokość", kind: "number", min: 1, max: 20000 },
  { key: "height", label: "Wysokość", kind: "number", min: 1, max: 20000 },
];
const cabinetDefaults = cabinetParamsSchema.parse({
  width: 900,
  height: 2100,
  depth: 400,
  thickness: 18,
  backThickness: 3,
  shelfCount: 5,
  doorCount: 2,
  gap: 3,
  materialId: "white",
  frontMaterialId: "cream",
  backMaterialId: "hdf",
});
const panelDefaults = panelParamsSchema.parse({
  width: 600,
  height: 800,
  thickness: 18,
  materialId: "white",
  grainAxis: "height",
  edges: {},
});
export const registry = {
  "cabinet.basic": {
    typeId: "cabinet.basic",
    version: 1,
    label: "Szafka parametryczna",
    category: "Korpusy",
    parameterSchema: cabinetParamsSchema,
    defaults: cabinetDefaults,
    generator: generateObject,
    validate: cabinetParamsSchema.safeParse,
    preview: "cabinet",
    fields: [
      ...dimensions,
      { key: "depth", label: "Głębokość", kind: "number", min: 1, max: 20000 },
      {
        key: "thickness",
        label: "Grubość płyty",
        kind: "number",
        min: 1,
        max: 100,
      },
      {
        key: "backThickness",
        label: "Grubość pleców",
        kind: "number",
        min: 0,
        max: 100,
      },
      {
        key: "shelfCount",
        label: "Liczba półek",
        kind: "number",
        min: 0,
        max: 100,
        step: 1,
      },
      {
        key: "doorCount",
        label: "Liczba frontów",
        kind: "number",
        min: 0,
        max: 2,
        step: 1,
      },
      {
        key: "gap",
        label: "Szczelina frontów",
        kind: "number",
        min: 0,
        max: 50,
        step: 0.5,
      },
      { key: "materialId", label: "Materiał korpusu", kind: "material" },
      { key: "frontMaterialId", label: "Materiał frontów", kind: "material" },
      { key: "backMaterialId", label: "Materiał pleców", kind: "material" },
    ] as FieldHint[],
  },
  "panel.rect": {
    typeId: "panel.rect",
    version: 1,
    label: "Płyta prostokątna",
    category: "Elementy",
    parameterSchema: panelParamsSchema,
    defaults: panelDefaults,
    generator: generateObject,
    validate: panelParamsSchema.safeParse,
    preview: "panel",
    fields: [
      ...dimensions,
      {
        key: "thickness",
        label: "Grubość płyty",
        kind: "number",
        min: 1,
        max: 100,
      },
      { key: "materialId", label: "Materiał płyty", kind: "material" },
      { key: "grainAxis", label: "Kierunek słojów", kind: "grain" },
      { key: "edges", label: "Okleiny", kind: "edges" },
    ] as FieldHint[],
  },
} as const;
export function listTypes() {
  return Object.values(registry).map((def) => ({
    typeId: def.typeId,
    version: def.version,
    label: def.label,
    category: def.category,
    defaults: structuredClone(def.defaults),
    fields: structuredClone(def.fields),
    parameterSchema: z.toJSONSchema(def.parameterSchema),
  }));
}
export function describeType(type: TypeId) {
  return listTypes().find((def) => def.typeId === type)!;
}
export function makeObject(
  type: TypeId,
  id: string,
  materialIds = ["white", "cream", "hdf"],
): FurnitureObject {
  const params = structuredClone(registry[type].defaults);
  for (const key of Object.keys(params)) {
    if (key === "materialId" || key.endsWith("MaterialId")) {
      const record = params as unknown as Record<string, unknown>;
      if (!materialIds.includes(String(record[key])))
        record[key] = materialIds[0];
    }
  }
  return {
    id,
    type,
    typeVersion: 1,
    position: [0, 0, 0],
    rotationYDeg: 0,
    params,
  } as FurnitureObject;
}
export function exampleProject() {
  const result = validateProject(example);
  if (!result.ok) throw new Error("Niepoprawny wbudowany przykład.");
  return result.data;
}
