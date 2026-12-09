import { z } from "zod";
import {
  cabinetParamsSchema,
  edgesSchema,
  vectorSchema,
} from "../../domain/schema";
import type { deriveCabinet } from "../../domain/cabinet";
import type { Part } from "../parts";

const p = cabinetParamsSchema.shape;
export const moduleSchemas = {
  dimensions: z.strictObject({
    width: p.width,
    height: p.height,
    depth: p.depth,
  }),
  carcass: z.strictObject({ thickness: p.thickness }),
  back: z.strictObject({ enabled: z.boolean(), thickness: p.backThickness }),
  crowns: z.strictObject({ mode: z.literal("between-sides") }),
  shelves: z.strictObject({ count: p.shelfCount }),
  fronts: z.strictObject({
    enabled: z.boolean(),
    count: p.doorCount,
    gap: p.gap,
  }),
  materials: z.strictObject({
    carcass: p.materialId,
    fronts: p.frontMaterialId,
    back: p.backMaterialId,
  }),
};
export const modulesSchema = z.strictObject(moduleSchemas);
export const modulesPatchSchema = z.strictObject({
  dimensions: moduleSchemas.dimensions.partial().optional(),
  carcass: moduleSchemas.carcass.partial().optional(),
  back: moduleSchemas.back.partial().optional(),
  crowns: moduleSchemas.crowns.partial().optional(),
  shelves: moduleSchemas.shelves.partial().optional(),
  fronts: moduleSchemas.fronts.partial().optional(),
  materials: moduleSchemas.materials.partial().optional(),
});
export const partKeySchema = z
  .string()
  .regex(
    /^root\/(?:(?:side-left|side-right|top|bottom|back)\/main|shelf\/s-\d+|door\/d-\d+)$/,
  );
const edgeValue = z.string().max(80).nullable().optional();
export const partOverrideSchema = z.strictObject({
  materialId: p.materialId.optional(),
  grainAxis: z.enum(["width", "height", "none"]).optional(),
  edges: z
    .strictObject({
      top: edgeValue,
      bottom: edgeValue,
      left: edgeValue,
      right: edgeValue,
    })
    .optional(),
  name: z.string().min(1).max(150).optional(),
});
export const layerSchema = z.strictObject({
  modules: modulesPatchSchema.optional(),
  partOverrides: z.record(partKeySchema, partOverrideSchema).optional(),
});
export const profileRefSchema = z.strictObject({
  id: p.materialId,
  version: z.number().int().positive().max(1000000),
});
export const cabinetPresetSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: p.materialId,
  version: profileRefSchema.shape.version,
  label: z.string().min(1).max(100),
  extends: profileRefSchema.optional(),
  settings: layerSchema,
});
export const keyStateSchema = z.strictObject({
  version: z.literal(1),
  nextShelf: z.number().int().min(0).max(1000000),
  nextDoor: z.number().int().min(0).max(1000000),
  shelves: z.array(z.string().regex(/^s-\d+$/)).max(100),
  doors: z.array(z.string().regex(/^d-\d+$/)).max(2),
});
export const cabinetInputSchema = z.strictObject({
  id: p.materialId,
  profile: profileRefSchema.optional(),
  project: layerSchema.optional(),
  instance: layerSchema.optional(),
  keys: keyStateSchema.optional(),
  // Engine transforms are finite; public v1 import bounds remain in domain/schema.ts.
  position: z.tuple([z.number(), z.number(), z.number()]).optional(),
  rotationYDeg: z.number().optional(),
});
export type CabinetModules = z.infer<typeof modulesSchema>;
export type CabinetLayer = z.infer<typeof layerSchema>;
export type CabinetPreset = z.infer<typeof cabinetPresetSchema>;
export type CabinetInput = DeepReadonly<z.infer<typeof cabinetInputSchema>>;
export type CabinetKeyState = z.infer<typeof keyStateSchema>;
export type CabinetRole =
  "side-left" | "side-right" | "bottom" | "top" | "shelf" | "back" | "door";
export type DeepReadonly<T> = T extends object
  ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
  : T;
export function freezeDeep<T>(value: T): DeepReadonly<T> {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freezeDeep(child);
    Object.freeze(value);
  }
  return value as DeepReadonly<T>;
}
export interface PartBinding {
  key: string;
  id: string;
  role: CabinetRole;
  index: number;
  materialId: string;
  grainAxis: Part["grainAxis"];
  edges: z.infer<typeof edgesSchema>;
  name?: string;
}
export type ResolvedCabinet = DeepReadonly<{
  resolvedVersion: 1;
  generatorVersion: 1;
  id: string;
  profile: z.infer<typeof profileRefSchema>;
  position: z.infer<typeof vectorSchema>;
  rotationYDeg: number;
  modules: CabinetModules;
  effective: z.infer<typeof cabinetParamsSchema>;
  metrics: ReturnType<typeof deriveCabinet>;
  keys: CabinetKeyState;
  bindings: PartBinding[];
  partOverrides: NonNullable<CabinetLayer["partOverrides"]>;
  inactiveOverrideKeys: string[];
  provenance: Record<string, string>;
  identityMode: "stable" | "legacy-v1";
}>;
