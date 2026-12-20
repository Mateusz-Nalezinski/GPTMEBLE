import { frontSystemChoiceSchema } from "../hardware/authoring/front-system-schema";
import { hingeStandOff } from "../hardware/authoring/stand-off";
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
  opening: z.enum(["handle", "edge", "push"]).default("handle"),
  hinges: equipmentChoiceSchema.default({ mode: "auto" }),
  handle: equipmentChoiceSchema.default({ mode: "auto" }),
  hingePolicy: z.literal("gtv-cup@1").optional(),
  hingeCount: z.number().int().min(2).max(6).default(2),
  /** Explicit opt-in; absent fields preserve section-doors@1 geometry. */
  frontVersion: z.union([z.literal(2), z.literal(3)]).optional(),
  mechanism: z
    .enum([
      "swing",
      "lift-up",
      "drop-down",
      "fold-up",
      "up-over",
      "parallel-up",
      "fixed",
    ])
    .optional(),
  hardwareSystem: frontSystemChoiceSchema.optional(),
  thickness: z.number().finite().positive().max(100).optional(),
  gaps: z
    .strictObject({
      left: z.number().min(0).max(20),
      right: z.number().min(0).max(20),
      top: z.number().min(0).max(20),
      bottom: z.number().min(0).max(20),
      between: z.number().min(0).max(20),
    })
    .partial()
    .optional(),
  division: z.number().finite().min(0.1).max(0.9).optional(),
  panelOverrides: z
    .strictObject({
      a: z
        .strictObject({
          thickness: z.number().positive().max(100).optional(),
          materialId: z.string().min(1).max(80).optional(),
          densityKgM3: z.number().positive().max(3000).optional(),
          grainAxis: z.enum(["width", "height", "none"]).optional(),
          edges: z
            .strictObject({
              top: z.string().max(80),
              bottom: z.string().max(80),
              left: z.string().max(80),
              right: z.string().max(80),
            })
            .optional(),
        })
        .optional(),
      b: z
        .strictObject({
          thickness: z.number().positive().max(100).optional(),
          materialId: z.string().min(1).max(80).optional(),
          densityKgM3: z.number().positive().max(3000).optional(),
          grainAxis: z.enum(["width", "height", "none"]).optional(),
          edges: z
            .strictObject({
              top: z.string().max(80),
              bottom: z.string().max(80),
              left: z.string().max(80),
              right: z.string().max(80),
            })
            .optional(),
        })
        .optional(),
    })
    .optional(),
  massKg: z.number().finite().positive().max(1000).optional(),
  densityKgM3: z.number().finite().positive().max(3000).optional(),
  accessoryMassKg: z.number().finite().min(0).max(100).optional(),
  handleMassKg: z.number().finite().min(0).max(100).optional(),
  handlePlacement: z
    .strictObject({
      x: z.number().finite().min(0).max(20000),
      y: z.number().finite().min(0).max(20000),
      orientation: z.enum(["horizontal", "vertical"]),
    })
    .optional(),
  overhang: z
    .strictObject({
      left: z.number().min(0).max(500),
      right: z.number().min(0).max(500),
      top: z.number().min(0).max(500),
      bottom: z.number().min(0).max(500),
    })
    .partial()
    .optional(),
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
/** Explicit manual replacement model only. XY gaps remain independent. */
export function sectionFrontStandOff(f: SectionFront) {
  return f.frontVersion === 3 && f.fit !== "inset" &&
    f.hardwareSystem?.mode === "manual"
    ? hingeStandOff(f.hardwareSystem.definition?.hinge)
    : 0;
}
export interface ResolvedSectionFront {
  definition: SectionFront;
  space: InteriorSpace;
  bounds: { x: number; y: number; width: number; height: number };
  automaticBounds: { x: number; y: number; width: number; height: number };
  mechanism: NonNullable<SectionFront["mechanism"]>;
  panels: {
    id: string;
    hand: "left" | "right" | "up" | "down";
    z: number;
    x: number;
    y: number;
    width: number;
    height: number;
    materialId: string;
    thickness: number;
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
      ![2, 3].includes(definition.frontVersion ?? 0) &&
      (definition.covers ||
        definition.size ||
        definition.fit ||
        ["up", "down"].includes(definition.hand))
    )
      throw Error("Nowe ustawienia frontu wymagają jawnego frontVersion:2.");
    if (
      definition.frontVersion !== 3 &&
      [
        definition.hingePolicy,
        definition.hardwareSystem,
        definition.mechanism,
        definition.thickness,
        definition.gaps,
        definition.division,
        definition.panelOverrides,
        definition.massKg,
        definition.densityKgM3,
        definition.accessoryMassKg,
        definition.handleMassKg,
        definition.handlePlacement,
        definition.overhang,
      ].some((v) => v !== undefined)
    )
      throw Error("Nowe właściwości zespołu wymagają frontVersion:3.");
    if (
      definition.hardwareSystem &&
      (definition.hardwareSystem.mode === "manual") !==
        Boolean(definition.hardwareSystem.definition)
    )
      throw Error(
        "Tryb manual wymaga dokładnej definicji zestawu; pozostałe tryby jej nie przechowują.",
      );
    if (definition.hardwareSystem && definition.hinges.mode === "manual")
      throw Error(
        "Wybierz jeden system okuć: dotychczasowe zawiasy manual albo zestaw frontu. Ręczny wybór nie jest zastępowany automatycznie.",
      );
    if (definition.opening === "push" && definition.frontVersion !== 3)
      throw Error("Push-to-open wymaga frontVersion:3.");
    const mechanism =
      definition.mechanism ??
      (definition.hand === "up"
        ? "lift-up"
        : definition.hand === "down"
          ? "drop-down"
          : "swing");
    if (mechanism === "swing" && ["up", "down"].includes(definition.hand))
      throw Error("Mechanizm swing wymaga otwierania w lewo lub w prawo.");
    if (definition.kind === "double" && mechanism !== "swing")
      throw Error(
        "Podwójne skrzydła wymagają mechanizmu swing. Łamany front jest jednym zespołem single.",
      );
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
      g = definition.gap,
      gl = definition.gaps?.left ?? g,
      gr = definition.gaps?.right ?? g,
      gt = definition.gaps?.top ?? g,
      gb = definition.gaps?.bottom ?? g,
      gm = definition.gaps?.between ?? g;
    const inset = definition.fit === "inset";
    const x = inset
      ? space.x + gl
      : space.x - (near(space.x, t) ? t - gl : (t - gl) / 2);
    const y = inset
      ? space.y + gb
      : space.y - (near(space.y, t) ? t - gb : (t - gb) / 2);
    const right = inset
      ? space.x + space.width - gr
      : space.x +
        space.width +
        (near(space.x + space.width, p.width - t) ? t - gr : (t - gr) / 2);
    const top = inset
      ? space.y + space.height - gt
      : space.y +
        space.height +
        (near(space.y + space.height, p.height - t) ? t - gt : (t - gt) / 2);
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
      : {
          x: -(definition.overhang?.left ?? 0),
          y: -(definition.overhang?.bottom ?? 0),
          width:
            p.width +
            (definition.overhang?.left ?? 0) +
            (definition.overhang?.right ?? 0),
          height:
            p.height +
            (definition.overhang?.bottom ?? 0) +
            (definition.overhang?.top ?? 0),
        };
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
    const count =
      definition.kind === "double" || mechanism === "fold-up" ? 2 : 1;
    const span =
      (mechanism === "fold-up" ? rect.height : rect.width) - (count - 1) * gm;
    if (span <= 0) throw Error("Za mało miejsca na podział i szczeliny.");
    const division = definition.division ?? 0.5;
    const sizes =
      count === 1 ? [span] : [span * division, span * (1 - division)];
    const folding = mechanism === "fold-up";
    if (definition.handlePlacement) {
      const handlePanels = folding
        ? [1]
        : Array.from({ length: count }, (_, i) => i);
      if (
        handlePanels.some(
          (i) =>
            definition.handlePlacement!.x > (folding ? rect.width : sizes[i]) ||
            definition.handlePlacement!.y > (folding ? sizes[i] : rect.height),
        )
      )
        throw Error("Uchwyt znajduje się poza formatką frontu.");
    }
    return {
      definition,
      space,
      bounds: rect,
      automaticBounds,
      mechanism,
      panels: Array.from({ length: count }, (_, i) => {
        const key = i === 0 ? "a" : "b",
          overrides = definition.panelOverrides?.[key],
          thickness = overrides?.thickness ?? definition.thickness ?? t;
        return {
          id: `${cabinetId}/fronts/${definition.id}/${key}`,
          hand:
            mechanism === "swing"
              ? count === 2
                ? i === 0
                  ? "left"
                  : "right"
                : definition.hand === "auto"
                  ? near(space.x + space.width, p.width - t) &&
                    !near(space.x, t)
                    ? "right"
                    : "left"
                  : definition.hand
              : mechanism === "drop-down"
                ? "down"
                : "up",
          x: rect.x + (!folding && i === 1 ? sizes[0] + gm : 0),
          y: rect.y + (folding && i === 0 ? sizes[1] + gm : 0),
          z: frontPlane - (inset ? thickness : 0) + sectionFrontStandOff(definition),
          width: folding ? rect.width : sizes[i],
          height: folding ? sizes[i] : rect.height,
          materialId:
            overrides?.materialId ?? definition.materialId ?? p.frontMaterialId,
          thickness,
        };
      }),
    };
  });
}
