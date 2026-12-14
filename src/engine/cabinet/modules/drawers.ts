import { z } from "zod";
import type { ResolvedCabinet } from "../model";
import { freezeDeep } from "../model";
import { createPart, type Part } from "../../parts";
import type { Product } from "../../../hardware/schema";
import { resolveBallSlideFit, resolveUndermountSlideFit } from "../../../hardware/slide-fit";
import type { CatalogueProduct } from "../../../hardware/catalogue/schema";
import { loadCatalogue } from "../../../hardware/catalogue/library";
import { selectedHardwareCatalogueInput } from "../../../hardware/catalogue/gtv";
import type { DrawerAssembly } from "../../../domain/layout";

/** Shared wooden box module. Persisted intent lives in explicitly versioned layout4. */
export const drawerInputSchema = z.strictObject({
  key: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,39}$/),
  height: z.number().finite().min(60).max(500).default(150),
  wall: z.number().finite().min(10).max(25).default(16),
  bottom: z.number().finite().min(3).max(18).default(6),
  floorY: z.number().finite().min(0),
  frontSetback: z.number().finite().min(0).max(100).default(0),
  frontHeight: z.number().finite().min(60).max(500).default(150),
  frontGap: z.number().finite().min(0).max(20).default(3),
});
export function resolveDrawer(
  cabinet: ResolvedCabinet,
  input: unknown,
  slide: Product | CatalogueProduct,
) {
  const params = drawerInputSchema.parse(input);
  if (
    params.floorY < cabinet.effective.thickness ||
    params.bottom >= params.height ||
    2 * params.wall >= cabinet.metrics.bodyDepth ||
    params.floorY + params.frontHeight >
      cabinet.effective.height - cabinet.effective.thickness
  )
    throw new Error("Skrzynka szuflady nie mieści się w świetle korpusu.");
  const intent={
    drawerWall: params.wall,
    drawerHeight: params.height,
    frontSetback: params.frontSetback,
    height: params.floorY,
  };
  const fit = (() => {
    if ("schemaVersion" in slide && slide.schemaVersion === 2 && slide.family === "slide.undermount")
      return resolveUndermountSlideFit(cabinet, slide, intent);
    if (slide.schemaVersion === 1 && slide.family === "slide.ball")
      return resolveBallSlideFit(cabinet, slide, intent);
    throw new Error("Nieobsługiwana rodzina prowadnicy do drewnianej szuflady.");
  })();
  if (fit.railLength <= 2 * params.wall) throw new Error("Za krótka skrzynka.");
  return freezeDeep({
    cabinetId: cabinet.id,
    cabinetSignature: JSON.stringify(cabinet.effective),
    key: params.key,
    params,
    product: {
      manufacturer: slide.manufacturer,
      sku: slide.sku,
      version: slide.version,
    },
    fit,
    x: cabinet.effective.thickness + fit.clearance,
    z:
      cabinet.effective.backThickness +
      cabinet.metrics.bodyDepth -
      params.frontSetback -
      fit.railLength,
    construction: "box-between-sides@1" as const,
    limitations: [
      "Własna nominalna konstrukcja skrzynki, bez rowka dna i bez kwalifikacji złączy.",
      "Niepotwierdzone pionowe bazowanie i piloty prowadnicy; brak produkcyjnych wierceń.",
      ...(slide.family === "slide.undermount" ? ["Dane wymiarowe prowadnicy ukrytej są dopasowaniem skrzynki wg producenta; wiercenia okuć pozostają niekwalifikowane."] : []),
      "Rozstaw i wkręty mocujące prowadnicę nie są generowane, dopóki nie wynikają z potwierdzonej mapy montażu.",
    ],
    productionReady: false as const,
  });
}
export type ResolvedDrawer = ReturnType<typeof resolveDrawer>;

/** A module of the one Cabinet generator. Never a replacement Cabinet or a separate mesh source. */
export function generateDrawerParts(
  cabinet: ResolvedCabinet,
  drawer: ResolvedDrawer,
): Part[] {
  if (drawer.cabinetId !== cabinet.id)
    throw new Error("Szuflada należy do innej szafki.");
  if (drawer.cabinetSignature !== JSON.stringify(cabinet.effective))
    throw new Error("Przelicz wymagania szuflady po zmianie szafki.");
  const params = drawer.params;
  const { wall, height, bottom, floorY } = params;
  const { outerWidth, innerWidth, railLength } = drawer.fit;
  const x = drawer.x,
    z = drawer.z;
  const base = {
    objectId: cabinet.id,
    materialId: cabinet.effective.materialId,
    grainAxis: "width" as const,
    edges: {},
  };
  const part = (
    key: string,
    geometry: Pick<
      Part,
      "width" | "height" | "thickness" | "position" | "plane"
    >,
  ) =>
    createPart({
      ...base,
      ...geometry,
      id: `${cabinet.id}/root/drawer/${drawer.key}/${key}`,
      role: `drawer-${key}`,
      name: `Szuflada ${drawer.key} — ${key}`,
    });
  const faceWidth = cabinet.metrics.innerWidth - 2 * params.frontGap;
  if (faceWidth <= 0) throw new Error("Front szuflady nie mieści się w korpusie.");
  const faceId = `${cabinet.id}/root/drawer/${drawer.key}/front`;
  const generated = [
    part("side-left", {
      width: railLength,
      height,
      thickness: wall,
      plane: "yz",
      position: [x, floorY, z],
    }),
    part("side-right", {
      width: railLength,
      height,
      thickness: wall,
      plane: "yz",
      position: [x + outerWidth - wall, floorY, z],
    }),
    part("back", {
      width: innerWidth,
      height: height - bottom,
      thickness: wall,
      plane: "xy",
      position: [x + wall, floorY + bottom, z],
    }),
    part("box-front", {
      width: innerWidth,
      height: height - bottom,
      thickness: wall,
      plane: "xy",
      position: [x + wall, floorY + bottom, z + railLength - wall],
    }),
    part("bottom", {
      width: innerWidth,
      height: railLength,
      thickness: bottom,
      plane: "xz",
      position: [x + wall, floorY, z],
    }),
    createPart({
      id: faceId,
      objectId: cabinet.id,
      role: "drawer-front",
      name: `Front szuflady ${drawer.key}`,
      width: faceWidth,
      height: params.frontHeight,
      thickness: cabinet.effective.thickness,
      plane: "xy",
      position: [cabinet.effective.thickness + params.frontGap, floorY, cabinet.effective.backThickness + cabinet.metrics.bodyDepth],
      materialId: cabinet.effective.frontMaterialId,
      grainAxis: "height",
      edges: { top: "ABS 1 mm", bottom: "ABS 1 mm", left: "ABS 1 mm", right: "ABS 1 mm" },
    }),
  ];
  const motionId = `${cabinet.id}/drawers/${drawer.key}/slide`;
  const assemblyId = `${cabinet.id}/drawers/${drawer.key}`;
  const graph = [{
    id: motionId,
    kind: "slide" as const,
    max: railLength,
    pivot: [0, 0, 0] as [number, number, number],
    direction: 1 as const,
    partIds: generated.map((item) => item.id),
    approximate: true as const,
    driverId: assemblyId,
  }];
  return generated.map((item) => ({
    ...item,
    frontMotion: { assemblyId, motionId, graph },
  }));
}

let cachedCatalogue: ReturnType<typeof loadCatalogue> | undefined;
function drawerCatalogue() {
  return (cachedCatalogue ??= loadCatalogue(selectedHardwareCatalogueInput()));
}

function supportsWoodenBoxRunner(product: CatalogueProduct) {
  return (product.family === "slide.undermount" || product.family === "slide.ball") &&
    !(product.features.state === "known" && product.features.value.includes("push-to-open"));
}

export function drawerSlideOptions() {
  return drawerCatalogue().data.products
    .filter(supportsWoodenBoxRunner)
    .map((p) => {
      const entry = drawerCatalogue().get(p);
      return {
        manufacturer: p.manufacturer,
        sku: p.sku,
        version: p.version,
        family: p.family,
        label: p.label,
        length: entry.index.length ?? 0,
        packageQuantity:
          p.variant.handedness.state === "known" && p.variant.handedness.value === "pair"
            ? 1
            : null,
        wallRange:
          p.family === "slide.undermount" && p.profile.wallThickness.state === "known"
            ? p.profile.wallThickness.value
            : null,
      };
    })
    .sort((a, b) => a.length - b.length || a.sku.localeCompare(b.sku));
}

/** Deterministic fit-based selection. Manual references never fall back to another SKU. */
export function resolveDrawerAssemblies(
  cabinet: ResolvedCabinet,
  definitions: readonly DrawerAssembly[],
): ResolvedDrawer[] {
  const catalogue = drawerCatalogue();
  const products = catalogue.data.products.filter(supportsWoodenBoxRunner);
  return definitions.map((definition) => {
    const manualRef = definition.slide.mode === "manual" ? definition.slide : undefined;
    const candidates = manualRef
      ? products.filter((p) =>
          p.manufacturer === manualRef.manufacturer &&
          p.sku === manualRef.sku &&
          p.version === manualRef.version,
        )
      : products.slice().sort((a, b) => {
          const familyRank = (p: CatalogueProduct) => p.family === "slide.undermount" ? 0 : 1;
          const preferredBrand = (p: CatalogueProduct) => p.manufacturer === "GTV" ? 0 : 1;
          const length = (p: CatalogueProduct) => catalogue.get(p).index.length ?? 0;
          return familyRank(a) - familyRank(b) || preferredBrand(a) - preferredBrand(b) || length(b) - length(a) || a.sku.localeCompare(b.sku);
        });
    if (manualRef && candidates.length === 0)
      throw new Error(`Nie znaleziono prowadnicy ${manualRef.manufacturer}/${manualRef.sku}@${manualRef.version}.`);
    let lastError: unknown;
    for (const product of candidates) {
      const entry = catalogue.get(product),
        slide = product.family === "slide.ball" ? entry.legacy : product;
      if (!slide) continue;
      try {
        return resolveDrawer(cabinet, {
          key: definition.id,
          floorY: definition.floorY,
          height: definition.height,
          wall: definition.wall,
          bottom: definition.bottom,
          frontSetback: definition.frontSetback,
          frontHeight: definition.frontHeight,
          frontGap: cabinet.effective.gap,
        }, slide);
      } catch (error) {
        lastError = error;
        if (manualRef) throw error;
      }
    }
    throw new Error(lastError instanceof Error ? lastError.message : "Brak kompatybilnej prowadnicy w wybranym katalogu.");
  });
}
