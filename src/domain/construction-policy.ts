/** Versioned workshop layout only; none of these constants qualify a production bore. */
export const CABINET_CORE_POLICY = Object.freeze({
  id: "cabinet-core@1",
  sourceId: "workshop-cabinet-core-v1",
  authority: "workshop",
  shelfKind: "fixed",
  shelfClearanceMm: 1,
  gridPitchMm: 32,
  gridRadius: 2,
  depthInsetMm: 37,
  jointInsetMm: 50,
  selection: "requirements-rank@1",
  boreReviewRadiusMm: 8,
  scope:
    "Root; dwa boki YZ, wieńce i półki XZ. Bez kwalifikacji materiału, nośności i CNC.",
} as const);
