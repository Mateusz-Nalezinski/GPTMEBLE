import { valueOf, unknown, type Fact } from "../schema";
import { loadHardwareLibrary } from "../assembly";
import { catalogueSchema, type CatalogueProduct } from "./schema";
import { toLegacyProduct } from "./adapters";
import { catalogueModel } from "./models";
import { familyTemplates } from "./templates";
export function collectFacts(
  v: unknown,
  path = "",
): Array<{ path: string; fact: Fact<unknown> }> {
  if (!v || typeof v !== "object") return [];
  if ("state" in v && "sources" in v) {
    const f = v as Fact<unknown>;
    return [
      { path, fact: f },
      ...(f.state === "known" ? collectFacts(f.value, path + ".value") : []),
    ];
  }
  return Object.entries(v).flatMap(([k, x]) =>
    collectFacts(x, path ? path + "." + k : k),
  );
}
const confirmed = (v: Fact<unknown>) =>
  v.state === "known" && v.verification !== "approximate";
const freeze = <T>(v: T): T => {
  if (v && typeof v === "object") {
    Object.values(v).forEach(freeze);
    Object.freeze(v);
  }
  return v;
};
export const productKey = (p: {
  manufacturer: string;
  sku: string;
  version: number;
}) => `${p.manufacturer}/${p.sku}@${p.version}`;
export interface CatalogueFilter {
  manufacturer?: string;
  family?: CatalogueProduct["family"];
  sku?: string;
  length?: number;
  pitch?: number;
  mounting?: CatalogueProduct["mounting"]["mode"];
  boardThickness?: number;
  angle?: number;
  feature?: string;
  complete?:
    | "visual"
    | "placement"
    | "coordinates"
    | "drilling"
    | "fastenings"
    | "mechanics";
}
/** Owns a frozen snapshot; validation and geometry/template compilation happen at load, once. */
export function loadCatalogue(input: unknown) {
  const data = catalogueSchema.parse(input);
  const entries = data.products.map((product) => {
    const legacy = toLegacyProduct(product),
      model = catalogueModel(product),
      templates = familyTemplates(product);
    const facts = collectFacts(product),
      missing = facts
        .filter((x) => x.fact.state === "unknown")
        .map((x) => x.path);
    const coordinates =
      templates.length > 0 && templates.every((t) => confirmed(t.offset));
    const drilling =
      coordinates &&
      templates.every((t) =>
        [
          t.diameter,
          t.tolerance,
          t.edgeMargin,
          t.remainingMaterial,
          ...(t.through ? [] : [t.depth]),
        ].every(confirmed),
      );
    const fasteningFacts = collectFacts(product.fastenings);
    const fastenings =
      product.fastenings.length > 0 &&
      fasteningFacts.every((x) => confirmed(x.fact));
    const mechanics =
      model.mechanics.kind === "none"
        ? !["hinge.cup", "slide.ball", "slide.undermount", "push"].includes(
            product.family,
          )
        : false;
    const readiness = {
      visual: model.visual.length > 0,
      placement: coordinates,
      coordinates,
      drilling,
      fastenings,
      mechanics,
    };
    const profile = product.profile as Record<string, unknown>,
      n = (key: string) => valueOf((profile[key] ?? unknown()) as Fact<number>);
    const index = {
      manufacturer: product.manufacturer,
      sku: product.sku,
      version: product.version,
      family: product.family,
      label: product.label,
      length:
        n("nominalLength") ??
        n("length") ??
        valueOf(product.dimensions.nominal.length),
      pitch: n("pitch"),
      mounting: product.mounting.mode,
      boardThickness: valueOf(product.boardThickness),
      angle: n("maxAngle"),
      features: valueOf(product.features) ?? [],
      readiness,
      conflicts: product.conflicts.length,
      missingCount: missing.length,
    };
    return freeze({
      product,
      legacy,
      model,
      templates,
      readiness,
      missing,
      index,
    });
  });
  freeze(data);
  const byKey = new Map(entries.map((e) => [productKey(e.product), e]));
  const legacy = loadHardwareLibrary({
    schemaVersion: 1,
    version: data.version,
    sources: data.sources,
    products: entries.flatMap((e) => (e.legacy ? [e.legacy] : [])),
  });
  return Object.freeze({
    data,
    legacy,
    get(ref: { manufacturer: string; sku: string; version: number }) {
      const e = byKey.get(productKey(ref));
      if (!e) throw new Error("Nieznany produkt lub wersja.");
      return e;
    },
    search(filter: CatalogueFilter = {}) {
      return entries
        .filter(
          ({ index: i }) =>
            (!filter.manufacturer || i.manufacturer === filter.manufacturer) &&
            (!filter.family || i.family === filter.family) &&
            (!filter.sku ||
              i.sku.toLowerCase().includes(filter.sku.toLowerCase())) &&
            (filter.length === undefined || i.length === filter.length) &&
            (filter.pitch === undefined || i.pitch === filter.pitch) &&
            (!filter.mounting || i.mounting === filter.mounting) &&
            (filter.angle === undefined ||
              (i.angle !== undefined && i.angle >= filter.angle)) &&
            (filter.boardThickness === undefined ||
              (!!i.boardThickness &&
                filter.boardThickness >= i.boardThickness.min &&
                filter.boardThickness <= i.boardThickness.max)) &&
            (!filter.feature ||
              i.features.includes(
                filter.feature as (typeof i.features)[number],
              )) &&
            (!filter.complete || i.readiness[filter.complete]),
        )
        .map((e) => e.index);
    },
  });
}
export type HardwareCatalogue = ReturnType<typeof loadCatalogue>;
