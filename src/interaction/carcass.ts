import type { Command } from "../api/commands";
import type { FurnitureObject, Project } from "../domain/schema";
import { generateParts, transformPoint } from "../engine";
import { makeObject, builtInMaterials } from "../library";

export type Cabinet = Extract<FurnitureObject, { type: "cabinet.basic" }>;
export type Handle = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw";
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface View {
  x: number;
  y: number;
  scale: number;
}
export const STUDIO_DEFAULTS = Object.freeze({
  width: 800,
  height: 1800,
  depth: 550,
  thickness: 18,
  shelfCount: 0,
  doorCount: 0 as const,
  backThickness: 3,
});
export function newCarcass(id: string, materialIds?: string[]): Cabinet {
  const object = makeObject("cabinet.basic", id, materialIds) as Cabinet;
  return { ...object, params: { ...object.params, ...STUDIO_DEFAULTS } };
}
export function studioProject(): Project {
  return {
    schemaVersion: 1,
    id: "studio",
    name: "Mój pierwszy korpus",
    units: "mm",
    materials: structuredClone(builtInMaterials),
    objects: [newCarcass("corpus-1")],
    assumptions: [],
  };
}
export const cabinetRect = (object: FurnitureObject): Rect => ({
  x: object.position[0],
  y: object.position[1],
  width: object.params.width,
  height: object.params.height,
});
export const frontEditable = (object: FurnitureObject): object is Cabinet =>
  object.type === "cabinet.basic" && Math.abs(object.rotationYDeg % 360) < 1e-8;

/** Projects the existing engine's actual plates. No second furniture geometry calculation. */
export function frontProjection(project: Project) {
  const objects = new Map(project.objects.map((o) => [o.id, o]));
  const parts = generateParts(project)
    .map((part) => {
      const object = objects.get(part.objectId)!;
      const corners = [0, part.size[0]].flatMap((x) =>
        [0, part.size[1]].flatMap((y) =>
          [0, part.size[2]].map((z) =>
            transformPoint(
              [
                part.position[0] + x,
                part.position[1] + y,
                part.position[2] + z,
              ],
              object,
            ),
          ),
        ),
      );
      const xs = corners.map((p) => p[0]),
        ys = corners.map((p) => p[1]);
      return {
        ...part,
        rect: {
          x: Math.min(...xs),
          y: Math.min(...ys),
          width: Math.max(...xs) - Math.min(...xs),
          height: Math.max(...ys) - Math.min(...ys),
        },
        z: Math.max(...corners.map((p) => p[2])),
      };
    })
    .sort((a, b) => a.z - b.z);
  const bounds = unionRects(parts.map((p) => p.rect));
  return { parts, bounds };
}
export function unionRects(rects: Rect[]): Rect {
  if (!rects.length) return { x: 0, y: 0, width: 800, height: 1800 };
  const x = Math.min(...rects.map((r) => r.x)),
    y = Math.min(...rects.map((r) => r.y));
  return {
    x,
    y,
    width: Math.max(...rects.map((r) => r.x + r.width)) - x,
    height: Math.max(...rects.map((r) => r.y + r.height)) - y,
  };
}
export function fitFront(
  bounds: Rect,
  size: { width: number; height: number },
  padding = { horizontal: 210, vertical: 260, bottom: 80 },
): View {
  const scale = Math.max(
    0.001,
    Math.min(
      4,
      Math.max(40, size.width - padding.horizontal) / Math.max(1, bounds.width),
      Math.max(40, size.height - padding.vertical) / Math.max(1, bounds.height),
    ),
  );
  return {
    scale,
    x: size.width / 2 - (bounds.x + bounds.width / 2) * scale - 18,
    y:
      (size.height - padding.bottom) / 2 +
      (bounds.y + bounds.height / 2) * scale,
  };
}
export const screenToWorld = (point: { x: number; y: number }, view: View) => ({
  x: (point.x - view.x) / view.scale,
  y: (view.y - point.y) / view.scale,
});
export function zoomAt(
  view: View,
  point: { x: number; y: number },
  factor: number,
): View {
  const p = screenToWorld(point, view),
    scale = Math.max(0.001, Math.min(4, view.scale * factor));
  return { scale, x: point.x - p.x * scale, y: point.y + p.y * scale };
}
export function snapCoordinate(
  value: number,
  targets: number[],
  scale: number,
  enabled: boolean,
) {
  if (!enabled) return { value: Math.round(value), guide: undefined };
  const nearest = targets
    .filter((t) => Math.abs(t - value) * scale <= 6)
    .sort((a, b) => Math.abs(a - value) - Math.abs(b - value) || a - b)[0];
  if (nearest !== undefined) return { value: nearest, guide: nearest };
  const grid = Math.round(value / 5) * 5;
  return {
    value: Math.abs(grid - value) * scale <= 6 ? grid : Math.round(value),
    guide: undefined,
  };
}
/** Opposite edges are anchors. Resizing uses the same atomic parameter + transform commands as AI. */
export function transformCarcass(
  object: Cabinet,
  action: Handle | "move",
  dx: number,
  dy: number,
): Command {
  if (!frontEditable(object))
    throw new Error("Obrócony korpus edytuj w widoku klasycznym.");
  const [x, y, z] = object.position;
  if (action === "move")
    return {
      op: "set_transform",
      payload: {
        id: object.id,
        position: [x + dx, y + dy, z],
        rotationYDeg: object.rotationYDeg,
      },
    };
  const width =
    object.params.width +
    (action.includes("e") ? dx : action.includes("w") ? -dx : 0);
  const height =
    object.params.height +
    (action.includes("n") ? dy : action.includes("s") ? -dy : 0);
  return {
    op: "batch",
    payload: [
      {
        op: "update_params",
        payload: { id: object.id, params: { width, height } },
      },
      {
        op: "set_transform",
        payload: {
          id: object.id,
          position: [
            x + (action.includes("w") ? dx : 0),
            y + (action.includes("s") ? dy : 0),
            z,
          ],
          rotationYDeg: object.rotationYDeg,
        },
      },
    ],
  };
}
