import {
  validateSupportedProject,
  type Project,
  type Validation,
  MAX_IMPORT_BYTES,
} from "../../domain/schema";
import {
  hardwareBundleSchema,
  AuthoringError,
  reject,
  readAuthoringInput,
  type HardwareBundle,
} from "./schema";
import {
  compileDefinition,
  canonicalDefinition,
  productIdentity,
} from "./compiler";
import { resolveAuthoredProject } from "./resolve";
const attached = new WeakMap<object, HardwareBundle>();
export const getHardwareBundle = (project: Project) => attached.get(project);
export function documentValue(
  project: Project,
  replacement: Project = project,
) {
  const hardware = getHardwareBundle(project);
  return hardware
    ? { hardwareProjectVersion: 1, project: replacement, hardware }
    : replacement;
}
export function checkedBundle(input: unknown): HardwareBundle {
  const bundle = hardwareBundleSchema.parse(input),
    keys = new Set<string>();
  for (const d of bundle.definitions) {
    const c = compileDefinition(d),
      key = productIdentity(c.product);
    if (keys.has(key))
      reject("hardware.definitions", "DUPLICATE", "unique product/version");
    keys.add(key);
  }
  const ids = new Set<string>();
  for (const b of bundle.bindings) {
    if (!keys.has(productIdentity(b.product)))
      reject(
        "hardware.bindings." + b.id,
        "DEPENDENCY",
        "exact embedded definition",
      );
    const key = b.cabinetId + "/" + b.id;
    if (ids.has(key))
      reject(
        "hardware.bindings",
        "DUPLICATE",
        "unique binding ids per cabinet",
      );
    ids.add(key);
  }
  const freeze = (v: unknown) => {
    if (v && typeof v === "object") {
      Object.values(v).forEach(freeze);
      Object.freeze(v);
    }
  };
  freeze(bundle);
  return bundle;
}
export function validateDocument(input: unknown): Validation<Project> {
  try {
    const raw = readAuthoringInput(input, MAX_IMPORT_BYTES);
    if (raw && typeof raw === "object" && attached.has(raw))
      return validateDocument(documentValue(raw as Project));
    if (raw && typeof raw === "object" && "hardwareProjectVersion" in raw) {
      const r = raw as Record<string, unknown>;
      if (
        r.hardwareProjectVersion !== 1 ||
        Object.keys(r).some(
          (k) => !["hardwareProjectVersion", "project", "hardware"].includes(k),
        )
      )
        reject(
          "hardwareProjectVersion",
          "VERSION",
          "closed hardware project envelope v1",
        );
      const base = validateSupportedProject(r.project);
      if (!base.ok) return base;
      const bundle = checkedBundle(r.hardware);
      for (const binding of bundle.bindings)
        if (
          !base.data.objects.some(
            (o) => o.id === binding.cabinetId && o.type === "cabinet.basic",
          )
        )
          reject(
            "hardware.bindings." + binding.id,
            "CABINET",
            "existing cabinet",
          );
      resolveAuthoredProject(base.data, bundle);
      attached.set(base.data, bundle);
      return base;
    }
    return validateSupportedProject(raw);
  } catch (e) {
    const issues =
      e instanceof AuthoringError
        ? e.issues
        : [
            {
              path: "hardware",
              code: "hardware",
              expected:
                e instanceof Error ? e.message : "Invalid hardware document",
            },
          ];
    return {
      ok: false,
      errors: issues.map((i) => ({
        path: i.path,
        code: i.code,
        message: i.expected,
      })),
      warnings: [],
    };
  }
}
export function parseDocument(text: string) {
  return validateDocument(text);
}
export function withHardware(project: Project, bundle: HardwareBundle) {
  return validateDocument({
    hardwareProjectVersion: 1,
    project,
    hardware: bundle,
  });
}
const LOCAL_KEY = "gptmeble.hardware-authoring.v1";
export function localDefinitions(storage: Storage) {
  const text = storage.getItem(LOCAL_KEY);
  if (!text) return [];
  const data = readAuthoringInput(text, MAX_IMPORT_BYTES);
  if (!Array.isArray(data) || data.length > 40)
    reject("library", "LIMIT", "array <=40 definitions");
  return data.map((d) => compileDefinition(d).definition);
}
export function acceptDefinition(input: unknown, storage: Storage) {
  const c = compileDefinition(input),
    all = localDefinitions(storage),
    key = productIdentity(c.product),
    existing = all.find((d) => productIdentity(d.product) === key);
  if (
    existing &&
    canonicalDefinition(existing) !== canonicalDefinition(c.definition)
  )
    reject("product.version", "CONFLICT", "new version for changed content");
  if (!existing) all.push(c.definition);
  if (all.length > 40) reject("library", "LIMIT", "<=40 definitions");
  const text = JSON.stringify(all);
  if (new TextEncoder().encode(text).length > MAX_IMPORT_BYTES)
    reject("library", "SIZE", "<=2 MiB");
  storage.setItem(LOCAL_KEY, text);
  return c.definition;
}

/** View filtering carries read-only dependencies, never becomes a document to save. */
export function hardwareView(source: Project, view: Project) {
  const bundle = getHardwareBundle(source);
  if (bundle) attached.set(view, bundle);
  return view;
}
