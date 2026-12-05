import {
  productSchema,
  productFieldsV1,
  profileSchemasV1,
  unknown,
  type Product,
} from "../schema";
import {
  catalogueProductSchema,
  fasteningProfileDetails,
  type CatalogueProduct,
} from "./schema";
/** Explicit representation migration. Manufacturer/SKU/definition-version and every old fact stay intact. */
export function migrateProductV1(product: Product): CatalogueProduct {
  return catalogueProductSchema.parse({
    ...structuredClone(product),
    profile: {
      ...product.profile,
      ...(product.family.startsWith("fastener.")
        ? Object.fromEntries(
            Object.keys(fasteningProfileDetails).map((k) => [k, unknown()]),
          )
        : {}),
    },
    schemaVersion: 2,
    units: "mm",
    features: unknown("v1 nie deklaruje maszynowej listy funkcji."),
    mounting: {
      mode:
        product.family === "hinge.cup"
          ? "overlay"
          : product.family === "slide.ball"
            ? "side"
            : product.family === "handle.bar"
              ? "face"
              : "joint",
      boardRole:
        product.boardThicknessScope === "front"
          ? "front"
          : product.boardThicknessScope === "side"
            ? "carcass"
            : "unknown",
      minimumEdgeDistance: unknown(),
      minimumRemaining: unknown(),
      seatingDepth: unknown(),
      clearanceTolerance: unknown(),
      adjustment: unknown(),
    },
    fastenings: product.fastenings.map((f) => ({
      ...f,
      headType: unknown(),
      hardwareThickness: unknown(),
      seatingDepth: unknown(),
      minimumAnchorage: unknown(),
      pilotDiameter: unknown(),
      pilotDepth: unknown(),
      targetMaterial: unknown(),
      authority: "manufacturer",
    })),
    conflicts: [],
  });
}
/** Adapter only, not a second geometry pipeline. Prepared once when loading a catalogue. */
export function toLegacyProduct(
  product: CatalogueProduct,
): Product | undefined {
  if (
    ![
      "hinge.cup",
      "slide.ball",
      "handle.bar",
      "fastener.screw",
      "fastener.confirmat",
    ].includes(product.family)
  )
    return;
  const base = Object.fromEntries(
    Object.keys(productFieldsV1).map((key) => [
      key,
      product[key as keyof CatalogueProduct],
    ]),
  );
  const fastenings = product.fastenings.map((f) =>
    Object.fromEntries(
      Object.keys(productFieldsV1.fastenings.element.shape).map((key) => [
        key,
        f[key as keyof typeof f],
      ]),
    ),
  );
  return productSchema.parse({
    ...base,
    schemaVersion: 1,
    family: product.family,
    profile: Object.fromEntries(
      Object.keys(
        profileSchemasV1[product.family as keyof typeof profileSchemasV1].shape,
      ).map((k) => [k, product.profile[k as keyof typeof product.profile]]),
    ),
    fastenings,
  });
}
