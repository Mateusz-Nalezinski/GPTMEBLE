import type { Edges, Vector3 } from "../domain/schema";

export interface Part {
  id: string;
  objectId: string;
  role: string;
  name: string;
  width: number;
  height: number;
  thickness: number;
  /** Local sheet basis: XY (front/back), YZ (side), XZ (horizontal). */
  plane: "xy" | "yz" | "xz";
  position: Vector3;
  size: Vector3;
  materialId: string;
  grainAxis: "width" | "height" | "none";
  edges: Edges;
  frontMotion?: {
    assemblyId: string;
    motionId: string;
    graph: import("../hardware/assembly").Motion[];
  };
  hinge?: {
    pivot: Vector3;
    direction: 1 | -1;
    maxAngleDeg: number;
    axis?: "x" | "y";
  };
}
export type PartInput = Omit<Part, "size">;
export function createPart(input: PartInput): Part {
  const { width: w, height: h, thickness: t, plane } = input;
  return {
    ...input,
    size: plane === "xy" ? [w, h, t] : plane === "yz" ? [t, h, w] : [w, t, h],
  };
}
