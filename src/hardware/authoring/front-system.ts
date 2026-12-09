import {
  parseFrontSystem,
  type FrontSystemDefinition,
} from "./front-system-schema";
import { resolveAuthoringFacts, type ParameterFact } from "./facts";
import {
  compileDefinition,
  canonicalDefinition,
  productIdentity,
} from "./compiler";
import { reject, readAuthoringInput } from "./schema";
export const FRONT_CONTEXT = {
  width: 600,
  height: 720,
  depth: 550,
  frontThickness: 18,
  massKg: 1,
  powerFactor: 720,
  pAWidth: 594,
  pAHeight: 354,
  pAThickness: 18,
  pBWidth: 594,
  pBHeight: 354,
  pBThickness: 18,
} as const;
export type FrontContext = Record<keyof typeof FRONT_CONTEXT, number | null>;
const contextSource = {
  id: "engine-front-dimensions",
  kind: "measurement" as const,
  title: "Actual resolved board dimensions / explicit user mass",
  checkedAt: "2026-12-08",
};
export function compileFrontSystem(
  input: unknown,
  context: FrontContext = { ...FRONT_CONTEXT },
) {
  const definition = parseFrontSystem(input);
  if (
    definition.sources.some((s) => s.id === contextSource.id) ||
    Object.keys(definition.parameters).some((k) => k in FRONT_CONTEXT)
  )
    reject("parameters", "RESERVED", "context dimensions cannot be redefined");
  const parameters: Record<string, ParameterFact> = {
    ...definition.parameters,
  };
  for (const [key, value] of Object.entries(context))
    parameters[key] =
      value === null
        ? {
            status: "unknown",
            reason: "Actual front mass is not supplied",
            unit: key === "massKg" ? "kg" : "kg-mm",
          }
        : {
            status: "measured",
            value,
            source: contextSource.id,
            unit:
              key === "massKg" ? "kg" : key === "powerFactor" ? "kg-mm" : "mm",
          };
  const facts = resolveAuthoringFacts(parameters, [
    ...definition.sources,
    contextSource,
  ]);
  for (const range of definition.compatibility.ranges) {
    if (!range.min && !range.max)
      reject("compatibility.ranges", "RANGE", "at least one bound");
    const expected =
      range.field === "massKg"
        ? "kg"
        : range.field === "powerFactor"
          ? "kg-mm"
          : "mm";
    for (const key of [range.min, range.max].filter(
      (k): k is string => k !== undefined,
    ))
      if (facts.resolve(key).unit !== expected)
        reject("compatibility.ranges", "UNIT", expected);
    const a = range.min ? facts.n(range.min) : undefined,
      b = range.max ? facts.n(range.max) : undefined;
    if (a !== undefined && b !== undefined && a > b)
      reject("compatibility.ranges", "RANGE", "min <= max");
  }
  for (const c of definition.components)
    if (facts.resolve(c.quantity).unit !== "count")
      reject("components." + c.id, "UNIT", "count");
  const unique = (items: { id: string }[], path: string) => {
    if (new Set(items.map((i) => i.id)).size !== items.length)
      reject(path, "DUPLICATE", "unique IDs");
  };
  unique(definition.components, "components");
  unique(definition.mechanics.joints, "joints");
  unique(definition.geometry, "geometry");
  unique(definition.operations, "operations");
  const nodes = new Map(definition.mechanics.joints.map((j) => [j.id, j]));
  if (
    new Set(
      definition.mechanics.joints.filter((j) => j.panel).map((j) => j.panel),
    ).size !== definition.mechanics.joints.filter((j) => j.panel).length
  )
    reject("joints", "PANEL", "one driving joint per panel");
  for (const joint of nodes.values()) {
    const active = new Set<string>();
    let node: typeof joint | undefined = joint;
    while (node) {
      if (active.has(node.id) || active.size > 12)
        reject("joints", "CYCLE", "acyclic bounded graph");
      active.add(node.id);
      if (node.parent && !nodes.has(node.parent))
        reject("joints", "PARENT", "existing parent");
      node = node.parent ? nodes.get(node.parent) : undefined;
    }
    if (
      (joint.kind === "prismatic" && joint.axis !== "z") ||
      (joint.kind === "revolute" && joint.axis === "z")
    )
      reject("joints.axis", "TEMPLATE", "revolute X/Y or prismatic Z");
    if (
      facts.resolve(joint.angle).unit !==
      (joint.kind === "prismatic" ? "mm" : "deg")
    )
      reject("joints", "UNIT", "deg");
    const angle = facts.n(joint.angle);
    if (
      angle !== undefined &&
      (angle <= 0 || angle > (joint.kind === "prismatic" ? 2000 : 180))
    )
      reject("joints", "ANGLE", "0 < angle <=180");
  }
  for (const a of [
    ...definition.geometry.map((g) => g.anchor),
    ...definition.operations.map((o) => o.anchor),
    ...definition.mechanics.joints.map((j) => j.pivot),
  ])
    for (const e of a.uvn) {
      const r = facts.evaluate(e);
      if (!["mm", "scalar"].includes(r.unit)) reject("anchor", "UNIT", "mm");
    }
  for (const g of definition.geometry)
    if (g.motion && !nodes.has(g.motion))
      reject("geometry.motion", "REF", "existing joint");
  for (const g of definition.geometry)
    for (const e of g.size) {
      const r = facts.evaluate(e);
      if (
        !["mm", "scalar"].includes(r.unit) ||
        r.value === undefined ||
        r.value <= 0
      )
        reject("geometry", "SIZE", "resolved positive mm visual size");
    }
  for (const g of definition.geometry)
    if (
      g.wall !== undefined &&
      g.wall >= Math.min(...g.size.map((e) => facts.evaluate(e).value!)) / 2
    )
      reject("geometry.wall", "WALL", "wall less than half minimum size");
  for (const op of definition.operations) {
    const n = facts.evaluate(op.anchor.uvn[2]);
    if (n.value !== 0)
      reject("operations.anchor", "SURFACE", "entry on actual face, N=0");
    const source = definition.sources.find((s) => s.id === op.source);
    if (
      !source ||
      !["technical-sheet", "catalog", "workshop", "measurement"].includes(
        source.kind,
      )
    )
      reject(
        "operations",
        "AUTHORITY",
        "technical/workshop/measurement source",
      );
    for (const ref of [
      op.diameter,
      op.depth,
      ...(op.fastener
        ? Object.entries(op.fastener).flatMap(([k, v]) =>
            typeof v === "string" && k !== "lengthConvention" ? [v] : [],
          )
        : []),
    ])
      if (facts.resolve(ref).unit !== "mm") reject("operations", "UNIT", "mm");
  }
  for (const op of definition.operations)
    if (op.fastener) {
      const f = op.fastener,
        d = facts.n(f.diameter),
        head = facts.n(f.headDiameter),
        len = facts.n(f.length),
        hh = facts.n(f.headHeight),
        stack = facts.n(f.hardwareThickness);
      if (
        [d, head, len, hh].some((n) => n !== undefined && n <= 0) ||
        (stack !== undefined && stack < 0) ||
        (head !== undefined && d !== undefined && head < d) ||
        (f.lengthConvention === "including-head" &&
          len !== undefined &&
          hh !== undefined &&
          len <= hh)
      )
        reject(
          "operations.fastener",
          "SIZE",
          "positive shaft/head/length and nonnegative stack",
        );
    }
  const rowValues = (definition.hingeRows ?? [])
    .map((r) => facts.n(r.overlay))
    .filter((n) => n !== undefined);
  if (new Set(rowValues).size !== rowValues.length)
    reject("hingeRows", "CONFLICT", "unique overlay rows");
  for (const row of definition.hingeRows ?? [])
    for (const ref of [row.overlay, row.k])
      if (facts.resolve(ref).unit !== "mm") reject("hingeRows", "UNIT", "mm");
  if (
    definition.compatibility.minimumGap &&
    facts.resolve(definition.compatibility.minimumGap).unit !== "mm"
  )
    reject("compatibility.minimumGap", "UNIT", "mm");
  if (definition.hinge) {
    if (
      definition.hinge.template.id !== "hinge.cup" ||
      !definition.compatibility.mechanisms.every((m) => m === "swing")
    )
      reject("hinge", "TEMPLATE", "cup hinge only for swing");
    compileDefinition(definition.hinge);
  }
  return { definition, facts };
}
const KEY = "gptmeble.front-systems.v2";
export function localFrontSystems(storage: Storage): FrontSystemDefinition[] {
  const raw = readAuthoringInput(storage.getItem(KEY) ?? "[]", 2000000);
  if (!Array.isArray(raw) || raw.length > 40)
    reject("library", "LIMIT", "<=40 definitions");
  return raw.map((d) => compileFrontSystem(d).definition);
}
export function acceptFrontSystem(input: unknown, storage: Storage) {
  const { definition } = compileFrontSystem(input),
    all = localFrontSystems(storage),
    key = productIdentity(definition.product),
    previous = all.find((d) => productIdentity(d.product) === key);
  if (
    previous &&
    canonicalDefinition(previous) !== canonicalDefinition(definition)
  )
    reject("product.version", "CONFLICT", "new version for changed content");
  if (!previous) all.push(definition);
  if (all.length > 40) reject("library", "LIMIT", "<=40 definitions");
  const text = JSON.stringify(all);
  if (new TextEncoder().encode(text).length > 2000000)
    reject("library", "SIZE", "<=2 MiB");
  storage.setItem(KEY, text);
  return definition;
}
