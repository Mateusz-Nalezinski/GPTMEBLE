import type { Part } from "../engine";
import { operationSchema, valueOf, type Operation, type Vec } from "./schema";
import { add, scale, boxBounds, type Bounds, type Frame } from "./math";
export type Diagnostic = {
  code: string;
  severity: "error" | "unknown" | "warning";
  id: string;
  message: string;
};
export function sheetBasis(p: Part) {
  return p.plane === "xy"
    ? { u: [1, 0, 0] as Vec, v: [0, 1, 0] as Vec, n: [0, 0, 1] as Vec }
    : p.plane === "yz"
      ? { u: [0, 0, 1] as Vec, v: [0, 1, 0] as Vec, n: [1, 0, 0] as Vec }
      : { u: [1, 0, 0] as Vec, v: [0, 0, 1] as Vec, n: [0, 1, 0] as Vec };
}
export function operationSpace(p: Part, o: Operation) {
  const { u, v, n } = sheetBasis(p),
    at = valueOf(o.at);
  if (!at) return undefined;
  let a = u,
    b = v,
    inward = n,
    origin = p.position,
    extent = p.thickness,
    span: [number, number] = [p.width, p.height];
  if (o.face === "front") {
    origin = add(origin, scale(n, p.thickness));
    inward = scale(n, -1);
  }
  if (o.face === "left" || o.face === "right") {
    a = v;
    b = n;
    inward = o.face === "left" ? u : scale(u, -1);
    extent = p.width;
    span = [p.height, p.thickness];
    if (o.face === "right") origin = add(origin, scale(u, p.width));
  }
  if (o.face === "top" || o.face === "bottom") {
    a = u;
    b = n;
    inward = o.face === "bottom" ? v : scale(v, -1);
    extent = p.height;
    span = [p.width, p.thickness];
    if (o.face === "top") origin = add(origin, scale(v, p.height));
  }
  return {
    entry: add(origin, add(scale(a, at[0]), scale(b, at[1]))),
    inward,
    a,
    b,
    extent,
    span,
  };
}
/** Declarative plans only. Never performs mesh subtraction or executes JSON instructions. */
export function inspectOperations(
  parts: readonly Part[],
  input: readonly unknown[],
  tolerance = 0.05,
) {
  if (
    !Number.isFinite(tolerance) ||
    tolerance < 0 ||
    tolerance > 1 ||
    input.length > 5000
  )
    throw new Error("Nieprawidłowy limit operacji lub tolerancja.");
  const diagnostics: Diagnostic[] = [],
    operations: Operation[] = [],
    ids = new Set<string>();
  for (const raw of input) {
    const parsed = operationSchema.safeParse(raw);
    if (!parsed.success) {
      diagnostics.push({
        code: "OPERATION_SCHEMA",
        severity: "error",
        id: "unknown",
        message: "Operacja nie jest zgodna z zamkniętym schematem.",
      });
      continue;
    }
    const o = parsed.data;
    operations.push(o);
    const report = (
      code: string,
      severity: Diagnostic["severity"],
      message: string,
    ) => diagnostics.push({ code, severity, id: o.id, message });
    if (ids.has(o.id))
      report("DUPLICATE_OPERATION", "error", "Powtórzone ID operacji.");
    ids.add(o.id);
    const p = parts.find((p) => p.id === o.partId);
    if (!p) {
      report(
        "PART_NOT_FOUND",
        "error",
        "Nie istnieje płyta o wskazanym stabilnym ID.",
      );
      continue;
    }
    const s = operationSpace(p, o),
      depth = valueOf(o.depth),
      diameter = valueOf(o.diameter),
      w = valueOf(o.width),
      len = valueOf(o.length);
    const needed =
      o.kind === "groove"
        ? [o.at, o.depth, o.width, o.length]
        : [
            o.at,
            o.diameter,
            ...(o.kind === "through" ? [] : [o.depth]),
            ...(o.kind === "countersink" ? [o.angle] : []),
          ];
    if (
      needed.some(
        (f) => f.state === "unknown" || f.verification === "approximate",
      )
    )
      report(
        "MISSING_PROCESS_DATA",
        "unknown",
        "Brak zweryfikowanych danych operacji. Nie zatwierdzać do produkcji.",
      );
    if (o.kind === "edge" && ["front", "back"].includes(o.face))
      report(
        "EDGE_FACE",
        "error",
        "Wiercenie krawędziowe wymaga krawędzi płyty.",
      );
    if (!s) continue;
    const actualDepth = o.kind === "through" ? s.extent : depth;
    if (
      actualDepth !== undefined &&
      (o.kind === "through"
        ? depth !== undefined && Math.abs(depth - s.extent) > tolerance
        : actualDepth >= s.extent - tolerance)
    )
      report(
        "BREAKTHROUGH",
        "error",
        "Głębokość nieprzelotowa przebija płytę albo otwór przelotowy ma sprzeczną głębokość.",
      );
    const at = valueOf(o.at)!;
    if (at.some((v, i) => v < 0 || v > s.span[i]))
      report(
        "OUTSIDE_BOARD",
        "error",
        "Punkt operacji wykracza poza płytę, niezależnie od brakującej średnicy.",
      );
    if (o.kind === "groove" && w !== undefined && len !== undefined) {
      const i = o.axis === "u" ? 0 : 1,
        j = 1 - i;
      if (
        at[i] < 0 ||
        at[i] + len > s.span[i] ||
        at[j] - w / 2 < 0 ||
        at[j] + w / 2 > s.span[j]
      )
        report(
          "OUTSIDE_BOARD",
          "error",
          "Rowek wykracza poza lokalny prostokąt płyty.",
        );
    } else if (
      diameter !== undefined &&
      at.some((v, i) => v - diameter / 2 < 0 || v + diameter / 2 > s.span[i])
    )
      report("OUTSIDE_BOARD", "error", "Otwór wykracza poza obrys płyty.");
  }
  return { operations, diagnostics, productionReady: diagnostics.length === 0 };
}
export function operationBounds(p: Part, o: Operation): Bounds | undefined {
  const s = operationSpace(p, o),
    d = valueOf(o.diameter),
    depth = o.kind === "through" ? s?.extent : valueOf(o.depth);
  if (!s || !depth) return undefined;
  if (o.kind === "groove") {
    const w = valueOf(o.width),
      len = valueOf(o.length);
    if (!w || !len) return undefined;
    const along = o.axis === "u" ? s.a : s.b,
      across = o.axis === "u" ? s.b : s.a;
    const pts = [0, 1].flatMap((a) =>
      [-1, 1].flatMap((b) =>
        [0, 1].map((n) =>
          add(
            s.entry,
            add(
              scale(along, a * len),
              add(scale(across, (b * w) / 2), scale(s.inward, n * depth)),
            ),
          ),
        ),
      ),
    );
    return {
      min: [0, 1, 2].map((i) => Math.min(...pts.map((p) => p[i]))) as Vec,
      max: [0, 1, 2].map((i) => Math.max(...pts.map((p) => p[i]))) as Vec,
    };
  }
  if (!d) return undefined;
  const ends = [s.entry, add(s.entry, scale(s.inward, depth))];
  return {
    min: [0, 1, 2].map(
      (i) =>
        Math.min(...ends.map((v) => v[i])) - (s.inward[i] === 0 ? d / 2 : 0),
    ) as Vec,
    max: [0, 1, 2].map(
      (i) =>
        Math.max(...ends.map((v) => v[i])) + (s.inward[i] === 0 ? d / 2 : 0),
    ) as Vec,
  };
}
export function boundsFrame(b: Bounds): { frame: Frame; size: Vec } {
  return {
    frame: { origin: b.min, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] },
    size: b.max.map((v, i) => v - b.min[i]) as Vec,
  };
}
export function plateBounds(p: Part) {
  return boxBounds(
    { origin: p.position, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] },
    p.size,
  );
}
