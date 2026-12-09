import { z } from "zod";
import { BASIC_DOOR_POLICY } from "./equipment-policy";
import { CABINET_CORE_POLICY } from "./construction-policy";

const product = z.strictObject({
  manufacturer: z.string().min(1).max(80),
  sku: z.string().min(1).max(80),
  version: z.number().int().positive(),
});
export const equipmentChoiceSchema = z.discriminatedUnion("mode", [
  z.strictObject({
    mode: z.literal("auto"),
    preferred: z.array(product).max(10).optional(),
  }),
  z.strictObject({ mode: z.literal("manual"), product }),
  z.strictObject({ mode: z.literal("generic") }),
  z.strictObject({ mode: z.literal("none") }),
]);
const doorSettings = {
  hinges: equipmentChoiceSchema.optional(),
  handle: equipmentChoiceSchema.optional(),
  hingeCount: z.number().int().min(2).max(6).optional(),
};
/** An intent, never arbitrary coordinates, scripts or production approval. */
export const cabinetEquipmentSchema = z
  .strictObject({
    cabinetId: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/),
    policy: z
      .enum([BASIC_DOOR_POLICY.id, CABINET_CORE_POLICY.id])
      .default(BASIC_DOOR_POLICY.id),
    catalogueVersion: z.enum(["2.0.0", "2.1.0"]).default("2.0.0"),
    shelves: z
      .strictObject({
        kind: z.enum(["fixed", "adjustable"]),
        support: equipmentChoiceSchema.optional(),
        clearance: z
          .number()
          .finite()
          .min(0)
          .max(3)
          .default(CABINET_CORE_POLICY.shelfClearanceMm),
        gridPitch: z
          .number()
          .finite()
          .min(16)
          .max(64)
          .default(CABINET_CORE_POLICY.gridPitchMm),
      })
      .optional(),
    carcass: z
      .strictObject({
        system: z.enum(["confirmat", "dowel", "cam", "none"]),
        connector: equipmentChoiceSchema.optional(),
      })
      .optional(),
    doors: z.strictObject(doorSettings).default({}),
    doorOverrides: z
      .array(
        z.strictObject({
          partId: z.string().min(1).max(200),
          ...doorSettings,
        }),
      )
      .max(2)
      .default([]),
  })
  .superRefine((e, ctx) => {
    if ((e.policy === "cabinet-core@1") !== (e.catalogueVersion === "2.1.0"))
      ctx.addIssue({
        code: "custom",
        message:
          "cabinet-core@1 wymaga katalogu2.1.0, basic-door@1 katalogu2.0.0.",
      });
    if (e.policy === "basic-door@1" && (e.shelves || e.carcass))
      ctx.addIssue({
        code: "custom",
        message: "Półki i połączenia wymagają jawnej reguły cabinet-core@1.",
      });
  });
export type EquipmentChoice = z.infer<typeof equipmentChoiceSchema>;
export type CabinetEquipment = z.infer<typeof cabinetEquipmentSchema>;

/** Defaults -> cabinet -> individual door. Explicit none is never replaced by auto. */
export function resolveDoorSettings(
  equipment: CabinetEquipment,
  partId: string,
) {
  const override = equipment.doorOverrides.find((d) => d.partId === partId);
  return {
    hinges: override?.hinges ??
      equipment.doors.hinges ?? { mode: "auto" as const },
    handle: override?.handle ??
      equipment.doors.handle ?? { mode: "auto" as const },
    hingeCount:
      override?.hingeCount ??
      equipment.doors.hingeCount ??
      BASIC_DOOR_POLICY.defaultHingeCount,
    provenance: {
      hinges: override?.hinges
        ? "door"
        : equipment.doors.hinges
          ? "cabinet"
          : "basic-door@1",
      handle: override?.handle
        ? "door"
        : equipment.doors.handle
          ? "cabinet"
          : "basic-door@1",
      hingeCount: override?.hingeCount
        ? "door"
        : equipment.doors.hingeCount
          ? "cabinet"
          : "basic-door@1",
    },
  };
}
