import type { Project } from "../../domain/schema";
import {
  FIXED_JOINT_POLICY as policy,
  type JointSystem,
} from "../../domain/interior-mounting";
import type { Part } from "../parts";
import { generateParts } from "../index";
import { resolveCabinetLayout } from "../../domain/layout";
import { coreEquipmentCatalogue, deeplyFrozen } from "./equipment";
import {
  selectEquipment,
  type SelectionTrace,
  type CatalogueEntry,
} from "./equipment-selection";
import type { EquipmentChoice } from "../../domain/equipment";
import { instantiatePairedMount } from "../../hardware/technology/paired-mount";
import { faceSpace } from "../../hardware/technology/frames";
import { inspectTechnologyCollisions } from "../../hardware/technology/validate";
import { buildSheetDrawing } from "../../hardware/technology/drawing";
import type { Diagnostic } from "../../hardware/operations";
import {
  checkCollisions,
  intersectBounds,
  type Collider,
  type Contact,
} from "../../hardware/collision";
import { valueOf, type Vec } from "../../hardware/schema";
import {
  add,
  scale,
  identityFrame,
  rotateY,
  boxBounds,
} from "../../hardware/math";
import { freezeDeep } from "./model";

interface Joint {
  id: string;
  moduleId: string;
  host: Part;
  edge: Part;
  end: string;
  face: "A" | "B";
  edgeFace: "U0" | "U1" | "V0" | "V1";
  point: Vec;
  low: number;
  high: number;
  system: JointSystem;
}
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const contains = (part: Part, p: Vec) =>
  p.every(
    (v, i) =>
      v > part.position[i] + 1e-6 && v < part.position[i] + part.size[i] - 1e-6,
  );
const ref = (p: CatalogueEntry["product"]) => ({
  manufacturer: p.manufacturer,
  sku: p.sku,
  version: p.version,
});

/** Contacts derive from actual engine plates; no independent cabinet geometry or imported scripts. */
export function resolveInteriorMounts(
  project: Project,
  cabinetId: string,
  library = coreEquipmentCatalogue(),
) {
  const layout =
    project.schemaVersion === 3
      ? project.layouts.find((l) => l.cabinetId === cabinetId)
      : undefined;
  if (!layout || layout.layoutVersion === 1)
    throw Error("Włącz automatyczne mocowania układu v2.");
  const object = project.objects.find((o) => o.id === cabinetId);
  if (!object || object.type !== "cabinet.basic")
    throw Error("Nie znaleziono korpusu.");
  if (library.data.version !== layout.mounting.catalogueVersion)
    throw Error("Niezgodna przypięta wersja katalogu.");
  const resolved = resolveCabinetLayout(object.params, layout);
  const parts = generateParts(project).filter((p) => p.objectId === cabinetId);
  const diagnostics: Diagnostic[] = [],
    selections: SelectionTrace[] = [],
    joints: Joint[] = [];
  const report = (
    id: string,
    code: string,
    message: string,
    severity: Diagnostic["severity"] = "error",
  ) => diagnostics.push({ id, code, message, severity });
  for (const module of resolved.modules) {
    const edge = parts.find((p) => p.id === module.partId)!;
    const shelf = module.definition.kind === "shelf",
      axis = shelf ? 0 : 1,
      tangent = shelf ? 1 : 0;
    const system = module.definition.mounting?.system ?? layout.mounting.system;
    for (const side of [0, 1] as const) {
      const end = shelf ? (side ? "right" : "left") : side ? "top" : "bottom";
      const coordinate = edge.position[axis] + side * edge.size[axis];
      const candidates = parts.filter(
        (p) =>
          p.id !== edge.id &&
          p.plane === (shelf ? "yz" : "xz") &&
          near(p.position[axis] + (side ? 0 : p.size[axis]), coordinate) &&
          p.position[tangent] <= edge.position[tangent] + 1e-6 &&
          p.position[tangent] + p.size[tangent] >=
            edge.position[tangent] + edge.size[tangent] - 1e-6 &&
          Math.min(p.position[2] + p.size[2], edge.position[2] + edge.size[2]) >
            Math.max(p.position[2], edge.position[2]),
      );
      const id = `${module.partId}/joint/${end}`;
      if (candidates.length !== 1) {
        report(
          id,
          "SUPPORT_NOT_RESOLVED",
          "Nie znaleziono jednoznacznej płyty podpierającej krawędź modułu.",
        );
        continue;
      }
      const host = candidates[0],
        point: Vec = [...edge.position];
      point[axis] = coordinate;
      point[tangent] += edge.size[tangent] / 2;
      const face = near(faceSpace(host, "A").entry[axis], coordinate)
        ? "A"
        : "B";
      joints.push({
        id,
        moduleId: module.definition.id,
        host,
        edge,
        end,
        face,
        edgeFace: shelf ? (side ? "U1" : "U0") : side ? "V1" : "V0",
        point,
        low: Math.max(host.position[2], edge.position[2]),
        high: Math.min(
          host.position[2] + host.size[2],
          edge.position[2] + edge.size[2],
        ),
        system,
      });
    }
  }
  joints.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  type Mount = ReturnType<typeof instantiatePairedMount> & {
    id: string;
    connectionId: string;
    moduleId: string;
    hostId: string;
    edgeId: string;
    product: ReturnType<typeof ref>;
    family: string;
    station: number;
    shifted: boolean;
    reason: string;
  };
  const mounts: Mount[] = [];
  const mountBounds = new Map<string, ReturnType<typeof boxBounds>[]>();
  for (const joint of joints) {
    if (joint.system === "none") {
      report(
        joint.id,
        "JOINT_DISABLED",
        "Mocowanie modułu jest jawnie wyłączone.",
        "unknown",
      );
      continue;
    }
    const span = joint.high - joint.low;
    if (span <= 2 * policy.depthInset) {
      report(
        joint.id,
        "JOINT_SPACE",
        "Za mała wspólna głębokość na dwie stacje reguły fixed-joints@1 (odsunięcie50 mm).",
      );
      continue;
    }
    const primaryInward = faceSpace(joint.host, joint.face).inward;
    const blocked = (z: number) => {
      const at: Vec = [...joint.point];
      at[2] = z;
      const probe = add(at, scale(primaryInward, joint.host.thickness + 0.1));
      return parts.some(
        (p) =>
          p.id !== joint.host.id &&
          p.id !== joint.edge.id &&
          contains(p, probe),
      );
    };
    const blockedHead = [
      joint.low + policy.depthInset,
      joint.high - policy.depthInset,
    ].some(blocked);
    const system =
      joint.system === "auto"
        ? blockedHead
          ? "dowel"
          : "confirmat"
        : joint.system;
    let reason =
      joint.system === "auto"
        ? blockedHead
          ? "Kołki: przeciwna powierzchnia jest zasłonięta przez inną płytę."
          : "Konfirmaty: dostępna przeciwna powierzchnia, zgodny zasięg nominalny."
        : "Jawny system użytkownika; nie podmieniono ręcznego wyboru.";
    const kinds: ("confirmat" | "dowel")[] =
      system === "confirmat-dowel"
        ? ["confirmat", "dowel"]
        : [system as "confirmat" | "dowel"];
    for (const kind of kinds) {
      let entry: CatalogueEntry | undefined;
      try {
        const choice = layout.mounting[kind];
        const preferred =
          kind === "confirmat"
            ? policy.preferredConfirmat
            : policy.preferredDowel;
        const effective: EquipmentChoice =
          choice.mode === "auto" && !choice.preferred
            ? { ...choice, preferred: [preferred] }
            : choice;
        entry = selectEquipment(
          library,
          effective,
          kind === "confirmat" ? "fastener.confirmat" : "joint.dowel",
          ({ product: p }) => {
            if (p.family !== "fastener.confirmat" && p.family !== "joint.dowel")
              throw Error("Niezgodna rodzina.");
            const l = valueOf(p.profile.length),
              dia = valueOf(p.profile.diameter),
              range = valueOf(p.boardThickness);
            if (
              l === undefined ||
              dia === undefined ||
              dia >= joint.edge.thickness ||
              (kind === "confirmat" &&
                (l <= joint.host.thickness ||
                  l - joint.host.thickness >=
                    joint.edge.size[joint.edge.plane === "xz" ? 0 : 1])) ||
              (kind === "dowel" &&
                l >=
                  joint.host.thickness +
                    joint.edge.size[joint.edge.plane === "xz" ? 0 : 1])
            )
              throw Error("Łącznik nie mieści się w rzeczywistych płytach.");
            if (kind === "dowel" && l !== undefined) {
              const insertion =
                layout.mounting.drilling.dowelHostInsertion ?? l / 2;
              if (
                insertion >= joint.host.thickness ||
                l - insertion >=
                  joint.edge.size[joint.edge.plane === "xz" ? 0 : 1]
              )
                throw Error(
                  "Osadzenie nominalne kołka nie mieści się w dwóch płytach. Podaj potwierdzone osadzenie lub wybierz inny łącznik.",
                );
            }
            if (
              range &&
              [joint.host, joint.edge].some(
                (p) => p.thickness < range.min || p.thickness > range.max,
              )
            )
              throw Error("Niezgodna grubość płyty.");
          },
          joint.id + "/" + kind,
          selections,
        );
        if (!entry) {
          report(
            joint.id,
            "JOINT_UNRESOLVED",
            `Tryb ${choice.mode}: brak fizycznego łącznika i wierceń.`,
            "unknown",
          );
          continue;
        }
      } catch (e) {
        if (
          joint.system === "auto" &&
          kind === "confirmat" &&
          layout.mounting.confirmat.mode === "auto" &&
          !kinds.includes("dowel")
        ) {
          kinds.push("dowel");
          reason =
            "Kołki: brak konfirmatu o nominalnym zasięgu mieszczącym się w dwóch płytach. Odrzucone kandydatury zachowano w śladzie doboru.";
          continue;
        }
        report(
          joint.id,
          "JOINT_SELECTION",
          e instanceof Error ? e.message : "Niezgodny łącznik.",
        );
        continue;
      }
      if (kind === "dowel" && entry.product.family === "joint.dowel") {
        const l = valueOf(entry.product.profile.length),
          a = layout.mounting.drilling.dowelHostDepth,
          b = layout.mounting.drilling.dowelEdgeDepth;
        const insertion = layout.mounting.drilling.dowelHostInsertion;
        if (insertion === undefined)
          report(
            joint.id,
            "DOWEL_INSERTION_UNKNOWN",
            "Nieznany podział osadzenia kołka; wyśrodkowany model3D jest tylko przybliżeniem, nie wynikiem z głębokości otworów.",
            "unknown",
          );
        else if (
          insertion >= joint.host.thickness ||
          (a !== undefined && insertion > a) ||
          (l !== undefined && b !== undefined && l - insertion > b)
        )
          report(
            joint.id,
            "DOWEL_EMBEDMENT",
            "Osadzenie kołka nie mieści się w płycie lub w zadanych otworach.",
          );
        if (l !== undefined && a !== undefined && b !== undefined && a + b < l)
          report(
            joint.id,
            "DOWEL_EMBEDMENT",
            "Suma głębokości otworów jest mniejsza niż długość kołka.",
          );
      }
      const inset =
        kind === "dowel" && system === "confirmat-dowel"
          ? policy.mixedInset
          : policy.depthInset;
      if (span <= 2 * inset) {
        report(
          joint.id,
          "JOINT_SPACE",
          "Brak miejsca na osobne stacje kołków i konfirmatów.",
        );
        continue;
      }
      for (const side of [0, 1] as const) {
        const id = `${joint.id}/${kind}-${side}`,
          base = side ? joint.high - inset : joint.low + inset;
        const build = (z: number) => {
          const contact: Vec = [...joint.point];
          contact[2] = z;
          return instantiatePairedMount({
            id,
            entry: entry!,
            host: joint.host,
            edge: joint.edge,
            hostFace: joint.face,
            edgeFace: joint.edgeFace,
            contact,
            drilling: layout.mounting.drilling,
            detailed: true,
          });
        };
        let at = base,
          instance = build(at),
          clear = false;
        for (const step of [0, 1, -1, 2, -2, 3, -3, 4, -4]) {
          const shift = step * policy.stagger;
          const z = base + shift;
          if (
            z < joint.low + policy.depthInset ||
            z > joint.high - policy.depthInset
          )
            continue;
          const candidate = build(z);
          const candidateBounds = candidate.control.map((c) =>
            boxBounds(c.frame, c.size),
          );
          if (kind === "confirmat" && blocked(z)) continue;
          if (
            mounts.some(
              (m) =>
                mountBounds
                  .get(m.id)!
                  .some((a) =>
                    candidateBounds.some((b) => intersectBounds(a, b, 0.05)),
                  ) &&
                checkCollisions([
                  ...m.control,
                  ...candidate.control,
                ]).collisions.some(
                  (c) =>
                    c.a.startsWith(m.id + "/") !== c.b.startsWith(m.id + "/") &&
                    c.status !== "intended",
                ),
            )
          )
            continue;
          at = z;
          instance = candidate;
          clear = true;
          break;
        }
        if (!clear)
          report(
            id,
            kind === "confirmat" && blocked(base)
              ? "ASSEMBLY_ACCESS"
              : "JOINT_COLLISION",
            "Nie znaleziono wolnej stacji mocowania. Zmień system połączenia lub układ; ręcznego wyboru nie zastąpiono.",
          );
        mountBounds.set(
          id,
          instance.control.map((c) => boxBounds(c.frame, c.size)),
        );
        mounts.push({
          ...instance,
          id,
          connectionId: joint.id,
          moduleId: joint.moduleId,
          hostId: joint.host.id,
          edgeId: joint.edge.id,
          product: ref(entry.product),
          family: entry.product.family,
          station: at,
          shifted: !near(at, base),
          reason,
        });
      }
    }
  }
  if (mounts.length > 800)
    throw Error("Przekroczony limit800 mocowań korpusu.");
  const operations = mounts.flatMap((m) => m.operations),
    visual = mounts.flatMap((m) => m.visual),
    controls = mounts.flatMap((m) => m.control);
  const technology = inspectTechnologyCollisions(parts, operations);
  diagnostics.push(...technology.check.diagnostics);
  const byOperation = new Map(operations.map((o) => [o.id, o]));
  const operationConflicts = technology.collision.collisions.filter((c) => {
    const a = byOperation.get(c.a),
      b = byOperation.get(c.b);
    // Only the explicit head seat and its own through-bore intentionally overlap.
    return !(
      a &&
      b &&
      a.hardwareId === b.hardwareId &&
      a.partId === b.partId &&
      (a.templateKey === "head-seat" || b.templateKey === "head-seat")
    );
  });
  for (const c of operationConflicts)
    report(
      c.a,
      "DRILLING_COLLISION",
      `Możliwe przecięcie operacji: ${c.a} / ${c.b}.`,
    );
  const plateColliders: Collider[] = parts.map((p) => ({
    id: p.id,
    ownerId: p.id,
    kind: "plate",
    frame: { ...identityFrame, origin: p.position },
    size: p.size,
    confidence: "exact-box",
  }));
  const contacts: Contact[] = [];
  for (const mount of mounts)
    for (const c of mount.control)
      for (const p of plateColliders.filter((p) =>
        [mount.hostId, mount.edgeId].includes(p.id),
      )) {
        const a = boxBounds(c.frame, c.size),
          b = boxBounds(p.frame, p.size),
          region = {
            min: a.min.map((n, i) => Math.max(n, b.min[i])) as Vec,
            max: a.max.map((n, i) => Math.min(n, b.max[i])) as Vec,
          };
        if (region.min.every((n, i) => n < region.max[i]))
          contacts.push({
            a: c.id,
            b: p.id,
            region,
            reason:
              "Nominalne osadzenie w dwóch wskazanych płytach; nie zatwierdza pasowania.",
          });
      }
  const hardwareCollisions = checkCollisions(
    [...plateColliders, ...controls],
    contacts,
  ).collisions.filter(
    (c) =>
      !(parts.some((p) => p.id === c.a) && parts.some((p) => p.id === c.b)),
  );
  for (const c of hardwareCollisions.filter((c) => c.status !== "intended"))
    report(
      c.a,
      "FASTENING_COLLISION",
      `Mocowanie koliduje z innym elementem: ${c.a} / ${c.b}.`,
    );
  const bill = new Map<
    string,
    {
      product: ReturnType<typeof ref>;
      quantity: number;
      connectionIds: string[];
    }
  >();
  for (const m of mounts) {
    const key = `${m.product.manufacturer}/${m.product.sku}@${m.product.version}`,
      row = bill.get(key) ?? {
        product: m.product,
        quantity: 0,
        connectionIds: [],
      };
    row.quantity++;
    row.connectionIds.push(m.id);
    bill.set(key, row);
  }
  const result = {
    version: 1 as const,
    cabinetId,
    policy: layout.mounting.policy,
    catalogueVersion: layout.mounting.catalogueVersion,
    parts,
    connections: joints.map((j) => ({
      id: j.id,
      moduleId: j.moduleId,
      hostId: j.host.id,
      edgeId: j.edge.id,
      end: j.end,
      system: j.system,
    })),
    mounts,
    operations: technology.check.operations,
    visual,
    controls,
    contacts,
    selections,
    billOfMaterials: [...bill.values()],
    diagnostics,
    hardwareCollisions,
    operationConflicts,
    unresolvedOperations: technology.unresolved,
    placementReady:
      mounts.length > 0 &&
      !diagnostics.some(
        (d) =>
          d.severity === "error" ||
          ["JOINT_DISABLED", "JOINT_UNRESOLVED"].includes(d.code),
      ),
    machiningReady: mounts.length > 0 && diagnostics.length === 0,
    productionReady: false as const,
    drawings: parts.map((p) => {
      const drawing = buildSheetDrawing(
        p,
        operations,
        rotateY(object.position, object.rotationYDeg),
      );
      const assemblyDiagnostics = diagnostics.filter(
        (d) => d.severity === "error" || d.code.startsWith("JOINT_"),
      );
      drawing.diagnostics.push(
        ...assemblyDiagnostics.filter(
          (d) =>
            !drawing.diagnostics.some(
              (x) => x.id === d.id && x.code === d.code,
            ),
        ),
      );
      if (assemblyDiagnostics.length) drawing.machiningReady = false;
      return drawing;
    }),
    sources: [
      ...library.data.sources,
      {
        id: "fixed-joints-v1",
        kind: "design",
        title: "GPTMEBLE fixed-joints@1 — reguła rozmieszczenia warsztatowego",
        url: "https://github.com/Mateusz-Nalezinski/GPTMEBLE/blob/feat/studio-cabinet-workspace/docs/INTERIOR_MOUNTING.md",
      },
      {
        id: "user-workshop-drilling-v1",
        kind: "design",
        title: "Parametry procesu jawnie wpisane przez użytkownika",
        url: "project:layouts.mounting.drilling",
      },
    ],
    unknowns: [
      "Zakres grubości i materiałów, tolerancje oraz wytrzymałość połączeń wymagają potwierdzenia.",
      "Bez danych pilotów i osadzenia rysunki pokazują znaki ?, nie gotowe wiercenia.",
      "Dostęp narzędzia i kolejność składania wymagają weryfikacji; sprawdzono jedynie zasłonięcie punktu wejścia.",
    ],
  };
  freezeDeep(result);
  return result;
}
export type InteriorMountResult = ReturnType<typeof resolveInteriorMounts>;
const cache = new WeakMap<Project, InteriorMountResult[]>();
export function resolveProjectInteriorMounts(project: Project) {
  let results = cache.get(project);
  if (!results) {
    results =
      project.schemaVersion === 3
        ? project.layouts
            .filter((l) => l.layoutVersion !== 1)
            .map((l) => resolveInteriorMounts(project, l.cabinetId))
        : [];
    if (deeplyFrozen(project)) {
      freezeDeep(results);
      cache.set(project, results);
    }
  }
  return results;
}
