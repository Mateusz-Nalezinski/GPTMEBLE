import { z } from "zod";

export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
export const MAX_PARTS = 5000;
const id = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/);
const dimension = z.number().positive().max(20000);
const coordinate = z.number().min(-100000).max(100000);
export const vectorSchema = z.tuple([coordinate, coordinate, coordinate]);
export const edgesSchema = z.strictObject({
  top: z.string().max(80).optional(),
  bottom: z.string().max(80).optional(),
  left: z.string().max(80).optional(),
  right: z.string().max(80).optional(),
});
export const materialSchema = z.strictObject({
  id,
  name: z.string().min(1).max(100),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  textureAsset: z
    .string()
    .regex(/^asset:[a-zA-Z0-9._-]{1,80}$/)
    .optional(),
});
export const cabinetParamsSchema = z.strictObject({
  width: dimension,
  height: dimension,
  depth: dimension,
  thickness: dimension.max(100),
  backThickness: z.number().min(0).max(100),
  shelfCount: z.number().int().min(0).max(100),
  doorCount: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  gap: z.number().min(0).max(50),
  materialId: id,
  frontMaterialId: id,
  backMaterialId: id,
});
export const panelParamsSchema = z.strictObject({
  width: dimension,
  height: dimension,
  thickness: dimension.max(100),
  materialId: id,
  grainAxis: z.enum(["width", "height", "none"]),
  edges: edgesSchema,
});
const common = {
  id,
  typeVersion: z.literal(1),
  position: vectorSchema,
  rotationYDeg: z.number().min(-360).max(360),
};
export const objectSchema = z.discriminatedUnion("type", [
  z.strictObject({
    ...common,
    type: z.literal("cabinet.basic"),
    params: cabinetParamsSchema,
  }),
  z.strictObject({
    ...common,
    type: z.literal("panel.rect"),
    params: panelParamsSchema,
  }),
]);
export const projectSchema = z.strictObject({
  schemaVersion: z.literal(1),
  units: z.literal("mm"),
  id,
  name: z.string().min(1).max(150),
  materials: z.array(materialSchema).min(1).max(100),
  objects: z.array(objectSchema).max(200),
  assumptions: z.array(z.string().max(1000)).max(100),
});
export const presetSchema = z.discriminatedUnion("type", [
  z.strictObject({
    id,
    label: z.string().min(1).max(100),
    type: z.literal("cabinet.basic"),
    typeVersion: z.literal(1),
    params: cabinetParamsSchema,
  }),
  z.strictObject({
    id,
    label: z.string().min(1).max(100),
    type: z.literal("panel.rect"),
    typeVersion: z.literal(1),
    params: panelParamsSchema,
  }),
]);
export type Project = z.infer<typeof projectSchema>;
export type FurnitureObject = z.infer<typeof objectSchema>;
export type CabinetParams = z.infer<typeof cabinetParamsSchema>;
export type PanelParams = z.infer<typeof panelParamsSchema>;
export type Material = z.infer<typeof materialSchema>;
export type Preset = z.infer<typeof presetSchema>;
export type Vector3 = z.infer<typeof vectorSchema>;
export type Edges = z.infer<typeof edgesSchema>;
export interface Diagnostic {
  code: string;
  path: string;
  message: string;
}
export type Validation<T> =
  | { ok: true; data: T; warnings: string[] }
  | { ok: false; errors: Diagnostic[]; warnings: string[] };

export function schemaDiagnostics(error: z.ZodError): Diagnostic[] {
  return error.issues.map((issue) => ({
    code: issue.code,
    path: issue.path.join("."),
    message:
      issue.code === "unrecognized_keys"
        ? `Niedozwolone pola: ${issue.keys.join(", ")}.`
        : ((
            {
              invalid_type: "Pole wymagane lub niewłaściwy typ danych.",
              invalid_value:
                "Niedozwolona wartość. Sprawdź wersję i dostępne warianty.",
              invalid_union:
                "Nieznany typ obiektu lub niepoprawne parametry typu.",
              too_small:
                "Wartość poniżej minimum lub brak wymaganej zawartości.",
              too_big: "Wartość przekracza dozwolony limit.",
              invalid_format:
                "Nieprawidłowy format identyfikatora, koloru lub referencji.",
            } as Record<string, string>
          )[issue.code] ?? "Nieprawidłowa wartość pola."),
  }));
}

/** Structural schema is also published as JSON Schema; cross-field rules below are authoritative. */
export function validateProject(input: unknown): Validation<Project> {
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, errors: schemaDiagnostics(parsed.error), warnings: [] };
  const project = parsed.data;
  const errors: Diagnostic[] = [];
  const add = (path: string, message: string) =>
    errors.push({ code: "constraint", path, message });
  for (const key of ["materials", "objects"] as const) {
    const seen = new Set<string>();
    project[key].forEach((item, index) => {
      if (seen.has(item.id))
        add(
          `${key}.${index}.id`,
          "Identyfikator musi być unikalny w tej kolekcji.",
        );
      seen.add(item.id);
    });
  }
  const materialIds = new Set(project.materials.map((m) => m.id));
  let partCount = 0;
  project.objects.forEach((object, index) => {
    const path = `objects.${index}.params`;
    const p = object.params;
    for (const [key, value] of Object.entries(p)) {
      if (key.endsWith("MaterialId") || key === "materialId") {
        if (!materialIds.has(String(value)))
          add(`${path}.${key}`, "Materiał nie istnieje w projekcie.");
      }
    }
    if (object.type === "cabinet.basic") {
      const p = object.params;
      if (p.width <= 2 * p.thickness)
        add(`${path}.width`, "Szerokość musi przekraczać dwie grubości boku.");
      if (p.height - (p.shelfCount + 2) * p.thickness <= 0)
        add(
          `${path}.shelfCount`,
          "Półki nie mieszczą się w wysokości korpusu.",
        );
      if (p.depth - p.backThickness - (p.doorCount ? p.thickness : 0) <= 0)
        add(`${path}.depth`, "Brak dodatniej głębokości korpusu.");
      if (
        p.doorCount &&
        (p.height <= 2 * p.gap || p.width <= (p.doorCount + 1) * p.gap)
      )
        add(`${path}.gap`, "Szczeliny nie pozostawiają miejsca na fronty.");
      partCount +=
        4 + p.shelfCount + p.doorCount + (p.backThickness > 0 ? 1 : 0);
    } else partCount++;
  });
  if (partCount > MAX_PARTS)
    add("objects", `Projekt przekracza limit ${MAX_PARTS} części.`);
  if (errors.length) return { ok: false, errors, warnings: [] };
  return {
    ok: true,
    data: project,
    warnings: [
      "Wymiary nominalne: bez korekty na grubość obrzeży. Projekt wymaga weryfikacji wykonawczej.",
      ...(project.materials.some((m) => m.textureAsset)
        ? [
            "Tekstury asset są zachowywane w JSON, ale alfa wyświetla wyłącznie kolor materiału.",
          ]
        : []),
    ],
  };
}

export function parseProject(text: string): Validation<Project> {
  if (new TextEncoder().encode(text).length > MAX_IMPORT_BYTES)
    return {
      ok: false,
      errors: [
        {
          code: "size",
          path: "",
          message: "Import może mieć maksymalnie 2 MiB.",
        },
      ],
      warnings: [],
    };
  const stripped = text
    .trim()
    .replace(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i, "$1");
  try {
    return validateProject(JSON.parse(stripped));
  } catch {
    return {
      ok: false,
      errors: [
        {
          code: "json",
          path: "",
          message: "Niepoprawny JSON. Sprawdź przecinki, cudzysłowy i nawiasy.",
        },
      ],
      warnings: [],
    };
  }
}

export const getProjectSchema = () =>
  z.toJSONSchema(projectSchema, { target: "draft-2020-12" });
