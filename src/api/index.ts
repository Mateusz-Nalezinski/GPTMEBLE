import {
  validateDocument,
  documentValue,
  getHardwareBundle,
  withHardware,
} from "../hardware/authoring/document";
import type { HardwareBundle } from "../hardware/authoring/schema";
import {
  commandSchema,
  getCommandSchema,
  getCommandSchemaV2,
  getCommandSchemaV3,
  type Mutation,
} from "./commands";
import {
  getProjectSchema,
  projectV2Schema,
  projectV3Schema,
  supportedProjectV2Schema,
  schemaDiagnostics,
  validateProject,
  validateSupportedProject,
  type Diagnostic,
  type Project,
  type Validation,
} from "../domain/schema";
import { z } from "zod";
import { cabinetEquipmentSchema } from "../domain/equipment";
import type { FunctionalCabinet } from "../engine/cabinet/equipment";
import { generateCutlist, generateParts } from "../engine";
import {
  builtInMaterials,
  describeType,
  exampleProject,
  listTypes,
  type TypeId,
} from "../library";
import { workspaceForCabinet } from "../engine/cabinet/layout";
import { isSectionDoorLayout } from "../domain/layout";

export const API_VERSION = "1.0.0";
export type ApiResult<T> =
  | { ok: true; revision: number; data: T; warnings: string[] }
  | { ok: false; errors: Diagnostic[]; warnings: string[] };
export type ModelFormat = "glb" | "obj";
export type Query =
  | { op: "get_project" | "get_parts" | "generate_cutlist" | "list_types" }
  | { op: "validate_project"; payload: unknown }
  | { op: "describe_type"; payload: TypeId };
export type ExportQuery = {
  op: "export_model";
  payload: { format: ModelFormat; opened?: boolean };
};
export interface Snapshot {
  project: Project;
  revision: number;
  canUndo: boolean;
  canRedo: boolean;
  doorAngles: Record<string, number>;
}
function freeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(freeze);
  }
  return value;
}

export class ProjectApi {
  private project: Project;
  private revision = 0;
  private incomingHardware: HardwareBundle | null | undefined;
  private past: Project[] = [];
  private future: Project[] = [];
  private doorAngles: Record<string, number> = {};
  private listeners = new Set<() => void>();
  private snapshot: Snapshot;
  constructor(initial: unknown = exampleProject()) {
    const result = validateDocument(initial);
    if (!result.ok)
      throw new Error(result.errors.map((e) => e.message).join(" "));
    this.project = freeze(result.data);
    this.snapshot = this.buildSnapshot();
  }
  private buildSnapshot(): Snapshot {
    return freeze({
      project: this.project,
      revision: this.revision,
      canUndo: this.past.length > 0,
      canRedo: this.future.length > 0,
      doorAngles: { ...this.doorAngles },
    });
  }
  getSnapshot = () => this.snapshot;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  private notify() {
    this.snapshot = this.buildSnapshot();
    this.listeners.forEach((listener) => listener());
  }
  private success<T>(data: T, warnings: string[] = []): ApiResult<T> {
    return { ok: true, revision: this.revision, data, warnings };
  }
  private fail(message: string, path = ""): ApiResult<never> {
    return {
      ok: false,
      errors: [{ code: "command", path, message }],
      warnings: [],
    };
  }

  /** Shared prepare path: previews never publish a snapshot or touch history/storage. */
  private prepare(mutations: Mutation[]): Validation<Project> {
    let draft = structuredClone(this.project);
    try {
      for (const mutation of mutations) draft = this.apply(draft, mutation);
    } catch (error) {
      return this.fail(
        error instanceof Error ? error.message : "Błąd komendy.",
      );
    }
    const replaces = mutations.some(
      (m) => m.op === "import_project" || m.op === "create_project",
    );
    const hardware = replaces
      ? this.incomingHardware
      : getHardwareBundle(this.project);
    const checkedDraft = validateSupportedProject(draft);
    if (!checkedDraft.ok) return checkedDraft;
    if (
      checkedDraft.data.schemaVersion === 3 &&
      checkedDraft.data.layouts.some(
        (layout) => (layout.layoutVersion === 4 || layout.layoutVersion === 5) && layout.drawers.length > 0,
      )
    ) {
      try {
        generateParts(checkedDraft.data);
      } catch (error) {
        return this.fail(
          error instanceof Error ? error.message : "Nieprawidłowy układ szuflad.",
          "layouts",
        );
      }
    }
    if (!hardware) return checkedDraft;
    if (replaces) return withHardware(draft, hardware);
    const checked = checkedDraft;
    const next = structuredClone(hardware);
    for (const cmd of mutations)
      if (cmd.op === "duplicate_object") {
        const { id, newId } = cmd.payload;
        for (const binding of hardware.bindings.filter(
          (b) => b.cabinetId === id,
        ))
          next.bindings.push({
            ...binding,
            cabinetId: newId,
            partId: binding.partId?.replace(id + "/", newId + "/"),
            sideId: binding.sideId?.replace(id + "/", newId + "/"),
          });
      }
    const partIds = new Set(generateParts(checked.data).map((p) => p.id));
    const cabinets = new Set(checked.data.objects.map((o) => o.id));
    const detached = next.bindings.filter(
      (b) =>
        !cabinets.has(b.cabinetId) ||
        (b.partId && !partIds.has(b.partId)) ||
        (b.sideId && !partIds.has(b.sideId)),
    );
    next.bindings = next.bindings.filter((b) => !detached.includes(b));
    const result = withHardware(checked.data, next);
    if (result.ok && detached.length)
      result.warnings.push(
        `Odłączono okucia usuniętych płyt: ${detached.map((b) => b.id).join(", ")}.`,
      );
    return result;
  }
  preview(input: unknown): ApiResult<Project> {
    const parsed = commandSchema.safeParse(input);
    if (!parsed.success)
      return {
        ok: false,
        errors: schemaDiagnostics(parsed.error),
        warnings: [],
      };
    const cmd = parsed.data;
    if (cmd.op === "undo" || cmd.op === "redo" || cmd.op === "set_door_angle")
      return this.fail("Ta operacja nie tworzy podglądu projektu.");
    const result = this.prepare(cmd.op === "batch" ? cmd.payload : [cmd]);
    return result.ok
      ? this.success(freeze(result.data), result.warnings)
      : result;
  }
  execute(
    input: unknown,
    options?: { expectedRevision: number },
  ): ApiResult<Project | null> {
    if (options && options.expectedRevision !== this.revision)
      return this.fail("Projekt zmienił się podczas edycji. Spróbuj ponownie.");
    const parsed = commandSchema.safeParse(input);
    if (!parsed.success)
      return {
        ok: false,
        errors: schemaDiagnostics(parsed.error),
        warnings: [],
      };
    const cmd = parsed.data;
    if (cmd.op === "set_door_angle") {
      const object = this.project.objects.find((o) => o.id === cmd.payload.id);
      if (!object || object.type !== "cabinet.basic")
        return this.fail("Nie znaleziono szafki.", "payload.id");
      for (const id of Object.keys(this.doorAngles))
        if (id.startsWith(object.id + "/fronts/")) delete this.doorAngles[id];
      this.doorAngles[object.id] = cmd.payload.angle;
      this.notify();
      return this.success(null);
    }
    if (cmd.op === "undo" || cmd.op === "redo") {
      const source = cmd.op === "undo" ? this.past : this.future;
      const target = cmd.op === "undo" ? this.future : this.past;
      const previous = source.pop();
      if (!previous) return this.fail("Brak operacji do przywrócenia.");
      target.push(this.project);
      this.project = previous;
      this.revision++;
      this.doorAngles = {};
      this.notify();
      return this.success(structuredClone(this.project));
    }
    const result = this.prepare(cmd.op === "batch" ? cmd.payload : [cmd]);
    if (!result.ok) return result;
    this.past.push(this.project);
    if (this.past.length > 100) this.past.shift();
    this.future = [];
    this.project = freeze(result.data);
    this.revision++;
    const currentParts = generateParts(this.project);
    this.doorAngles = Object.fromEntries(
      Object.entries(this.doorAngles).filter(([id]) =>
        this.project.objects.some(
          (o) =>
            o.id === id ||
            currentParts.some(
              (p) =>
                p.id === id ||
                p.id.startsWith(id + "/") ||
                p.frontMotion?.assemblyId === id ||
                p.frontMotion?.graph.some((motion) => motion.id === id),
            ),
        ),
      ),
    );
    this.notify();
    return this.success(structuredClone(this.project), result.warnings);
  }
  private apply(project: Project, cmd: Mutation): Project {
    if (cmd.op === "upgrade_project_v3")
      return project.schemaVersion === 3
        ? project
        : {
            ...project,
            schemaVersion: 3,
            equipment: project.schemaVersion === 2 ? project.equipment : [],
            layouts: [],
          };
    if (cmd.op === "set_cabinet_layout") {
      if (project.schemaVersion !== 3)
        throw new Error("Najpierw jawnie przejdź na projekt v3.");
      const index = project.layouts.findIndex(
        (l) => l.cabinetId === cmd.payload.cabinetId,
      );
      if (index < 0) project.layouts.push(structuredClone(cmd.payload));
      else project.layouts[index] = structuredClone(cmd.payload);
      return project;
    }
    if (cmd.op === "upgrade_project_v2")
      return project.schemaVersion !== 1
        ? project
        : { ...project, schemaVersion: 2, equipment: [] };
    if (cmd.op === "set_cabinet_equipment") {
      if (project.schemaVersion === 1)
        throw new Error("Najpierw jawnie przejdź na projekt v2.");
      const index = project.equipment.findIndex(
        (e) => e.cabinetId === cmd.payload.cabinetId,
      );
      if (index < 0) project.equipment.push(structuredClone(cmd.payload));
      else project.equipment[index] = structuredClone(cmd.payload);
      return project;
    }
    if (cmd.op === "create_project")
      return {
        schemaVersion: 1,
        units: "mm",
        ...cmd.payload,
        materials: structuredClone(builtInMaterials),
        objects: [],
        assumptions: [],
      };
    if (cmd.op === "import_project") return structuredClone(cmd.payload);
    if (cmd.op === "add_object") {
      project.objects.push(structuredClone(cmd.payload));
      return project;
    }
    if (cmd.op === "set_material") {
      const index = project.materials.findIndex((m) => m.id === cmd.payload.id);
      if (index < 0) project.materials.push(cmd.payload);
      else project.materials[index] = cmd.payload;
      return project;
    }
    const index = project.objects.findIndex(
      (object) => object.id === cmd.payload.id,
    );
    if (index < 0) throw new Error("Nie znaleziono obiektu.");
    const object = project.objects[index];
    switch (cmd.op) {
      case "update_params":
        object.params = {
          ...object.params,
          ...cmd.payload.params,
        } as typeof object.params;
        break;
      case "set_transform":
        object.position = cmd.payload.position;
        object.rotationYDeg = cmd.payload.rotationYDeg;
        break;
      case "remove_object":
        project.objects.splice(index, 1);
        if (project.schemaVersion !== 1)
          project.equipment = project.equipment.filter(
            (e) => e.cabinetId !== object.id,
          );
        if (project.schemaVersion === 3)
          project.layouts = project.layouts.filter(
            (l) => l.cabinetId !== object.id,
          );
        break;
      case "duplicate_object":
        project.objects.push({
          ...structuredClone(object),
          id: cmd.payload.newId,
          position: [
            object.position[0] + object.params.width + 100,
            object.position[1],
            object.position[2],
          ],
        });
        if (project.schemaVersion !== 1) {
          const equipment = project.equipment.find(
            (e) => e.cabinetId === object.id,
          );
          if (equipment)
            project.equipment.push({
              ...structuredClone(equipment),
              cabinetId: cmd.payload.newId,
              doorOverrides: equipment.doorOverrides.map((d) => ({
                ...structuredClone(d),
                partId: cmd.payload.newId + d.partId.slice(object.id.length),
              })),
            });
        }
        if (project.schemaVersion === 3) {
          const layout = project.layouts.find((l) => l.cabinetId === object.id);
          if (layout)
            project.layouts.push({
              ...structuredClone(layout),
              cabinetId: cmd.payload.newId,
            });
        }
        break;
    }
    return project;
  }
  validateProject = validateProject;
  validateProjectV2 = (input: unknown) => {
    const parsed = supportedProjectV2Schema.safeParse(input);
    return parsed.success
      ? validateSupportedProject(parsed.data)
      : {
          ok: false as const,
          errors: schemaDiagnostics(parsed.error),
          warnings: [],
        };
  };
  validateProjectV3 = validateSupportedProject;
  getSchema() {
    return {
      apiVersion: API_VERSION,
      project: getProjectSchema(),
      command: getCommandSchema(),
    };
  }
  getSchemaV2() {
    return {
      apiVersion: "2.1.0-alpha",
      project: z.toJSONSchema(projectV2Schema, { io: "input" }),
      command: getCommandSchemaV2(),
    };
  }
  getSchemaV3() {
    return {
      apiVersion: "3.0.0-alpha",
      project: z.toJSONSchema(projectV3Schema, { io: "input" }),
      command: getCommandSchemaV3(),
    };
  }
  resolveLayout(cabinetId: string) {
    const object = this.project.objects.find((o) => o.id === cabinetId);
    if (!object || object.type !== "cabinet.basic")
      return this.fail("Nie znaleziono korpusu.");
    try {
      return this.success(
        structuredClone(workspaceForCabinet(this.project, cabinetId)),
      );
    } catch (e) {
      return this.fail(
        e instanceof Error ? e.message : "Nie można rozwiązać układu wnętrza.",
      );
    }
  }
  async resolveSectionDoors(cabinetId: string) {
    const project = this.project,
      revision = this.revision;
    try {
      const { resolveSectionDoors } =
        await import("../engine/cabinet/section-doors");
      return {
        ok: true as const,
        revision,
        data: structuredClone(resolveSectionDoors(project, cabinetId)),
        warnings: [],
      };
    } catch (e) {
      return this.fail(
        e instanceof Error ? e.message : "Nie można rozwiązać drzwi.",
      );
    }
  }
  /** Snapshot-bound asynchronous query; does not mutate document/history or guess production data. */
  async resolveInteriorMounts(cabinetId: string) {
    const project = this.project,
      revision = this.revision;
    try {
      const { resolveProjectInteriorMounts } =
        await import("../engine/cabinet/interior-mounts");
      const result = resolveProjectInteriorMounts(project).find(
        (r) => r.cabinetId === cabinetId,
      );
      return result
        ? {
            ok: true as const,
            revision,
            data: structuredClone(result),
            warnings: [],
          }
        : this.fail("Włącz automatyczne mocowania układu v2.");
    } catch (e) {
      return this.fail(
        e instanceof Error ? e.message : "Błąd mocowania modułów.",
      );
    }
  }
  previewUpgradeV2() {
    return {
      from: this.project.schemaVersion,
      to: this.project.schemaVersion === 3 ? (3 as const) : (2 as const),
      geometryChanged: false,
      materialChanged: false,
      partIdMapping: generateParts(this.project).map((p) => ({
        from: p.id,
        to: p.id,
      })),
      warnings: [
        "Wyposażenie jest zapisywane w projekcie v2. Eksport do v1 wymagałby jawnej utraty tych danych; automatyczny downgrade nie jest dostępny.",
      ],
    };
  }
  async resolveEquipment(
    cabinetId: string,
  ): Promise<ApiResult<FunctionalCabinet>> {
    const project = this.project,
      revision = this.revision;
    try {
      const { resolveProjectEquipment } =
        await import("../engine/cabinet/equipment");
      const result = resolveProjectEquipment(project).find(
        (c) => c.cabinetId === cabinetId,
      );
      return result
        ? { ok: true, revision, data: result, warnings: [] }
        : this.fail("Szafka nie ma intencji wyposażenia w projekcie v2.");
    } catch (e) {
      return this.fail(
        e instanceof Error ? e.message : "Błąd resolvera wyposażenia.",
      );
    }
  }
  /** Read-only preview uses the same validated intent and resolver as the command. */
  async previewEquipment(input: unknown) {
    const project = this.project,
      revision = this.revision;
    try {
      const equipment = cabinetEquipmentSchema.parse(input);
      const candidate = structuredClone(
        project.schemaVersion !== 1
          ? project
          : { ...project, schemaVersion: 2 as const, equipment: [] },
      );
      candidate.equipment = candidate.equipment.filter(
        (e) => e.cabinetId !== equipment.cabinetId,
      );
      candidate.equipment.push(equipment);
      const validation = validateSupportedProject(candidate);
      if (!validation.ok) return validation;
      const { resolveProjectEquipment } =
        await import("../engine/cabinet/equipment");
      const before = resolveProjectEquipment(project).find(
        (r) => r.cabinetId === equipment.cabinetId,
      );
      const after = resolveProjectEquipment(validation.data).find(
        (r) => r.cabinetId === equipment.cabinetId,
      )!;
      const oldParts = generateParts(project).filter(
        (p) => p.objectId === equipment.cabinetId,
      );
      return {
        ok: true as const,
        revision,
        warnings: [],
        data: {
          equipment,
          before: before?.billOfMaterials.hardware ?? [],
          after: after.billOfMaterials.hardware,
          changedParts: after.parts
            .filter((p) => {
              const old = oldParts.find((o) => o.id === p.id);
              return !old || JSON.stringify(old) !== JSON.stringify(p);
            })
            .map((p) => p.id),
          operationsBefore: before?.technology.operations.length ?? 0,
          operationsAfter: after.technology.operations.length,
          requirements: after.requirements,
          selections: after.selections,
        },
      };
    } catch (e) {
      return this.fail(
        e instanceof Error ? e.message : "Błąd podglądu wyposażenia.",
      );
    }
  }
  listTypes = listTypes;
  describeType = describeType;
  getHardwareDependencies() {
    return structuredClone(getHardwareBundle(this.project) ?? null);
  }
  async resolveAuthoredHardware() {
    const bundle = getHardwareBundle(this.project);
    if (!bundle) return [];
    return (
      await import("../hardware/authoring/resolve")
    ).resolveAuthoredProject(this.project, bundle);
  }
  serializeProject() {
    return JSON.stringify(documentValue(this.project), null, 2);
  }
  importText(text: string): ApiResult<Project | null> {
    const result = validateDocument(text);
    if (!result.ok) return result;
    this.incomingHardware = getHardwareBundle(result.data) ?? null;
    try {
      return this.execute({ op: "import_project", payload: result.data });
    } finally {
      this.incomingHardware = undefined;
    }
  }
  /** View state only: independent panel or coupled assembly, no document/history mutation. */
  setFrontOpening(id: string, progress: number): ApiResult<null> {
    if (!Number.isFinite(progress) || progress < 0 || progress > 1)
      return this.fail("Postęp otwarcia musi należeć do0..1.");
    if (this.project.schemaVersion === 3) {
      const movingPart = generateParts(this.project).find(
        (part) =>
          part.frontMotion &&
          (part.frontMotion.assemblyId === id ||
            part.frontMotion.motionId === id ||
            part.frontMotion.graph.some((motion) => motion.id === id)),
      );
      if (movingPart?.frontMotion) {
        // A paired door has one driver per leaf. Folds and drawers share a driver.
        const { graph, assemblyId } = movingPart.frontMotion;
        for (const motion of graph) {
          if (id === assemblyId || motion.id === id) {
            this.doorAngles[motion.driverId ?? motion.partIds[0]] = progress * 90;
          }
        }
        this.notify();
        return this.success(null);
      }
    }
    for (const object of this.project.objects) {
      if (object.type !== "cabinet.basic" || this.project.schemaVersion !== 3)
        continue;
      const layout = this.project.layouts.find(
        (l) => l.cabinetId === object.id,
      );
      if (!layout || !isSectionDoorLayout(layout)) continue;
      const fronts = workspaceForCabinet(this.project, object.id).fronts;
      const f = fronts.find(
        (f) =>
          `${object.id}/fronts/${f.definition.id}` === id ||
          f.panels.some((p) => p.id === id),
      );
      if (!f) continue;
      if (f.mechanism === "fixed")
        return this.fail("Front stały nie ma ruchu.");
      const assembly = `${object.id}/fronts/${f.definition.id}`;
      if (f.mechanism === "fold-up") this.doorAngles[assembly] = progress * 90;
      else
        for (const p of f.panels)
          if (id === assembly || id === p.id)
            this.doorAngles[p.id] = progress * 90;
      this.notify();
      return this.success(null);
    }
    return this.fail("Nie znaleziono zespołu frontu.");
  }
  applyHardware(
    bundle: HardwareBundle,
    expectedRevision: number,
  ): ApiResult<Project | null> {
    if (expectedRevision !== this.revision)
      return this.fail("Projekt zmienił się podczas edycji. Spróbuj ponownie.");
    const result = withHardware(this.project, bundle);
    if (!result.ok) return result;
    return this.importText(JSON.stringify(documentValue(result.data)));
  }
  query(request: ExportQuery): Promise<ApiResult<Blob>>;
  query(request: { op: "get_project" }): ApiResult<Project>;
  query(request: {
    op: "get_parts";
  }): ApiResult<ReturnType<typeof generateParts>>;
  query(request: {
    op: "generate_cutlist";
  }): ApiResult<ReturnType<typeof generateCutlist>>;
  query(request: { op: "list_types" }): ApiResult<ReturnType<typeof listTypes>>;
  query(request: {
    op: "describe_type";
    payload: TypeId;
  }): ApiResult<ReturnType<typeof describeType>>;
  query(request: {
    op: "validate_project";
    payload: unknown;
  }): ApiResult<Project>;
  query(request: Query): ApiResult<unknown>;
  query(
    request: Query | ExportQuery,
  ): ApiResult<unknown> | Promise<ApiResult<Blob>> {
    switch (request.op) {
      case "get_project":
        return this.success(structuredClone(this.project));
      case "get_parts":
        return this.success(generateParts(this.project));
      case "generate_cutlist":
        return this.success(generateCutlist(this.project));
      case "validate_project": {
        const result = validateProject(request.payload);
        return result.ok ? this.success(result.data, result.warnings) : result;
      }
      case "list_types":
        return this.success(listTypes());
      case "describe_type":
        return Object.hasOwn(
          Object.fromEntries(listTypes().map((t) => [t.typeId, true])),
          request.payload,
        )
          ? this.success(describeType(request.payload))
          : this.fail("Nieznany typ obiektu.");
      case "export_model":
        return this.exportModel(request.payload.format, request.payload.opened);
    }
  }
  async exportModel(
    format: ModelFormat,
    opened = false,
  ): Promise<ApiResult<Blob>> {
    const project = structuredClone(this.project);
    const revision = this.revision;
    const angles = opened ? { ...this.doorAngles } : {};
    try {
      if (format !== "obj" && format !== "glb")
        return this.fail("Nieznany format eksportu.");
      const { exportModel } = await import("../export/model");
      return {
        ok: true,
        revision,
        data: await exportModel(project, format, angles),
        warnings: [],
      };
    } catch {
      return this.fail("Nie udało się wyeksportować modelu.");
    }
  }
}
export function createApi(initial?: unknown) {
  return new ProjectApi(initial);
}
export function validationMessages(
  result: Validation<unknown> | ApiResult<unknown>,
): string {
  return result.ok
    ? ""
    : result.errors
        .map(
          (error) => `${error.path ? error.path + ": " : ""}${error.message}`,
        )
        .join("\n");
}
