import type { Part } from "../../engine";
import { valueOf, type Vec } from "../schema";
import { add, scale, type Bounds } from "../math";
import { checkCollisions, type Collider, type Contact } from "../collision";
import { boundsFrame, type Diagnostic } from "../operations";
import { faceSpace } from "./frames";
import { deriveEntry } from "./templates";
import { operationV2Schema, limits, type OperationV2 } from "./schema";
const rectangular = (o: OperationV2) =>
  ["groove", "pocket", "cutout"].includes(o.kind);
/** All geometry checks are against physical board UVN. Unknown tolerance is never replaced by one. */
export function inspectTechnology(
  parts: readonly Part[],
  input: readonly unknown[],
) {
  if (input.length > limits.operations)
    throw new Error("Przekroczony limit operacji technologicznych.");
  const operations: OperationV2[] = [],
    diagnostics: Diagnostic[] = [],
    ids = new Set<string>();
  for (const raw of input) {
    const parsed = operationV2Schema.safeParse(raw);
    if (!parsed.success) {
      diagnostics.push({
        code: "TECH_SCHEMA",
        severity: "error",
        id: "unknown",
        message: "Operacja v2 nie spełnia zamkniętego schematu.",
      });
      continue;
    }
    const op = parsed.data,
      report = (
        code: string,
        message: string,
        severity: Diagnostic["severity"] = "error",
      ) => diagnostics.push({ code, id: op.id, message, severity });
    if (ids.has(op.id))
      report("DUPLICATE_OPERATION", "Powtórzone ID operacji.");
    ids.add(op.id);
    const part = parts.find((p) => p.id === op.partId);
    if (!part) {
      report("PART_NOT_FOUND", "Nie istnieje wskazana formatka.");
      continue;
    }
    const uv = valueOf(op.uv),
      s = faceSpace(part, op.face, uv),
      d = valueOf(op.diameter),
      len = valueOf(op.length),
      w = valueOf(op.width),
      givenDepth = valueOf(op.depth),
      depth = op.through ? s.extent : givenDepth;
    const canonical = deriveEntry(part, op);
    operations.push(canonical);
    const entry = valueOf(op.entry),
      direction = valueOf(op.direction),
      expected = valueOf(canonical.entry),
      normal = valueOf(canonical.direction)!;
    if (
      entry &&
      expected &&
      entry.some((n, i) => Math.abs(n - expected[i]) > 1e-6)
    )
      report(
        "ENTRY_MISMATCH",
        "Punkt wejścia sprzeczny z lokalnymi UV i powierzchnią.",
      );
    if (direction && direction.some((n, i) => Math.abs(n - normal[i]) > 1e-6))
      report(
        "DIRECTION_MISMATCH",
        "Kierunek wiercenia sprzeczny z fizyczną powierzchnią.",
      );
    if (
      (op.kind === "through" && !op.through) ||
      ([
        "blind",
        "pilot",
        "cup",
        "cam",
        "dowel",
        "edge",
        "counterbore",
        "countersink",
      ].includes(op.kind) &&
        op.through)
    )
      report("THROUGH_MISMATCH", "Sprzeczny typ i deklaracja przelotowości.");
    if (op.kind === "edge" && ["A", "B"].includes(op.face))
      report("EDGE_FACE", "Wiercenie krawędziowe wymaga powierzchni krawędzi.");
    if (
      op.through &&
      givenDepth !== undefined &&
      Math.abs(givenDepth - s.extent) > 1e-6
    )
      report(
        "DEPTH_MISMATCH",
        "Głębokość przelotowa nie jest wymiarem przecięcia płyty.",
      );
    if (!op.through && depth !== undefined && depth >= s.extent - 1e-6)
      report("BREAKTHROUGH", "Operacja nieprzelotowa przebija formatkę.");
    const needs = [
      op.uv,
      ...(rectangular(op) ? [op.length, op.width] : [op.diameter]),
      ...(op.through ? [] : [op.depth]),
      ...(op.kind === "countersink" ? [op.angle] : []),
      op.tolerance,
      op.constraints.edgeMargin,
      ...(op.through ? [] : [op.constraints.remainingMaterial]),
    ];
    if (
      needs.some(
        (f) => f.state === "unknown" || f.verification === "approximate",
      )
    )
      report(
        "MISSING_PROCESS_DATA",
        "Niepełne albo przybliżone dane procesu. Rysunek nie jest zatwierdzony do wykonania.",
        "unknown",
      );
    const minRemain = valueOf(op.constraints.remainingMaterial);
    if (
      !op.through &&
      depth !== undefined &&
      minRemain !== undefined &&
      s.extent - depth < minRemain - 1e-6
    )
      report(
        "REMAINING_MATERIAL",
        "Pozostaje mniej materiału niż wymaga podany warunek.",
      );
    if (!uv) continue;
    let low: [number, number] = [...uv],
      high: [number, number] = [...uv];
    if (rectangular(op) && len !== undefined && w !== undefined) {
      const i = op.axis === "u" ? 0 : 1,
        j = 1 - i;
      if (op.kind === "groove") {
        high[i] += len;
        low[j] -= w / 2;
        high[j] += w / 2;
      } else {
        high[i] += len;
        high[j] += w;
      }
    } else if (d !== undefined) {
      low = uv.map((n) => n - d / 2) as [number, number];
      high = uv.map((n) => n + d / 2) as [number, number];
    }
    if (low.some((n, i) => n < 0 || high[i] > s.span[i]))
      report(
        "OUTSIDE_BOARD",
        "Operacja lub jej punkt bazowy wykracza poza obrys.",
      );
    const margin = valueOf(op.constraints.edgeMargin);
    if (
      margin !== undefined &&
      low.some((n, i) => n < margin || s.span[i] - high[i] < margin)
    )
      report("EDGE_MARGIN", "Zbyt mała odległość operacji od krawędzi.");
  }
  return {
    operations,
    diagnostics,
    machiningReady: diagnostics.length === 0,
    productionReady: false as const,
  };
}
export function technologyBounds(
  part: Part,
  o: OperationV2,
): Bounds | undefined {
  const uv = valueOf(o.uv);
  if (!uv) return;
  const s = faceSpace(part, o.face, uv),
    depth = o.through ? s.extent : valueOf(o.depth);
  if (depth === undefined) return;
  let low: [number, number] = [0, 0],
    high: [number, number] = [0, 0];
  if (rectangular(o)) {
    const len = valueOf(o.length),
      w = valueOf(o.width);
    if (!len || !w) return;
    const i = o.axis === "u" ? 0 : 1,
      j = 1 - i;
    high[i] = len;
    if (o.kind === "groove") {
      low[j] = -w / 2;
      high[j] = w / 2;
    } else high[j] = w;
  } else {
    const d = valueOf(o.diameter);
    if (!d) return;
    low = [-d / 2, -d / 2];
    high = [d / 2, d / 2];
  }
  const points = [low[0], high[0]].flatMap((u) =>
    [low[1], high[1]].flatMap((v) =>
      [0, depth].map((n) =>
        add(
          s.entry,
          add(scale(s.a, u), add(scale(s.b, v), scale(s.inward, n))),
        ),
      ),
    ),
  );
  return {
    min: [0, 1, 2].map((i) => Math.min(...points.map((p) => p[i]))) as Vec,
    max: [0, 1, 2].map((i) => Math.max(...points.map((p) => p[i]))) as Vec,
  };
}
export function inspectTechnologyCollisions(
  parts: Part[],
  operations: OperationV2[],
  fasteners: Collider[] = [],
  contacts: Contact[] = [],
) {
  const check = inspectTechnology(parts, operations),
    holes: Collider[] = [],
    unresolved: string[] = [];
  for (const o of check.operations) {
    const part = parts.find((p) => p.id === o.partId),
      bounds = part && technologyBounds(part, o);
    if (!bounds) {
      unresolved.push(o.id);
      continue;
    }
    holes.push({
      id: o.id,
      ownerId: o.partId,
      kind: "hole",
      ...boundsFrame(bounds),
      confidence: "approximate",
    });
  }
  return {
    check,
    unresolved,
    collision: checkCollisions([...holes, ...fasteners], contacts),
    clearanceCertified: false as const,
  };
}
