import { z } from "zod";
import { productSchema, unknown, known, type Fact } from "../schema";
import {
  parseDefinition,
  AuthoringError,
  reject,
  type HardwareDefinition,
  type Expression,
  type Unit,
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
    values = new Map<
      string,
      { value?: number; unit: Unit; trusted: boolean }
    >(),
    active = new Set<string>();
  const sources = new Map(definition.sources.map((s) => [s.id, s]));
  if (sources.size !== definition.sources.length)
    reject("sources", "DUPLICATE", "unique source ids");
  const evaluate = (
    expr: Expression,
    depth = 0,
  ): { value?: number; unit: Unit; trusted: boolean } => {
    if (depth > 16) reject("parameters", "DEPTH", "expression depth <=16");
    if (typeof expr === "number")
      return { value: expr, unit: "scalar", trusted: true };
    if ("ref" in expr) return resolve(expr.ref);
    const args = expr.args.map((a) => evaluate(a, depth + 1)),
      [a, b] = args;
    let unit = a.unit;
    if (expr.op === "mul") {
      if (args.filter((a) => a.unit !== "scalar").length > 1)
        reject("parameters", "UNIT", "multiplication by scalars only");
      unit = args.find((a) => a.unit !== "scalar")?.unit ?? "scalar";
    } else if (expr.op === "div") {
      if (args.length !== 2)
        reject("parameters", "ARITY", "division has two operands");
      if (b.value === 0) reject("parameters", "DIV_ZERO", "nonzero divisor");
      if (b.unit !== "scalar" && b.unit !== a.unit)
        reject("parameters", "UNIT", "compatible quotient");
      unit = b.unit === a.unit ? "scalar" : a.unit;
    } else if (args.some((x) => x.unit !== unit))
      reject("parameters", "UNIT", "matching units");
    let value: number | undefined;
    if (args.every((x) => x.value !== undefined)) {
      const ns = args.map((x) => x.value!);
      value =
        expr.op === "add"
          ? ns.reduce((s, n) => s + n)
          : expr.op === "sub"
            ? ns.slice(1).reduce((s, n) => s - n, ns[0])
            : expr.op === "mul"
              ? ns.reduce((s, n) => s * n, 1)
              : expr.op === "div"
                ? ns[0] / ns[1]
                : expr.op === "min"
                  ? Math.min(...ns)
                  : Math.max(...ns);
      if (!Number.isFinite(value) || Math.abs(value) > 100000)
        reject("parameters", "FINITE", "finite result <=100000");
    }
    return { value, unit, trusted: args.every((x) => x.trusted) };
  };
  const resolve = (
    key: string,
  ): { value?: number; unit: Unit; trusted: boolean } => {
    if (values.has(key)) return values.get(key)!;
    if (active.has(key))
      reject("parameters." + key, "CYCLE", "acyclic parameter references");
    if (!Object.hasOwn(definition.parameters, key))
      reject("parameters." + key, "REF", "existing parameter");
    active.add(key);
    const f = definition.parameters[key];
    let result: { value?: number; unit: Unit; trusted: boolean } = {
      value: undefined,
      unit:
        f.unit ??
        (templateParameters[definition.template.id] as Record<string, Unit>)[
          key
        ] ??
        "mm",
      trusted: false,
    };
    if (f.status !== "unknown" && f.status !== "conflict") {
      if (!sources.has(f.source))
        reject("parameters." + key + ".source", "SOURCE", "existing source");
      const kind = sources.get(f.source)!.kind;
      if (
        f.status === "documented" &&
        !["technical-sheet", "catalog", "product-page"].includes(kind)
      )
        reject(
          "parameters." + key,
          "AUTHORITY",
          "manufacturer source for documented fact",
        );
      if (f.status === "measured" && kind !== "measurement")
        reject("parameters." + key, "AUTHORITY", "measurement evidence");
      if (f.status === "workshop" && kind !== "workshop")
        reject("parameters." + key, "AUTHORITY", "workshop evidence");
      const v =
        f.status === "derived"
          ? evaluate(f.expr)
          : { value: f.value, unit: f.unit, trusted: f.status !== "visual" };
      if (v.unit !== f.unit)
        reject(
          "parameters." + key,
          "UNIT",
          "expression unit equals declared unit",
        );
      result = { ...v, trusted: v.trusted && kind !== "design" };
    } else if (
      f.status === "conflict" &&
      f.sources.some((s) => !sources.has(s))
    )
      reject("parameters." + key, "SOURCE", "existing conflict sources");
    values.set(key, result);
    active.delete(key);
    return result;
  };
  Object.keys(definition.parameters).forEach(resolve);
  const n = (key: string) =>
    Object.hasOwn(definition.parameters, key) ? resolve(key).value : undefined;
  const fact = (key: string): Fact<number> => {
    if (!Object.hasOwn(definition.parameters, key))
      return unknown("Not supplied: " + key);
    const f = definition.parameters[key],
      r = resolve(key);
    if (r.value === undefined)
      return unknown("reason" in f ? f.reason : "Unknown dependency");
    return known(
      r.value,
      "source" in f ? f.source : definition.sources[0].id,
      f.status,
      !r.trusted
        ? "approximate"
        : f.status === "derived"
          ? "derived"
          : f.status === "measured"
            ? "measured"
            : f.status === "workshop"
              ? "derived"
              : "documented",
    );
  };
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
export function canonicalDefinition(d: HardwareDefinition) {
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
