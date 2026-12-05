import type { Part } from "../../engine";
import { operationSpace } from "../operations";
import { valueOf, unknown, type Operation } from "../schema";
import { localPoint, sheetFrame } from "./frames";
import { deriveEntry, derived, FRAME_SOURCE } from "./templates";
import { operationV2Schema, type Face, type OperationV2 } from "./schema";
/** Explicit, loss-reporting conversion; old v1 remains accepted by the old API. */
export function migrateOperationV1(part: Part, old: Operation): OperationV2 {
  if (old.partId !== part.id)
    throw new Error("Operacja wskazuje inną formatkę.");
  const positive = part.plane === "xy",
    face: Face =
      old.face === "front"
        ? positive
          ? "A"
          : "B"
        : old.face === "back"
          ? positive
            ? "B"
            : "A"
          : ({ left: "U0", right: "U1", top: "V1", bottom: "V0" } as const)[
              old.face
            ];
  const space = operationSpace(part, old),
    local = space ? localPoint(sheetFrame(part), space.entry) : undefined;
  const uv = local
    ? derived<[number, number]>(
        face === "A" || face === "B"
          ? [local[0], local[1]]
          : face === "U0" || face === "U1"
            ? [local[1], local[2]]
            : [local[0], local[2]],
        old.at.sources,
        "Jawna migracja v1; fizyczny punkt wejścia zachowany.",
      )
    : unknown("Brak współrzędnych v1.", old.at.sources);
  const sources = [...new Set([...old.sources, FRAME_SOURCE])],
    op: OperationV2 = {
      schemaVersion: 2,
      id: old.id,
      hardwareId: old.hardwareId,
      partId: old.partId,
      templateKey: old.id.split("/").at(-1)!,
      kind: old.kind,
      face,
      uv,
      entry: unknown(),
      direction: unknown(),
      diameter: old.diameter,
      depth: old.depth,
      length: old.length,
      width: old.width,
      angle: old.angle,
      axis: old.axis,
      through: old.kind === "through",
      tolerance: unknown("v1 nie deklaruje tolerancji produkcyjnej."),
      constraints: {
        edgeMargin: unknown("v1 nie deklaruje minimalnego odsunięcia."),
        remainingMaterial: unknown(
          "v1 nie deklaruje minimalnego pozostałego materiału.",
        ),
      },
      fastening: unknown("Brak jawnego przypięcia mocowania do operacji v1."),
      authority: "legacy-unknown",
      sources,
    };
  // Preserve contradictory supplied through depths for diagnostics before deriving the canonical extent.
  if (
    op.through &&
    valueOf(old.depth) !== undefined &&
    space &&
    Math.abs(valueOf(old.depth)! - space.extent) > 1e-6
  )
    throw new Error("Sprzeczna głębokość przelotowa v1.");
  return operationV2Schema.parse(deriveEntry(part, op));
}
