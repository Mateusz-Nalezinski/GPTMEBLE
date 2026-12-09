import {
  boxBounds,
  dot,
  cross,
  length,
  add,
  scale,
  validFrame,
  type Bounds,
  type Frame,
} from "./math";
import type { Vec } from "./schema";
export interface Collider {
  id: string;
  ownerId: string;
  kind: "plate" | "front" | "drawer" | "hardware" | "screw" | "hole" | "wall";
  frame: Frame;
  size: Vec;
  confidence: "exact-box" | "approximate" | "partial";
}
export interface Contact {
  a: string;
  b: string;
  region: Bounds;
  reason: string;
}
export interface Collision {
  a: string;
  b: string;
  status: "collision" | "potential" | "intended" | "unknown";
  reason: string;
}
export function intersectBounds(a: Bounds, b: Bounds, tolerance = 0) {
  return a.min.every(
    (v, i) => Math.min(a.max[i], b.max[i]) - Math.max(v, b.min[i]) > tolerance,
  );
}
function obbOverlap(a: Collider, b: Collider, tolerance: number) {
  const axesA = [a.frame.x, a.frame.y, a.frame.z],
    axesB = [b.frame.x, b.frame.y, b.frame.z],
    axes = [
      ...axesA,
      ...axesB,
      ...axesA.flatMap((x) => axesB.map((y) => cross(x, y))),
    ];
  const center = (c: Collider) =>
    add(
      c.frame.origin,
      add(
        scale(c.frame.x, c.size[0] / 2),
        add(scale(c.frame.y, c.size[1] / 2), scale(c.frame.z, c.size[2] / 2)),
      ),
    );
  const delta = add(center(b), scale(center(a), -1));
  return axes.every((raw) => {
    const n = length(raw);
    if (n < 1e-8) return true;
    const axis = scale(raw, 1 / n),
      r = (c: Collider, ax: Vec[]) =>
        ax.reduce((s, v, i) => s + (c.size[i] / 2) * Math.abs(dot(v, axis)), 0);
    return r(a, axesA) + r(b, axesB) - Math.abs(dot(delta, axis)) > tolerance;
  });
}
export function checkCollisions(
  colliders: Collider[],
  contacts: Contact[] = [],
  tolerance = 0.05,
) {
  if (
    colliders.length > 2000 ||
    new Set(colliders.map((c) => c.id)).size !== colliders.length ||
    !Number.isFinite(tolerance) ||
    tolerance < 0 ||
    tolerance > 1 ||
    colliders.some(
      (c) =>
        !validFrame(c.frame) ||
        c.size.some((v) => !Number.isFinite(v) || v <= 0),
    )
  )
    throw new Error("Nieprawidłowe bryły kontrolne lub tolerancja.");
  if (
    contacts.length > 2000 ||
    contacts.some(
      (c) =>
        !c.reason.trim() ||
        !colliders.some((x) => x.id === c.a) ||
        !colliders.some((x) => x.id === c.b) ||
        c.a === c.b ||
        !c.region.min.every(
          (v, i) =>
            Number.isFinite(v) &&
            Number.isFinite(c.region.max[i]) &&
            v < c.region.max[i],
        ),
    )
  )
    throw new Error("Nieprawidłowy zamierzony kontakt.");
  const result: Collision[] = [],
    sorted = colliders
      .map((c) => ({ c, b: boxBounds(c.frame, c.size) }))
      .sort((a, b) => a.b.min[0] - b.b.min[0]);
  for (let i = 0; i < sorted.length; i++)
    for (
      let j = i + 1;
      j < sorted.length && sorted[j].b.min[0] < sorted[i].b.max[0] - tolerance;
      j++
    ) {
      const { c: a, b: ab } = sorted[i],
        { c: b, b: bb } = sorted[j];
      if (
        (a.kind === "hole" &&
          a.ownerId === b.id &&
          ["plate", "front"].includes(b.kind)) ||
        (b.kind === "hole" &&
          b.ownerId === a.id &&
          ["plate", "front"].includes(a.kind))
      )
        continue;
      if (!intersectBounds(ab, bb, tolerance) || !obbOverlap(a, b, tolerance))
        continue;
      const overlap = {
        min: ab.min.map((v, k) => Math.max(v, bb.min[k])) as Vec,
        max: ab.max.map((v, k) => Math.min(v, bb.max[k])) as Vec,
      };
      const contact = contacts.find(
        (c) =>
          ((c.a === a.id && c.b === b.id) || (c.a === b.id && c.b === a.id)) &&
          overlap.min.every(
            (v, k) =>
              v >= c.region.min[k] - tolerance &&
              overlap.max[k] <= c.region.max[k] + tolerance,
          ),
      );
      const internal =
        a.ownerId === b.ownerId &&
        a.kind === "hardware" &&
        b.kind === "hardware";
      result.push({
        a: a.id,
        b: b.id,
        status: contact
          ? "intended"
          : internal
            ? "unknown"
            : a.confidence === "exact-box" && b.confidence === "exact-box"
              ? "collision"
              : "potential",
        reason:
          contact?.reason ??
          (internal
            ? "Wewnętrzna artykulacja uproszczonego okucia nie jest rozstrzygana."
            : "SAT brył kontrolnych; nie jest to analiza naprężeń ani dokładny CAD."),
      });
    }
  return {
    collisions: result,
    clearanceCertified: false as const,
    method: "sweep-and-prune + OBB SAT" as const,
  };
}
