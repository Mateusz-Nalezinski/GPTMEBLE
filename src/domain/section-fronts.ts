import { z } from "zod";
import type { CabinetParams } from "./schema";
import type { InteriorSpace } from "./layout";
import { equipmentChoiceSchema } from "./equipment";

export const sectionFrontSchema = z.strictObject({
  id: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/),
  target: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$/),
  kind: z.enum(["single", "double"]).default("single"),
  hand: z.enum(["auto", "left", "right", "up", "down"]).default("auto"),
  gap: z.number().finite().min(0).max(20).default(3),
  materialId: z
    .string()
    .regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/)
    .optional(),
  opening: z.enum(["handle", "edge"]).default("handle"),
  hinges: equipmentChoiceSchema.default({ mode: "auto" }),
  handle: equipmentChoiceSchema.default({ mode: "auto" }),
  hingeCount: z.number().int().min(2).max(6).default(2),
  /** Explicit opt-in; absent fields preserve section-doors@1 geometry. */
  frontVersion: z.literal(2).optional(),
  covers: z
    .array(z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$/))
    .min(1)
    .max(100)
    .optional(),
  fit: z.enum(["overlay", "inset"]).optional(),
  size: z
    .strictObject({
      offsetX: z.number().finite().min(-20000).max(20000),
      offsetY: z.number().finite().min(-20000).max(20000),
      width: z.number().finite().positive().max(20000),
      height: z.number().finite().positive().max(20000),
    })
    .optional(),
});
export type SectionFront = z.infer<typeof sectionFrontSchema>;
export interface ResolvedSectionFront {
  definition: SectionFront;
  space: InteriorSpace;
  bounds: { x: number; y: number; width: number; height: number };
  automaticBounds: { x: number; y: number; width: number; height: number };
  panels: {
    id: string;
    hand: "left" | "right" | "up" | "down";
    z: number;
    x: number;
    y: number;
    width: number;
    height: number;
    materialId: string;
  }[];
}

/** Overlay reaches the centre of shared plates, and the exterior edge on the perimeter.
 * Gaps are workshop design intent, never a substitute for manufacturer NF/K evidence. */
export function resolveSectionFronts(
  p: CabinetParams,
  cabinetId: string,
  definitions: SectionFront[],
  regions: InteriorSpace[],
  leaves: InteriorSpace[] = regions,
  frontPlane = p.depth - p.thickness,
): ResolvedSectionFront[] {
  const seen = new Set<string>();
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
  const bounds: { x: number; y: number; width: number; height: number }[] = [];
  return definitions.map((definition) => {
    if (seen.has(definition.id)) throw Error("Powtórzony identyfikator drzwi.");
    seen.add(definition.id);
    if (
      definition.frontVersion !== 2 &&
      (definition.covers ||
        definition.size ||
        definition.fit ||
        ["up", "down"].includes(definition.hand))
    )
      throw Error("Nowe ustawienia frontu wymagają jawnego frontVersion:2.");
    if (
      definition.kind === "double" &&
      ["up", "down"].includes(definition.hand)
    )
      throw Error("Otwieranie góra/dół wymaga pojedynczego frontu.");
    const targets = [definition.target, ...(definition.covers ?? [])];
    if (new Set(targets).size !== targets.length)
      throw Error("Powtórzona przestrzeń frontu.");
    const selected = targets.map((id) => {
      const s = regions.find((r) => r.id === id);
      if (!s)
        throw Error(
          "Drzwi wskazują usuniętą przestrzeń. Najpierw usuń przypisane do niej drzwi.",
        );
      return s;
    });
    const space = { ...selected[0] };
    if (selected.length > 1) {
      const overlap = (a: InteriorSpace, b: InteriorSpace) =>
        Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 1e-6 &&
        Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 1e-6;
      if (
        selected.some((a, i) =>
          selected.slice(i + 1).some((b) => overlap(a, b)),
        )
      )
        throw Error("Nie łącz przodka i jego potomka w jednym zaznaczeniu.");
      space.x = Math.min(...selected.map((s) => s.x));
      space.y = Math.min(...selected.map((s) => s.y));
      space.width = Math.max(...selected.map((s) => s.x + s.width)) - space.x;
      space.height = Math.max(...selected.map((s) => s.y + s.height)) - space.y;
      const inside = (a: InteriorSpace, b: InteriorSpace) =>
        a.x >= b.x - 1e-6 &&
        a.y >= b.y - 1e-6 &&
        a.x + a.width <= b.x + b.width + 1e-6 &&
        a.y + a.height <= b.y + b.height + 1e-6;
      if (
        leaves.some(
          (l) => overlap(l, space) && !selected.some((s) => inside(l, s)),
        )
      )
        throw Error(
          "Zaznacz sąsiadujące pola tworzące prostokąt, bez pominiętych przestrzeni.",
        );
    }
    const t = p.thickness,
      g = definition.gap;
    const inset = definition.fit === "inset";
    const x = inset
      ? space.x + g
      : space.x - (near(space.x, t) ? t - g : (t - g) / 2);
    const y = inset
      ? space.y + g
      : space.y - (near(space.y, t) ? t - g : (t - g) / 2);
    const right = inset
      ? space.x + space.width - g
      : space.x +
        space.width +
        (near(space.x + space.width, p.width - t) ? t - g : (t - g) / 2);
    const top = inset
      ? space.y + space.height - g
      : space.y +
        space.height +
        (near(space.y + space.height, p.height - t) ? t - g : (t - g) / 2);
    const automaticBounds = { x, y, width: right - x, height: top - y };
    const rect = definition.size
      ? {
          x: x + definition.size.offsetX,
          y: y + definition.size.offsetY,
          width: definition.size.width,
          height: definition.size.height,
        }
      : automaticBounds;
    const limit = inset
      ? space
      : { x: 0, y: 0, width: p.width, height: p.height };
    if (
      rect.x < limit.x - 1e-6 ||
      rect.y < limit.y - 1e-6 ||
      rect.x + rect.width > limit.x + limit.width + 1e-6 ||
      rect.y + rect.height > limit.y + limit.height + 1e-6
    )
      throw Error(
        "Front wychodzi poza korpus lub światło wpustu. Zmniejsz wymiar albo przesunięcie.",
      );
    if (rect.width <= 0 || rect.height <= 0)
      throw Error("Szczeliny nie pozostawiają miejsca na front.");
    if (
      bounds.some(
        (b) =>
          Math.min(rect.x + rect.width, b.x + b.width) - Math.max(rect.x, b.x) >
            1e-6 &&
          Math.min(rect.y + rect.height, b.y + b.height) -
            Math.max(rect.y, b.y) >
            1e-6,
      )
    )
      throw Error(
        "Fronty nakładają się. Wybierz wolną przestrzeń lub usuń obejmujące ją drzwi.",
      );
    bounds.push(rect);
    const count = definition.kind === "double" ? 2 : 1;
    const width = (rect.width - (count - 1) * g) / count;
    if (width <= 0)
      throw Error("Za mało miejsca na podwójne drzwi i szczeliny.");
    return {
      definition,
      space,
      bounds: rect,
      automaticBounds,
      panels: Array.from({ length: count }, (_, i) => ({
        id: `${cabinetId}/fronts/${definition.id}/${i === 0 ? "a" : "b"}`,
        hand:
          count === 1
            ? definition.hand === "auto"
              ? near(space.x + space.width, p.width - t) && !near(space.x, t)
                ? ("right" as const)
                : ("left" as const)
              : definition.hand
            : i === 0
              ? ("left" as const)
              : ("right" as const),
        x: rect.x + i * (width + g),
        y: rect.y,
        z: frontPlane - (inset ? t : 0),
        width,
        height: rect.height,
        materialId: definition.materialId ?? p.frontMaterialId,
      })),
    };
  });
}
