import { z } from "zod";
import type { CabinetParams } from "./schema";
import type { InteriorSpace } from "./layout";
import { equipmentChoiceSchema } from "./equipment";

export const sectionFrontSchema = z.strictObject({
  id: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/),
  target: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$/),
  kind: z.enum(["single", "double"]).default("single"),
  hand: z.enum(["auto", "left", "right"]).default("auto"),
  gap: z.number().finite().min(0).max(20).default(3),
  materialId: z
    .string()
    .regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/)
    .optional(),
  opening: z.enum(["handle", "edge"]).default("handle"),
  hinges: equipmentChoiceSchema.default({ mode: "auto" }),
  handle: equipmentChoiceSchema.default({ mode: "auto" }),
  hingeCount: z.number().int().min(2).max(6).default(2),
});
export type SectionFront = z.infer<typeof sectionFrontSchema>;
export interface ResolvedSectionFront {
  definition: SectionFront;
  space: InteriorSpace;
  panels: {
    id: string;
    hand: "left" | "right";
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
): ResolvedSectionFront[] {
  const seen = new Set<string>();
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
  const bounds: { x: number; y: number; width: number; height: number }[] = [];
  return definitions.map((definition) => {
    if (seen.has(definition.id)) throw Error("Powtórzony identyfikator drzwi.");
    seen.add(definition.id);
    const space = regions.find((s) => s.id === definition.target);
    if (!space)
      throw Error(
        "Drzwi wskazują usuniętą przestrzeń. Najpierw usuń przypisane do niej drzwi.",
      );
    const t = p.thickness,
      g = definition.gap;
    const x = space.x - (near(space.x, t) ? t - g : (t - g) / 2);
    const y = space.y - (near(space.y, t) ? t - g : (t - g) / 2);
    const right =
      space.x +
      space.width +
      (near(space.x + space.width, p.width - t) ? t - g : (t - g) / 2);
    const top =
      space.y +
      space.height +
      (near(space.y + space.height, p.height - t) ? t - g : (t - g) / 2);
    const rect = { x, y, width: right - x, height: top - y };
    if (rect.width <= 0 || rect.height <= 0)
      throw Error("Szczeliny nie pozostawiają miejsca na front.");
    if (
      bounds.some(
        (b) =>
          Math.min(right, b.x + b.width) - Math.max(x, b.x) > 1e-6 &&
          Math.min(top, b.y + b.height) - Math.max(y, b.y) > 1e-6,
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
        x: x + i * (width + g),
        y,
        width,
        height: rect.height,
        materialId: definition.materialId ?? p.frontMaterialId,
      })),
    };
  });
}
