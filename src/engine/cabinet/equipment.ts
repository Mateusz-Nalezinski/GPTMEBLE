import type { FurnitureObject, Project } from "../../domain/schema";
import {
  resolveDoorSettings,
  cabinetEquipmentSchema,
  type CabinetEquipment,
  type EquipmentChoice,
} from "../../domain/equipment";
import { generateResolvedCabinet } from "./generate";
import { resolveCabinetV1 } from "./adapter-v1";
import { resolveHingeFit } from "../../hardware/hinge-fit";
import {
  loadCatalogue,
  type HardwareCatalogue,
} from "../../hardware/catalogue/library";
import { gtvCatalogueInput } from "../../hardware/catalogue/gtv";
import { resolveTechnology } from "../../hardware/technology/resolve";
import type { HardwarePlanV2 } from "../../hardware/technology/plan";
import { valueOf, type Product } from "../../hardware/schema";
import type { Part } from "../parts";
import { freezeDeep } from "./model";
import { BASIC_DOOR_POLICY } from "../../domain/equipment-policy";
import { CABINET_CORE_POLICY } from "../../domain/construction-policy";
import { gtvCoreCatalogueInput } from "../../hardware/catalogue/gtv-core";
import { selectEquipment, type SelectionTrace } from "./equipment-selection";
import { resolveConstruction } from "./equipment-construction";

let catalogue: HardwareCatalogue | undefined;
export const equipmentCatalogue = () =>
  (catalogue ??= loadCatalogue(gtvCatalogueInput()));
let coreCatalogue: HardwareCatalogue | undefined;
export const coreEquipmentCatalogue = () =>
  (coreCatalogue ??= loadCatalogue(gtvCoreCatalogueInput()));
export interface EquipmentRequirement {
  id: string;
  componentId: string;
  role: "hinges" | "handle" | "fastenings" | "shelf-support" | "carcass-joints";
  status: "resolved" | "unknown" | "disabled" | "incompatible";
  message: string;
}
export interface CabinetComponent {
  id: string;
  parentId: string;
  kind: "door" | "shelf" | "carcass";
  partIds: string[];
  settings?: ReturnType<typeof resolveDoorSettings>;
}
type Cabinet = Extract<FurnitureObject, { type: "cabinet.basic" }>;
const ref = (p: Product) => ({
  manufacturer: p.manufacturer,
  sku: p.sku,
  version: p.version,
});
const message = (e: unknown) =>
  e instanceof Error ? e.message : "Nieprawidłowe wyposażenie.";

/** One cabinet, one set of plates, then equipment/operations derived from those plates. */
export function resolveCabinetEquipment(
  object: Cabinet,
  rawEquipment: CabinetEquipment,
  library = rawEquipment.catalogueVersion === "2.1.0"
    ? coreEquipmentCatalogue()
    : equipmentCatalogue(),
  prepared?: {
    parts: Part[];
    doors: Map<
      string,
      {
        hand: "left" | "right" | "up" | "down";
        sideId?: string;
        key: string;
        unsupportedHinge?: string;
        handlePlacement?: {
          x: number;
          y: number;
          orientation: "vertical" | "horizontal";
        };
      }
    >;
    settings?: Map<string, ReturnType<typeof resolveDoorSettings>>;
  },
) {
  const equipment = cabinetEquipmentSchema.parse(rawEquipment);
  if (equipment.cabinetId !== object.id)
    throw new Error("Wyposażenie wskazuje inną szafkę.");
  if (library.data.version !== equipment.catalogueVersion)
    throw new Error(
      "Wersja biblioteki nie odpowiada zapisanej intencji wyposażenia.",
    );
  if (
    (equipment.policy === "cabinet-core@1") !==
    (equipment.catalogueVersion === "2.1.0")
  )
    throw new Error(
      "Reguła cabinet-core@1 wymaga przypiętego katalogu2.1.0; basic-door@1 zachowuje2.0.0.",
    );
  const cabinet = resolveCabinetV1(object);
  const parts =
    prepared?.parts ??
    generateResolvedCabinet(
      cabinet,
      equipment.policy === "cabinet-core@1" &&
        equipment.shelves?.kind === "adjustable"
        ? equipment.shelves.clearance
        : 0,
    );
  const requirements: EquipmentRequirement[] = [];
  const selections: SelectionTrace[] = [];
  const components: CabinetComponent[] = [];
  const plan: HardwarePlanV2 = {
    hardwareSchemaVersion: 2,
    cabinetId: cabinet.id,
    legacyIntents: [],
    mounts: [],
    workshopOperations: [],
  };
  const need = (
    componentId: string,
    role: EquipmentRequirement["role"],
    status: EquipmentRequirement["status"],
    text: string,
  ) => {
    requirements.push({
      id: `${componentId}/${role}`,
      componentId,
      role,
      status,
      message: text,
    });
  };
  function choose(
    choice: EquipmentChoice,
    family: Product["family"],
    fit: (p: Product) => void,
  ) {
    if (choice.mode === "none" || choice.mode === "generic") return undefined;
    const products =
      choice.mode === "manual"
        ? [library.get(choice.product).legacy]
        : library.legacy.products.filter((p) => p.family === family);
    const failures: string[] = [];
    for (const product of products) {
      if (!product || product.family !== family) {
        failures.push("Niezgodna rodzina produktu.");
        continue;
      }
      try {
        if (!library.get(ref(product)).readiness.visual)
          throw new Error("Niekompletne dane geometrii montażowej produktu.");
        fit(product);
        return product;
      } catch (e) {
        failures.push(message(e));
      }
    }
    throw new Error(
      choice.mode === "manual"
        ? (failures[0] ?? "Brak obsługi wskazanego produktu.")
        : `Brak potwierdzonego automatycznego doboru. ${failures[0] ?? "Brak profilu rodziny."}`,
    );
  }
  function resolveChoice(
    componentId: string,
    role: "hinges" | "handle",
    choice: EquipmentChoice,
    family: Product["family"],
    fit: (p: Product) => void,
  ) {
    try {
      const selected =
        equipment.policy === "cabinet-core@1"
          ? selectEquipment(
              library,
              choice,
              family,
              (entry) => {
                if (!entry.legacy || !entry.readiness.visual)
                  throw new Error("Niekompletna geometria produktu.");
                fit(entry.legacy);
              },
              componentId + "/" + role,
              selections,
            )?.legacy
          : choose(choice, family, fit);
      need(
        componentId,
        role,
        selected ? "resolved" : choice.mode === "none" ? "disabled" : "unknown",
        selected
          ? `${selected.manufacturer} ${selected.sku}@${selected.version}: pozycjonowanie; nie jest to zatwierdzenie wykonawcze.`
          : choice.mode === "none"
            ? "Jawnie wyłączono wyposażenie; wymaganie konstrukcyjne wymaga decyzji użytkownika."
            : "Tryb ogólny: brak potwierdzonego SKU, geometrii montażu i wierceń.",
      );
      return selected;
    } catch (e) {
      need(componentId, role, "incompatible", message(e));
      return undefined;
    }
  }
  const doors = parts.filter((p) => p.role === "door");
  for (const [index, door] of doors.entries()) {
    const componentId = `${door.id}/component`;
    const settings =
      prepared?.settings?.get(door.id) ??
      resolveDoorSettings(equipment, door.id);
    components.push({
      id: componentId,
      parentId: cabinet.id,
      kind: "door",
      partIds: [door.id],
      settings,
    });
    const binding = prepared?.doors.get(door.id);
    const hand =
      binding?.hand === "right"
        ? "right"
        : binding
          ? "left"
          : index === 0
            ? "left"
            : "right";
    const vertical = binding?.hand === "up" || binding?.hand === "down";
    const intentKey = binding?.key ?? `door-${index}`;
    const side = binding
      ? parts.find((p) => p.id === binding.sideId)
      : parts.find((p) => p.role === `side-${hand}`);
    // Workshop positioning policy, not manufacturer capacity certification.
    const margin = Math.min(
      BASIC_DOOR_POLICY.hingeEndInsetMm,
      door.height * BASIC_DOOR_POLICY.shortDoorInsetFraction,
    );
    const mounts = Array.from({ length: settings.hingeCount }, (_, i) => ({
      key:
        i === 0
          ? "lower"
          : i === settings.hingeCount - 1
            ? "upper"
            : `middle-${i}`,
      y:
        door.position[1] +
        margin +
        ((door.height - 2 * margin) * i) / (settings.hingeCount - 1),
    }));
    const hinge = resolveChoice(
      componentId,
      "hinges",
      settings.hinges,
      "hinge.cup",
      (p) => {
        if (binding?.unsupportedHinge) throw Error(binding.unsupportedHinge);
        if (!side)
          throw Error(
            "Nie znaleziono jednej ciągłej płyty pod zawiasy tych drzwi.",
          );
        const fit = resolveHingeFit(p, door, side, hand);
        if (margin < fit.mountHalfSpan || mounts[1].y - mounts[0].y < fit.d)
          throw new Error("Puszki zawiasów nie mieszczą się na froncie.");
        if (
          mounts.some(
            (m) =>
              m.y - fit.mountHalfSpan < side.position[1] ||
              m.y + fit.mountHalfSpan > side.position[1] + side.height,
          )
        )
          throw Error(
            "Punkty mocowania zawiasów wychodzą poza podporę frontu.",
          );
      },
    );
    if (hinge && side)
      plan.legacyIntents.push({
        id: `${intentKey}-hinges`,
        kind: "hinge",
        product: ref(hinge),
        sectionId: "root",
        doorId: door.id,
        sideId: side.id,
        hand,
        mounts,
      });
    const handle = resolveChoice(
      componentId,
      "handle",
      settings.handle,
      "handle.bar",
      (p) => {
        if (p.family !== "handle.bar")
          throw new Error("Niezgodna rodzina uchwytu.");
        const pitch = valueOf(p.profile.pitch);
        if (binding?.handlePlacement && pitch !== undefined) {
          const h = binding.handlePlacement,
            dx = h.orientation === "horizontal" ? pitch / 2 : 0,
            dy = h.orientation === "vertical" ? pitch / 2 : 0;
          if (
            h.x - dx < 0 ||
            h.x + dx > door.width ||
            h.y - dy < 0 ||
            h.y + dy > door.height
          )
            throw Error("Otwory uchwytu wychodzą poza front.");
        }
        const length = valueOf(p.dimensions.drawing.length),
          width = valueOf(p.dimensions.drawing.width);
        if (
          pitch === undefined ||
          length === undefined ||
          width === undefined ||
          length > (vertical ? door.width : door.height) ||
          width / 2 > BASIC_DOOR_POLICY.handleEdgeInsetMm ||
          pitch >= (vertical ? door.width : door.height) ||
          (vertical ? door.height : door.width) <
            2 * BASIC_DOOR_POLICY.handleEdgeInsetMm
        )
          throw new Error("Brak miejsca na uchwyt o potwierdzonym rozstawie.");
      },
    );
    if (handle)
      plan.legacyIntents.push({
        id: `${intentKey}-handle`,
        kind: "handle",
        product: ref(handle),
        sectionId: "root",
        partId: door.id,
        center: binding?.handlePlacement
          ? [binding.handlePlacement.x, binding.handlePlacement.y]
          : vertical
            ? [
                door.width / 2,
                binding?.hand === "up"
                  ? BASIC_DOOR_POLICY.handleEdgeInsetMm
                  : door.height - BASIC_DOOR_POLICY.handleEdgeInsetMm,
              ]
            : [
                hand === "left"
                  ? door.width - BASIC_DOOR_POLICY.handleEdgeInsetMm
                  : BASIC_DOOR_POLICY.handleEdgeInsetMm,
                door.height / 2,
              ],
        orientation:
          binding?.handlePlacement?.orientation ??
          (vertical ? "horizontal" : "vertical"),
      });
    if (hinge || handle)
      need(
        componentId,
        "fastenings",
        "unknown",
        "Długości śrub, piloty i nośność wymagają potwierdzonych danych. Liczba i pozycje zawiasów to jawna reguła rozmieszczenia warsztatowego, bez potwierdzenia obciążenia.",
      );
  }
  for (const part of parts.filter((p) => p.role === "shelf")) {
    const id = `${part.id}/component`;
    components.push({
      id,
      parentId: cabinet.id,
      kind: "shelf",
      partIds: [part.id],
    });
    if (equipment.policy !== "cabinet-core@1")
      need(
        id,
        "shelf-support",
        "unknown",
        "Geometria półki istnieje; sposób podparcia i mocowania nie jest jeszcze rozwiązany automatycznie.",
      );
  }
  const carcassId = `${cabinet.id}/carcass`;
  components.push({
    id: carcassId,
    parentId: cabinet.id,
    kind: "carcass",
    partIds: parts
      .filter((p) => !["door", "shelf"].includes(p.role))
      .map((p) => p.id),
  });
  if (equipment.policy !== "cabinet-core@1")
    need(
      carcassId,
      "carcass-joints",
      "unknown",
      "Połączenia korpusu nie zostały automatycznie zatwierdzone.",
    );
  resolveConstruction(
    parts,
    equipment,
    library,
    plan,
    requirements,
    selections,
  );
  const technology = resolveTechnology(cabinet, plan, library, parts);
  // Explicit conservative shelf-grid / hinge-bore proximity; unknown pilot diameters never imply clearance.
  const constructionConflicts = technology.operations
    .filter((o) => o.hardwareId.startsWith("shelf-"))
    .flatMap((shelfOp) => {
      const uv = valueOf(shelfOp.uv);
      if (!uv) return [];
      return technology.operations
        .filter(
          (o) =>
            o.partId === shelfOp.partId && o.hardwareId.includes("-hinges/"),
        )
        .flatMap((hingeOp) => {
          const other = valueOf(hingeOp.uv);
          if (!other) return [];
          const a = valueOf(shelfOp.diameter),
            b = valueOf(hingeOp.diameter);
          const distance = Math.hypot(uv[0] - other[0], uv[1] - other[1]);
          // 8mm is a workshop review radius, not an asserted bore size or a manufacturer tolerance.
          return distance <=
            (a !== undefined && b !== undefined
              ? (a + b) / 2
              : CABINET_CORE_POLICY.boreReviewRadiusMm)
            ? [
                {
                  shelfOperationId: shelfOp.id,
                  hingeOperationId: hingeOp.id,
                  partId: shelfOp.partId,
                  status:
                    a === undefined || b === undefined
                      ? ("unknown" as const)
                      : ("potential" as const),
                  message:
                    "Siatka półki blisko mocowania zawiasu; sprawdź średnice, tolerancje i bryły. Promień przeglądu8 mm jest regułą warsztatową, bez certyfikacji prześwitu.",
                },
              ]
            : [];
        });
    });
  const layout = prepared
    ? {
        ...CABINET_CORE_POLICY,
        id: "section-doors@1",
        sourceId: "workshop-section-doors-v1",
      }
    : equipment.policy === "cabinet-core@1"
      ? CABINET_CORE_POLICY
      : BASIC_DOOR_POLICY;
  // The chosen layout is a workshop design decision, not a manufacturer hole position.
  for (const op of technology.operations) {
    op.authority = "workshop";
    op.sources = [...new Set([...op.sources, layout.sourceId])];
    for (const fact of [op.uv, op.entry])
      if (fact.state === "known") {
        fact.sources = [...new Set([...fact.sources, layout.sourceId])];
        fact.note += ` Rozmieszczenie według jawnej reguły ${layout.id}; bez kwalifikacji nośności.`;
      }
  }
  const hardware = new Map<
    string,
    { product: ReturnType<typeof ref>; instances: number; intentIds: string[] }
  >();
  for (const intent of plan.legacyIntents) {
    const key = `${intent.product.manufacturer}/${intent.product.sku}@${intent.product.version}`;
    const row = hardware.get(key) ?? {
      product: intent.product,
      instances: 0,
      intentIds: [],
    };
    row.instances +=
      intent.kind === "hinge"
        ? intent.mounts.length
        : intent.kind === "slide"
          ? 2
          : 1;
    row.intentIds.push(intent.id);
    hardware.set(key, row);
  }
  for (const intent of plan.mounts) {
    const key = `${intent.product.manufacturer}/${intent.product.sku}@${intent.product.version}`;
    const row = hardware.get(key) ?? {
      product: intent.product,
      instances: 0,
      intentIds: [],
    };
    row.instances +=
      intent.kind === "row"
        ? (intent.occupiedRows?.length ?? intent.count) * intent.columns.length
        : intent.kind === "joint"
          ? intent.stations.length
          : intent.kind === "undermount"
            ? 2
            : 1;
    row.intentIds.push(intent.id);
    hardware.set(key, row);
  }
  const billOfMaterials = {
    hardware: [...hardware.values()],
    fastenings: technology.fastenings.flatMap((f) =>
      f.requirements.map((requirement) => ({
        intentId: f.hardwareId,
        role: requirement.role,
        quantity:
          valueOf(requirement.quantity) === undefined
            ? null
            : valueOf(requirement.quantity)! * f.instances,
        requirement,
      })),
    ),
    orderingReady: false as const,
  };
  return {
    cabinetId: cabinet.id,
    equipment,
    components,
    requirements,
    parts,
    technology,
    billOfMaterials,
    layoutPolicy: layout,
    selections,
    constructionConflicts,
    productionReady: false as const,
  };
}
export type FunctionalCabinet = ReturnType<typeof resolveCabinetEquipment>;
const cache = new WeakMap<object, FunctionalCabinet[]>();
export const deeplyFrozen = (value: unknown): boolean =>
  !value ||
  typeof value !== "object" ||
  (Object.isFrozen(value) && Object.values(value).every(deeplyFrozen));
/** Frozen API snapshots may be cached; mutable caller input is recalculated. */
export function resolveProjectEquipment(project: Project): FunctionalCabinet[] {
  if (project.schemaVersion === 1) return [];
  const cached = cache.get(project);
  if (cached) return cached;
  const results = project.equipment.map((equipment) => {
    const cabinet = project.objects.find(
      (o): o is Cabinet =>
        o.id === equipment.cabinetId && o.type === "cabinet.basic",
    );
    if (!cabinet) throw new Error("Brak szafki dla wyposażenia.");
    return resolveCabinetEquipment(cabinet, equipment);
  });
  if (deeplyFrozen(project)) {
    freezeDeep(results);
    cache.set(project, results);
  }
  return results;
}
export function componentForPart(
  result: FunctionalCabinet,
  part: Part | string,
) {
  const id = typeof part === "string" ? part : part.id;
  return result.components.find((c) => c.partIds.includes(id));
}
