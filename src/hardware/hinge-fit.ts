import type { Part } from "../engine/parts";
import { required } from "./families";
import { valueOf, type Product } from "./schema";

/** Shared construction calculation used by automatic selection and assembly. */
export function resolveHingeFit(
  product: Product,
  door: Part,
  side: Part,
  hand: "left" | "right",
) {
  if (product.family !== "hinge.cup")
    throw new Error("Wymagana rodzina hinge.cup.");
  const actualOverlay =
    hand === "left"
      ? side.position[0] + side.thickness - door.position[0]
      : door.position[0] + door.width - side.position[0];
  const row = valueOf(product.profile.overlayTable)?.find(
    (r) => Math.abs(r.overlay - actualOverlay) < 1e-6,
  );
  const edgeK = row && valueOf(row.k);
  if (edgeK === undefined)
    throw new Error(
      "Brak potwierdzonego K dla tego nałożenia. Silnik nie interpoluje pustych komórek tabeli NF/K.",
    );
  const thickness = valueOf(product.boardThickness);
  if (product.boardThicknessScope !== "front")
    throw new Error("Zakres grubości nie potwierdza zastosowania do frontu.");
  if (
    !thickness ||
    door.thickness < thickness.min ||
    door.thickness > thickness.max
  )
    throw new Error("Grubość frontu poza potwierdzonym zakresem.");
  const d = required(product.profile.cupDiameter, "cupDiameter"),
    depth = required(product.profile.cupDepth, "cupDepth"),
    setback = required(product.profile.plateSetback, "plateSetback"),
    plateHeight = required(product.profile.plateHeight, "plateHeight");
  if (edgeK + d > door.width)
    throw new Error("Puszka wychodzi poza szerokość frontu.");
  const mountHalfSpan = Math.max(
    d / 2,
    required(product.profile.cupPitch, "cupPitch") / 2,
  );
  if (depth >= door.thickness) throw new Error("Puszka przebija płytę.");
  const platePitch = required(product.profile.platePitch, "platePitch");
  const lastDepth =
    setback + (product.profile.plateLayout === "cross" ? 0 : platePitch);
  if (lastDepth >= side.width || setback <= 0)
    throw new Error("Prowadnik nie mieści się na głębokości boku.");
  return {
    actualOverlay,
    edgeK,
    d,
    depth,
    setback,
    plateHeight,
    mountHalfSpan,
  };
}
