import type {
  Edges,
  FurnitureObject,
  Project,
  Vector3,
} from "../domain/schema";
import { deriveCabinet } from "../domain/cabinet";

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
  hinge?: { pivot: Vector3; direction: 1 | -1; maxAngleDeg: number };
}
export interface CutRow extends Omit<
  Part,
  "position" | "size" | "hinge" | "plane"
> {
  quantity: number;
  materialName: string;
}

export function generateObject(object: FurnitureObject): Part[] {
  const parts: Part[] = [];
  const add = (
    role: string,
    name: string,
    width: number,
    height: number,
    thickness: number,
    plane: Part["plane"],
    position: Vector3,
    materialId: string,
    grainAxis: Part["grainAxis"] = "height",
    edges: Edges = {},
    index = 0,
  ) => {
    const size: Vector3 =
      plane === "xy"
        ? [width, height, thickness]
        : plane === "yz"
          ? [thickness, height, width]
          : [width, thickness, height];
    const part: Part = {
      id: `${object.id}/${role}/${index}`,
      objectId: object.id,
      role,
      name,
      width,
      height,
      thickness,
      plane,
      position,
      size,
      materialId,
      grainAxis,
      edges,
    };
    parts.push(part);
    return part;
  };
  if (object.type === "panel.rect") {
    const p = object.params;
    add(
      "panel",
      "Płyta prostokątna",
      p.width,
      p.height,
      p.thickness,
      "xy",
      [0, 0, 0],
      p.materialId,
      p.grainAxis,
      p.edges,
    );
    return parts;
  }
  const p = object.params;
  const { width: w, height: h, thickness: t, backThickness: b, gap: g } = p;
  const metrics = deriveCabinet(p);
  const d = metrics.bodyDepth;
  const innerW = metrics.innerWidth;
  add(
    "side-left",
    "Bok lewy",
    d,
    h,
    t,
    "yz",
    [0, 0, b],
    p.materialId,
    "height",
    { right: "ABS 1 mm" },
  );
  add(
    "side-right",
    "Bok prawy",
    d,
    h,
    t,
    "yz",
    [w - t, 0, b],
    p.materialId,
    "height",
    { right: "ABS 1 mm" },
  );
  add(
    "bottom",
    "Wieniec dolny",
    innerW,
    d,
    t,
    "xz",
    [t, 0, b],
    p.materialId,
    "width",
    { top: "ABS 1 mm" },
  );
  add(
    "top",
    "Wieniec górny",
    innerW,
    d,
    t,
    "xz",
    [t, h - t, b],
    p.materialId,
    "width",
    { top: "ABS 1 mm" },
  );
  const clearance = metrics.shelfClearance;
  for (let i = 0; i < p.shelfCount; i++)
    add(
      "shelf",
      `Półka ${i + 1}`,
      innerW,
      d,
      t,
      "xz",
      [t, t + (i + 1) * clearance + i * t, b],
      p.materialId,
      "width",
      { top: "ABS 1 mm" },
      i,
    );
  if (b > 0)
    add("back", "Plecy", w, h, b, "xy", [0, 0, 0], p.backMaterialId, "none");
  if (p.doorCount) {
    const fw = metrics.doorWidth!;
    for (let i = 0; i < p.doorCount; i++) {
      const x = g + i * (fw + g);
      const front = add(
        "door",
        `Front ${i + 1}`,
        fw,
        metrics.doorHeight!,
        t,
        "xy",
        [x, g, b + d],
        p.frontMaterialId,
        "height",
        {
          top: "ABS 1 mm",
          bottom: "ABS 1 mm",
          left: "ABS 1 mm",
          right: "ABS 1 mm",
        },
        i,
      );
      front.hinge = {
        pivot: [i === 0 ? x : x + fw, g, b + d + t],
        direction: i === 0 ? -1 : 1,
        maxAngleDeg: 110,
      };
    }
  }
  return parts;
}
export function generateParts(project: Project): Part[] {
  return project.objects.flatMap(generateObject);
}
export function generateCutlist(project: Project): CutRow[] {
  return generateParts(project).map((part) => ({
    ...part,
    quantity: 1,
    materialName: project.materials.find((m) => m.id === part.materialId)!.name,
  }));
}
export function transformPoint(
  point: Vector3,
  object: FurnitureObject,
): Vector3 {
  const angle = (object.rotationYDeg * Math.PI) / 180;
  return [
    point[0] * Math.cos(angle) +
      point[2] * Math.sin(angle) +
      object.position[0],
    point[1] + object.position[1],
    -point[0] * Math.sin(angle) +
      point[2] * Math.cos(angle) +
      object.position[2],
  ];
}
