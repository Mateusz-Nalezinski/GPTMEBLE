import type { ResolvedSectionFront } from "../../domain/section-fronts";
import type { Motion } from "../../hardware/assembly";
/** Conceptual kinematics, NOT AVENTOS axes or an OEM loop solver. Fixed rigid panels. */
export function buildFrontMotions(front: ResolvedSectionFront): Motion[] {
  const { panels, mechanism, definition } = front;
  if (definition.frontVersion !== 3 || mechanism === "fixed") return [];
  const assemblyId = panels[0].id.slice(0, -2),
    first = panels[0],
    lower = panels[1];
  const make = (panel: typeof first, index: number): Motion => ({
    id: `${assemblyId}/motion/${index}`,
    kind: "hinge",
    max: 90,
    pivot: [
      panel.hand === "right" ? panel.x + panel.width : panel.x,
      mechanism === "drop-down" ? panel.y : panel.y + panel.height,
      panel.z + panel.thickness,
    ],
    direction: panel.hand === "right" || mechanism === "drop-down" ? -1 : 1,
    axis: mechanism === "swing" ? "y" : "x",
    partIds: [panel.id],
    approximate: true,
    conceptual: true,
    driverId: mechanism === "fold-up" ? assemblyId : panel.id,
  });
  const motions = panels.map(make);
  if (mechanism === "fold-up") {
    const jointY = (first.y + lower.y + lower.height) / 2;
    motions[1] = {
      ...motions[1],
      parentId: motions[0].id,
      pivot: [first.x, jointY, first.z + first.thickness],
      max: 180,
      direction: -1,
    };
  }
  if (mechanism === "parallel-up")
    motions[0].trajectory = {
      kind: "parallel",
      rise: first.height + definition.gap,
      reach: Math.min(150, first.height / 3),
    };
  if (mechanism === "up-over") {
    motions[0].trajectory = {
      kind: "over",
      rise: first.height * 0.6,
      reach: first.height * 0.35,
    };
    motions[0].max = 150;
  }
  return motions;
}
