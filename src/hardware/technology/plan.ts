import { z } from "zod";
import {
  hardwarePlanSchema,
  intentSchema,
  id,
  finite,
  positive,
  productRef,
  localKey,
} from "../schema";
import { faces, placementSchema, operationV2Schema } from "./schema";
const common = { id: localKey, product: productRef };
const pair = z.tuple([finite, finite]);
export const planV2Schema = z
  .strictObject({
    hardwareSchemaVersion: z.literal(2),
    cabinetId: id,
    legacyIntents: hardwarePlanSchema.shape.intents,
    workshopOperations: z.array(operationV2Schema).max(1000).default([]),
    mounts: z
      .array(
        z.discriminatedUnion("kind", [
          z.strictObject({
            ...common,
            kind: z.literal("attach"),
            bindings: z
              .record(id, id)
              .refine(
                (v) => Object.keys(v).length > 0 && Object.keys(v).length <= 12,
              ),
            face: z.enum(faces),
            anchor: z.tuple([
              z.number().min(0).max(1),
              z.number().min(0).max(1),
            ]),
            offset: pair,
            angle: placementSchema.shape.angle,
          }),
          z.strictObject({
            ...common,
            kind: z.literal("row"),
            partId: id,
            face: z.enum(faces),
            start: positive,
            pitch: positive,
            count: z.number().int().min(1).max(100),
            columns: z.array(positive).min(1).max(4),
            occupiedRows: z
              .array(z.number().int().min(0).max(99))
              .max(100)
              .optional(),
          }),
          z.strictObject({
            ...common,
            kind: z.literal("joint"),
            sideId: id,
            crossId: id,
            stations: z.array(positive).min(1).max(20),
          }),
          z.strictObject({
            ...common,
            kind: z.literal("undermount"),
            leftId: id,
            rightId: id,
            drawerWall: positive,
            height: positive,
            frontSetback: z.number().finite().nonnegative(),
          }),
        ]),
      )
      .max(100),
  })
  .superRefine((p, ctx) => {
    const ids = [...p.legacyIntents, ...p.mounts].map((i) => i.id);
    for (const mount of p.mounts)
      if (
        mount.kind === "row" &&
        mount.occupiedRows &&
        (new Set(mount.occupiedRows).size !== mount.occupiedRows.length ||
          mount.occupiedRows.some((r) => r >= mount.count))
      )
        ctx.addIssue({
          code: "custom",
          message: "Nieprawidłowe obsadzenie rzędu podpórek.",
        });
    if (new Set(ids).size !== ids.length)
      ctx.addIssue({ code: "custom", message: "Powtórzone ID intencji." });
    const old = hardwarePlanSchema.safeParse({
      hardwareSchemaVersion: 1,
      cabinetId: p.cabinetId,
      intents: p.legacyIntents,
    });
    if (!old.success)
      ctx.addIssue({
        code: "custom",
        message: "Nieprawidłowa intencja adaptera v1.",
      });
  });
export type HardwarePlanV2 = z.infer<typeof planV2Schema>;
export type MountIntent = HardwarePlanV2["mounts"][number];
export function migratePlanV1(input: unknown): HardwarePlanV2 {
  const p = hardwarePlanSchema.parse(input);
  return {
    hardwareSchemaVersion: 2,
    cabinetId: p.cabinetId,
    legacyIntents: p.intents,
    mounts: [],
    workshopOperations: [],
  };
}
// Export the same legacy union for generated guides; never maintain a copied definition.
export { intentSchema };
