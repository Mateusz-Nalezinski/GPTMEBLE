import { z } from "zod";

/** Versioned shared screw catalogue. Unknown dimensions are intentionally null. */
const screwSchema = z.strictObject({
  product: z.strictObject({
    manufacturer: z.literal("MATRIX"),
    sku: z.enum(["GP3516SBO", "GP3517SBO"]),
    version: z.literal(1),
  }),
  nominal: z.strictObject({
    diameterMm: z.literal(3.5),
    lengthMm: z.union([z.literal(16), z.literal(17)]),
    lengthConvention: z.literal("unknown"),
  }),
  head: z.strictObject({
    profile: z.literal("raised-countersunk-lens"),
    diameterMm: z.null(),
    heightMm: z.null(),
    seatingDepthMm: z.null(),
  }),
  drive: z.literal("SIT20"),
  thread: z.literal("full"),
  material: z.literal("white-zinc-plated steel"),
  suitableSubstrates: z.array(z.enum(["wood", "plywood", "particleboard"])),
  source: z.strictObject({
    title: z.string().min(1),
    url: z.url(),
  }),
  qualification: z.strictObject({
    manufacturerSpec: z.literal("documented"),
    hingeSpecificFit: z.literal("not-verified"),
    note: z.string().min(1),
  }),
});

function freezeDeep<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(freezeDeep);
  }
  return value;
}

export const matrixScrewLibrary = freezeDeep({
  schemaVersion: 1 as const,
  manufacturer: "MATRIX" as const,
  products: [
    screwSchema.parse({
      product: { manufacturer: "MATRIX", sku: "GP3516SBO", version: 1 },
      nominal: { diameterMm: 3.5, lengthMm: 16, lengthConvention: "unknown" },
      head: {
        profile: "raised-countersunk-lens",
        diameterMm: null,
        heightMm: null,
        seatingDepthMm: null,
      },
      drive: "SIT20",
      thread: "full",
      material: "white-zinc-plated steel",
      suitableSubstrates: ["wood", "plywood", "particleboard"],
      source: {
        title: "MATRIX GP3516SBO product data",
        url: "https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html",
      },
      qualification: {
        manufacturerSpec: "documented",
        hingeSpecificFit: "not-verified",
        note: "MATRIX describes this head as seating deeper in fittings such as hinges; fit with a specific hinge hole and plate has not been physically checked.",
      },
    }),
    screwSchema.parse({
      product: { manufacturer: "MATRIX", sku: "GP3517SBO", version: 1 },
      nominal: { diameterMm: 3.5, lengthMm: 17, lengthConvention: "unknown" },
      head: {
        profile: "raised-countersunk-lens",
        diameterMm: null,
        heightMm: null,
        seatingDepthMm: null,
      },
      drive: "SIT20",
      thread: "full",
      material: "white-zinc-plated steel",
      suitableSubstrates: ["wood", "plywood", "particleboard"],
      source: {
        title: "MATRIX GP3517SBO product data",
        url: "https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html",
      },
      qualification: {
        manufacturerSpec: "documented",
        hingeSpecificFit: "not-verified",
        note: "Length is the manufacturer nominal product size; head dimensions, length convention, actual seating and hinge-specific fit remain unknown.",
      },
    }),
  ],
  defaults: {
    hingeCup: { manufacturer: "MATRIX", sku: "GP3516SBO", version: 1 },
    hingePlate: { manufacturer: "MATRIX", sku: "GP3517SBO", version: 1 },
  },
});

export type MatrixScrew = z.infer<typeof screwSchema>;
export function getMatrixScrew(sku: MatrixScrew["product"]["sku"]) {
  return matrixScrewLibrary.products.find((screw) => screw.product.sku === sku)!;
}
