import { z } from "zod";
import { rigidHingeModelSchema } from "./rigid-hinge";
import { localKey, productRef } from "../schema";
export const AUTHORING_LIMITS = {
  bytes: 256000,
  depth: 24,
  nodes: 10000,
  parameters: 128,
  solids: 100,
  definitions: 40,
} as const;
export const unitSchema = z.enum(["mm", "deg", "scalar", "count"]);
export type Unit = z.infer<typeof unitSchema> | "kg" | "kg/m3" | "kg-mm";
export type Expression =
  | number
  | { ref: string }
  | { op: "add" | "sub" | "mul" | "div" | "min" | "max"; args: Expression[] };
export const expressionSchema: z.ZodType<Expression> = z.lazy(() =>
  z.union([
    z.number().finite().min(-100000).max(100000),
    z.strictObject({ ref: localKey }),
    z.strictObject({
      op: z.enum(["add", "sub", "mul", "div", "min", "max"]),
      args: z.array(expressionSchema).min(2).max(8),
    }),
  ]),
);
const fact = z.union([
  z.strictObject({
    status: z.literal("unknown"),
    reason: z.string().min(1).max(500),
    unit: unitSchema.optional(),
  }),
  z.strictObject({
    status: z.literal("conflict"),
    reason: z.string().min(1).max(500),
    sources: z.array(localKey).min(2).max(8),
    unit: unitSchema,
  }),
  z.strictObject({
    status: z.enum(["documented", "measured", "visual", "workshop"]),
    value: z.number().finite().min(-100000).max(100000),
    unit: unitSchema,
    source: localKey,
    note: z.string().max(500).optional(),
  }),
  z.strictObject({
    status: z.literal("derived"),
    expr: expressionSchema,
    unit: unitSchema,
    source: localKey,
    note: z.string().max(500).optional(),
  }),
]);
export const authoringSchema = z.strictObject({
  authoringVersion: z.literal(1),
  product: productRef.extend({ label: z.string().min(1).max(200) }),
  template: z.strictObject({
    id: z.enum(["hinge.cup", "slide.ball", "handle.bar"]),
    version: z.literal(1),
  }),
  units: z.literal("mm"),
  sources: z
    .array(
      z.strictObject({
        id: localKey,
        kind: z.enum([
          "technical-sheet",
          "catalog",
          "product-page",
          "measurement",
          "design",
          "workshop",
        ]),
        title: z.string().min(1).max(250),
        url: z
          .url()
          .max(1000)
          .refine((v) => /^https?:\/\//.test(v), "HTTP(S) source URL")
          .optional(),
        localFile: z.string().max(250).optional(),
        pdfPage: z.number().int().positive().optional(),
        printedPage: z.number().int().nonnegative().optional(),
        sha256: z
          .string()
          .regex(/^[a-f0-9]{64}$/)
          .optional(),
        checkedAt: z.iso.date(),
      }),
    )
    .min(1)
    .max(32),
  parameters: z.record(localKey, fact),
  motion: z.strictObject({
    mode: z.enum(["conceptual", "approximate"]),
    note: z.string().min(1).max(500),
  }),
  fastenings: z
    .array(
      z.strictObject({
        mount: z.enum(["cup", "plate", "fixed", "moving", "handle"]),
        diameter: localKey.optional(),
        length: localKey.optional(),
        headDiameter: localKey.optional(),
        headHeight: localKey.optional(),
        hardwareThickness: localKey.optional(),
        seatingDepth: localKey.optional(),
        pilotDiameter: localKey.optional(),
        pilotDepth: localKey.optional(),
        minimumAnchorage: localKey.optional(),
        product: productRef.optional(),
        lengthConvention: z
          .enum(["under-head", "including-head", "unknown"])
          .default("unknown"),
      }),
    )
    .max(8)
    .default([]),
  geometry: z
    .array(
      z.strictObject({
        id: localKey,
        component: z.enum([
          "cup",
          "plate",
          "arm",
          "fixed",
          "middle",
          "moving",
          "handle",
        ]),
        shape: z.enum(["box", "cylinder", "tube", "cone", "L", "U", "polygon"]),
        size: z.tuple([expressionSchema, expressionSchema, expressionSchema]),
        origin: z.tuple([expressionSchema, expressionSchema, expressionSchema]),
        wall: expressionSchema.optional(),
        points: z
          .array(
            z.tuple([
              z.number().finite().min(-0.5).max(0.5),
              z.number().finite().min(-0.5).max(0.5),
            ]),
          )
          .min(3)
          .max(32)
          .optional(),
        holes: z
          .array(
            z.strictObject({
              center: z.tuple([
                z.number().finite().min(-0.5).max(0.5),
                z.number().finite().min(-0.5).max(0.5),
              ]),
              radius: z.number().positive().max(0.5),
            }),
          )
          .max(8)
          .optional(),
        accuracy: z.literal("visual"),
      }),
    )
    .max(AUTHORING_LIMITS.solids)
    .default([]),
  rigidModel: rigidHingeModelSchema.optional(),
  notes: z.array(z.string().max(500)).max(20).default([]),
});
export type HardwareDefinition = z.infer<typeof authoringSchema>;
export interface AuthoringIssue {
  path: string;
  code: string;
  expected: string;
}
export class AuthoringError extends Error {
  constructor(public issues: AuthoringIssue[]) {
    super(JSON.stringify(issues));
  }
}
export function reject(path: string, code: string, expected: string): never {
  throw new AuthoringError([{ path, code, expected }]);
}
/** Iterative preflight runs BEFORE recursive schema parsing, including object callers. */
export function readAuthoringInput(
  input: unknown,
  maxBytes: number = AUTHORING_LIMITS.bytes,
): unknown {
  let v = input;
  if (typeof v === "string") {
    if (new TextEncoder().encode(v).length > maxBytes)
      reject("", "SIZE", "bounded JSON bytes");
    try {
      v = JSON.parse(
        v.trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i, "$1"),
      );
    } catch {
      reject("", "JSON", "valid JSON");
    }
  }
  const stack = [{ v, path: "", depth: 0 }],
    seen = new Set<object>();
  let nodes = 0;
  while (stack.length) {
    const item = stack.pop()!;
    if (++nodes > AUTHORING_LIMITS.nodes || item.depth > AUTHORING_LIMITS.depth)
      reject(item.path, "LIMIT", "bounded document depth/nodes");
    if (item.v && typeof item.v === "object") {
      if (seen.has(item.v)) reject(item.path, "CYCLE", "acyclic JSON");
      seen.add(item.v);
      for (const [key, val] of Object.entries(item.v)) {
        if (["__proto__", "prototype", "constructor"].includes(key))
          reject(item.path + "." + key, "KEY", "safe own key");
        stack.push({
          v: val,
          path: item.path ? item.path + "." + key : key,
          depth: item.depth + 1,
        });
      }
    }
  }
  if (new TextEncoder().encode(JSON.stringify(v)).length > maxBytes)
    reject("", "SIZE", "bounded JSON bytes");
  return v;
}
export function parseDefinition(input: unknown): HardwareDefinition {
  const result = authoringSchema.safeParse(readAuthoringInput(input));
  if (!result.success)
    throw new AuthoringError(
      result.error.issues.map((i) => ({
        path: i.path.join("."),
        code: i.code,
        expected: i.message,
      })),
    );
  if (Object.keys(result.data.parameters).length > AUTHORING_LIMITS.parameters)
    reject("parameters", "LIMIT", "<=128 parameters");
  return result.data;
}
export const bindingSchema = z.strictObject({
  cabinetId: z.string().min(1).max(80),
  id: localKey,
  product: productRef,
  kind: z.enum(["hinge", "handle", "slide"]),
  partId: z.string().min(1).max(300).optional(),
  sideId: z.string().min(1).max(300).optional(),
  hand: z.enum(["left", "right"]).default("left"),
});
export const hardwareBundleSchema = z.strictObject({
  bundleVersion: z.literal(1),
  definitions: z.array(authoringSchema).max(AUTHORING_LIMITS.definitions),
  bindings: z.array(bindingSchema).max(100),
});
export type HardwareBundle = z.infer<typeof hardwareBundleSchema>;
