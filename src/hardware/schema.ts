import { z } from "zod";
import { validFrame } from "./math";
export const familyIds = [
  "hinge.cup",
  "slide.ball",
  "slide.undermount",
  "handle.bar",
  "knob",
  "fastener.screw",
  "fastener.confirmat",
  "joint.dowel",
  "joint.cam",
  "support.shelf",
  "leg.adjustable",
  "hanger",
  "push",
] as const;
export const id = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$/);
export const localKey = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$/);
export const finite = z.number().finite().min(-100000).max(100000);
export const positive = z.number().finite().positive().max(100000);
export const vec = z.tuple([finite, finite, finite]);
export type Vec = z.infer<typeof vec>;
export const evidenceSchema = z.strictObject({
  id,
  title: z.string().min(1).max(250),
  kind: z.enum([
    "catalog",
    "technical-sheet",
    "product-page",
    "design",
    "measurement",
  ]),
  url: z.url().max(1000),
  pdfPage: z.number().int().positive().optional(),
  printedPage: z.number().int().nonnegative().optional(),
  sha256: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .optional(),
  checkedAt: z.iso.date(),
});
export function fact<T extends z.ZodType>(value: T) {
  return z.discriminatedUnion("state", [
    z.strictObject({
      state: z.literal("known"),
      value,
      verification: z.enum([
        "documented",
        "cross-checked",
        "measured",
        "derived",
        "approximate",
      ]),
      sources: z.array(id).min(1).max(10),
      note: z.string().max(500),
    }),
    z.strictObject({
      state: z.literal("unknown"),
      reason: z.string().min(1).max(500),
      sources: z.array(id).max(10),
    }),
  ]);
}
export const numberFact = fact(positive),
  offsetFact = fact(z.number().finite().nonnegative().max(100000)),
  textFact = fact(z.string().min(1).max(500));
export const range = z
  .strictObject({ min: positive, max: positive })
  .refine((v) => v.min <= v.max, "Nieprawidłowy zakres.");
const dimensions = z.strictObject({
  length: numberFact,
  width: numberFact,
  height: numberFact,
});
export const productRef = z.strictObject({
  manufacturer: id,
  sku: id,
  version: z.number().int().positive(),
});
const base = {
  schemaVersion: z.literal(1),
  manufacturer: id,
  sku: id,
  version: z.number().int().positive(),
  label: z.string().min(1).max(200),
  generatorVersion: z.literal(1),
  variant: z.strictObject({
    finish: textFact,
    handedness: fact(z.enum(["left", "right", "universal", "pair"])),
  }),
  dimensions: z.strictObject({
    nominal: dimensions,
    drawing: dimensions,
    measured: dimensions,
  }),
  frame: z.literal("RH-mm:X-width,Y-up,Z-front;origin-mount"),
  boardThicknessScope: z.enum(["front", "side", "none", "unknown"]),
  boardThickness: fact(range),
  minimumGap: offsetFact,
  load: fact(
    z.strictObject({
      kg: positive,
      basis: fact(z.enum(["piece", "pair", "assembly"])),
      conditions: textFact,
    }),
  ),
  fastenings: z
    .array(
      z.strictObject({
        role: id,
        quantity: fact(z.number().int().positive().max(100)),
        kind: z.enum(["wood-screw", "machine-screw", "confirmat", "unknown"]),
        diameter: numberFact,
        length: numberFact,
        thread: textFact,
        headDiameter: numberFact,
        product: fact(productRef),
        included: fact(z.boolean()),
      }),
    )
    .max(10),
  notes: z.array(z.string().max(500)).max(20),
};
const hinge = z.strictObject({
  ...base,
  family: z.literal("hinge.cup"),
  profile: z.strictObject({
    cupDiameter: numberFact,
    cupDepth: numberFact,
    cupPitch: numberFact,
    cupScrewOffset: offsetFact,
    plateHeight: offsetFact,
    plateSetback: offsetFact,
    platePitch: numberFact,
    plateLayout: z.enum(["inline", "cross"]).optional(),
    cupPilotDiameter: numberFact.optional(),
    platePilotDiameter: numberFact.optional(),
    overlayTable: fact(
      z
        .array(z.strictObject({ overlay: finite, k: offsetFact }))
        .min(1)
        .max(50),
    ),
    maxAngle: numberFact,
    linkage: textFact,
  }),
});
const slide = z.strictObject({
  ...base,
  family: z.literal("slide.ball"),
  profile: z.strictObject({
    segments: fact(z.union([z.literal(2), z.literal(3)])),
    sideClearance: numberFact,
    clearanceTolerance: offsetFact,
    extensionLoss: offsetFact,
    rearClearance: offsetFact,
    maxWidthToLength: fact(z.boolean()),
    fixedHoleOffsets: fact(
      z.array(z.number().finite().nonnegative().max(100000)).min(1).max(20),
    ),
    movingHoleOffsets: fact(
      z.array(z.number().finite().nonnegative().max(100000)).min(1).max(20),
    ),
  }),
});
const handle = z.strictObject({
  ...base,
  family: z.literal("handle.bar"),
  profile: z.strictObject({
    pitch: numberFact,
    holeDiameter: numberFact,
    threadEngagement: numberFact,
  }),
});
const fastenerProfile = z.strictObject({
  diameter: numberFact,
  length: numberFact,
  headDiameter: numberFact,
  headHeight: numberFact,
  thread: textFact,
  pilotDiameter: numberFact,
  pilotDepth: numberFact,
  countersinkAngle: numberFact,
});
const screw = z.strictObject({
  ...base,
  family: z.literal("fastener.screw"),
  profile: fastenerProfile,
});
const confirmat = z.strictObject({
  ...base,
  family: z.literal("fastener.confirmat"),
  profile: fastenerProfile,
});
/** Shared canonical definitions for the explicit catalogue-v2 adapter. */
export const productFieldsV1 = base;
export const profileSchemasV1 = {
  "hinge.cup": hinge.shape.profile,
  "slide.ball": slide.shape.profile,
  "handle.bar": handle.shape.profile,
  "fastener.screw": screw.shape.profile,
  "fastener.confirmat": confirmat.shape.profile,
} as const;
export const productSchema = z
  .discriminatedUnion("family", [hinge, slide, handle, screw, confirmat])
  .superRefine((p, ctx) => {
    const issue = (message: string) =>
      ctx.addIssue({ code: "custom", message });
    if (p.family === "hinge.cup") {
      const angle = valueOf(p.profile.maxAngle);
      if (angle !== undefined && angle > 180)
        issue("Kąt zawiasu poza zakresem generatora 0..180.");
      const rows = valueOf(p.profile.overlayTable);
      if (rows && new Set(rows.map((r) => r.overlay)).size !== rows.length)
        issue("Powtórzone nałożenie w tabeli.");
    }
    if (p.family === "slide.ball") {
      const len = valueOf(p.dimensions.nominal.length),
        loss = valueOf(p.profile.extensionLoss);
      if (len !== undefined && loss !== undefined && loss >= len)
        issue("Strata wysuwu nie może przekraczać długości.");
      for (const f of [
        p.profile.fixedHoleOffsets,
        p.profile.movingHoleOffsets,
      ]) {
        const xs = valueOf(f);
        if (
          xs &&
          (new Set(xs).size !== xs.length ||
            (len !== undefined && xs.some((x) => x > len)))
        )
          issue("Nieprawidłowe położenia otworów prowadnicy.");
      }
    }
    if (p.family === "handle.bar") {
      const len = valueOf(p.dimensions.drawing.length),
        pitch = valueOf(p.profile.pitch);
      if (len !== undefined && pitch !== undefined && pitch > len)
        issue("Rozstaw poza gabarytem uchwytu.");
    }
  });
export type Product = z.infer<typeof productSchema>;
export type Fact<T> =
  | {
      state: "known";
      value: T;
      verification:
        "documented" | "cross-checked" | "measured" | "derived" | "approximate";
      sources: string[];
      note: string;
    }
  | { state: "unknown"; reason: string; sources: string[] };
export const known = <T>(
  value: T,
  source: string,
  note = "",
  verification:
    | "documented"
    | "cross-checked"
    | "measured"
    | "derived"
    | "approximate" = "documented",
): Fact<T> => ({
  state: "known",
  value,
  verification,
  sources: [source],
  note,
});
export const unknown = (
  reason = "Brak potwierdzenia w źródłach.",
  sources: string[] = [],
): Fact<never> => ({ state: "unknown", reason, sources });
export function valueOf<T>(f: Fact<T>): T | undefined {
  return f.state === "known" ? f.value : undefined;
}
export const librarySchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    version: id,
    sources: z.array(evidenceSchema).max(100),
    products: z.array(productSchema).max(500),
  })
  .superRefine((lib, ctx) => {
    const sourceIds = new Set(lib.sources.map((s) => s.id)),
      keys = lib.products.map((p) => `${p.manufacturer}/${p.sku}@${p.version}`);
    if (
      sourceIds.size !== lib.sources.length ||
      new Set(keys).size !== keys.length
    )
      ctx.addIssue({
        code: "custom",
        message: "Powtórzone źródło lub produkt+wersja.",
      });
    function walk(v: unknown) {
      if (!v || typeof v !== "object") return;
      if ("state" in v && "sources" in v) {
        const f = v as Fact<unknown>;
        if (f.sources.some((s) => !sourceIds.has(s)))
          ctx.addIssue({
            code: "custom",
            message: "Nieznane źródło parametru.",
          });
      }
      Object.values(v).forEach(walk);
    }
    lib.products.forEach(walk);
  });
const common = { id: localKey, product: productRef, sectionId: id };
export const intentSchema = z.discriminatedUnion("kind", [
  z.strictObject({
    ...common,
    kind: z.literal("hinge"),
    doorId: id,
    sideId: id,
    mounts: z
      .array(z.strictObject({ key: localKey, y: positive }))
      .min(1)
      .max(10),
    overlay: positive.optional(),
    k: offsetFact.optional(),
    hand: z.enum(["left", "right"]),
  }),
  z.strictObject({
    ...common,
    kind: z.literal("handle"),
    partId: id,
    center: z.tuple([positive, positive]),
    orientation: z.enum(["horizontal", "vertical"]),
  }),
  z.strictObject({
    ...common,
    kind: z.literal("slide"),
    leftId: id,
    rightId: id,
    height: positive,
    frontSetback: z.number().nonnegative().max(1000),
    drawerWall: positive,
    drawerHeight: positive,
  }),
]);
export const hardwarePlanSchema = z
  .strictObject({
    hardwareSchemaVersion: z.literal(1),
    cabinetId: id,
    intents: z.array(intentSchema).max(100),
  })
  .superRefine((p, ctx) => {
    if (new Set(p.intents.map((i) => i.id)).size !== p.intents.length)
      ctx.addIssue({ code: "custom", message: "Powtórzone ID intencji." });
    for (const i of p.intents)
      if (
        i.kind === "hinge" &&
        new Set(i.mounts.map((m) => m.key)).size !== i.mounts.length
      )
        ctx.addIssue({
          code: "custom",
          message: "Powtórzony stabilny klucz zawiasu.",
        });
  });
export type HardwarePlan = z.infer<typeof hardwarePlanSchema>;
export type Intent = z.infer<typeof intentSchema>;

export const operationKinds = [
  "through",
  "blind",
  "edge",
  "cup",
  "pilot",
  "counterbore",
  "countersink",
  "groove",
] as const;
export const operationSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id,
  partId: id,
  hardwareId: id,
  kind: z.enum(operationKinds),
  face: z.enum(["front", "back", "left", "right", "top", "bottom"]),
  at: fact(z.tuple([finite, finite])),
  diameter: numberFact,
  depth: numberFact,
  length: numberFact,
  width: numberFact,
  angle: fact(z.number().finite().positive().max(180)),
  axis: z.enum(["u", "v"]),
  sources: z.array(id).max(10),
});
export type Operation = z.infer<typeof operationSchema>;
export const unitVector = vec.refine(
  (v) => Math.abs(Math.hypot(...v) - 1) < 1e-8,
  "Wektor normalny musi być jednostkowy.",
);
export const mountingPointSchema = z.strictObject({
  key: id,
  position: fact(vec),
  normal: fact(unitVector),
  purpose: z.enum(["cup", "pilot", "through", "attachment"]),
});
export const mountingPlaneSchema = z.strictObject({
  key: id,
  origin: fact(vec),
  normal: fact(unitVector),
});
export type MountingPoint = z.infer<typeof mountingPointSchema>;
export type MountingPlane = z.infer<typeof mountingPlaneSchema>;
export const frameSchema = z
  .strictObject({ origin: vec, x: vec, y: vec, z: vec })
  .refine(validFrame, "Układ musi być ortonormalny i prawoskrętny.");
const sizeSchema = z.tuple([positive, positive, positive]);
export const primitiveSchema = z.strictObject({
  id,
  ownerId: id,
  shape: z.enum(["box", "cylinder"]),
  frame: frameSchema,
  size: sizeSchema,
  representation: z.enum(["envelope", "authored-proxy"]),
});
export const controlBodySchema = z.strictObject({
  id,
  ownerId: id,
  kind: z.enum([
    "plate",
    "front",
    "drawer",
    "hardware",
    "screw",
    "hole",
    "wall",
  ]),
  frame: frameSchema,
  size: sizeSchema,
  confidence: z.enum(["exact-box", "approximate", "partial"]),
});
export const mechanicsSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("none") }),
  z.strictObject({
    kind: z.literal("multi-link"),
    maxAngle: numberFact,
    linkage: textFact,
    accuracy: z.literal("approximate"),
  }),
  z.strictObject({
    kind: z.literal("telescopic"),
    travel: numberFact,
    segments: fact(z.union([z.literal(2), z.literal(3)])),
    synchronization: textFact,
    accuracy: z.literal("approximate"),
  }),
]);
export const familyModelSchema = z.strictObject({
  representationVersion: z.literal(1),
  visual: z.array(primitiveSchema).max(100),
  control: z.array(controlBodySchema).max(100),
  mounts: z.array(mountingPointSchema).max(100),
  planes: z.array(mountingPlaneSchema).max(100),
  mechanics: mechanicsSchema,
  approximate: z.literal(true),
});
export type Primitive = z.infer<typeof primitiveSchema>;
export type FamilyModel = z.infer<typeof familyModelSchema>;
