import { documentValue, parseDocument } from "../hardware/authoring/document";
import {
  MAX_IMPORT_BYTES,
  presetSchema,
  type Preset,
  type Project,
  type Validation,
} from "../domain/schema";
export const PROJECT_KEY = "gptmeble.project.v1";
const PRESETS_KEY = "gptmeble.presets.v1";
export function saveLocalProject(
  project: Project,
  storage: Storage,
): string | null {
  try {
    const json = JSON.stringify(documentValue(project));
    if (new TextEncoder().encode(json).length > MAX_IMPORT_BYTES)
      return "Projekt jest za duży do zapisu lokalnego (2 MiB).";
    storage.setItem(PROJECT_KEY, json);
    return null;
  } catch {
    return "Nie udało się zapisać lokalnie. Pamięć może być pełna lub zablokowana. Wyeksportuj JSON.";
  }
}
export function loadLocalProject(storage: Storage): Validation<Project> | null {
  const value = storage.getItem(PROJECT_KEY);
  return value ? parseDocument(value) : null;
}
export function loadPresets(storage: Storage): Preset[] {
  const value = storage.getItem(PRESETS_KEY);
  if (!value) return [];
  if (new TextEncoder().encode(value).length > MAX_IMPORT_BYTES)
    throw new Error("Biblioteka presetów przekracza 2 MiB.");
  return presetSchema.array().max(100).parse(JSON.parse(value));
}
export function savePresets(presets: Preset[], storage: Storage) {
  const valid = presetSchema.array().max(100).parse(presets);
  if (new Set(valid.map((p) => p.id)).size !== valid.length)
    throw new Error("Powtórzone ID presetów.");
  const json = JSON.stringify(valid);
  if (new TextEncoder().encode(json).length > MAX_IMPORT_BYTES)
    throw new Error("Biblioteka presetów przekracza 2 MiB.");
  storage.setItem(PRESETS_KEY, json);
}
