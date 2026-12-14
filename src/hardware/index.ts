/** Internal hardware API v1. Explicit sidecar, not window.gptmeble project JSON v1. */
export * from "./schema";
export * from "./gtv";
export * from "./families";
export * from "./assembly";
export * from "./operations";
export * from "./collision";
export * from "./motion";
export * from "./machining";
export { matrixScrewLibrary, getMatrixScrew } from "./screws/matrix";
// Versioned sidecar v2 entry points; neither extends public project JSON v1.
export { loadCatalogue } from "./catalogue/library";
export { catalogueSchema, catalogueProductSchema } from "./catalogue/schema";
export { gtvCatalogueInput, selectedHardwareCatalogueInput } from "./catalogue/gtv";
export { migrateProductV1, toLegacyProduct } from "./catalogue/adapters";
export { resolveTechnology, mountFrame } from "./technology/resolve";
export { planV2Schema, migratePlanV1 } from "./technology/plan";
export { operationV2Schema, templateSchema } from "./technology/schema";
export {
  createTechnologySession,
  createTechnologySessionFromResolved,
  technologyCommandSchema,
} from "./technology/session";
export {
  buildSheetDrawing,
  renderSheetSvg,
  drawingSchema,
} from "./technology/drawing";
