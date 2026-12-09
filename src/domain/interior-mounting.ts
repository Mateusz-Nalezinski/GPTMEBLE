import { z } from "zod";
import { equipmentChoiceSchema } from "./equipment";

export const jointSystems = [
  "auto",
  "confirmat",
  "dowel",
  "confirmat-dowel",
  "none",
] as const;
export const moduleMountingSchema = z.strictObject({
  system: z.enum(jointSystems),
});
const dimension = z.number().finite().positive().max(200);
/** Explicit workshop measurements, never silently attributed to a manufacturer. */
export const workshopDrillingSchema = z.strictObject({
  confirmatClearance: dimension.optional(),
  confirmatPilotDiameter: dimension.optional(),
  confirmatPilotDepth: dimension.optional(),
  headSeatDepth: dimension.optional(),
  headSeatAngle: z.number().finite().positive().max(180).optional(),
  dowelDiameter: dimension.optional(),
  dowelHostDepth: dimension.optional(),
  dowelHostInsertion: dimension.optional(),
  dowelEdgeDepth: dimension.optional(),
  tolerance: z.number().finite().min(0).max(5).optional(),
  minimumEdge: z.number().finite().min(0).max(100).optional(),
  minimumRemaining: z.number().finite().min(0).max(100).optional(),
});
export const interiorMountingSchema = z.strictObject({
  policy: z.literal("fixed-joints@1").default("fixed-joints@1"),
  catalogueVersion: z.literal("2.1.0").default("2.1.0"),
  system: z.enum(jointSystems).default("auto"),
  confirmat: equipmentChoiceSchema.default({ mode: "auto" }),
  dowel: equipmentChoiceSchema.default({ mode: "auto" }),
  drilling: workshopDrillingSchema.default({}),
});
export type InteriorMounting = z.infer<typeof interiorMountingSchema>;
export type WorkshopDrilling = z.infer<typeof workshopDrillingSchema>;
export type JointSystem = (typeof jointSystems)[number];
/** Versioned layout policy only; these distances are not manufacturer drilling data. */
export const FIXED_JOINT_POLICY = Object.freeze({
  id: "fixed-joints@1",
  depthInset: 50,
  stagger: 32,
  mixedInset: 82,
  preferredConfirmat: { manufacturer: "GTV", sku: "WK-CF0750-01", version: 1 },
  preferredDowel: {
    manufacturer: "GTV",
    sku: "KOL-DREW-KG15-8X30",
    version: 1,
  },
});
