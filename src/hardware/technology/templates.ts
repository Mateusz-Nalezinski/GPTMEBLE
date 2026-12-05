import type { Part } from "../../engine";
import { known, unknown, valueOf, type Fact } from "../schema";
import { faceSpace } from "./frames";
import {
  operationV2Schema,
  templateSchema,
  placementSchema,
  type MachiningTemplate,
  type OperationV2,
  type Placement,
} from "./schema";
export const FRAME_SOURCE = "engine-sheet-v2";
export const derived = <T>(
  value: T,
  sources: string[],
  note: string,
): Fact<T> => ({
  ...known(value, sources[0] ?? FRAME_SOURCE, note, "derived"),
  sources: sources.length ? sources : [FRAME_SOURCE],
});
export function deriveEntry(part: Part, operation: OperationV2): OperationV2 {
  const uv = valueOf(operation.uv),
    s = faceSpace(part, operation.face, uv);
  return {
    ...operation,
    entry: uv
      ? derived(
          s.entry,
          operation.sources,
          "Wyprowadzone z fizycznych UVN formatki.",
        )
      : unknown(
          "Nieznane UV uniemożliwia obliczenie wejścia.",
          operation.sources,
        ),
    direction: derived(
      s.inward,
      [FRAME_SOURCE],
      "Normalna do wybranej fizycznej powierzchni.",
    ),
    depth: operation.through
      ? derived(
          s.extent,
          [FRAME_SOURCE],
          "Przelot do przeciwnej powierzchni formatki.",
        )
      : operation.depth,
  };
}
/** Closed arithmetic only, no expressions/eval. Pattern offsets come from the family template. */
export function instantiateTemplate(
  raw: MachiningTemplate,
  part: Part,
  hardwareId: string,
  placement: Placement = { u: 0, v: 0, angle: 0 },
): OperationV2 {
  const t = templateSchema.parse(raw),
    p = placementSchema.parse(placement),
    offset = valueOf(t.offset);
  const rotate = (a: [number, number]): [number, number] =>
    p.angle === 0
      ? a
      : p.angle === 90
        ? [-a[1], a[0]]
        : p.angle === 180
          ? [-a[0], -a[1]]
          : [a[1], -a[0]];
  // Patterns are viewed from outside the mounting face; placement stays physical UV.
  const mirror = ["B", "U0", "V1"].includes(t.face) ? -1 : 1;
  const uv = offset ? rotate([mirror * offset[0], offset[1]]) : undefined;
  const op: OperationV2 = {
    schemaVersion: 2,
    id: `${hardwareId}/${t.key}`,
    hardwareId,
    partId: part.id,
    templateKey: t.key,
    kind: t.kind,
    face: t.face,
    uv: uv
      ? derived(
          [p.u + uv[0], p.v + uv[1]],
          t.offset.sources,
          "Szablon + jawna intencja rozmieszczenia.",
        )
      : t.offset,
    entry: unknown(),
    direction: unknown(),
    diameter: t.diameter,
    depth: t.depth,
    length: t.length,
    width: t.width,
    angle: t.angle,
    axis:
      p.angle === 90 || p.angle === 270 ? (t.axis === "u" ? "v" : "u") : t.axis,
    through: t.through,
    tolerance: t.tolerance,
    constraints: {
      edgeMargin: t.edgeMargin,
      remainingMaterial: t.remainingMaterial,
    },
    fastening: t.fastening,
    authority: t.authority,
    sources: t.sources,
  };
  // Milling offsets refer to the low endpoint, not the centre. Reversed segments need a corrected origin.
  if (
    uv &&
    (t.kind === "groove" || t.kind === "pocket" || t.kind === "cutout") &&
    (p.angle !== 0 || mirror === -1)
  )
    throw new Error(
      "Obrót prostokątnego frezowania wymaga jawnego szablonu w docelowej orientacji.",
    );
  return operationV2Schema.parse(deriveEntry(part, op));
}
