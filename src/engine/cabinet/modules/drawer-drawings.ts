import type { Part } from "../../parts";
import { identityFrame } from "../../../hardware/math";
import { known, unknown } from "../../../hardware/schema";
import { buildSheetDrawing, type SheetMountingMark } from "../../../hardware/technology/drawing";
import type { OperationV2 } from "../../../hardware/technology/schema";
import { instantiateTemplate } from "../../../hardware/technology/templates";
import { isBlumTandem560f, isBlumTandemTipOn, type ResolvedDrawer } from "./drawers";

export function tandem560fDrawingSource(product: ResolvedDrawer["product"]) {
  if (!isBlumTandem560f(product)) return null;
  const page = isBlumTandemTipOn(product) ? 537 : 455;
  return {
    page,
    id: `blum-2026-pl-${page}`,
    url: `https://publications.blum.com/2026/catalogue/pl/${page}/`,
  };
}

export function buildDrawerSheetDrawing(drawer: ResolvedDrawer, part: Part) {
  const marks: SheetMountingMark[] = drawer.mounting?.marks
    .filter((mark) => mark.partId === part.id)
    .map(({ id, hardwareId, face, uv, distanceFromFrontMm, fastenerLabel, sourceId }) => ({
      id,
      hardwareId,
      face,
      uv: [uv[0], uv[1]],
      distanceFromFrontMm,
      fastenerLabel,
      sourceId,
    })) ?? [];
  const source = tandem560fDrawingSource(drawer.product);
  const operations: OperationV2[] = [];
  if (source && part.role === "drawer-back") {
    const hardwareId = `${drawer.cabinetId}/drawers/${drawer.key}/${drawer.product.sku}`;
    for (const side of ["L", "P"]) {
      operations.push(instantiateTemplate({
        key: `rear-hook-${side}`,
        targetRole: "drawer-back",
        kind: "blind",
        face: "B",
        offset: unknown("Brak podcięć bazowych w obrysie formatki.", [source.id]),
        diameter: known(6, source.id),
        depth: known(10, source.id),
        length: unknown(),
        width: unknown(),
        angle: unknown(),
        axis: "u",
        through: false,
        tolerance: unknown(),
        edgeMargin: unknown(),
        remainingMaterial: unknown(),
        fastening: unknown(),
        authority: "manufacturer",
        sources: [source.id],
      }, part, hardwareId));
    }
  }
  const drawing = buildSheetDrawing(part, operations, identityFrame, marks);
  if (source && part.role === "drawer-back") {
    drawing.diagnostics.push({
      id: part.id,
      code: "TANDEM_560F",
      severity: "unknown",
      message: `Podcięcia L/P wyznacz wg katalogu Blum, s. ${source.page}, i wzornika T65.1000.02. Formatka ma obrys prostokątny.`,
    });
  }
  return drawing;
}
