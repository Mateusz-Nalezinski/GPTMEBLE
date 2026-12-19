import { buildFrontMotions } from "./front-motion";
import { createPart, type Part } from "../parts";
import type { ResolvedCabinet } from "./model";
import type { CabinetContext } from "./modules/context";
import { generateCarcass } from "./modules/carcass";
import { generateCrowns } from "./modules/crowns";
import { generateShelves } from "./modules/shelves";
import { generateBack } from "./modules/back";
import { generateFronts } from "./modules/fronts";
import { generateDrawerParts, type ResolvedDrawer } from "./modules/drawers";
import { generateInterior } from "./modules/interior";
import {
  isSectionDoorLayout,
  type ResolvedCabinetLayout,
} from "../../domain/layout";

/** One pipeline for every cabinet profile and the v1 adapter; no rendering dependencies. */
export function generateResolvedCabinet(
  cabinet: ResolvedCabinet,
  shelfClearance = 0,
  drawers: readonly ResolvedDrawer[] = [],
  layout?: ResolvedCabinetLayout,
): Part[] {
  if (
    !Number.isFinite(shelfClearance) ||
    shelfClearance < 0 ||
    2 * shelfClearance >= cabinet.metrics.innerWidth
  )
    throw new Error("Nieprawidłowy luz montażowy półki.");
  const parts: Part[] = [];
  const bindings = new Map(
    cabinet.bindings.map((b) => [`${b.role}/${b.index}`, b]),
  );
  const context: CabinetContext = {
    cabinet,
    add(role, index, name, geometry) {
      const binding = bindings.get(`${role}/${index}`);
      if (!binding)
        throw new Error(`Brak powiązania części: ${role}/${index}.`);
      parts.push(
        createPart({
          ...geometry,
          ...(role === "shelf"
            ? {
                width: geometry.width - 2 * shelfClearance,
                position: [
                  geometry.position[0] + shelfClearance,
                  geometry.position[1],
                  geometry.position[2],
                ] as [number, number, number],
              }
            : {}),
          id: binding.id,
          objectId: cabinet.id,
          role,
          name: binding.name ?? name,
          materialId: binding.materialId,
          grainAxis: binding.grainAxis,
          edges: { ...binding.edges },
        }),
      );
    },
  };
  for (const module of [
    generateCarcass,
    generateCrowns,
    generateShelves,
    generateBack,
    generateFronts,
  ])
    if (
      (module !== generateShelves || !layout) &&
      (module !== generateFronts || !layout || !isSectionDoorLayout(layout.layout))
    )
      module(context);
  if (layout)
    parts.push(
      ...generateInterior(
        layout,
        cabinet.bindings.find((b) => b.role === "side-left")?.edges.right ??
          "ABS 1 mm",
      ),
    );
  if (layout && isSectionDoorLayout(layout.layout))
    for (const front of layout.fronts)
      for (const panel of front.panels) {
        const graph = buildFrontMotions(front),
          motion = graph.find((m) => m.partIds.includes(panel.id));
        parts.push(
          createPart({
            id: panel.id,
            objectId: cabinet.id,
            role: "door",
            name: `Drzwi ${front.definition.id} ${panel.hand === "up" ? "do góry" : panel.hand === "down" ? "w dół" : panel.hand === "left" ? "lewe" : "prawe"}`,
            width: panel.width,
            height: panel.height,
            thickness: panel.thickness,
            plane: "xy",
            position: [panel.x, panel.y, panel.z],
            materialId: panel.materialId,
            grainAxis:
              front.definition.panelOverrides?.[
                panel.id.endsWith("/a") ? "a" : "b"
              ]?.grainAxis ?? "height",
            edges: front.definition.panelOverrides?.[
              panel.id.endsWith("/a") ? "a" : "b"
            ]?.edges ?? {
              top: "ABS 1 mm",
              bottom: "ABS 1 mm",
              left: "ABS 1 mm",
              right: "ABS 1 mm",
            },
            // Preview only when no documented hinge can be placed; the equipment adapter supplies the surrogate otherwise.
            ...(front.definition.frontVersion === 3
              ? motion
                ? {
                    frontMotion: {
                      assemblyId: panel.id.slice(0, -2),
                      motionId: motion.id,
                      graph,
                    },
                  }
                : {}
              : {
                  hinge: {
                    pivot: [
                      panel.hand === "right" ? panel.x + panel.width : panel.x,
                      panel.hand === "up" ? panel.y + panel.height : panel.y,
                      panel.z + cabinet.effective.thickness,
                    ],
                    direction:
                      panel.hand === "left" || panel.hand === "up" ? -1 : 1,
                    ...(["up", "down"].includes(panel.hand)
                      ? { axis: "x" as const }
                      : {}),
                    maxAngleDeg: 90,
                  },
                }),
          }),
        );
      }
  if (new Set(drawers.map((d) => d.key)).size !== drawers.length)
    throw new Error("Powtórzony klucz szuflady.");
  for (const drawer of drawers) {
    const added = generateDrawerParts(cabinet, drawer);
    for (const a of added)
      for (const b of parts)
        if (
          [0, 1, 2].every(
            (axis) =>
              Math.min(
                a.position[axis] + a.size[axis],
                b.position[axis] + b.size[axis],
              ) -
                Math.max(a.position[axis], b.position[axis]) >
              1e-6,
          )
        )
          throw new Error(`Szuflada koliduje z płytą ${b.id}.`);
    parts.push(...added);
  }
  return parts;
}
