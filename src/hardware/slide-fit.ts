import type { ResolvedCabinet } from "../engine/cabinet/model";
import { required } from "./families";
import { valueOf, type Product } from "./schema";

/** Shared nominal ball-slide construction fit; unknown rear clearance is not approval. */
export function resolveBallSlideFit(
  cabinet: ResolvedCabinet,
  p: Product,
  intent: {
    drawerWall: number;
    drawerHeight: number;
    frontSetback: number;
    height: number;
  },
) {
  if (p.family !== "slide.ball")
    throw new Error("Wymagana prowadnica kulkowa.");
  const clearance = required(p.profile.sideClearance, "sideClearance"),
    railLength = required(p.dimensions.nominal.length, "length"),
    railHeight = required(p.dimensions.drawing.height, "height");
  const outerWidth = cabinet.metrics.innerWidth - 2 * clearance,
    innerWidth = outerWidth - 2 * intent.drawerWall;
  if (
    innerWidth <= 0 ||
    (valueOf(p.profile.maxWidthToLength) && outerWidth > railLength)
  )
    throw new Error(
      "Szerokość szuflady przekracza dozwolony zakres prowadnicy.",
    );
  if (
    intent.frontSetback + railLength > cabinet.metrics.bodyDepth ||
    intent.height < 0 ||
    intent.height + Math.max(railHeight, intent.drawerHeight) >
      cabinet.effective.height - cabinet.effective.thickness
  )
    throw new Error("Prowadnica lub szuflada nie mieści się w korpusie.");
  const rear = valueOf(p.profile.rearClearance);
  if (
    rear !== undefined &&
    intent.frontSetback + railLength + rear > cabinet.metrics.bodyDepth
  )
    throw new Error("Brak wymaganego luzu z tyłu.");
  return { clearance, railLength, railHeight, outerWidth, innerWidth, rear };
}
