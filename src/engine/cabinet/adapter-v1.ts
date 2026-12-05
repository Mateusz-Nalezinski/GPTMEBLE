import { cabinetParamsSchema, type FurnitureObject } from "../../domain/schema";
import type { ResolvedCabinet } from "./model";
import { resolveCabinetWithIdentity } from "./resolver";

/** v1 is a complete snapshot: no ambient project settings or new profile revision may affect it. */
export function resolveCabinetV1(
  input: Extract<FurnitureObject, { type: "cabinet.basic" }>,
): ResolvedCabinet {
  const object = input;
  if (object.type !== "cabinet.basic" || object.typeVersion !== 1)
    throw new Error("Adapter obsługuje wyłącznie cabinet.basic v1.");
  const p = cabinetParamsSchema.parse(object.params);
  return resolveCabinetWithIdentity(
    {
      id: object.id,
      profile: { id: "basic", version: 1 },
      position: object.position,
      rotationYDeg: object.rotationYDeg,
      instance: {
        modules: {
          dimensions: { width: p.width, height: p.height, depth: p.depth },
          carcass: { thickness: p.thickness },
          back: { enabled: p.backThickness > 0, thickness: p.backThickness },
          crowns: { mode: "between-sides" },
          shelves: { count: p.shelfCount },
          fronts: { enabled: p.doorCount > 0, count: p.doorCount, gap: p.gap },
          materials: {
            carcass: p.materialId,
            fronts: p.frontMaterialId,
            back: p.backMaterialId,
          },
        },
      },
    },
    {},
    "legacy-v1",
  );
}
