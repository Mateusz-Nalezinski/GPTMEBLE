import type { Command, Mutation } from "../api/commands";
import type { Project } from "../domain/schema";
import {
  isSectionDoorLayout,
  type CabinetLayout,
  type InteriorModule,
} from "../domain/layout";
import { layoutForCabinet } from "../engine/cabinet/layout";
export {
  layoutForCabinet,
  workspaceForCabinet,
} from "../engine/cabinet/layout";
import type { Cabinet } from "./carcass";
import {
  interiorMountingSchema,
  type InteriorMounting,
  type JointSystem,
} from "../domain/interior-mounting";

export function cabinetIn(project: Project, cabinetId: string): Cabinet {
  const object = project.objects.find((o) => o.id === cabinetId);
  if (!object || object.type !== "cabinet.basic")
    throw new Error("Nie znaleziono korpusu.");
  return object;
}
/** A rendering scope, never used as a command draft or persisted project. */
export function isolateCabinet(project: Project, cabinetId: string): Project {
  cabinetIn(project, cabinetId);
  const scoped = {
    ...project,
    objects: project.objects.filter((o) => o.id === cabinetId),
  };
  if (scoped.schemaVersion !== 1)
    scoped.equipment = scoped.equipment.filter(
      (e) => e.cabinetId === cabinetId,
    );
  if (scoped.schemaVersion === 3)
    scoped.layouts = scoped.layouts.filter((l) => l.cabinetId === cabinetId);
  return scoped;
}
export function interiorUnavailable(
  project: Project,
  cabinetId: string,
): string {
  const cabinet = cabinetIn(project, cabinetId);
  if (cabinet.rotationYDeg % 360 !== 0)
    return "Ustaw obrót korpusu na 0° w edytorze klasycznym, aby edytować wnętrze od frontu.";
  if (
    project.schemaVersion !== 1 &&
    project.equipment.some((e) => e.cabinetId === cabinetId)
  )
    return "Ten korpus ma wyposażenie montażowe. Indywidualne półki i przegrody nie są jeszcze połączone z jego wierceniami. Zachowaj go w edytorze klasycznym lub dodaj nowy korpus.";
  if (cabinet.params.doorCount > 0)
    return "Ten korpus ma fronty. Wnętrze zachowano; edycja pod frontami będzie dostępna w osobnym etapie. Nowe moduły dodawaj do otwartego korpusu.";
  return "";
}
export function layoutCommand(
  project: Project,
  layout: CabinetLayout,
): Command {
  const cabinet = cabinetIn(project, layout.cabinetId);
  const unavailable = interiorUnavailable(project, cabinet.id);
  if (unavailable) throw new Error(unavailable);
  const commands: Mutation[] = [];
  if (project.schemaVersion !== 3)
    commands.push({ op: "upgrade_project_v3", payload: {} });
  if (cabinet.params.shelfCount)
    commands.push({
      op: "update_params",
      payload: { id: cabinet.id, params: { shelfCount: 0 } },
    });
  commands.push({ op: "set_cabinet_layout", payload: layout });
  return { op: "batch", payload: commands };
}
export function addInteriorModule(
  project: Project,
  cabinetId: string,
  target: string,
  kind: InteriorModule["kind"],
) {
  const layout = withAutomaticMounting(layoutForCabinet(project, cabinetId));
  let id: string;
  do {
    id = `m-${layout.nextId++}`;
  } while (layout.modules.some((m) => m.id === id));
  layout.modules.push({
    id,
    kind,
    target,
    position: { mode: "ratio", value: 0.5 },
  });
  return { command: layoutCommand(project, layout), moduleId: id };
}
export function updateInteriorModule(
  project: Project,
  cabinetId: string,
  moduleId: string,
  patch: Partial<
    Pick<
      InteriorModule,
      "position" | "materialId" | "mounting" | "frontSetback"
    >
  >,
): Command {
  const layout = structuredClone(layoutForCabinet(project, cabinetId));
  if (patch.frontSetback !== undefined && !isSectionDoorLayout(layout))
    throw Error("Jawne cofnięcie wymaga układu z frontami.");
  const module = layout.modules.find((m) => m.id === moduleId);
  if (!module) throw new Error("Nie znaleziono modułu.");
  Object.assign(module, patch);
  return layoutCommand(project, layout);
}
export function removeInteriorModule(
  project: Project,
  cabinetId: string,
  moduleId: string,
): Command {
  const layout = structuredClone(layoutForCabinet(project, cabinetId));
  if (!layout.modules.some((m) => m.id === moduleId))
    throw new Error("Nie znaleziono modułu.");
  if (
    layout.modules.some((m) =>
      ["left", "right", "below", "above"].some(
        (side) => m.target === `${moduleId}.${side}`,
      ),
    )
  )
    throw new Error(
      "Ten moduł podpiera kolejne elementy. Najpierw usuń moduły z jego przestrzeni, aby nie utracić układu.",
    );
  layout.modules = layout.modules.filter((m) => m.id !== moduleId);
  return layoutCommand(project, layout);
}

export function withAutomaticMounting(
  layout: CabinetLayout,
): Exclude<CabinetLayout, { layoutVersion: 1 }> {
  return layout.layoutVersion !== 1
    ? structuredClone(layout)
    : {
        ...structuredClone(layout),
        layoutVersion: 2,
        mounting: interiorMountingSchema.parse({}),
      };
}
export function setInteriorMounting(
  project: Project,
  cabinetId: string,
  patch: Partial<InteriorMounting>,
): Command {
  const layout = withAutomaticMounting(layoutForCabinet(project, cabinetId));
  layout.mounting = interiorMountingSchema.parse({
    ...layout.mounting,
    ...patch,
  });
  return layoutCommand(project, layout);
}
export function setModuleJointSystem(
  project: Project,
  cabinetId: string,
  moduleId: string,
  system?: JointSystem,
): Command {
  const layout = withAutomaticMounting(layoutForCabinet(project, cabinetId));
  const module = layout.modules.find((m) => m.id === moduleId);
  if (!module) throw Error("Nie znaleziono modułu.");
  module.mounting = system ? { system } : undefined;
  return layoutCommand(project, layout);
}
