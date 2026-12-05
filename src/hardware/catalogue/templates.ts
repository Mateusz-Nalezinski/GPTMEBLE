import { unknown, valueOf, type Fact } from "../schema";
import { derived } from "../technology/templates";
import {
  templateSchema,
  type MachiningTemplate,
  type Face,
} from "../technology/schema";
import type { CatalogueProduct } from "./schema";

/** Patterns are in the outside-facing mounting view; no manufacturer expressions are executed. */
export function familyTemplates(p: CatalogueProduct): MachiningTemplate[] {
  const out: MachiningTemplate[] = [];
  const put = (
    key: string,
    role: string,
    kind: MachiningTemplate["kind"],
    face: Face,
    offset: Fact<[number, number]>,
    diameter: Fact<number>,
    depth: Fact<number>,
    through = false,
  ) => {
    const sources = [
      ...new Set([...offset.sources, ...diameter.sources, ...depth.sources]),
    ];
    out.push(
      templateSchema.parse({
        key,
        targetRole: role,
        kind,
        face,
        offset,
        diameter,
        depth,
        length: unknown(),
        width: unknown(),
        angle: unknown(),
        through,
        axis: "u",
        tolerance: p.mounting.clearanceTolerance,
        edgeMargin: p.mounting.minimumEdgeDistance,
        remainingMaterial: p.mounting.minimumRemaining,
        fastening: unknown("Wymaga doboru kompletnego mocowania."),
        authority: "manufacturer",
        sources: sources.length ? sources : ["engine-sheet-v2"],
      }),
    );
  };
  const origin = derived<[number, number]>(
    [0, 0],
    ["engine-sheet-v2"],
    "Punkt zadany intencją montażu.",
  );
  const missing = unknown("Brak potwierdzonego położenia montażowego.");
  const pattern = (
    points: Fact<[number, number][]>,
    role: string,
    dia: Fact<number>,
    depth: Fact<number>,
    count = 1,
  ) => {
    const values = valueOf(points);
    for (let i = 0; i < (values?.length ?? count); i++)
      put(
        `mount-${i + 1}`,
        role,
        "pilot",
        "A",
        values
          ? derived(values[i], points.sources, "Wzór otworów producenta.")
          : missing,
        dia,
        depth,
      );
  };
  switch (p.family) {
    case "handle.bar": {
      const pitch = valueOf(p.profile.pitch);
      for (const sign of [-1, 1])
        put(
          sign < 0 ? "hole-1" : "hole-2",
          "front",
          "through",
          "B",
          pitch === undefined
            ? missing
            : derived(
                [(sign * pitch) / 2, 0],
                p.profile.pitch.sources,
                "Połowa rozstawu.",
              ),
          p.profile.holeDiameter,
          unknown(),
          true,
        );
      break;
    }
    case "knob":
      put(
        "hole",
        "front",
        "through",
        "B",
        origin,
        p.profile.holeDiameter,
        unknown(),
        true,
      );
      break;
    case "hinge.cup": {
      put(
        "cup",
        "front",
        "cup",
        "B",
        missing,
        p.profile.cupDiameter,
        p.profile.cupDepth,
      );
      pattern(unknown(), "front", unknown(), unknown(), 2);
      put("plate-1", "carcass", "pilot", "A", missing, unknown(), unknown());
      put("plate-2", "carcass", "pilot", "A", missing, unknown(), unknown());
      break;
    }
    case "hinge.plate":
      pattern(
        p.profile.pattern,
        "carcass",
        p.profile.pilotDiameter,
        p.profile.pilotDepth,
        2,
      );
      break;
    case "slide.ball":
      pattern(unknown(), "carcass", unknown(), unknown(), 3);
      put(
        "drawer-side",
        "drawer-side",
        "pilot",
        "A",
        missing,
        unknown(),
        unknown(),
      );
      break;
    case "slide.undermount":
      pattern(
        unknown(),
        "carcass",
        p.profile.pilotDiameter,
        p.profile.pilotDepth,
        3,
      );
      put("lock", "drawer-bottom", "pilot", "A", missing, unknown(), unknown());
      put(
        "rear-pin",
        "drawer-back",
        "blind",
        "A",
        missing,
        p.profile.rearPinDiameter,
        p.profile.rearPinDepth,
      );
      break;
    case "fastener.screw":
      put(
        "pilot",
        "host",
        "pilot",
        "A",
        origin,
        p.profile.pilotDiameter,
        p.profile.pilotDepth,
      );
      break;
    case "fastener.confirmat":
      put(
        "clearance",
        "primary",
        "confirmat",
        "A",
        origin,
        unknown(),
        unknown(),
        true,
      );
      put(
        "edge-pilot",
        "secondary",
        "edge",
        "U0",
        origin,
        p.profile.pilotDiameter,
        p.profile.pilotDepth,
      );
      break;
    case "joint.dowel":
      put(
        "dowel-a",
        "primary",
        "dowel",
        "A",
        origin,
        p.profile.boreDiameter,
        p.profile.boreDepthA,
      );
      put(
        "dowel-b",
        "secondary",
        "edge",
        "U0",
        origin,
        p.profile.boreDiameter,
        p.profile.boreDepthB,
      );
      break;
    case "joint.cam":
      put(
        "cam",
        "secondary",
        "cam",
        "A",
        missing,
        p.profile.boreDiameter,
        p.profile.boreDepth,
      );
      put(
        "bolt-channel",
        "secondary",
        "edge",
        "U0",
        missing,
        p.profile.boltBoreDiameter,
        unknown(),
      );
      put(
        "bolt-anchor",
        "primary",
        "pilot",
        "A",
        missing,
        unknown(),
        unknown(),
      );
      break;
    case "joint.cam-bolt":
      put(
        "anchor",
        "primary",
        "pilot",
        "A",
        origin,
        p.profile.pilotDiameter,
        p.profile.pilotDepth,
      );
      break;
    case "support.shelf":
      if (p.profile.style === "pin")
        put(
          "pin",
          "carcass",
          "blind",
          "A",
          origin,
          p.profile.boreDiameter,
          p.profile.boreDepth,
        );
      else pattern(p.profile.pattern, "carcass", unknown(), unknown(), 2);
      break;
    case "leg.adjustable":
      pattern(
        p.profile.pattern,
        "bottom",
        p.profile.pilotDiameter,
        p.profile.pilotDepth,
        4,
      );
      break;
    case "hanger":
      pattern(
        p.profile.pattern,
        "carcass",
        p.profile.pilotDiameter,
        p.profile.pilotDepth,
        2,
      );
      break;
    case "push":
      put(
        "body",
        "carcass",
        "blind",
        "A",
        origin,
        p.profile.boreDiameter,
        p.profile.boreDepth,
      );
      put("counterpart", "front", "pilot", "B", missing, unknown(), unknown());
      break;
  }
  return out;
}
