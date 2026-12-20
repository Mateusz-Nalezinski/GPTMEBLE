import { installFrontHardware } from "./front-hardware";
import { describeFrontAssembly } from "./front-assembly";
import { buildFrontMotions } from "./front-motion";
import type { Project } from "../../domain/schema";
import { resolveCabinetLayout, isSectionDoorLayout } from "../../domain/layout";
import {
  resolveDoorSettings,
  cabinetEquipmentSchema,
} from "../../domain/equipment";
import { generateParts, transformPoint } from "../index";
import {
  resolveCabinetEquipment,
  coreEquipmentCatalogue,
  deeplyFrozen,
} from "./equipment";
import { resolveInteriorMounts } from "./interior-mounts";
import { freezeDeep } from "./model";
import { buildSheetDrawing, type SheetMountingMark } from "../../hardware/technology/drawing";
import { inspectTechnologyCollisions } from "../../hardware/technology/validate";
import {
  inspectMotionRange,
  poseAssembly,
  anglesToMotionState,
} from "../../hardware/motion";
import { rotateY, boxBounds, type Bounds } from "../../hardware/math";
import type { Collider } from "../../hardware/collision";
import { valueOf } from "../../hardware/schema";
import { CABINET_CORE_POLICY } from "../../domain/construction-policy";
import { technologyBounds } from "../../hardware/technology/validate";

/** Adapter of compartment intent into the existing hinge/handle resolver and technology.
 * Parts come from the single Cabinet generator. No catalogue values are invented here. */
export function resolveSectionDoors(project: Project, cabinetId: string) {
  const layout =
    project.schemaVersion === 3
      ? project.layouts.find((l) => l.cabinetId === cabinetId)
      : undefined;
  const object = project.objects.find((o) => o.id === cabinetId);
  if (
    !layout ||
    !isSectionDoorLayout(layout) ||
    !object ||
    object.type !== "cabinet.basic"
  )
    throw Error("Korpus nie ma jawnego układu drzwi przestrzeni.");
  const resolved = resolveCabinetLayout(object.params, layout);
  const parts = generateParts(project).filter((p) => p.objectId === cabinetId);
  const doors = new Map<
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
  >();
  const overrides = resolved.fronts.flatMap((f) =>
    f.panels.map((panel, index) => {
      const edge =
        panel.hand === "left" ? f.space.x : f.space.x + f.space.width;
      const sides = parts.filter(
        (p) =>
          p.plane === "yz" &&
          Math.abs(
            (panel.hand === "left"
              ? p.position[0] + p.thickness
              : p.position[0]) - edge,
          ) < 1e-6 &&
          p.position[1] <= f.space.y + 1e-6 &&
          p.position[1] + p.height >= f.space.y + f.space.height - 1e-6,
      );
      doors.set(panel.id, {
        hand: panel.hand,
        unsupportedHinge:
          f.mechanism !== "swing"
            ? "Klapa góra/dół: brak zweryfikowanego zestawu zawiasów, podpór/podnośników i ich wierceń. Ruch jest koncepcyjny. Ręczny wybór pozostaje zapisany."
            : f.definition.fit === "inset"
              ? "Front wpuszczany: brak potwierdzonego zestawu K/H dla tego montażu. Nie stosujemy danych zawiasu nakładanego. Ręczny wybór pozostaje zapisany."
              : undefined,
        sideId: sides.length === 1 ? sides[0].id : undefined,
        key: `front-${f.definition.id}-${panel.id.split("/").at(-1)}`,
        handlePlacement: f.definition.handlePlacement,
      });
      return {
        partId: panel.id,
        hinges:
          f.mechanism === "fixed" || f.definition.hardwareSystem !== undefined
            ? { mode: "none" as const }
            : f.definition.hinges,
        handle:
          f.definition.opening !== "handle" ||
          f.mechanism === "fixed" ||
          (f.mechanism === "fold-up" && index === 0)
            ? { mode: "none" as const }
            : f.definition.handle,
        hingeCount: f.definition.hingeCount,
      };
    }),
  );
  // The old max2 public override schema is unchanged. The internal adapter binds
  // validated section settings to actual plates, then invokes the shared resolver once.
  const library = coreEquipmentCatalogue();
  const equipment = cabinetEquipmentSchema.parse({
    cabinetId,
    policy: "cabinet-core@1",
    catalogueVersion: "2.1.0",
  });
  const settings = new Map(
    overrides.map((o) => [
      o.partId,
      resolveDoorSettings({ ...equipment, doorOverrides: [o] }, o.partId),
    ]),
  );
  const base = resolveCabinetEquipment(object, equipment, library, {
    parts,
    doors,
    settings,
  });
  const extended = resolved.fronts.filter(
    (f) => f.definition.frontVersion === 2,
  );
  for (const op of base.technology.operations) {
    if (
      !extended.some((f) =>
        f.panels.some(
          (p) =>
            op.partId === p.id ||
            op.hardwareId.includes(
              `front-${f.definition.id}-${p.id.split("/").at(-1)}-`,
            ),
        ),
      )
    )
      continue;
    op.sources = [...new Set([...op.sources, "workshop-section-fronts-v2"])];
    for (const fact of [op.uv, op.entry])
      if (fact.state === "known") {
        fact.sources = [
          ...new Set([...fact.sources, "workshop-section-fronts-v2"]),
        ];
        fact.note += " Rozmieszczenie frontVersion2 według section-fronts@2.";
      }
  }
  // New front intent can be viewed without inventing a physical hinge SKU.
  // The same approximate motion drives boards, handles, export and collision inspection.
  const hardwareScene = base.technology.scene;
  for (const front of resolved.fronts.filter(
    (f) => f.definition.frontVersion === 2,
  ))
    for (const panel of front.panels) {
      if (hardwareScene.motions.some((m) => m.partIds.includes(panel.id)))
        continue;
      const part = parts.find((p) => p.id === panel.id)!;
      const h = part.hinge!;
      const motion = {
        id: `${panel.id}/conceptual-motion`,
        kind: "hinge" as const,
        max: h.maxAngleDeg,
        pivot: h.pivot,
        direction: -h.direction as 1 | -1,
        axis: h.axis,
        partIds: [part.id],
        approximate: true as const,
        conceptual: true as const,
      };
      hardwareScene.motions.push(motion);
      const handleOwners = hardwareScene.plan.intents.flatMap((i) =>
        i.kind === "handle" && i.partId === part.id
          ? [`${cabinetId}/hardware/${i.id}`]
          : [],
      );
      for (const item of [...hardwareScene.visual, ...hardwareScene.colliders])
        if (item.id === part.id || handleOwners.includes(item.ownerId)) {
          item.motionId = motion.id;
          item.stage = 1;
        }
    }
  for (const front of resolved.fronts.filter(
    (f) => f.definition.frontVersion === 3,
  )) {
    const graph = buildFrontMotions(front),
      ids = new Set(front.panels.map((p) => p.id));
    const old = hardwareScene.motions.filter((m) =>
      m.partIds.some((id) => ids.has(id)),
    );
    hardwareScene.motions = hardwareScene.motions.filter(
      (m) => !old.includes(m),
    );
    hardwareScene.motions.push(...graph);
    for (const panel of front.panels) {
      const motion = graph.find((m) => m.partIds.includes(panel.id));
      const owners = hardwareScene.plan.intents.flatMap((i) =>
        (i.kind === "handle" && i.partId === panel.id) ||
        (i.kind === "hinge" && i.doorId === panel.id)
          ? [`${cabinetId}/hardware/${i.id}`]
          : [],
      );
      for (const item of [...hardwareScene.visual, ...hardwareScene.colliders])
        if (
          item.id === panel.id ||
          owners.some(
            (o) => item.ownerId === o || item.ownerId.startsWith(o + "/"),
          )
        ) {
          item.motionId = motion?.id;
          item.stage = 1;
        }
    }
  }
  const frontHardware = resolved.fronts
    .filter(
      (f) => f.definition.frontVersion === 3 && f.definition.hardwareSystem,
    )
    .map((f) => ({
      frontId: f.definition.id,
      ...installFrontHardware(f, object, parts, hardwareScene),
    }));
  const mounting = resolveInteriorMounts(project, cabinetId, library);
  const frontOperations = [
    ...base.technology.operations,
    ...frontHardware.flatMap((f) => f.operations),
  ];
  const operations = [...frontOperations, ...mounting.operations];
  const scene = {
    ...base.technology.scene,
    colliders: [...base.technology.scene.colliders, ...mounting.controls],
    contacts: [...base.technology.scene.contacts, ...mounting.contacts],
    ...(hardwareScene.motions.some((m) => m.conceptual)
      ? { productionReady: false }
      : {}),
  };
  const screws = scene.colliders.filter((c) => c.kind === "screw");
  const ownBoreContacts = operations.flatMap((o) => {
    const part = parts.find((p) => p.id === o.partId);
    const hole = part && technologyBounds(part, o);
    if (!hole) return [];
    return screws
      .filter((c) => c.ownerId === o.hardwareId)
      .flatMap((c) => {
        const bounds = boxBounds(c.frame, c.size);
        const region: Bounds = {
          min: hole.min.map((v, i) =>
            Math.max(v, bounds.min[i]),
          ) as Bounds["min"],
          max: hole.max.map((v, i) =>
            Math.min(v, bounds.max[i]),
          ) as Bounds["max"],
        };
        return region.min.every((v, i) => v < region.max[i])
          ? [
              {
                a: o.id,
                b: c.id,
                region,
                reason:
                  "Własny łącznik w przypisanym otworze; nominalny kontakt, bez kwalifikacji pasowania.",
              },
            ]
          : [];
      });
  });
  const process = inspectTechnologyCollisions(
    parts,
    operations,
    screws,
    ownBoreContacts,
  );
  // A connector's own through bore and head seat intentionally share an axis.
  process.collision.collisions = process.collision.collisions.filter((c) => {
    const a = operations.find((o) => o.id === c.a),
      b = operations.find((o) => o.id === c.b);
    return (
      !a ||
      !b ||
      a.hardwareId !== b.hardwareId ||
      ![a.kind, b.kind].includes("countersink")
    );
  });
  const staticCollision = poseAssembly(scene, {}).collision;
  const world = rotateY(object.position, object.rotationYDeg);
  const external: Collider[] = generateParts(project)
    .filter((p) => p.objectId !== cabinetId)
    .map((p) => {
      const owner = project.objects.find((o) => o.id === p.objectId)!;
      return {
        id: p.id,
        ownerId: p.objectId,
        kind: "plate",
        frame: {
          ...rotateY(transformPoint(p.position, owner), owner.rotationYDeg),
        },
        size: p.size,
        confidence: "exact-box",
      };
    });
  // The legacy resolver skips hinges handled by front systems. Present the
  // active selection on each leaf instead of reporting that hinges are off.
  const hingeSelections = new Map(
    resolved.fronts.flatMap((f) => {
      const selection = frontHardware.find((h) => h.frontId === f.definition.id)?.selection;
      if (f.mechanism !== "swing" || !selection || selection.mode === "none") return [];
      return f.panels.map((p) => [p.id + "/component", selection] as const);
    }),
  );
  const requirements = base.requirements
    .filter((r) => ["hinges", "handle", "fastenings"].includes(r.role))
    .map((r): typeof r => {
      const selection = r.role === "hinges" && hingeSelections.get(r.componentId);
      if (!selection) return r;
      const product = selection.selected?.definition.product;
      return {
        ...r,
        status: product ? "resolved" : selection.mode === "generic" ? "unknown" : "incompatible",
        message: product
          ? `${product.manufacturer} ${product.sku}@${product.version} · dobór geometryczny`
          : selection.mode === "generic"
            ? "Model poglądowy bez doboru zawiasu."
            : "Brak zgodnego doboru zawiasu. Sprawdź osadzenie, szczelinę i stronę otwierania.",
      };
    });
  for (const h of frontHardware)
    if (h.selection.mode !== "none")
      requirements.push({
        id: `${cabinetId}/fronts/${h.frontId}/system-requirement`,
        componentId: `${cabinetId}/fronts/${h.frontId}`,
        role: "fastenings",
        status: h.selection.selected ? "unknown" : "incompatible",
        message: [
          h.selection.status,
          ...(h.selection.selected?.missing ??
            h.selection.candidates.flatMap((c) => c.reasons)),
        ].join(", "),
      });
  const diagnostics = [
    ...base.technology.diagnostics,
    ...hardwareScene.diagnostics.filter(
      (d) =>
        !base.technology.diagnostics.some(
          (b) => b.id === d.id && b.code === d.code,
        ),
    ),
    ...mounting.diagnostics,
    ...process.check.diagnostics,
    ...hardwareScene.motions
      .filter((m) => m.conceptual)
      .map((m) => ({
        id: m.id,
        code: "CONCEPTUAL_FRONT_MOTION",
        severity: "unknown" as const,
        message:
          "Koncepcyjny ruch frontu bez zweryfikowanego mechanizmu. Nie potwierdza kinematyki, podparcia, nośności ani prześwitu.",
      })),
  ];
  const jointIds = new Set(mounting.operations.map((o) => o.id));
  const proximity = frontOperations.flatMap((doorOp) => {
    const a = valueOf(doorOp.entry);
    if (!a) return [];
    return mounting.operations
      .filter((o) => o.partId === doorOp.partId)
      .flatMap((jointOp) => {
        const b = valueOf(jointOp.entry);
        if (
          !b ||
          Math.hypot(...a.map((v, i) => v - b[i])) >
            CABINET_CORE_POLICY.boreReviewRadiusMm
        )
          return [];
        return [
          {
            id: `${doorOp.id}/${jointOp.id}`,
            code: "DOOR_JOINT_PROXIMITY",
            severity: "unknown" as const,
            message:
              "Mocowanie drzwi blisko połączenia wnętrza. Promień przeglądu8 mm jest regułą warsztatową; nieznane głębokości i tolerancje nie potwierdzają prześwitu.",
          },
        ];
      });
  });
  diagnostics.push(...proximity);
  const crossConflicts = process.collision.collisions.filter(
    (c) => c.status !== "intended" && jointIds.has(c.a) !== jointIds.has(c.b),
  );
  const combined = {
    ...base,
    parts,
    frontHardware,
    frontAssemblies: resolved.fronts.map((f) =>
      describeFrontAssembly(f, parts),
    ),
    billOfMaterials: {
      ...base.billOfMaterials,
      frontSystems: frontHardware.map((h) => ({
        frontId: h.frontId,
        selection: h.selection.status,
        components: h.selection.selected?.components ?? [],
        fastenings: h.fastenings,
      })),
    },
    components: base.components.filter((c) => c.kind === "door"),
    requirements,
    technology: {
      ...base.technology,
      scene,
      operations,
      diagnostics,
      staticCollision,
      readiness: {
        ...base.technology.readiness,
        mechanics:
          !hardwareScene.motions.some((m) => m.conceptual) &&
          base.technology.readiness.mechanics,
      },
      productionReady: false as const,
    },
    mounting,
    process,
    external,
    crossConflicts,
    proximity,
    policy: resolved.fronts.some((f) => f.definition.frontVersion === 3)
      ? "front-assembly@1"
      : extended.length
        ? "section-fronts@2"
        : layout.frontPolicy,
    sources: [
      ...mounting.sources,
      ...frontHardware.flatMap((h) => h.sources),
      ...(extended.length
        ? [
            {
              id: "workshop-section-fronts-v2",
              kind: "design",
              title:
                "GPTMEBLE section-fronts@2 — zakres, wpust, własne rozmiary i koncepcyjny ruch klapy",
              url: "https://github.com/Mateusz-Nalezinski/GPTMEBLE/blob/feat/studio-custom-fronts/docs/STUDIO_CUSTOM_FRONTS.md",
            },
          ]
        : []),
      {
        id: "workshop-section-doors-v1",
        kind: "design",
        title:
          "GPTMEBLE section-doors@1 — fronty przestrzeni i rozmieszczenie warsztatowe",
        url: "https://github.com/Mateusz-Nalezinski/GPTMEBLE/blob/feat/studio-compartment-doors/docs/STUDIO_DOORS.md",
      },
    ],
    drawings: parts.map((p) => {
      const mountingMarks: SheetMountingMark[] = frontHardware
        .flatMap((hardware) => hardware.mountingMarks)
        .filter((mark) => mark.partId === p.id)
        .map(({ id, hardwareId, face, uv, fastenerLabel, sourceId }) => ({
          id,
          hardwareId,
          face,
          uv,
          fastenerLabel,
          sourceId,
        }));
      const d = buildSheetDrawing(p, operations, world, mountingMarks);
      const unresolved = requirements.filter(
        (r) => r.status === "incompatible" || r.status === "unknown",
      );
      d.diagnostics.push(
        ...unresolved.map((r) => ({
          id: r.id,
          code: "DOOR_REQUIREMENT",
          severity: "unknown" as const,
          message: r.message,
        })),
      );
      const assemblyDiagnostics = [
        ...mounting.diagnostics.filter((d) => d.severity === "error"),
        ...proximity,
      ];
      d.diagnostics.push(...assemblyDiagnostics);
      if (unresolved.length || assemblyDiagnostics.length)
        d.machiningReady = false;
      return d;
    }),
    productionReady: false as const,
  };
  freezeDeep(combined);
  return combined;
}
export type SectionDoorResult = ReturnType<typeof resolveSectionDoors>;
const cache = new WeakMap<Project, SectionDoorResult[]>();
export function resolveProjectSectionDoors(project: Project) {
  const cached = cache.get(project);
  if (cached) return cached;
  const result =
    project.schemaVersion === 3
      ? project.layouts
      .filter((l) => isSectionDoorLayout(l) && l.fronts.length)
          .map((l) => resolveSectionDoors(project, l.cabinetId))
      : [];
  if (deeplyFrozen(project)) {
    freezeDeep(result);
    cache.set(project, result);
  }
  return result;
}
export function inspectSectionDoorMotion(
  result: SectionDoorResult,
  doorId: string,
  angles: Record<string, number> = {},
) {
  const motion = result.technology.scene.motions.find((m) =>
    m.partIds.includes(doorId),
  );
  if (!motion)
    throw Error(
      "Brak dopasowanego zawiasu; ruch koncepcyjny nie jest analizą mechanizmu.",
    );
  return inspectMotionRange(
    result.technology.scene,
    motion.id,
    result.external,
    24,
    anglesToMotionState(
      result.technology.scene.motions,
      angles,
      result.cabinetId,
    ),
  );
}
