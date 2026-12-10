import { resolveAuthoringFacts } from "./facts";
import { validateFourBar } from "./rigid-hinge";
import { hingeStandOff } from "./stand-off";
import { z } from "zod";
import { productSchema, known, unknown } from "../schema";
import {
  parseDefinition,
  AuthoringError,
  reject,
  type HardwareDefinition,
  type Expression,
} from "./schema";
export const templateParameters = {
  "hinge.cup": {
    cupDiameter: "mm",
    cupDepth: "mm",
    cupPitch: "mm",
    cupScrewOffset: "mm",
    plateHeight: "mm",
    plateSetback: "mm",
    platePitch: "mm",
    overlay: "mm",
    k: "mm",
    frontMin: "mm",
    frontMax: "mm",
    openingAngle: "deg",
  },
  "slide.ball": {
    length: "mm",
    width: "mm",
    height: "mm",
    segments: "count",
    sideClearance: "mm",
    extensionLoss: "mm",
  },
  "handle.bar": { length: "mm", width: "mm", height: "mm", pitch: "mm" },
} as const;
function compileUncached(input: unknown) {
  const definition = parseDefinition(input),
    { values, evaluate, resolve, n, fact } = resolveAuthoringFacts(
      definition.parameters,
      definition.sources,
      templateParameters[definition.template.id],
    );
  for (const [key, unit] of Object.entries(
    templateParameters[definition.template.id],
  ))
    if (Object.hasOwn(definition.parameters, key) && resolve(key).unit !== unit)
      reject("parameters." + key, "UNIT", unit);
  for (const f of definition.fastenings)
    for (const [key, ref] of Object.entries(f))
      if (
        typeof ref === "string" &&
        !["mount", "lengthConvention"].includes(key)
      ) {
        if (resolve(ref).unit !== "mm")
          reject("fastenings." + key, "UNIT", "mm");
      }
  for (const f of definition.fastenings) {
    const positive = [
      f.diameter,
      f.length,
      f.headDiameter,
      f.headHeight,
      f.pilotDiameter,
      f.pilotDepth,
    ];
    const nonnegative = [f.hardwareThickness, f.seatingDepth, f.minimumAnchorage];
    const resolved = (key?: string) => (key ? n(key) : undefined);
    const dia = resolved(f.diameter),
      head = resolved(f.headDiameter),
      len = resolved(f.length),
      hh = resolved(f.headHeight);
    if (
      positive.some((key) => (resolved(key) ?? 1) <= 0) ||
      nonnegative.some((key) => (resolved(key) ?? 0) < 0) ||
      (dia !== undefined && head !== undefined && head < dia) ||
      (f.lengthConvention === "including-head" &&
        len !== undefined &&
        hh !== undefined &&
        len <= hh)
    )
      reject(
        "fastenings." + f.mount,
        "SIZE",
        "positive screw and pilot dimensions, nonnegative seating and stack",
      );
  }
  for (const g of definition.geometry) {
    for (const x of [
      ...g.size,
      ...g.origin,
      ...(g.wall === undefined ? [] : [g.wall]),
    ]) {
      const value = evaluate(x);
      if (value.value === undefined || !["mm", "scalar"].includes(value.unit))
        reject(
          "geometry." + g.id,
          "UNIT",
          "resolved mm/scalar visual coordinates",
        );
    }
    if (g.wall !== undefined) {
      const wall = evaluate(g.wall).value!;
      if (
        wall <= 0 ||
        wall >= Math.min(...g.size.map((e) => evaluate(e).value!)) / 2
      )
        reject(
          "geometry." + g.id,
          "WALL",
          "positive wall less than half minimum size",
        );
    }
    if (g.holes?.length && g.shape !== "polygon")
      reject("geometry." + g.id, "HOLES", "holes only on polygon");
    if (
      g.holes?.some((h) => h.center.some((x) => Math.abs(x) + h.radius > 0.5))
    )
      reject(
        "geometry." + g.id,
        "HOLES",
        "holes within normalized outline bounds",
      );
    if (g.shape === "polygon" && !g.points)
      reject("geometry." + g.id, "POINTS", "polygon points");
    if (g.size.some((x) => (evaluate(x).value ?? 0) <= 0))
      reject("geometry." + g.id, "SIZE", "positive resolved visual dimensions");
  }
  if (
    new Set(definition.geometry.map((g) => g.id)).size !==
    definition.geometry.length
  )
    reject("geometry", "DUPLICATE", "unique solid ids");
  if (
    new Set(definition.fastenings.map((f) => f.mount)).size !==
    definition.fastenings.length
  )
    reject(
      "fastenings",
      "DUPLICATE",
      "one fastening definition per mount role",
    );
  const u = () => unknown("Not supplied in authoring definition");
  const dims = {
    length: fact("length"),
    width: fact("width"),
    height: fact("height"),
  };
  const family = definition.template.id;
  const product = productSchema.parse({
    schemaVersion: 1,
    ...definition.product,
    generatorVersion: 1,
    family,
    variant: { finish: u(), handedness: u() },
    dimensions: {
      nominal: dims,
      drawing: dims,
      measured: { length: u(), width: u(), height: u() },
    },
    frame: "RH-mm:X-width,Y-up,Z-front;origin-mount",
    boardThicknessScope:
      family === "hinge.cup"
        ? "front"
        : family === "slide.ball"
          ? "side"
          : "none",
    boardThickness:
      n("frontMin") !== undefined && n("frontMax") !== undefined
        ? known(
            { min: n("frontMin")!, max: n("frontMax")! },
            definition.sources[0].id,
          )
        : u(),
    minimumGap: u(),
    load: u(),
    fastenings: definition.fastenings.map((f) => ({
      role: f.mount,
      quantity: u(),
      kind: family === "handle.bar" ? "machine-screw" : "wood-screw",
      diameter: f.diameter ? fact(f.diameter) : u(),
      length: f.length ? fact(f.length) : u(),
      headDiameter: f.headDiameter ? fact(f.headDiameter) : u(),
      thread: u(),
      product: f.product ? known(f.product, definition.sources[0].id) : u(),
      included: u(),
    })),
    notes: definition.notes,
    profile:
      family === "hinge.cup"
        ? {
            cupDiameter: fact("cupDiameter"),
            cupDepth: fact("cupDepth"),
            cupPitch: fact("cupPitch"),
            cupScrewOffset: fact("cupScrewOffset"),
            plateHeight: fact("plateHeight"),
            plateSetback: fact("plateSetback"),
            platePitch: fact("platePitch"),
            plateLayout: "cross",
            cupPilotDiameter: fact("cupPilotDiameter"),
            platePilotDiameter: fact("platePilotDiameter"),
            overlayTable:
              n("overlay") !== undefined && n("k") !== undefined
                ? known(
                    [{ overlay: n("overlay")!, k: fact("k") }],
                    definition.sources[0].id,
                  )
                : u(),
            maxAngle: fact("openingAngle"),
            linkage: u(),
          }
        : family === "slide.ball"
          ? {
              segments: fact("segments"),
              sideClearance: fact("sideClearance"),
              clearanceTolerance: u(),
              extensionLoss: fact("extensionLoss"),
              rearClearance: u(),
              maxWidthToLength: u(),
              fixedHoleOffsets: u(),
              movingHoleOffsets: u(),
            }
          : {
              pitch: fact("pitch"),
              holeDiameter: fact("holeDiameter"),
              threadEngagement: u(),
            },
  });
  hingeStandOff(definition);
  const model = definition.rigidModel;
  if (model) {
    if (family !== "hinge.cup" || definition.geometry.length)
      reject("rigidModel", "TEMPLATE", "hinge.cup with replacement solids only");
    if (!definition.sources.some((s) => s.id === model.source))
      reject("rigidModel.source", "SOURCE", "existing source");
    if (new Set(model.solids.map((g) => g.id)).size !== model.solids.length ||
        !model.solids.some((g) => g.member === "cup") ||
        !model.solids.some((g) => g.member === "plate"))
      reject("rigidModel.solids", "COMPONENTS", "unique IDs and cup/plate");
    for (const g of model.solids) {
      if ((g.shape === "polygon" && !g.points) ||
          (g.holes?.length && g.shape !== "polygon") ||
          g.holes?.some((h) => h.center.some((v) => Math.abs(v)+h.radius>0.5)) ||
          (g.wall !== undefined && g.wall >= Math.min(...g.size)/2) ||
          (!model.linkage && (g.member === "link-a" || g.member === "link-b")))
        reject("rigidModel.solids." + g.id, "GEOMETRY", "valid contour, wall and moving member");
    }
    if (model.linkage) {
      const source = definition.sources.find((s) => s.id === model.linkage!.source);
      if (!source || !["technical-sheet","catalog","measurement","workshop"].includes(source.kind))
        reject("rigidModel.linkage.source", "SOURCE", "technical or measured/workshop evidence");
      if (!model.solids.some((g) => g.member === "link-a") ||
          !model.solids.some((g) => g.member === "link-b"))
        reject("rigidModel.solids", "LINKS", "both rigid arms");
      try {
        validateFourBar(model.linkage);
      } catch {
        reject("rigidModel.linkage", "KINEMATICS", "nonsingular reachable path");
      }
    }
  }
  const missing = Object.entries(templateParameters[family])
    .filter(([key]) => n(key) === undefined)
    .map(([key]) => key);
  const readiness = {
    visual: true,
    placement: missing.length === 0,
    motion: family === "handle.bar" ? "none" : definition.motion.mode,
    machining: false,
    fastening: false,
    production: false,
  };
  return {
    definition,
    product,
    values: {
      get: (key: string) => {
        const v = values.get(key);
        return v ? { ...v } : undefined;
      },
    },
    n,
    fact,
    evaluate: (e: Expression) => ({ ...evaluate(e) }),
    missing,
    readiness,
  };
}
export type CompiledHardware = ReturnType<typeof compileUncached>;
/** Canonical full content is the collision-free identity. Hash is display-only, never an overwrite key. */
export function canonicalDefinition(d: unknown) {
  return JSON.stringify(sort(d));
}
function sort(v: unknown): unknown {
  return Array.isArray(v)
    ? v.map(sort)
    : v && typeof v === "object"
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, sort((v as Record<string, unknown>)[k])]),
        )
      : v;
}
export function fingerprint(d: HardwareDefinition) {
  const s = canonicalDefinition(d);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++)
    h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return "fnv1a32:" + (h >>> 0).toString(16).padStart(8, "0");
}
export function definitionSchema() {
  return z.toJSONSchema(authoringSchema, { io: "input" });
}
import { authoringSchema } from "./schema";
export const productIdentity = (p: {
  manufacturer: string;
  sku: string;
  version: number;
}) => `${p.manufacturer}/${p.sku}@${p.version}`;

const compiledCache = new Map<string, CompiledHardware>();
export function compileDefinition(input: unknown): CompiledHardware {
  try {
    const definition = parseDefinition(input),
      canonical = canonicalDefinition(definition),
      cached = compiledCache.get(canonical);
    if (cached) return cached;
    const compiled = compileUncached(definition);
    const freeze = (v: unknown) => {
      if (v && typeof v === "object") {
        Object.values(v).forEach(freeze);
        Object.freeze(v);
      }
    };
    freeze(compiled.definition);
    freeze(compiled.product);
    freeze(compiled.readiness);
    if (compiledCache.size >= 40)
      compiledCache.delete(compiledCache.keys().next().value!);
    Object.freeze(compiled.values);
    Object.freeze(compiled);
    compiledCache.set(canonical, compiled);
    return compiled;
  } catch (e) {
    if (e instanceof z.ZodError)
      throw new AuthoringError(
        e.issues.map((i) => ({
          path: i.path.join("."),
          code: i.code,
          expected: i.message,
        })),
      );
    throw e;
  }
}
