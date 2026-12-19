import type { ResolvedCabinet } from "../engine/cabinet/model";
import { required } from "./families";
import { valueOf, type Product } from "./schema";
import type { CatalogueProduct } from "./catalogue/schema";

/** Shared nominal ball-slide construction fit; unknown rear clearance is not approval. */
export function resolveBallSlideFit(
  cabinet: ResolvedCabinet,
  p: Product,
  intent: { drawerWall: number; drawerHeight: number; frontSetback: number; height: number },
) {
  if (p.family !== "slide.ball") throw new Error("Wymagana prowadnica kulkowa.");
  const clearance = required(p.profile.sideClearance, "sideClearance"),
    railLength = required(p.dimensions.nominal.length, "length"),
    railHeight = required(p.dimensions.drawing.height, "height"),
    outerWidth = cabinet.metrics.innerWidth - 2 * clearance,
    innerWidth = outerWidth - 2 * intent.drawerWall;
  if (innerWidth <= 0 || (valueOf(p.profile.maxWidthToLength) && outerWidth > railLength))
    throw new Error("Szerokość szuflady przekracza dozwolony zakres prowadnicy.");
  if (intent.frontSetback + railLength > cabinet.metrics.bodyDepth || intent.height < 0 ||
      intent.height + Math.max(railHeight, intent.drawerHeight) > cabinet.effective.height - cabinet.effective.thickness)
    throw new Error("Prowadnica lub szuflada nie mieści się w korpusie.");
  const rear = valueOf(p.profile.rearClearance);
  if (rear !== undefined && intent.frontSetback + railLength + rear > cabinet.metrics.bodyDepth)
    throw new Error("Brak wymaganego luzu z tyłu.");
  return { clearance, railLength, railHeight, outerWidth, innerWidth, rear };
}

/** Documented clear-span/length reducer for concealed wooden-drawer runners. */
export function resolveUndermountSlideFit(
  cabinet: ResolvedCabinet,
  p: CatalogueProduct,
  intent: { drawerWall: number; drawerHeight: number; frontSetback: number; height: number },
) {
  if (p.family !== "slide.undermount") throw new Error("Wymagana prowadnica ukryta.");
  const profile = p.profile,
    nominalLength = valueOf(profile.nominalLength),
    reduction = valueOf(profile.insideWidthReduction),
    shortening = valueOf(profile.drawerLengthReduction),
    rear = valueOf(profile.rearClearance),
    wall = valueOf(profile.wallThickness);
  if (nominalLength === undefined || reduction === undefined || shortening === undefined || rear === undefined || !wall)
    throw new Error("Brak potwierdzonych wymiarów dopasowania prowadnicy ukrytej.");
  return fitUndermountBox(cabinet,intent,{nominalLength,reduction,shortening,rear,wall});
}

export function fitUndermountBox(
  cabinet: ResolvedCabinet,
  intent: { drawerWall: number; drawerHeight: number; frontSetback: number; height: number },
  {
    nominalLength,
    reduction,
    shortening,
    rear,
    wall,
  }: {
    nominalLength: number;
    reduction: number;
    shortening: number;
    rear: number;
    wall: { min: number; max: number };
  },
) {
  if (intent.drawerWall < wall.min || intent.drawerWall > wall.max)
    throw new Error("Nieobsługiwana grubość boku szuflady dla prowadnicy.");
  const innerWidth = cabinet.metrics.innerWidth - reduction,
    outerWidth = innerWidth + 2 * intent.drawerWall,
    railLength = nominalLength - shortening,
    minCabinetDepth = nominalLength + rear + intent.frontSetback,
    clearance = (cabinet.metrics.innerWidth - outerWidth) / 2;
  if (innerWidth <= 0 || outerWidth > cabinet.metrics.innerWidth || railLength <= 0)
    throw new Error("Szuflada nie mieści się w korpusie.");
  if (minCabinetDepth > cabinet.metrics.bodyDepth)
    throw new Error("Za mała głębokość na prowadnicę i wymagany luz z tyłu.");
  if (
    intent.height < 0 ||
    intent.height + intent.drawerHeight > cabinet.effective.height - cabinet.effective.thickness
  )
    throw new Error("Szuflada nie mieści się na zadanej wysokości.");
  return { clearance, railLength, railHeight: 0, outerWidth, innerWidth, rear, nominalLength, minCabinetDepth };
}
