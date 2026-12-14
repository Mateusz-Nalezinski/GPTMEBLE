import type { Command } from "../api/commands";
import type { CabinetLayout, DrawerAssembly, SectionDoorLayout } from "../domain/layout";
import { isSectionDoorLayout } from "../domain/layout";
import type { Project } from "../domain/schema";
import { cabinetIn, layoutCommand, layoutForCabinet, withAutomaticMounting } from "./interior";

type DrawerLayout = Extract<CabinetLayout, { layoutVersion: 4 }>;
const withDrawerLayout = (layout: CabinetLayout): DrawerLayout => {
  const mounted = withAutomaticMounting(layout);
  const section: SectionDoorLayout = isSectionDoorLayout(mounted)
    ? mounted
    : {
        ...mounted,
        layoutVersion: 3,
        frontPolicy: "section-doors@1",
        fronts: [],
      };
  return {
    ...section,
    layoutVersion: 4,
    drawerPolicy: "wooden-box@1",
    drawers: "drawers" in section ? structuredClone(section.drawers) : [],
  };
};

function currentLayout(project: Project, cabinetId: string): DrawerLayout {
  const cabinet = cabinetIn(project, cabinetId);
  const layout = withDrawerLayout(layoutForCabinet(project, cabinetId));
  if (layout.modules.length || layout.fronts.length)
    throw new Error("Szuflada wymaga wolnego, pełnego światła korpusu bez półek, przegród i frontów.");
  if (cabinet.params.doorCount > 0)
    throw new Error("Usuń fronty bazowe, aby dodać szufladę do tego korpusu.");
  return layout;
}

export function addDrawer(project: Project, cabinetId: string, target = "root") {
  if (target !== "root")
    throw new Error("Na razie szuflada zajmuje pełną szerokość korpusu.");
  const cabinet = cabinetIn(project, cabinetId),
    layout = currentLayout(project, cabinetId),
    gap = cabinet.params.gap;
  let id: string;
  do {
    id = `d-${layout.nextId++}`;
  } while (layout.drawers.some((drawer) => drawer.id === id));
  const floorY = layout.drawers.reduce(
    (next, drawer) => Math.max(next, drawer.floorY + drawer.frontHeight + gap),
    cabinet.params.thickness + gap,
  );
  const definition = {
    id,
    floorY,
    height: 150,
    frontHeight: 150,
    wall: 16,
    bottom: 6,
    frontSetback: 0,
    slide: { mode: "auto" as const },
  } satisfies DrawerAssembly;
  if (floorY + definition.frontHeight > cabinet.params.height - cabinet.params.thickness - gap)
    throw new Error("Brak miejsca na kolejną szufladę. Zwiększ wysokość korpusu.");
  layout.drawers.push(definition);
  return { command: layoutCommand(project, layout), drawerId: id };
}

export function updateDrawer(
  project: Project,
  cabinetId: string,
  drawerId: string,
  patch: Partial<Pick<DrawerAssembly, "floorY" | "height" | "frontHeight" | "wall" | "bottom" | "frontSetback" | "slide">>,
): Command {
  const layout = currentLayout(project, cabinetId),
    drawer = layout.drawers.find((item) => item.id === drawerId);
  if (!drawer) throw new Error("Nie znaleziono szuflady.");
  Object.assign(drawer, structuredClone(patch));
  return layoutCommand(project, layout);
}

export function removeDrawer(project: Project, cabinetId: string, drawerId: string): Command {
  const layout = currentLayout(project, cabinetId);
  if (!layout.drawers.some((item) => item.id === drawerId))
    throw new Error("Nie znaleziono szuflady.");
  layout.drawers = layout.drawers.filter((item) => item.id !== drawerId);
  return layoutCommand(project, layout);
}
