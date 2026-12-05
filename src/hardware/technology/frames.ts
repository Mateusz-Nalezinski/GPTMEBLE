import type { Part } from "../../engine";
import { sheetBasis } from "../operations";
import {
  cross,
  dot,
  add,
  scale,
  point,
  compose,
  type Frame,
  identityFrame,
} from "../math";
import type { Vec } from "../schema";
import type { Face } from "./schema";
/** Production frame is ALWAYS RH. Cutlist U/V stay stable; N=U×V.
 * B=N0, A=N=T. For YZ/XZ, N opposes old v1 sheet thickness axis.
 * No UV mirroring is ever applied to manufacturing data.
 */
export function sheetFrame(part: Part): Frame {
  const { u, v, n: oldN } = sheetBasis(part),
    n = cross(u, v);
  return {
    origin:
      dot(n, oldN) < 0
        ? add(part.position, scale(oldN, part.thickness))
        : part.position,
    x: u,
    y: v,
    z: n,
  };
}
export function localPoint(frame: Frame, p: Vec): Vec {
  const d = add(p, scale(frame.origin, -1));
  return [dot(d, frame.x), dot(d, frame.y), dot(d, frame.z)];
}
export function faceSpace(
  part: Part,
  face: Face,
  uv: [number, number] = [0, 0],
) {
  const f = sheetFrame(part);
  let origin = f.origin,
    a = f.x,
    b = f.y,
    inward = f.z,
    extent = part.thickness,
    span: [number, number] = [part.width, part.height];
  if (face === "A") {
    origin = point(f, [0, 0, part.thickness]);
    inward = scale(f.z, -1);
  }
  if (face === "U0" || face === "U1") {
    a = f.y;
    b = f.z;
    inward = face === "U0" ? f.x : scale(f.x, -1);
    extent = part.width;
    span = [part.height, part.thickness];
    if (face === "U1") origin = point(f, [part.width, 0, 0]);
  }
  if (face === "V0" || face === "V1") {
    a = f.x;
    b = f.z;
    inward = face === "V0" ? f.y : scale(f.y, -1);
    extent = part.height;
    span = [part.width, part.thickness];
    if (face === "V1") origin = point(f, [0, part.height, 0]);
  }
  return {
    entry: add(origin, add(scale(a, uv[0]), scale(b, uv[1]))),
    inward,
    a,
    b,
    extent,
    span,
  };
}
export function sheetDescriptor(part: Part, world: Frame = identityFrame) {
  return {
    partId: part.id,
    width: part.width,
    length: part.height,
    thickness: part.thickness,
    zero: [0, 0, 0] as Vec,
    frame: sheetFrame(part),
    worldFrame: compose(world, sheetFrame(part)),
    faces: { A: "N=T", B: "N=0", U0: "U=0", U1: "U=W", V0: "V=0", V1: "V=L" },
    grainAxis: part.grainAxis,
    materialId: part.materialId,
    edges: { ...part.edges },
  };
}
/** Screen coordinates ONLY. The opposite view mirrors U; stored physical UV never change. */
export function mainViewPoint(
  part: Pick<Part, "width">,
  face: "A" | "B",
  uv: [number, number],
): [number, number] {
  return [face === "B" ? part.width - uv[0] : uv[0], uv[1]];
}
