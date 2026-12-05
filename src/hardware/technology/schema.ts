import { z } from "zod";
import {
  fact,
  id,
  finite,
  positive,
  vec,
  unitVector,
  numberFact,
  offsetFact,
  productRef,
} from "../schema";
export const manufacturingKinds = [
  "through",
  "blind",
  "edge",
  "pilot",
  "cup",
  "cam",
  "dowel",
  "confirmat",
  "counterbore",
  "countersink",
  "groove",
  "pocket",
  "cutout",
] as const;
export const faces = ["A", "B", "U0", "U1", "V0", "V1"] as const;
export const operationV2Schema = z.strictObject({
  schemaVersion: z.literal(2),
  id,
  hardwareId: id,
  partId: id,
  templateKey: id,
  kind: z.enum(manufacturingKinds),
  face: z.enum(faces),
  uv: fact(z.tuple([finite, finite])),
  entry: fact(vec),
  direction: fact(unitVector),
  diameter: numberFact,
  depth: numberFact,
  length: numberFact,
  width: numberFact,
  angle: fact(z.number().finite().positive().max(180)),
  axis: z.enum(["u", "v"]),
  through: z.boolean(),
  tolerance: offsetFact,
  constraints: z.strictObject({
    edgeMargin: offsetFact,
    remainingMaterial: offsetFact,
  }),
  fastening: fact(productRef),
  authority: z.enum(["manufacturer", "workshop", "legacy-unknown"]),
  sources: z.array(id).min(1).max(20),
});
export type OperationV2 = z.infer<typeof operationV2Schema>;
export type Face = z.infer<typeof operationV2Schema>["face"];
export const templateSchema = z.strictObject({
  key: id,
  targetRole: id,
  kind: z.enum(manufacturingKinds),
  face: z.enum(faces),
  offset: fact(z.tuple([finite, finite])),
  diameter: numberFact,
  depth: numberFact,
  length: numberFact,
  width: numberFact,
  angle: fact(z.number().finite().positive().max(180)),
  through: z.boolean(),
  axis: z.enum(["u", "v"]),
  tolerance: offsetFact,
  edgeMargin: offsetFact,
  remainingMaterial: offsetFact,
  fastening: fact(productRef),
  authority: z.enum(["manufacturer", "workshop"]),
  sources: z.array(id).min(1).max(20),
});
export type MachiningTemplate = z.infer<typeof templateSchema>;
export const placementSchema = z.strictObject({
  u: finite,
  v: finite,
  angle: z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]),
});
export type Placement = z.infer<typeof placementSchema>;
export const limits = {
  operations: 5000,
  templates: 100,
  svgOperations: 500,
} as const;
export const sheetLength = positive;
