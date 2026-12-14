import { z } from "zod";
import type { ResolvedCabinet } from "../model";
import { freezeDeep } from "../model";
import { createPart, type Part } from "../../parts";
import type { Product } from "../../../hardware/schema";
import { resolveBallSlideFit, resolveUndermountSlideFit } from "../../../hardware/slide-fit";
import type { CatalogueProduct } from "../../../hardware/catalogue/schema";

/** E2 internal preparation only; not accepted as a field of project v1/v2. */
export const drawerInputSchema = z.strictObject({
  key: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,39}$/),
  height: z.number().finite().min(60).max(500).default(150),
  wall: z.number().finite().min(10).max(25).default(16),
  bottom: z.number().finite().min(3).max(18).default(6),
  floorY: z.number().finite().min(0),
  frontSetback: z.number().finite().min(0).max(100).default(0),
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
    2 * params.wall >= cabinet.metrics.bodyDepth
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
      "Brak publicznego zapisu, UI, zewnętrznego frontu i przypięcia ruchu skrzynki.",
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
  const { wall, height, bottom, floorY } = drawer.params;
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
  return [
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
  ];
}
