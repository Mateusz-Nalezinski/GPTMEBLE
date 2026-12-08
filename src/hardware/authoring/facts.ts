import { known, unknown, type Fact } from "../schema";
import {
  reject,
  type Expression,
  type Unit,
  type HardwareDefinition,
} from "./schema";
type WidenUnit<T> = T extends { status: "unknown" }
  ? Omit<T, "unit"> & { unit?: Unit }
  : T extends unknown
    ? Omit<T, "unit"> & { unit: Unit }
    : never;
export type ParameterFact = WidenUnit<HardwareDefinition["parameters"][string]>;
/** One bounded, dimensional evaluator for authoring v1 and front-system v2. */
export function resolveAuthoringFacts(
  parameters: Record<string, ParameterFact>,
  sourceList: HardwareDefinition["sources"],
  units: Record<string, Unit> = {},
) {
  const values = new Map<
      string,
      { value?: number; unit: Unit; trusted: boolean }
    >(),
    active = new Set<string>();
  const sources = new Map(sourceList.map((s) => [s.id, s]));
  if (sources.size !== sourceList.length)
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
    if (!Object.hasOwn(parameters, key))
      reject("parameters." + key, "REF", "existing parameter");
    active.add(key);
    const f = parameters[key];
    let result: { value?: number; unit: Unit; trusted: boolean } = {
      value: undefined,
      unit: f.unit ?? units[key] ?? "mm",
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
  Object.keys(parameters).forEach(resolve);
  const n = (key: string) =>
    Object.hasOwn(parameters, key) ? resolve(key).value : undefined;
  const fact = (key: string): Fact<number> => {
    if (!Object.hasOwn(parameters, key)) return unknown("Not supplied: " + key);
    const f = parameters[key],
      r = resolve(key);
    if (r.value === undefined)
      return unknown("reason" in f ? f.reason : "Unknown dependency");
    return known(
      r.value,
      "source" in f ? f.source : sourceList[0].id,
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
  return { values, evaluate, resolve, n, fact };
}
