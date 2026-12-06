import type { Project } from "../../domain/schema";
import { resolveCabinetLayout, type CabinetLayout } from "../../domain/layout";
import { generateParts } from "../index";
const cabinetIn = (project: Project, cabinetId: string) => {
  const cabinet = project.objects.find((o) => o.id === cabinetId);
  if (!cabinet || cabinet.type !== "cabinet.basic")
    throw new Error("Nie znaleziono korpusu.");
  return cabinet;
};
/** Read-only adapter for legacy shelves. Migration becomes real only in an explicit command. */
export function layoutForCabinet(
  project: Project,
  cabinetId: string,
): CabinetLayout {
  if (
    project.schemaVersion !== 1 &&
    project.equipment.some((e) => e.cabinetId === cabinetId)
  )
    throw new Error(
      "Ten korpus ma wyposażenie montażowe. Adapter układu nie obsługuje jeszcze indywidualnych luzów i wierceń.",
    );
  const existing =
    project.schemaVersion === 3
      ? project.layouts.find((l) => l.cabinetId === cabinetId)
      : undefined;
  if (existing) return existing;
  const cabinet = cabinetIn(project, cabinetId);
  const layout: CabinetLayout = {
    layoutVersion: 1,
    cabinetId,
    nextId: 1,
    modules: [],
  };
  let lower = resolveCabinetLayout(cabinet.params, layout).spaces[0].y;
  let target = "root";
  for (const part of generateParts(project).filter(
    (p) => p.objectId === cabinetId && p.role === "shelf",
  )) {
    const index = Number(part.id.split("/").at(-1));
    const id = `legacy-${index}`;
    layout.modules.push({
      id,
      kind: "shelf",
      target,
      position: { mode: "offset", value: part.position[1] - lower },
      legacyShelfIndex: index,
    });
    lower = part.position[1] + part.size[1];
    target = `${id}.above`;
  }
  return layout;
}
export function workspaceForCabinet(project: Project, cabinetId: string) {
  return resolveCabinetLayout(
    cabinetIn(project, cabinetId).params,
    layoutForCabinet(project, cabinetId),
  );
}
