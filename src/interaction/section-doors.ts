import {
  sectionFrontSchema,
  type SectionFront,
} from "../domain/section-fronts";
import type { Project } from "../domain/schema";
import {
  isSectionDoorLayout,
  type CabinetLayout,
  type SectionDoorLayout,
} from "../domain/layout";
import {
  layoutForCabinet,
  layoutCommand,
  withAutomaticMounting,
} from "./interior";

export function withSectionDoors(
  layout: CabinetLayout,
): SectionDoorLayout {
  const mounted = withAutomaticMounting(layout);
  return isSectionDoorLayout(mounted)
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
    ...(patch.hingeCount !== undefined ? { hingePolicy: undefined } : {}),
    ...(patch.hinges !== undefined && patch.hardwareSystem === undefined
      ? { hardwareSystem: undefined }
      : {}),
    ...(layout.fronts[index].frontVersion === 3 &&
    patch.hand !== undefined &&
    patch.mechanism === undefined
      ? {
          mechanism:
            patch.hand === "up"
              ? ("lift-up" as const)
              : patch.hand === "down"
                ? ("drop-down" as const)
                : ("swing" as const),
        }
      : {}),
    ...([
      patch.hardwareSystem,
      patch.mechanism,
      patch.thickness,
      patch.gaps,
      patch.division,
      patch.panelOverrides,
      patch.massKg,
      patch.densityKgM3,
      patch.accessoryMassKg,
      patch.handleMassKg,
      patch.handlePlacement,
      patch.overhang,
    ].some((v) => v !== undefined) || patch.opening === "push"
      ? { frontVersion: 3 as const }
      : {}),
    ...(patch.fit !== undefined ||
    patch.size !== undefined ||
    patch.covers !== undefined ||
    patch.hand === "up" ||
    patch.hand === "down"
      ? {
          frontVersion:
            layout.fronts[index].frontVersion === 3 ||
            patch.frontVersion === 3 ||
            patch.mechanism !== undefined ||
            [
              patch.hardwareSystem,
              patch.thickness,
              patch.gaps,
              patch.division,
              patch.panelOverrides,
              patch.massKg,
              patch.densityKgM3,
              patch.accessoryMassKg,
              patch.handleMassKg,
              patch.handlePlacement,
              patch.overhang,
            ].some((v) => v !== undefined) ||
            patch.opening === "push"
              ? (3 as const)
              : (2 as const),
        }
      : {}),
  });
  if (!parsed.success)
    throw Error(
      "Nieprawidłowe ustawienia drzwi. Szczelina: 0–20 mm; liczba zawiasów: 2–6; wymiary muszą być dodatnie, materiał i tryb poprawne.",
    );
  const previous = layout.fronts[index], next = parsed.data;
  // Type/fit is a deliberate user action; retain manual choices on ordinary
  // dimension changes (and diagnose mismatch), but never carry a different
  // family into a new front type. Explicit new hardware always wins.
  if (next.frontVersion === 3 && previous.hardwareSystem?.mode === "manual" &&
      patch.hardwareSystem === undefined && patch.hinges === undefined) {
    const mechanism = (f: SectionFront) => f.mechanism ??
      (f.hand === "up" ? "lift-up" : f.hand === "down" ? "drop-down" : "swing");
    const definition = previous.hardwareSystem.definition;
    const typeChanged = mechanism(previous) !== mechanism(next);
    const fitChanged = (previous.fit ?? "overlay") !== (next.fit ?? "overlay");
    const fitCompatible = next.fit === "inset"
      ? definition?.compatibility.fits.includes("inset")
      : definition?.compatibility.fits.some(f => f === "full" || f === "partial");
    if (definition && ((typeChanged && !definition.compatibility.mechanisms.includes(mechanism(next))) ||
        (fitChanged && !fitCompatible))) {
      next.hardwareSystem = {mode:"auto"};
    }
  }
  layout.fronts[index] = next;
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

/** Explicit new intent; historical addSectionDoors remains frozen. */
export function addFrontAssembly(
  project: Project,
  cabinetId: string,
  target: string | string[],
  variant: NonNullable<SectionFront["mechanism"]> | "left" | "right" | "double",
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
      frontVersion: 3,
      hardwareSystem: { mode: "auto" },
      ...(["swing","left","right","double"].includes(variant) ? {hingePolicy:"gtv-cup@1"} : {}),
      kind: variant === "double" ? "double" : "single",
      mechanism: ["left", "right", "double"].includes(variant)
        ? "swing"
        : variant,
      hand:
        variant === "right" ? "right" : variant === "left" ? "left" : "auto",
      ...(targets.length > 1 ? { covers: targets.slice(1) } : {}),
    }),
  );
  return { command: layoutCommand(project, layout), frontId: id };
}
