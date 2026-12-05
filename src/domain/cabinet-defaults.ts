import type { CabinetParams } from "./schema";

/** Frozen v1 semantics. Future profile revisions must not alter this snapshot. */
export const CABINET_V1_DEFAULTS: Readonly<CabinetParams> = Object.freeze({
  width: 900,
  height: 2100,
  depth: 400,
  thickness: 18,
  backThickness: 3,
  shelfCount: 5,
  doorCount: 2,
  gap: 3,
  materialId: "white",
  frontMaterialId: "cream",
  backMaterialId: "hdf",
});
