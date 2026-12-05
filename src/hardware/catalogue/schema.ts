import { z } from "zod";
import {
  fact,
  id,
  finite,
  vec,
  numberFact,
  offsetFact,
  textFact,
  range,
  productRef,
  evidenceSchema,
  productFieldsV1,
  profileSchemasV1,
} from "../schema";
const interval = z
  .strictObject({ min: finite, max: finite })
  .refine((v) => v.min <= v.max, "Nieprawidłowy zakres regulacji.");
const conditionSchema = z.strictObject({
  boardRole: z.enum([
    "front",
    "carcass",
    "joined",
    "drawer-wall",
    "shelf",
    "unknown",
  ]),
  mode: z.enum([
    "overlay",
    "half-overlay",
    "inset",
    "angled",
    "cross-plate",
    "inline-plate",
    "side",
    "under",
    "face",
    "joint",
    "pin",
    "bracket",
    "bottom",
    "wall",
    "push-recessed",
    "push-surface",
  ]),
  minimumEdgeDistance: offsetFact,
  minimumRemaining: offsetFact,
  seatingDepth: offsetFact,
  clearanceTolerance: offsetFact,
  adjustment: fact(z.strictObject({ x: interval, y: interval, z: interval })),
});
export const fasteningV2Schema = productFieldsV1.fastenings.element.extend({
  headType: textFact,
  hardwareThickness: numberFact,
  seatingDepth: numberFact,
  minimumAnchorage: numberFact,
  pilotDiameter: numberFact,
  pilotDepth: numberFact,
  targetMaterial: textFact,
  authority: z.enum(["manufacturer", "workshop"]),
});
const pattern = fact(
  z
    .array(z.tuple([finite, finite]))
    .min(1)
    .max(30),
);
const body = z.strictObject({
  length: numberFact,
  width: numberFact,
  height: numberFact,
});
const common = {
  ...productFieldsV1,
  schemaVersion: z.literal(2),
  units: z.literal("mm"),
  features: fact(
    z
      .array(
        z.enum([
          "soft-close",
          "push-to-open",
          "full-extension",
          "3d-adjustment",
          "adjustable",
          "clip-on",
          "paired",
          "wood",
        ]),
      )
      .max(20),
  ),
  mounting: conditionSchema,
  fastenings: z.array(fasteningV2Schema).max(20),
  conflicts: z
    .array(
      z.strictObject({
        field: id,
        reason: z.string().min(1).max(700),
        sources: z.array(id).min(1).max(10),
      }),
    )
    .max(30),
};
export const fasteningProfileDetails = {
  headType: textFact,
  threadType: textFact,
  threadLength: numberFact,
  minimumAnchorage: numberFact,
  targetMaterial: textFact,
  seatingDepth: numberFact,
};
const variant = <F extends string, P extends z.ZodType>(
  family: F,
  profile: P,
) => z.strictObject({ ...common, family: z.literal(family), profile });
export const catalogueProductSchema = z.discriminatedUnion("family", [
  variant("hinge.cup", profileSchemasV1["hinge.cup"]),
  variant("slide.ball", profileSchemasV1["slide.ball"]),
  variant("handle.bar", profileSchemasV1["handle.bar"]),
  variant(
    "fastener.screw",
    profileSchemasV1["fastener.screw"].extend(fasteningProfileDetails),
  ),
  variant(
    "fastener.confirmat",
    profileSchemasV1["fastener.confirmat"].extend(fasteningProfileDetails),
  ),
  variant(
    "hinge.plate",
    z.strictObject({
      height: offsetFact,
      pattern,
      hardwareHoleDiameter: numberFact,
      pilotDiameter: numberFact,
      pilotDepth: numberFact,
      compatibleHinges: fact(z.array(productRef).max(30)),
    }),
  ),
  variant(
    "slide.undermount",
    z.strictObject({
      nominalLength: numberFact,
      insideWidthReduction: numberFact,
      drawerLengthReduction: offsetFact,
      extensionLoss: offsetFact,
      rearClearance: offsetFact,
      wallThickness: fact(range),
      fixedOffsets: fact(z.array(offsetFact).max(20)),
      verticalHoleDatum: offsetFact,
      pilotDiameter: numberFact,
      pilotDepth: numberFact,
      rearPinDiameter: numberFact,
      rearPinDepth: numberFact,
      rearPinOffset: fact(z.tuple([offsetFact, offsetFact])),
      rearNotch: fact(
        z.strictObject({ width: numberFact, height: numberFact }),
      ),
      lockRequirements: textFact,
    }),
  ),
  variant(
    "knob",
    z.strictObject({
      diameter: numberFact,
      height: numberFact,
      holeDiameter: numberFact,
      threadEngagement: numberFact,
      thread: textFact,
    }),
  ),
  variant(
    "joint.dowel",
    z.strictObject({
      diameter: numberFact,
      length: numberFact,
      boreDiameter: numberFact,
      boreDepthA: numberFact,
      boreDepthB: numberFact,
      fit: textFact,
    }),
  ),
  variant(
    "joint.cam",
    z.strictObject({
      diameter: numberFact,
      height: numberFact,
      boreDiameter: numberFact,
      boreDepth: numberFact,
      axisDepth: numberFact,
      edgeSetback: numberFact,
      boltBoreDiameter: numberFact,
      compatibleBolts: fact(z.array(productRef).max(20)),
    }),
  ),
  variant(
    "joint.cam-bolt",
    z.strictObject({
      diameter: numberFact,
      drawingThreadDiameter: numberFact,
      collarDiameter: numberFact,
      length: numberFact,
      threadLength: numberFact,
      headDiameter: numberFact,
      pilotDiameter: numberFact,
      pilotDepth: numberFact,
      thread: textFact,
    }),
  ),
  variant(
    "support.shelf",
    z.strictObject({
      style: z.enum(["pin", "bracket"]),
      pinDiameter: numberFact,
      insertion: numberFact,
      contactHeight: offsetFact,
      boreDiameter: numberFact,
      boreDepth: numberFact,
      body,
      pattern,
    }),
  ),
  variant(
    "leg.adjustable",
    z.strictObject({
      heightRange: fact(range),
      plateSize: fact(vec),
      legDiameter: numberFact,
      pattern,
      hardwareHoleDiameter: numberFact,
      pilotDiameter: numberFact,
      pilotDepth: numberFact,
    }),
  ),
  variant(
    "hanger",
    z.strictObject({
      body,
      pattern,
      hardwareHoleDiameter: numberFact,
      pilotDiameter: numberFact,
      pilotDepth: numberFact,
      wallRail: fact(productRef),
      wallFixing: textFact,
    }),
  ),
  variant(
    "push",
    z.strictObject({
      bodyLength: numberFact,
      bodyDiameter: numberFact,
      stroke: offsetFact,
      frontGap: offsetFact,
      boreDiameter: numberFact,
      boreDepth: numberFact,
      pattern,
      pilotDiameter: numberFact,
      pilotDepth: numberFact,
      counterpart: textFact,
      compatibleHinges: fact(z.array(productRef).max(20)),
    }),
  ),
]);
export type CatalogueProduct = z.infer<typeof catalogueProductSchema>;
export const catalogueSchema = z
  .strictObject({
    catalogueSchemaVersion: z.literal(2),
    version: id,
    // Keep the sidecar's bounded snapshot compatible with the preserved v1 adapter.
    sources: z.array(evidenceSchema).max(100),
    products: z.array(catalogueProductSchema).max(500),
  })
  .superRefine((lib, ctx) => {
    const keys = lib.products.map(
        (p) => `${p.manufacturer}/${p.sku}@${p.version}`,
      ),
      sources = new Set(lib.sources.map((s) => s.id));
    if (
      keys.length !== new Set(keys).size ||
      sources.size !== lib.sources.length
    )
      ctx.addIssue({
        code: "custom",
        message: "Powtórzony produkt lub źródło.",
      });
    const walk = (v: unknown) => {
      if (!v || typeof v !== "object") return;
      if (
        "state" in v &&
        "sources" in v &&
        (v.sources as string[]).some((s) => !sources.has(s))
      )
        ctx.addIssue({ code: "custom", message: "Nieznane źródło faktu." });
      if ("conflicts" in v)
        for (const c of v.conflicts as CatalogueProduct["conflicts"])
          if (c.sources.some((s) => !sources.has(s)))
            ctx.addIssue({
              code: "custom",
              message: "Nieznane źródło konfliktu.",
            });
      Object.values(v).forEach(walk);
    };
    lib.products.forEach(walk);
  });
export type CatalogueData = z.infer<typeof catalogueSchema>;
