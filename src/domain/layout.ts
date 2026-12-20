import { z } from "zod";
import type { CabinetParams } from "./schema";
import { deriveCabinet } from "./cabinet";
import {
  sectionFrontSchema,
  resolveSectionFronts,
  sectionFrontStandOff,
  type ResolvedSectionFront,
} from "./section-fronts";
import {
  interiorMountingSchema,
  moduleMountingSchema,
} from "./interior-mounting";

const id = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/);
export const interiorModuleSchema = z.strictObject({
  id,
  kind: z.enum(["shelf", "partition"]),
  target: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,85}$/),
  position: z
    .discriminatedUnion("mode", [
      z.strictObject({
        mode: z.literal("ratio"),
        value: z.number().min(0).max(1),
      }),
      z.strictObject({
        mode: z.literal("offset"),
        value: z.number().min(0).max(20000),
      }),
    ])
    .default({ mode: "ratio", value: 0.5 }),
  materialId: id.optional(),
  /** Explicit migration preserves old shelf plate identities; never assigned to new modules. */
  legacyShelfIndex: z.number().int().min(0).max(99).optional(),
});
const layoutV1Schema = z.strictObject({
  layoutVersion: z.literal(1),
  cabinetId: id,
  nextId: z.number().int().min(1).max(1000000).default(1),
  modules: z.array(interiorModuleSchema).max(100),
});
const layoutV2Schema = layoutV1Schema.extend({
  layoutVersion: z.literal(2),
  mounting: interiorMountingSchema.default(() =>
    interiorMountingSchema.parse({}),
  ),
  modules: z
    .array(
      interiorModuleSchema.extend({
        mounting: moduleMountingSchema.optional(),
      }),
    )
    .max(100),
});
const layoutV3Schema = layoutV2Schema.extend({
  layoutVersion: z.literal(3),
  frontPolicy: z.literal("section-doors@1").default("section-doors@1"),
  fronts: z.array(sectionFrontSchema).max(25).default([]),
  modules: z
    .array(
      layoutV2Schema.shape.modules.element.extend({
        frontSetback: z.number().finite().min(0).max(20000).optional(),
      }),
    )
    .max(100),
});
const drawerAssemblySchema = z.strictObject({
  id,
  floorY: z.number().finite().min(0).max(20000),
  height: z.number().finite().min(60).max(500).default(150),
  frontHeight: z.number().finite().min(60).max(500).default(150),
  wall: z.number().finite().min(10).max(25).default(16),
  bottom: z.number().finite().min(3).max(18).default(6),
  frontSetback: z.number().finite().min(0).max(100).default(0),
  slide: z.discriminatedUnion("mode", [
    z.strictObject({ mode: z.literal("auto") }),
    z.strictObject({
      mode: z.literal("manual"),
      manufacturer: z.string().min(1).max(80),
      sku: z.string().min(1).max(80),
      version: z.number().int().positive(),
    }),
  ]).default({ mode: "auto" }),
});
const layoutV4Schema = layoutV3Schema.extend({
  layoutVersion: z.literal(4),
  drawerPolicy: z.literal("wooden-box@1").default("wooden-box@1"),
  drawers: z.array(drawerAssemblySchema).max(25).default([]),
});
const drawerAssemblyV5Schema = drawerAssemblySchema.extend({
  woodenProfile: z.literal("open-rear@1").optional(),
  autoLength: z.boolean().optional(),
  runnerFamily: z.literal("gtv-soft-move@1").optional(),
  construction: z.enum(["wooden-box@1", "gtv-modern-box@1", "gtv-axis-pro@1", "blum-legrabox@1", "blum-tandembox@1"]).default("wooden-box@1"),
  modernBox: z.strictObject({
    type: z.enum(["A", "B", "C"]),
    nominalLength: z.union([250, 300, 350, 400, 450, 500, 550].map((n) => z.literal(n))),
  }).optional(),
  axisPro: z.strictObject({
    type: z.enum(["A", "B", "C", "D"]),
    nominalLength: z.union([250, 300, 350, 400, 450, 500, 550, 600].map((n) => z.literal(n))),
  }).optional(),
  pushToOpen: z.boolean().optional(),
  loadedWeight: z.number().finite().min(0).max(40).optional(),
  tandembox: z.strictObject({
    type: z.enum(["N", "M", "K", "C", "D"]),
    nominalLength: z.union([270, 300, 350, 400, 450, 500, 550, 600].map((n) => z.literal(n))),
  }).optional(),
  legrabox: z.strictObject({
    type: z.enum(["N", "M", "K", "C", "F"]),
    nominalLength: z.union([270, 300, 350, 400, 450, 500, 550, 600].map((n) => z.literal(n))),
  }).optional(),
}).superRefine((drawer, context) => {
  if (drawer.construction === "blum-tandembox@1" && !drawer.tandembox)
    context.addIssue({ code: "custom", path: ["tandembox"], message: "Wybierz wariant i długość Blum TANDEMBOX." });
  if (drawer.construction === "wooden-box@1" && drawer.pushToOpen &&
    (drawer.woodenProfile !== "open-rear@1" || drawer.slide.mode !== "auto"))
    context.addIssue({ code: "custom", path: ["pushToOpen"], message: "Dla skrzynki z płyty wybierz prowadnicę push-to-open." });
  if (drawer.runnerFamily && (drawer.construction !== "wooden-box@1" || drawer.slide.mode !== "auto" ||
      drawer.woodenProfile !== "open-rear@1" || drawer.pushToOpen))
    context.addIssue({code:"custom",path:["runnerFamily"],message:"Dla Soft Move wybierz automatyczny dobór prowadnicy w skrzynce z płyty."});
  if (drawer.construction === "wooden-box@1" && drawer.autoLength)
    context.addIssue({code:"custom",path:["autoLength"],message:"Dla skrzynki z płyty za długość odpowiada wybór prowadnicy."});
  if (drawer.construction === "gtv-modern-box@1" && !drawer.modernBox)
    context.addIssue({ code: "custom", path: ["modernBox"], message: "Wybierz wariant i długość GTV MODERN BOX." });
  if (drawer.construction === "gtv-axis-pro@1" && !drawer.axisPro)
    context.addIssue({ code: "custom", path: ["axisPro"], message: "Wybierz wariant i długość GTV AXIS PRO." });
  if (drawer.construction === "blum-legrabox@1" && !drawer.legrabox)
    context.addIssue({ code: "custom", path: ["legrabox"], message: "Wybierz wariant i długość Blum LEGRABOX." });
});
const layoutV5Schema = layoutV3Schema.extend({
  layoutVersion: z.literal(5),
  drawerPolicy: z.literal("drawer-assembly@2").default("drawer-assembly@2"),
  drawers: z.array(drawerAssemblyV5Schema).max(25).default([]),
});
export const cabinetLayoutSchema = z.discriminatedUnion("layoutVersion", [
  layoutV1Schema,
  layoutV2Schema,
  layoutV3Schema,
  layoutV4Schema,
  layoutV5Schema,
]);
export type InteriorModule = z.infer<typeof layoutV3Schema>["modules"][number];
export type CabinetLayout = z.infer<typeof cabinetLayoutSchema>;
export type DrawerAssembly = z.infer<typeof drawerAssemblySchema> | z.infer<typeof drawerAssemblyV5Schema>;
export type DrawerAssemblyV5 = z.infer<typeof drawerAssemblyV5Schema>;
export type SectionDoorLayout =
  | z.infer<typeof layoutV3Schema>
  | z.infer<typeof layoutV4Schema>
  | z.infer<typeof layoutV5Schema>;
export const isSectionDoorLayout = (
  layout: CabinetLayout,
): layout is SectionDoorLayout => layout.layoutVersion === 3 || layout.layoutVersion === 4 || layout.layoutVersion === 5;
export interface InteriorSpace {
  id: string;
  parentModuleId?: string;
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface ResolvedInteriorModule {
  definition: InteriorModule;
  partId: string;
  space: InteriorSpace;
  offset: number;
  x: number;
  y: number;
  width: number;
  height: number;
  materialId: string;
  /** Effective board depth, including support of the actual front perimeter. */
  depth: number;
}
export interface ResolvedCabinetLayout {
  layout: CabinetLayout;
  modules: ResolvedInteriorModule[];
  spaces: InteriorSpace[];
  regions: InteriorSpace[];
  fronts: ResolvedSectionFront[];
  depth: number;
  z: number;
  thickness: number;
  drawers: Array<{
    definition: DrawerAssembly;
    x: number;
    y: number;
    width: number;
    height: number;
    materialId: string;
  }>;
}

/** One constructive calculation used by validation, geometry, SVG, inspector and gestures. */
export function resolveCabinetLayout(
  p: CabinetParams,
  layout: CabinetLayout,
): ResolvedCabinetLayout {
  const metrics = deriveCabinet(cabinetLayoutParams(p, layout)),
    t = p.thickness;
  if (metrics.bodyDepth <= 0)
    throw Error(
      "Brak dodatniej głębokości korpusu po uwzględnieniu frontów i pleców.",
    );
  const spaces = new Map<string, InteriorSpace>([
    [
      "root",
      {
        id: "root",
        x: t,
        y: t,
        width: metrics.innerWidth,
        height: p.height - 2 * t,
      },
    ],
  ]);
  const modules: ResolvedInteriorModule[] = [];
  const regions = [...spaces.values()];
  const ids = new Set<string>(),
    partIds = new Set<string>();
  for (const definition of layout.modules) {
    if (ids.has(definition.id))
      throw new Error("Moduły muszą mieć unikalne identyfikatory.");
    ids.add(definition.id);
    const space = spaces.get(definition.target);
    if (!space)
      throw new Error(
        "Moduł wskazuje nieistniejącą lub już podzieloną przestrzeń. Sprawdź kolejność i zależności modułów.",
      );
    const horizontal = definition.kind === "shelf";
    if (definition.legacyShelfIndex !== undefined && !horizontal)
      throw new Error(
        "Identyfikator dawnej półki nie może należeć do przegrody.",
      );
    const span = horizontal ? space.height : space.width;
    const offset =
      definition.position.mode === "ratio"
        ? definition.position.value * (span - t)
        : definition.position.value;
    if (!Number.isFinite(offset) || offset <= 0 || offset + t >= span)
      throw new Error(
        horizontal
          ? "Półka nie mieści się w wybranej przestrzeni. Zmień jej wysokość lub zwiększ korpus."
          : "Przegroda nie mieści się w wybranej przestrzeni. Zmień jej położenie lub zwiększ korpus.",
      );
    const partId =
      definition.legacyShelfIndex === undefined
        ? `${layout.cabinetId}/interior/${definition.id}`
        : `${layout.cabinetId}/shelf/${definition.legacyShelfIndex}`;
    if (partIds.has(partId))
      throw new Error("Powtórzony identyfikator formatki modułu.");
    partIds.add(partId);
    modules.push({
      definition,
      partId,
      space,
      offset,
      x: space.x + (horizontal ? 0 : offset),
      y: space.y + (horizontal ? offset : 0),
      width: horizontal ? space.width : t,
      height: horizontal ? t : space.height,
      materialId: definition.materialId ?? p.materialId,
      depth: metrics.bodyDepth,
    });
    spaces.delete(space.id);
    if (horizontal) {
      spaces.set(`${definition.id}.below`, {
        ...space,
        id: `${definition.id}.below`,
        parentModuleId: definition.id,
        height: offset,
      });
      spaces.set(`${definition.id}.above`, {
        ...space,
        id: `${definition.id}.above`,
        parentModuleId: definition.id,
        y: space.y + offset + t,
        height: span - offset - t,
      });
    } else {
      spaces.set(`${definition.id}.left`, {
        ...space,
        id: `${definition.id}.left`,
        parentModuleId: definition.id,
        width: offset,
      });
      spaces.set(`${definition.id}.right`, {
        ...space,
        id: `${definition.id}.right`,
        parentModuleId: definition.id,
        x: space.x + offset + t,
        width: span - offset - t,
      });
    }
    regions.push(
      ...[...spaces.values()].filter((s) => s.parentModuleId === definition.id),
    );
  }
  const fronts =
    isSectionDoorLayout(layout)
      ? resolveSectionFronts(
          p,
          layout.cabinetId,
          layout.fronts,
          regions,
          [...spaces.values()],
          p.backThickness + metrics.bodyDepth,
        )
      : [];
  const depth =
    metrics.bodyDepth -
    (isSectionDoorLayout(layout) && layout.fronts.some((f) => f.fit === "inset")
      ? Math.max(
          ...fronts
            .filter((f) => f.definition.fit === "inset")
            .flatMap((f) => f.panels.map((p) => p.thickness)),
        )
      : 0);
  if (depth <= 0)
    throw Error("Brak głębokości wnętrza za frontem wpuszczanym.");
  // Keep the existing recess for open interiors. Only boards framing a front
  // reach the body face; boards crossing an inset opening must stay behind it.
  const epsilon = 1e-6;
  const overlap = (a: number, length: number, b: number, span: number) =>
    Math.min(a + length, b + span) - Math.max(a, b) > epsilon;
  const contains = (start: number, span: number, edge: number) =>
    edge >= start - epsilon && edge <= start + span + epsilon;
  for (const module of modules) {
    const behindInset = fronts.filter(
      (f) =>
        f.definition.fit === "inset" &&
        f.panels.some(
          (p) =>
            overlap(module.x, module.width, p.x, p.width) &&
            overlap(module.y, module.height, p.y, p.height),
        ),
    );
    const supportsFront = fronts.some((f) => {
      const gap = f.definition.fit === "inset" ? f.definition.gap : 0,
        b = f.bounds;
      return (
        (overlap(module.y, module.height, b.y, b.height) &&
          (contains(
            module.x,
            module.width,
            b.x -
              (f.definition.fit === "inset"
                ? (f.definition.gaps?.left ?? gap)
                : 0),
          ) ||
            contains(
              module.x,
              module.width,
              b.x +
                b.width +
                (f.definition.fit === "inset"
                  ? (f.definition.gaps?.right ?? gap)
                  : 0),
            ))) ||
        (overlap(module.x, module.width, b.x, b.width) &&
          (contains(
            module.y,
            module.height,
            b.y -
              (f.definition.fit === "inset"
                ? (f.definition.gaps?.bottom ?? gap)
                : 0),
          ) ||
            contains(
              module.y,
              module.height,
              b.y +
                b.height +
                (f.definition.fit === "inset"
                  ? (f.definition.gaps?.top ?? gap)
                  : 0),
            )))
      );
    });
    module.depth = behindInset.length
      ? Math.min(
          ...behindInset.flatMap((f) =>
            f.panels
              .filter(
                (p) =>
                  overlap(module.x, module.width, p.x, p.width) &&
                  overlap(module.y, module.height, p.y, p.height),
              )
              .map((p) => p.z),
          ),
        ) - p.backThickness
      : supportsFront
        ? metrics.bodyDepth
        : depth;
    if (module.definition.frontSetback !== undefined) {
      module.depth = Math.min(
        module.depth,
        metrics.bodyDepth - module.definition.frontSetback,
      );
      if (module.depth <= 0)
        throw Error("Cofnięcie płyty nie pozostawia dodatniej głębokości.");
    }
  }
  const drawerLayout = layout.layoutVersion === 4 || layout.layoutVersion === 5 ? layout : undefined;
  const drawers = drawerLayout
    ? drawerLayout.drawers.map((definition) => {
        if (
          definition.floorY < t + p.gap ||
          ((!("construction" in definition) || definition.construction === "wooden-box@1") && definition.floorY + definition.height > p.height - t - p.gap) ||
          definition.floorY + definition.frontHeight > p.height - t - p.gap
        )
          throw Error("Szuflada lub jej front nie mieszczą się w wysokości korpusu.");
        return {
          definition,
          x: t + p.gap,
          y: definition.floorY,
          width: metrics.innerWidth - 2 * p.gap,
          height: definition.frontHeight,
          materialId: p.frontMaterialId,
        };
      })
    : [];
  const drawerIds = new Set<string>();
  for (const drawer of drawers) {
    if (ids.has(drawer.definition.id) || drawerIds.has(drawer.definition.id))
      throw new Error("Moduły, fronty i szuflady muszą mieć unikalne identyfikatory.");
    drawerIds.add(drawer.definition.id);
  }
  const orderedDrawers = drawers.slice().sort((a, b) => a.y - b.y);
  for (let i = 1; i < orderedDrawers.length; i++)
    if (orderedDrawers[i - 1].y + orderedDrawers[i - 1].height + p.gap > orderedDrawers[i].y + 1e-6)
      throw new Error("Fronty szuflad nachodzą na siebie. Zostaw szczelinę między frontami.");
  return {
    layout,
    modules,
    spaces: [...spaces.values()],
    regions,
    fronts,
    depth,
    z: p.backThickness,
    thickness: t,
    drawers,
  };
}

/** Total depth includes fronts, as in v1. Only the explicit layout3 opts into this rule. */
export function cabinetLayoutParams(
  p: CabinetParams,
  layout: CabinetLayout,
): CabinetParams {
  return isSectionDoorLayout(layout) &&
    layout.fronts.some((f) => f.fit !== "inset")
    ? {
        ...p,
        depth:
          p.depth +
          p.thickness -
          Math.max(
            ...layout.fronts
              .filter((f) => f.fit !== "inset")
              .flatMap((f) => [
                (f.panelOverrides?.a?.thickness ?? f.thickness ?? p.thickness) + sectionFrontStandOff(f),
                ...(f.kind === "double" || f.mechanism === "fold-up"
                  ? [
                      (f.panelOverrides?.b?.thickness ??
                        f.thickness ??
                        p.thickness) + sectionFrontStandOff(f),
                    ]
                  : []),
              ]),
          ),
        doorCount: 1,
      }
    : p;
}
