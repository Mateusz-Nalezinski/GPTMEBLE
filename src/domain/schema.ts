import {
  canonicalDefinition,
  productIdentity,
} from "../hardware/authoring/compiler";
import { compileFrontSystem } from "../hardware/authoring/front-system";
import { z } from "zod";
import { cabinetConstraints, deriveCabinet } from "./cabinet";
import { cabinetEquipmentSchema } from "./equipment";
import { CABINET_V1_DEFAULTS } from "./cabinet-defaults";
import { DEFAULT_MATERIALS } from "./material-defaults";
import {
  cabinetLayoutSchema,
  isSectionDoorLayout,
  resolveCabinetLayout,
} from "./layout";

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
/** Explicit opt-in; the original strict v1 schema remains unchanged. */
const intentParams = cabinetParamsSchema.extend({
  width: dimension.default(CABINET_V1_DEFAULTS.width),
  height: dimension.default(CABINET_V1_DEFAULTS.height),
  depth: dimension.default(CABINET_V1_DEFAULTS.depth),
  thickness: cabinetParamsSchema.shape.thickness.default(
    CABINET_V1_DEFAULTS.thickness,
  ),
  backThickness: cabinetParamsSchema.shape.backThickness.default(
    CABINET_V1_DEFAULTS.backThickness,
  ),
  shelfCount: cabinetParamsSchema.shape.shelfCount.default(
    CABINET_V1_DEFAULTS.shelfCount,
  ),
  doorCount: cabinetParamsSchema.shape.doorCount.default(
    CABINET_V1_DEFAULTS.doorCount,
  ),
  gap: cabinetParamsSchema.shape.gap.default(CABINET_V1_DEFAULTS.gap),
  materialId: id.default(CABINET_V1_DEFAULTS.materialId),
  frontMaterialId: id.default(CABINET_V1_DEFAULTS.frontMaterialId),
  backMaterialId: id.default(CABINET_V1_DEFAULTS.backMaterialId),
});
const objectIntentSchema = z.discriminatedUnion("type", [
  objectSchema.options[0].extend({
    typeVersion: z.literal(1).default(1),
    position: vectorSchema.default([0, 0, 0]),
    rotationYDeg: common.rotationYDeg.default(0),
    params: intentParams,
  }),
  objectSchema.options[1],
]);
export const projectV2Schema = projectSchema.extend({
  schemaVersion: z.literal(2),
  id: id.default("project"),
  name: projectSchema.shape.name.default("Projekt szafki"),
  units: z.literal("mm").default("mm"),
  materials: projectSchema.shape.materials.default(DEFAULT_MATERIALS),
  assumptions: projectSchema.shape.assumptions.default([]),
  objects: z.array(objectIntentSchema).max(200),
  equipment: z.array(cabinetEquipmentSchema).max(200).default([]),
});
export const supportedProjectV2Schema = z.discriminatedUnion("schemaVersion", [
  projectSchema,
  projectV2Schema,
]);
/** Explicit Studio interior contract; v1/v2 keep their closed original shapes. */
export const projectV3Schema = projectV2Schema.extend({
  schemaVersion: z.literal(3),
  layouts: z.array(cabinetLayoutSchema).max(200).default([]),
});
export const supportedProjectSchema = z.discriminatedUnion("schemaVersion", [
  projectSchema,
  projectV2Schema,
  projectV3Schema,
]);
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
export type ProjectV1 = z.infer<typeof projectSchema>;
export type Project = z.infer<typeof supportedProjectSchema>;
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
function validateWithSchema(
  input: unknown,
  schema: typeof projectSchema | typeof supportedProjectSchema,
): Validation<Project> {
  const parsed = schema.safeParse(input);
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
  const frontDefinitions = new Map<string, string>();
  const materialIds = new Set(project.materials.map((m) => m.id));
  if (project.schemaVersion !== 1) {
    const seen = new Set<string>();
    project.equipment.forEach((equipment, index) => {
      const object = project.objects.find((o) => o.id === equipment.cabinetId);
      const path = `equipment.${index}`;
      if (!object || object.type !== "cabinet.basic")
        add(path, "Wyposażenie wymaga istniejącej szafki.");
      if (seen.has(equipment.cabinetId))
        add(path, "Powtórzone wyposażenie szafki.");
      seen.add(equipment.cabinetId);
      const overrides = new Set<string>();
      for (const override of equipment.doorOverrides) {
        // v2 preserves v1 plate identities; disabled doors keep their saved overrides.
        if (
          ![0, 1].some(
            (i) => override.partId === `${equipment.cabinetId}/door/${i}`,
          )
        )
          add(path, "Nadpisanie wymaga stabilnego ID drzwi tej szafki.");
        if (overrides.has(override.partId))
          add(path, "Powtórzone nadpisanie drzwi.");
        overrides.add(override.partId);
      }
    });
  }
  let partCount = 0;
  if (project.schemaVersion === 3) {
    const seen = new Set<string>();
    project.layouts.forEach((layout, index) => {
      const path = `layouts.${index}`;
      const object = project.objects.find((o) => o.id === layout.cabinetId);
      if (!object || object.type !== "cabinet.basic") {
        add(path, "Układ wnętrza wymaga istniejącego korpusu.");
        return;
      }
      if (seen.has(layout.cabinetId))
        add(path, "Powtórzony układ wnętrza korpusu.");
      seen.add(layout.cabinetId);
      if (object.params.shelfCount !== 0)
        add(
          path,
          "Układ modułowy wymaga jawnego przeniesienia dawnych półek i shelfCount równego zero.",
        );
      if (project.equipment.some((e) => e.cabinetId === layout.cabinetId))
        add(
          path,
          "Montaż wyposażenia nie obsługuje jeszcze indywidualnych modułów tego korpusu. Zachowaj wyposażony korpus w dotychczasowym trybie.",
        );
      for (const module of layout.modules)
        if (module.materialId && !materialIds.has(module.materialId))
          add(path, "Materiał modułu nie istnieje w projekcie.");
      if (isSectionDoorLayout(layout)) {
        if (object.params.doorCount !== 0)
          add(
            path,
            "Drzwi przestrzeni wymagają doorCount równego zero; stare fronty nie są migrowane automatycznie.",
          );
        for (const front of layout.fronts)
          if (front.hardwareSystem?.definition)
            try {
              const d = compileFrontSystem(
                  front.hardwareSystem.definition,
                ).definition,
                key = productIdentity(d.product),
                content = canonicalDefinition(d),
                old = frontDefinitions.get(key);
              if (old && old !== content)
                add(
                  path,
                  "Konflikt treści definicji tej samej wersji zestawu frontu.",
                );
              frontDefinitions.set(key, content);
            } catch (e) {
              add(
                path,
                e instanceof Error
                  ? e.message
                  : "Invalid front hardware system",
              );
            }
        for (const front of layout.fronts)
          if (front.materialId && !materialIds.has(front.materialId))
            add(path, "Materiał frontu nie istnieje w projekcie.");
        for (const front of layout.fronts)
          for (const override of Object.values(front.panelOverrides ?? {}))
            if (override.materialId && !materialIds.has(override.materialId))
              add(path, "Materiał członu frontu nie istnieje w projekcie.");
        partCount += layout.fronts.reduce(
          (sum, f) =>
            sum + (f.kind === "double" || f.mechanism === "fold-up" ? 2 : 1),
          0,
        );
      }
      if (layout.layoutVersion === 4 || layout.layoutVersion === 5)
        partCount += layout.drawers.reduce(
          (sum, drawer) => sum + ("construction" in drawer && drawer.construction === "gtv-modern-box@1" ? 3 : 6),
          0,
        );
      try {
        resolveCabinetLayout(object.params, layout);
      } catch (e) {
        add(
          path,
          e instanceof Error ? e.message : "Nieprawidłowy układ wnętrza.",
        );
      }
      partCount += layout.modules.length;
    });
  }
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
      const metrics = deriveCabinet(object.params);
      for (const rule of cabinetConstraints)
        if (!rule.valid(metrics)) add(`${path}.${rule.path}`, rule.description);
      partCount += metrics.partCount;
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

/** Frozen v1 entry point used by historical benchmarks and API-v1 callers. */
export function validateProject(input: unknown): Validation<ProjectV1> {
  const result = validateWithSchema(input, projectSchema);
  if (!result.ok) return result;
  if (result.data.schemaVersion !== 1)
    throw new Error("Niezgodny walidator v1.");
  return { ...result, data: result.data };
}
export const validateSupportedProject = (input: unknown): Validation<Project> =>
  validateWithSchema(input, supportedProjectSchema);
export const parseProject = (text: string) => parseWith(text, validateProject);
export const parseSupportedProject = (text: string) =>
  parseWith(text, validateSupportedProject);
function parseWith<T>(
  text: string,
  validate: (input: unknown) => Validation<T>,
): Validation<T> {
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
    return validate(JSON.parse(stripped));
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
