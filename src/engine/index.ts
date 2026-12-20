import type { FurnitureObject, Project, Vector3 } from "../domain/schema";
import { createPart, type Part } from "./parts";
import { resolveCabinetV1 } from "./cabinet/adapter-v1";
import { generateResolvedCabinet } from "./cabinet/generate";
import { resolveCabinetLayout, cabinetLayoutParams } from "../domain/layout";
import { resolveDrawerAssemblies } from "./cabinet/modules/drawers";
export type { Part } from "./parts";

export interface CutRow extends Omit<
  Part,
  "position" | "size" | "hinge" | "plane"
> {
  quantity: number;
  materialName: string;
}
export function generateObject(object: FurnitureObject): Part[] {
  if (object.type === "cabinet.basic")
    return generateResolvedCabinet(resolveCabinetV1(object));
  const p = object.params;
  return [
    createPart({
      id: `${object.id}/panel/0`,
      objectId: object.id,
      role: "panel",
      name: "Płyta prostokątna",
      width: p.width,
      height: p.height,
      thickness: p.thickness,
      plane: "xy",
      position: [0, 0, 0],
      materialId: p.materialId,
      grainAxis: p.grainAxis,
      edges: p.edges,
    }),
  ];
}
export function generateParts(project: Project): Part[] {
  return projectParts(project, true);
}
function projectParts(project: Project, showPreviewOnlyDrawers: boolean): Part[] {
  return project.objects.flatMap((object) => {
    const layout =
      project.schemaVersion === 3
        ? project.layouts.find((l) => l.cabinetId === object.id)
        : undefined;
    if (layout && object.type === "cabinet.basic") {
      const cabinet = resolveCabinetV1({
          ...object,
          params: cabinetLayoutParams(object.params, layout),
        });
      const workspace = resolveCabinetLayout(object.params, layout);
      const definitions = layout.layoutVersion === 4 || layout.layoutVersion === 5 ? layout.drawers : [];
      if (definitions.length && (workspace.modules.length || workspace.fronts.length))
        throw new Error("Na tym etapie szuflada wymaga wolnego, pełnego światła korpusu bez półek, przegród i frontów.");
      const drawers = resolveDrawerAssemblies(cabinet, definitions);
      return generateResolvedCabinet(
        cabinet,
        0,
        showPreviewOnlyDrawers ? drawers : drawers.filter((drawer) => !drawer.fitIssue),
        workspace,
      );
    }
    const equipment =
      project.schemaVersion !== 1
        ? project.equipment.find((e) => e.cabinetId === object.id)
        : undefined;
    return object.type === "cabinet.basic" &&
      equipment?.policy === "cabinet-core@1" &&
      equipment.shelves?.kind === "adjustable"
      ? generateResolvedCabinet(
          resolveCabinetV1(object),
          equipment.shelves.clearance,
        )
      : generateObject(object);
  });
}
export function resolveProjectDrawers(project: Project, cabinetId: string) {
  // Legacy projects cannot contain persisted drawers; opening their cabinet remains a read-only empty drawer view.
  if (project.schemaVersion !== 3) return [];
  const object = project.objects.find((o) => o.id === cabinetId);
  if (!object || object.type !== "cabinet.basic")
    throw new Error("Nie znaleziono korpusu.");
  const layout = project.layouts.find((l) => l.cabinetId === cabinetId);
  if (!layout || (layout.layoutVersion !== 4 && layout.layoutVersion !== 5)) return [];
  const workspace = resolveCabinetLayout(object.params, layout);
  if (workspace.modules.length || workspace.fronts.length)
    throw new Error("Szuflada wymaga wolnego, pełnego światła korpusu bez półek, przegród i frontów.");
  const cabinet = resolveCabinetV1({
    ...object,
    params: cabinetLayoutParams(object.params, layout),
  });
  return resolveDrawerAssemblies(cabinet, layout.drawers);
}
export function generateCutlist(project: Project): CutRow[] {
  return projectParts(project, false).map((part) => ({
    ...part,
    quantity: 1,
    materialName: project.materials.find((m) => m.id === part.materialId)!.name,
  }));
}
export function transformPoint(
  point: Vector3,
  object: FurnitureObject,
): Vector3 {
  const angle = (object.rotationYDeg * Math.PI) / 180;
  return [
    point[0] * Math.cos(angle) +
      point[2] * Math.sin(angle) +
      object.position[0],
    point[1] + object.position[1],
    -point[0] * Math.sin(angle) +
      point[2] * Math.cos(angle) +
      object.position[2],
  ];
}
