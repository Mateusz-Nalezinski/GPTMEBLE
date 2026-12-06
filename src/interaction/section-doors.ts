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
  target: string | string[],
  kind: SectionFront["kind"],
) {
  const layout = withSectionDoors(layoutForCabinet(project, cabinetId));
  let id: string;
  do {
    id = `f-${layout.nextId++}`;
  } while (layout.fronts.some((f) => f.id === id));
  const targets = Array.isArray(target) ? target : [target];
  layout.fronts.push(
    sectionFrontSchema.parse({
      id,
      target: targets[0],
      kind,
      ...(targets.length > 1
        ? { frontVersion: 2, covers: targets.slice(1) }
        : {}),
    }),
  );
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
    ...(patch.fit !== undefined ||
    patch.size !== undefined ||
    patch.covers !== undefined ||
    patch.hand === "up" ||
    patch.hand === "down"
      ? { frontVersion: 2 }
      : {}),
  });
  if (!parsed.success)
    throw Error(
      "Nieprawidłowe ustawienia drzwi. Szczelina: 0–20 mm; liczba zawiasów: 2–6; wymiary muszą być dodatnie, materiał i tryb poprawne.",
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

/** Intent only; the engine remains the sole source of resulting board geometry. */
export function customFrontSize(
  front: import("../domain/section-fronts").ResolvedSectionFront,
  handle: import("./carcass").Handle | "move",
  dx: number,
  dy: number,
): NonNullable<SectionFront["size"]> {
  const b = { ...front.bounds };
  if (handle === "move") {
    b.x += dx;
    b.y += dy;
  } else {
    if (handle.includes("e")) b.width += dx;
    if (handle.includes("w")) {
      b.x += dx;
      b.width -= dx;
    }
    if (handle.includes("n")) b.height += dy;
    if (handle.includes("s")) {
      b.y += dy;
      b.height -= dy;
    }
  }
  return {
    offsetX: b.x - front.automaticBounds.x,
    offsetY: b.y - front.automaticBounds.y,
    width: b.width,
    height: b.height,
  };
}
