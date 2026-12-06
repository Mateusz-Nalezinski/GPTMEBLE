import {
  sectionFrontSchema,
  type SectionFront,
} from "../domain/section-fronts";
import type { Project } from "../domain/schema";
import type { CabinetLayout } from "../domain/layout";
import {
  layoutForCabinet,
  layoutCommand,
  withAutomaticMounting,
} from "./interior";

export function withSectionDoors(
  layout: CabinetLayout,
): Extract<CabinetLayout, { layoutVersion: 3 }> {
  const mounted = withAutomaticMounting(layout);
  return mounted.layoutVersion === 3
    ? mounted
    : {
        ...mounted,
        layoutVersion: 3,
        frontPolicy: "section-doors@1",
        fronts: [],
      };
}
export function addSectionDoors(
  project: Project,
  cabinetId: string,
  target: string,
  kind: SectionFront["kind"],
) {
  const layout = withSectionDoors(layoutForCabinet(project, cabinetId));
  let id: string;
  do {
    id = `f-${layout.nextId++}`;
  } while (layout.fronts.some((f) => f.id === id));
  layout.fronts.push(sectionFrontSchema.parse({ id, target, kind }));
  return { command: layoutCommand(project, layout), frontId: id };
}
export function updateSectionDoors(
  project: Project,
  cabinetId: string,
  frontId: string,
  patch: Partial<Omit<SectionFront, "id" | "target">>,
) {
  const layout = withSectionDoors(layoutForCabinet(project, cabinetId));
  const index = layout.fronts.findIndex((f) => f.id === frontId);
  if (index < 0) throw Error("Nie znaleziono drzwi.");
  const parsed = sectionFrontSchema.safeParse({
    ...layout.fronts[index],
    ...patch,
  });
  if (!parsed.success)
    throw Error(
      "Nieprawidłowe ustawienia drzwi. Szczelina: 0–20 mm; liczba zawiasów: 2–6; materiał i tryb muszą być poprawne.",
    );
  layout.fronts[index] = parsed.data;
  return layoutCommand(project, layout);
}
export function removeSectionDoors(
  project: Project,
  cabinetId: string,
  frontId: string,
) {
  const layout = withSectionDoors(layoutForCabinet(project, cabinetId));
  if (!layout.fronts.some((f) => f.id === frontId))
    throw Error("Nie znaleziono drzwi.");
  layout.fronts = layout.fronts.filter((f) => f.id !== frontId);
  return layoutCommand(project, layout);
}
