import { z } from "zod";
import { cabinetConstraints, deriveCabinet } from "../../domain/cabinet";
import { cabinetParamsSchema, type CabinetParams } from "../../domain/schema";
import {
  cabinetInputSchema,
  cabinetPresetSchema,
  freezeDeep,
  type CabinetLayer,
  type CabinetModules,
  type CabinetRole,
  type CabinetPreset,
  type PartBinding,
  type ResolvedCabinet,
} from "./model";
import { cabinetModuleDefaults, listCabinetPresets } from "./presets";
import { reconcileCabinetKeys } from "./keys";

export interface ResolveCabinetOptions {
  /** Additional data-only definitions; built-in id+version pairs cannot be replaced. */
  presets?: unknown;
  materialIds?: readonly string[];
}
const fixedRoles = [
  "side-left",
  "side-right",
  "bottom",
  "top",
  "back",
] as const;
const defaultEdges = {
  "side-left": { right: "ABS 1 mm" },
  "side-right": { right: "ABS 1 mm" },
  bottom: { top: "ABS 1 mm" },
  top: { top: "ABS 1 mm" },
  shelf: { top: "ABS 1 mm" },
  back: {},
  door: {
    top: "ABS 1 mm",
    bottom: "ABS 1 mm",
    left: "ABS 1 mm",
    right: "ABS 1 mm",
  },
} satisfies Record<CabinetRole, PartBinding["edges"]>;

const additionalPresetsSchema = z.array(cabinetPresetSchema).max(100);
const materialIdsSchema = z
  .array(cabinetParamsSchema.shape.materialId)
  .min(1)
  .max(100);
const refKey = (ref: { id: string; version: number }) =>
  `${ref.id}@${ref.version}`;
function compileCatalog(catalog: CabinetPreset[]) {
  const byVersion = new Map(catalog.map((p) => [refKey(p), p]));
  if (byVersion.size !== catalog.length)
    throw new Error(
      "Powtórzona wersja presetu; nie można zastąpić istniejącej definicji.",
    );
  function chain(
    ref: { id: string; version: number },
    ancestors: string[] = [],
  ): CabinetPreset[] {
    const key = refKey(ref),
      preset = byVersion.get(key);
    if (!preset) throw new Error(`Nieznany preset lub wersja: ${key}.`);
    if (ancestors.includes(key))
      throw new Error(
        `Cykl dziedziczenia presetów: ${[...ancestors, key].join(" -> ")}.`,
      );
    if (ancestors.length >= 16)
      throw new Error("Przekroczono 16 poziomów dziedziczenia presetów.");
    return [
      ...(preset.extends ? chain(preset.extends, [...ancestors, key]) : []),
      preset,
    ];
  }
  return new Map(catalog.map((preset) => [refKey(preset), chain(preset)]));
}
// Built-ins are immutable data. Compile dependencies once, never once per cabinet/frame.
const builtInCatalog = listCabinetPresets();
const builtInChains = compileCatalog(builtInCatalog);
const defaultProvenance = Object.fromEntries(
  Object.entries(cabinetModuleDefaults).flatMap(([module, values]) =>
    Object.keys(values).map((field) => [
      `modules.${module}.${field}`,
      "defaults@1",
    ]),
  ),
);

export function resolveCabinet(
  input: unknown,
  options: ResolveCabinetOptions = {},
): ResolvedCabinet {
  return resolveCabinetWithIdentity(input, options, "stable");
}

/** Trusted adapter policy, separate from the closed input data schema. */
export function resolveCabinetWithIdentity(
  input: unknown,
  options: ResolveCabinetOptions,
  identityMode: ResolvedCabinet["identityMode"],
): ResolvedCabinet {
  const parsed = cabinetInputSchema.parse(input);
  const profile = parsed.profile ?? { id: "basic", version: 1 };
  const chains =
    options.presets === undefined
      ? builtInChains
      : compileCatalog([
          ...builtInCatalog,
          ...additionalPresetsSchema.parse(options.presets),
        ]);
  const selectedChain = chains.get(refKey(profile));
  if (!selectedChain)
    throw new Error(`Nieznany preset lub wersja: ${refKey(profile)}.`);
  const modules: CabinetModules = {
    dimensions: { ...cabinetModuleDefaults.dimensions },
    carcass: { ...cabinetModuleDefaults.carcass },
    back: { ...cabinetModuleDefaults.back },
    crowns: { ...cabinetModuleDefaults.crowns },
    shelves: { ...cabinetModuleDefaults.shelves },
    fronts: { ...cabinetModuleDefaults.fronts },
    materials: { ...cabinetModuleDefaults.materials },
  };
  const provenance = { ...defaultProvenance };
  const overrides: NonNullable<CabinetLayer["partOverrides"]> = {};
  function apply(layer: CabinetLayer, source: string) {
    // Closed module schemas were validated above. Never merge arbitrary input objects.
    for (const module of Object.keys(modules) as (keyof CabinetModules)[]) {
      const patch = layer.modules?.[module];
      if (!patch) continue;
      for (const [field, value] of Object.entries(patch)) {
        if (value === undefined) continue;
        Object.assign(modules[module], { [field]: value });
        provenance[`modules.${module}.${field}`] = source;
      }
    }
    for (const [key, patch] of Object.entries(layer.partOverrides ?? {})) {
      const current = overrides[key] ?? {};
      for (const field of ["materialId", "grainAxis", "name"] as const) {
        if (patch[field] === undefined) continue;
        Object.assign(current, { [field]: patch[field] });
        provenance[`partOverrides.${key}.${field}`] = source;
      }
      if (patch.edges) {
        current.edges ??= {};
        for (const edge of ["top", "bottom", "left", "right"] as const) {
          if (patch.edges[edge] === undefined) continue;
          current.edges[edge] = patch.edges[edge];
          provenance[`partOverrides.${key}.edges.${edge}`] = source;
        }
      }
      overrides[key] = current;
    }
  }
  for (const preset of selectedChain)
    apply(preset.settings, `preset:${refKey(preset)}`);
  if (parsed.project) apply(parsed.project, "project");
  if (parsed.instance) apply(parsed.instance, "instance");
  // Every layer was validated with the same closed field schemas; flattening adds no values.
  const effective: CabinetParams = {
    ...modules.dimensions,
    thickness: modules.carcass.thickness,
    backThickness: modules.back.enabled ? modules.back.thickness : 0,
    shelfCount: modules.shelves.count,
    doorCount: modules.fronts.enabled ? modules.fronts.count : 0,
    gap: modules.fronts.gap,
    materialId: modules.materials.carcass,
    frontMaterialId: modules.materials.fronts,
    backMaterialId: modules.materials.back,
  };
  const metrics = deriveCabinet(effective);
  const invalid = cabinetConstraints.filter((rule) => !rule.valid(metrics));
  if (invalid.length)
    throw new Error(
      invalid.map((rule) => `${rule.path}: ${rule.description}`).join(" "),
    );
  const keys = reconcileCabinetKeys(
    modules.shelves.count,
    modules.fronts.count,
    parsed.keys,
  );
  const specs: { role: CabinetRole; key: string; index: number }[] = [
    ...fixedRoles
      .filter((role) => role !== "back")
      .map((role) => ({ role, key: "main", index: 0 })),
    ...keys.shelves.map((key, index) => ({
      role: "shelf" as const,
      key,
      index,
    })),
    ...(effective.backThickness > 0
      ? [{ role: "back" as const, key: "main", index: 0 }]
      : []),
    ...keys.doors
      .slice(0, effective.doorCount)
      .map((key, index) => ({ role: "door" as const, key, index })),
  ];
  const allocated = (key: string) => {
    const [, role, token] = key.split("/");
    if (fixedRoles.includes(role as (typeof fixedRoles)[number]))
      return token === "main";
    const index = Number(token.slice(2));
    return (
      Number.isSafeInteger(index) &&
      index >= 0 &&
      token === `${role === "shelf" ? "s" : "d"}-${index}` &&
      index < (role === "shelf" ? keys.nextShelf : keys.nextDoor)
    );
  };
  for (const key of Object.keys(overrides))
    if (!allocated(key))
      throw new Error(
        `Nadpisanie odwołuje się do nieznanego klucza części: ${key}.`,
      );
  if (options.materialIds) {
    const ids = new Set(materialIdsSchema.parse(options.materialIds));
    for (const id of [
      ...Object.values(modules.materials),
      ...Object.values(overrides).flatMap((override) =>
        override.materialId ? [override.materialId] : [],
      ),
    ])
      if (!ids.has(id))
        throw new Error(`Materiał nie istnieje w projekcie: ${id}.`);
  }
  const bindings: PartBinding[] = specs.map(({ role, key: token, index }) => {
    const key = `root/${role}/${token}`,
      override = overrides[key];
    const edges: PartBinding["edges"] = { ...defaultEdges[role] };
    for (const edge of ["top", "bottom", "left", "right"] as const) {
      const value = override?.edges?.[edge];
      if (value === null) delete edges[edge];
      else if (value !== undefined) edges[edge] = value;
    }
    return {
      key,
      id:
        identityMode === "legacy-v1"
          ? `${parsed.id}/${role}/${index}`
          : `${parsed.id}/${key}`,
      role,
      index,
      materialId:
        override?.materialId ??
        modules.materials[
          role === "back" ? "back" : role === "door" ? "fronts" : "carcass"
        ],
      grainAxis:
        override?.grainAxis ??
        (role === "back"
          ? "none"
          : ["top", "bottom", "shelf"].includes(role)
            ? "width"
            : "height"),
      edges,
      ...(override?.name !== undefined ? { name: override.name } : {}),
    };
  });
  const active = new Set(bindings.map((b) => b.key));
  return freezeDeep({
    resolvedVersion: 1,
    generatorVersion: 1,
    id: parsed.id,
    profile,
    position: parsed.position ?? [0, 0, 0],
    rotationYDeg: parsed.rotationYDeg ?? 0,
    modules,
    effective,
    metrics,
    keys,
    bindings,
    partOverrides: overrides,
    provenance,
    inactiveOverrideKeys: Object.keys(overrides).filter(
      (key) => !active.has(key),
    ),
    identityMode,
  });
}
