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

export function buildDrawerSheetDrawing(
  drawer: ResolvedDrawer,
  part: Part,
  siblings: readonly ResolvedDrawer[] = [drawer],
) {
  const marks: SheetMountingMark[] =
    siblings
      .filter((d) => d.cabinetId === part.objectId && !d.fitIssue)
      .flatMap((d) => d.mounting?.marks ?? [])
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
  const source =
    tandem560fDrawingSource(drawer.product) ??
    (drawer.openBase
      ? { id: drawer.softMove ? "gtv-soft-move-p2" : "gtv-modern-slide-pro-tech-sheet-p2", page: 2 }
      : null);
  const isBack = !drawer.fitIssue && part.id === drawer.cabinetId + "/root/drawer/" + drawer.key + "/back";
  const operations: OperationV2[] = [];
  const system = drawer.system;
  if (system && !drawer.fitIssue) {
    for (const mark of [...system.frontMarks, ...system.backMarks, ...system.galleryMarks]) {
      if (mark.partId !== part.id) continue;
      const { id, hardwareId, face, uv, fastenerLabel, sourceId, diameterMm, depthMm } = mark;
      marks.push({ id, hardwareId, face, uv: [...uv], fastenerLabel, sourceId });
      if (diameterMm && depthMm) {
        operations.push(
          instantiateTemplate(
            {
              key: "fix-" + operations.length,
              targetRole: part.role,
              kind: diameterMm === 2 ? "pilot" : "blind",
              face,
              offset: known([0, 0], sourceId),
              diameter: known(diameterMm, sourceId),
              depth: known(depthMm, sourceId),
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
              sources: [sourceId],
            },
            part,
            hardwareId,
            { u: uv[0], v: uv[1], angle: 0 },
          ),
        );
      }
    }
    if (
      system.family === "Blum LEGRABOX" &&
      part.id === drawer.cabinetId + "/root/drawer/" + drawer.key + "/bottom"
    ) {
      const id = "blum-md013-p4";
      for (const u of [0, part.width - 38]) {
        operations.push(
          instantiateTemplate(
            {
              key: u === 0 ? "rebate-left" : "rebate-right",
              targetRole: part.role,
              kind: "pocket",
              face: "A",
              offset: known([u, 0], id),
              diameter: unknown(),
              depth: known(8, id),
              length: known(part.height, id),
              width: known(38, id),
              angle: unknown(),
              axis: "v",
              through: false,
              tolerance: unknown(),
              edgeMargin: known(0, id),
              remainingMaterial: known(8, id),
              fastening: unknown(),
              authority: "manufacturer",
              sources: [id],
            },
            part,
            drawer.cabinetId + "/drawers/" + drawer.key + "/base",
          ),
        );
      }
    }
  }
  if (source && isBack) {
    const hardwareId = `${drawer.cabinetId}/drawers/${drawer.key}/${drawer.product.sku}`;
    for (const side of ["L", "P"]) {
      operations.push(
        instantiateTemplate(
          {
            key: `rear-hook-${side}`,
            targetRole: "drawer-back",
            kind: "blind",
            face: "B",
            offset: drawer.openBase
              ? known([0, 0], source.id)
              : unknown("Brak podcięć bazowych w obrysie formatki.", [source.id]),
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
          },
          part,
          hardwareId,
          { u: side === "L" ? 7 : part.width - 7, v: 11, angle: 0 },
        ),
      );
    }
  }
  const drawing = buildSheetDrawing(part, operations, identityFrame, marks);
  if (source && isBack) {
    drawing.diagnostics.push({
      id: part.id,
      code: drawer.openBase ? "HOOK_DATUM" : "TANDEM_560F",
      severity: drawer.openBase ? "warning" : "unknown",
      message: drawer.openBase
        ? "Prześwit pod całym tyłem. Od krawędzi bocznej 7 mm, od dołu 11 mm. " +
          (isBlumTandem560f(drawer.product)
            ? "Sprawdź wzornikiem T65.1000.02."
            : "Sprawdź sprzęgła zestawu GTV.")
        : `Podcięcia L/P wyznacz wg katalogu Blum, s. ${source.page}, i wzornika T65.1000.02. Formatka ma obrys prostokątny.`,
    });
  }
  drawing.machiningReady = false;
  if (system?.family === "Blum LEGRABOX" && part.role === "drawer-bottom") {
    drawing.diagnostics.push({
      id: part.id,
      code: "LEGRA_BASE",
      severity: "warning",
      message:
        "Spód A · dwa wybrania 38 × 8 mm wzdłuż bocznych krawędzi. Sprawdź końce i mocowania wg Blum MD-013/5 s. 4–5.",
    });
  }
  if (system?.family === "GTV MODERN BOX" && part.role === "drawer-back" && system.type === "B")
    drawing.diagnostics.push({
      id: part.id,
      code: "REAR_FIX",
      severity: "unknown",
      message: "Wyznacz punkty uchwytów tyłu B szablonem zestawu.",
    });
  return drawing;
}
