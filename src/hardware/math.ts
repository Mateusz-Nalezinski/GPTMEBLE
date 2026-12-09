import type { Vec } from "./schema";
export type Frame = { origin: Vec; x: Vec; y: Vec; z: Vec };
export const identityFrame: Frame = {
  origin: [0, 0, 0],
  x: [1, 0, 0],
  y: [0, 1, 0],
  z: [0, 0, 1],
};
export const add = (a: Vec, b: Vec): Vec => a.map((v, i) => v + b[i]) as Vec;
const clean = (n: number) => (n === 0 ? 0 : n);
export const scale = (v: Vec, s: number): Vec =>
  v.map((n) => clean(n * s)) as Vec;
export const dot = (a: Vec, b: Vec) => a.reduce((s, n, i) => s + n * b[i], 0);
export const length = (v: Vec) => Math.hypot(...v);
export const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export function point(f: Frame, v: Vec): Vec {
  return add(
    f.origin,
    add(scale(f.x, v[0]), add(scale(f.y, v[1]), scale(f.z, v[2]))),
  );
}
export function direction(f: Frame, v: Vec): Vec {
  return point({ ...f, origin: [0, 0, 0] }, v);
}
export function compose(a: Frame, b: Frame): Frame {
  return {
    origin: point(a, b.origin),
    x: direction(a, b.x),
    y: direction(a, b.y),
    z: direction(a, b.z),
  };
}
export function rotateY(origin: Vec, angle: number): Frame {
  const a = (angle * Math.PI) / 180;
  return {
    origin,
    x: [Math.cos(a), 0, clean(-Math.sin(a))],
    y: [0, 1, 0],
    z: [clean(Math.sin(a)), 0, Math.cos(a)],
  };
}
export function validFrame(f: Frame) {
  return (
    [f.x, f.y, f.z].every((v) => Math.abs(length(v) - 1) < 1e-8) &&
    Math.abs(dot(f.x, f.y)) < 1e-8 &&
    dot(cross(f.x, f.y), f.z) > 1 - 1e-8 &&
    Object.values(f).flat().every(Number.isFinite)
  );
}
export interface Bounds {
  min: Vec;
  max: Vec;
}
export function boxBounds(frame: Frame, size: Vec): Bounds {
  const pts = [0, 1].flatMap((x) =>
    [0, 1].flatMap((y) =>
      [0, 1].map((z) => point(frame, [x * size[0], y * size[1], z * size[2]])),
    ),
  );
  return {
    min: [0, 1, 2].map((i) => Math.min(...pts.map((p) => p[i]))) as Vec,
    max: [0, 1, 2].map((i) => Math.max(...pts.map((p) => p[i]))) as Vec,
  };
}
