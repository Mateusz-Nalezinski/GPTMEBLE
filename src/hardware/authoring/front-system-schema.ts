import { z } from "zod";
import { localKey, productRef } from "../schema";
import { faces } from "../technology/schema";
import {
  authoringSchema,
  expressionSchema,
  readAuthoringInput,
  AuthoringError,
  reject,
} from "./schema";
export const frontMechanisms = [
  "swing",
  "lift-up",
  "drop-down",
  "fold-up",
  "up-over",
  "parallel-up",
  "fixed",
] as const;
const unit = z.enum(["mm", "deg", "scalar", "count", "kg", "kg/m3", "kg-mm"]);
const fact = z.union([
  z.strictObject({
    status: z.literal("unknown"),
    reason: z.string().min(1).max(500),
    unit: unit.optional(),
  }),
  z.strictObject({
    status: z.literal("conflict"),
    reason: z.string().min(1).max(500),
    sources: z.array(localKey).min(2).max(8),
    unit,
  }),
  z.strictObject({
    status: z.enum(["documented", "measured", "visual", "workshop"]),
    value: z.number().finite().min(-100000).max(100000),
    unit,
    source: localKey,
    note: z.string().max(500).optional(),
  }),
  z.strictObject({
    status: z.literal("derived"),
    expr: expressionSchema,
    unit,
    source: localKey,
    note: z.string().max(500).optional(),
  }),
]);
export const frontRoleSchema = z.enum([
  "panel.a",
  "panel.b",
  "support.left",
  "support.right",
  "support.top",
  "support.bottom",
]);
const anchor = z.strictObject({
  role: frontRoleSchema,
  face: z.enum(faces),
  uvn: z.tuple([expressionSchema, expressionSchema, expressionSchema]),
});
export const frontSystemSchema = z.strictObject({
  authoringVersion: z.literal(2),
  product: productRef.extend({ label: z.string().min(1).max(200) }),
  template: z.strictObject({
    id: z.literal("front.system"),
    version: z.literal(1),
  }),
  units: z.literal("mm"),
  sources: authoringSchema.shape.sources,
  parameters: z.record(localKey, fact),
  compatibility: z.strictObject({
    mechanisms: z.array(z.enum(frontMechanisms)).min(1).max(7),
    openingModes: z
      .array(z.enum(["handle", "edge", "push"]))
      .min(1)
      .max(3)
      .default(["handle", "edge"]),
    minimumGap: localKey.optional(),
    fits: z
      .array(z.enum(["full", "partial", "inset"]))
      .min(1)
      .max(3),
    ranges: z
      .array(
        z.strictObject({
          field: z.enum([
            "width",
            "height",
            "depth",
            "frontThickness",
            "massKg",
            "powerFactor",
          ]),
          min: localKey.optional(),
          max: localKey.optional(),
        }),
      )
      .max(12),
    powerFactor: z
      .enum([
        "none",
        "height-times-total-mass",
        "twice-upper-height-times-total-mass",
        "height-times-mass-plus-handle",
      ])
      .default("none"),
    symmetry: z.enum(["any", "equal", "upper-at-least-lower"]).default("any"),
  }),
  components: z
    .array(
      z.strictObject({
        id: localKey,
        product: productRef.optional(),
        label: z.string().min(1).max(200),
        quantity: localKey,
        required: z.boolean(),
        role: z.enum([
          "mechanism",
          "plate",
          "hinge",
          "middle-hinge",
          "arm",
          "cover",
          "fastener",
          "accessory",
        ]),
      }),
    )
    .max(40),
  mechanics: z.strictObject({
    mode: z.enum(["unknown", "conceptual", "approximate"]),
    note: z.string().min(1).max(1000),
    joints: z
      .array(
        z.strictObject({
          id: localKey,
          parent: localKey.optional(),
          panel: z.enum(["a", "b"]).optional(),
          kind: z.enum(["revolute", "prismatic"]).default("revolute"),
          axis: z.enum(["x", "y", "z"]),
          pivot: anchor,
          angle: localKey,
          direction: z.union([z.literal(1), z.literal(-1)]),
        }),
      )
      .max(12),
  }),
  geometry: z
    .array(
      z.strictObject({
        id: localKey,
        anchor,
        motion: localKey.optional(),
        shape: z.enum(["box", "cylinder", "tube", "cone", "L", "U"]),
        size: z.tuple([expressionSchema, expressionSchema, expressionSchema]),
        wall: z.number().positive().max(50).optional(),
        control: z.boolean(),
        accuracy: z.literal("visual"),
      }),
    )
    .max(100),
  operations: z
    .array(
      z.strictObject({
        id: localKey,
        anchor,
        kind: z.enum([
          "through",
          "blind",
          "edge",
          "pilot",
          "cup",
          "counterbore",
          "countersink",
          "dowel",
          "cam",
          "confirmat",
        ]),
        diameter: localKey,
        depth: localKey,
        through: z.boolean(),
        source: localKey,
        fastener: z
          .strictObject({
            product: productRef.optional(),
            diameter: localKey,
            length: localKey,
            headDiameter: localKey,
            headHeight: localKey,
            hardwareThickness: localKey,
            lengthConvention: z.enum([
              "under-head",
              "including-head",
              "unknown",
            ]),
          })
          .optional(),
      }),
    )
    .max(100),
  // Reuse the P0 cup/plate/UVN compiler for a precisely documented fit row.
  hinge: authoringSchema.optional(),
  hingeRows: z
    .array(z.strictObject({ overlay: localKey, k: localKey }))
    .max(30)
    .optional(),
  notes: z.array(z.string().max(1000)).max(30),
});
export type FrontSystemDefinition = z.infer<typeof frontSystemSchema>;
export const frontSystemChoiceSchema = z.strictObject({
  mode: z.enum(["auto", "manual", "generic", "none"]),
  definition: frontSystemSchema.optional(),
});
export function parseFrontSystem(input: unknown): FrontSystemDefinition {
  const r = frontSystemSchema.safeParse(readAuthoringInput(input));
  if (!r.success)
    throw new AuthoringError(
      r.error.issues.map((i) => ({
        path: i.path.join("."),
        code: i.code,
        expected: i.message,
      })),
    );
  if (Object.keys(r.data.parameters).length > 128)
    reject("parameters", "LIMIT", "<=128 parameters");
  return r.data;
}
