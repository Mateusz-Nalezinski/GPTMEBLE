import {
  generateResolvedCabinet,
  type ResolvedCabinet,
} from "../engine/cabinet";
import type { Part } from "../engine";
import { getProduct, gtvLibrary } from "./gtv";
import {
  hardwarePlanSchema,
  librarySchema,
  known as k,
  unknown as u,
  valueOf,
  type Product,
  type Operation,
  type Vec,
  type HardwarePlan,
  type Fact,
} from "./schema";
import { generateFamily, required, type Primitive } from "./families";
import { add, compose, identityFrame, rotateY, type Frame } from "./math";
import { inspectOperations, type Diagnostic } from "./operations";
import { checkCollisions, type Collider, type Contact } from "./collision";

export interface Motion {
  id: string;
  kind: "hinge" | "slide";
  max: number;
  pivot: Vec;
  direction: 1 | -1;
  partIds: string[];
  approximate: true;
}
export interface MountedPrimitive extends Primitive {
  motionId?: string;
  stage?: number;
}
export interface MountedCollider extends Collider {
  motionId?: string;
  stage?: number;
}
export interface DrawerFit {
  id: string;
  outerWidth: number;
  innerWidth: number;
  length: number;
  height: number;
  travel: number;
  sideClearance: number;
  productionReady: false;
}
export interface Assembly {
  hardwareSchemaVersion: 1;
  cabinetId: string;
  world: Frame;
  parts: Part[];
  plan: HardwarePlan;
  visual: MountedPrimitive[];
  colliders: MountedCollider[];
  contacts: Contact[];
  operations: Operation[];
  motions: Motion[];
  drawers: DrawerFit[];
  fastenings: { hardwareId: string; requirements: Product["fastenings"] }[];
  diagnostics: Diagnostic[];
  productionReady: boolean;
}
const loadedLibraries = new WeakMap<
  object,
  ReturnType<typeof librarySchema.parse>
>();
const libraryModels = new WeakMap<
  object,
  Map<string, ReturnType<typeof generateFamily>>
>();
/** Immutable libraries are validated once. Mutable caller data never enters the cache. */
const deeplyFrozen = (v: unknown): boolean =>
  !v ||
  typeof v !== "object" ||
  (Object.isFrozen(v) && Object.values(v).every(deeplyFrozen));
export function loadHardwareLibrary(input: unknown) {
  const parsed = librarySchema.parse(input);
  const freeze = (v: unknown) => {
    if (v && typeof v === "object") {
      Object.values(v).forEach(freeze);
      Object.freeze(v);
    }
  };
  freeze(parsed);
  loadedLibraries.set(parsed, parsed);
  return parsed;
}
const derived = <T>(value: T, sources: string[], note: string): Fact<T> => ({
  ...k(value, sources[0], note, "derived"),
  sources,
});
function drill(
  partId: string,
  hardwareId: string,
  key: string,
  kind: Operation["kind"],
  face: Operation["face"],
  at: Fact<[number, number]>,
  diameter: Fact<number>,
  depth: Fact<number>,
  sources: string[],
): Operation {
  return {
    schemaVersion: 1,
    id: `${hardwareId}/${key}`,
    partId,
    hardwareId,
    kind,
    face,
    at,
    diameter,
    depth,
    length: u("Nie dotyczy otworu kołowego."),
    width: u("Nie dotyczy otworu kołowego."),
    angle: u("Nie dotyczy."),
    axis: "u",
    sources,
  };
}
/** Hardware is an explicit sidecar. Public project v1 and its cutlist remain byte-semantically unchanged. */
export function resolveHardware(
  cabinet: ResolvedCabinet,
  input: unknown,
  library = gtvLibrary,
): Assembly {
  const cached = loadedLibraries.get(library);
  if (cached) library = cached;
  else {
    const parsed = loadHardwareLibrary(library);
    if (deeplyFrozen(library)) loadedLibraries.set(library, parsed);
    library = parsed;
  }
  const plan = hardwarePlanSchema.parse(input);
  if (plan.cabinetId !== cabinet.id)
    throw new Error("Plan wskazuje inną szafkę.");
  const parts = generateResolvedCabinet(cabinet),
    visual: MountedPrimitive[] = [],
    colliders: MountedCollider[] = [],
    operations: Operation[] = [],
    motions: Motion[] = [],
    drawers: DrawerFit[] = [],
    contacts: Contact[] = [],
    diagnostics: Diagnostic[] = [],
    fastenings: Assembly["fastenings"] = [];
  const report = (
    code: string,
    id: string,
    message: string,
    severity: Diagnostic["severity"] = "unknown",
  ) => diagnostics.push({ code, id, message, severity });
  let models = libraryModels.get(library);
  if (!models) {
    models = new Map();
    libraryModels.set(library, models);
  }
  const family = (p: Product) => {
    const key = `${p.manufacturer}/${p.sku}@${p.version}`;
    if (!models.has(key)) models.set(key, generateFamily(p));
    return models.get(key)!;
  };
  const part = (id: string, role?: string) => {
    const p = parts.find((p) => p.id === id);
    if (!p || (role && p.role !== role))
      throw new Error(`Nieprawidłowe powiązanie płyty ${id}.`);
    return p;
  };
  const put = (
    ownerId: string,
    p: Product,
    frame: Frame,
    motionId?: string,
    stage?: number,
    filter?: string,
  ) => {
    const model = family(p);
    for (const v of model.visual) {
      if (filter && !v.id.endsWith(`/${filter}`)) continue;
      visual.push({
        ...v,
        id: `${ownerId}/${v.id.split("/").at(-1)}`,
        ownerId,
        frame: compose(frame, v.frame),
        motionId,
        stage,
      });
    }
    for (const c of model.control) {
      if (filter && !c.id.endsWith(`/${filter}`)) continue;
      colliders.push({
        ...c,
        id: `${ownerId}/${c.id.split("/").at(-1)}`,
        ownerId,
        frame: compose(frame, c.frame),
        motionId,
        stage,
      });
    }
  };
  for (const intent of plan.intents) {
    if (intent.sectionId !== "root")
      throw new Error(
        "Obsługiwana jest sekcja root. Zagnieżdżone sekcje nie są jeszcze wdrożone.",
      );
    const p = getProduct(intent.product, library),
      owner = `${cabinet.id}/hardware/${intent.id}`;
    fastenings.push({
      hardwareId: owner,
      requirements: structuredClone(p.fastenings),
    });
    if (
      p.fastenings.some((r) =>
        [
          r.quantity,
          r.diameter,
          r.length,
          r.thread,
          r.headDiameter,
          r.product,
        ].some((f) => f.state === "unknown"),
      )
    )
      report(
        "FASTENING_UNKNOWN",
        owner,
        "Niepotwierdzony dobór mocowań; nie zastępuj ich automatycznie wkrętem 4×16.",
      );
    if (intent.kind === "hinge") {
      if (p.family !== "hinge.cup")
        throw new Error("Intencja zawiasu wymaga rodziny hinge.cup.");
      const door = part(intent.doorId, "door"),
        side = part(
          intent.sideId,
          intent.hand === "left" ? "side-left" : "side-right",
        );
      if (motions.some((m) => m.partIds.includes(door.id)))
        throw new Error("Front ma już przypisaną mechanikę.");
      const actualOverlay =
        intent.hand === "left"
          ? side.position[0] + side.thickness - door.position[0]
          : door.position[0] + door.width - side.position[0];
      if (
        intent.overlay !== undefined &&
        Math.abs(intent.overlay - actualOverlay) > 1e-6
      )
        throw new Error(
          "Nałożenie intencji jest sprzeczne z rzeczywistym położeniem frontu.",
        );
      const table = valueOf(p.profile.overlayTable),
        row = table?.find((r) => Math.abs(r.overlay - actualOverlay) < 1e-6),
        edgeK = row && valueOf(row.k);
      if (edgeK === undefined)
        throw new Error(
          "Brak potwierdzonego K dla tego nałożenia. Silnik nie interpoluje pustych komórek tabeli NF/K.",
        );
      if (
        intent.k !== undefined &&
        (valueOf(intent.k) === undefined || valueOf(intent.k) !== edgeK)
      )
        throw new Error("K niezgodne z kartą techniczną.");
      const thickness = valueOf(p.boardThickness);
      if (p.boardThicknessScope !== "front")
        throw new Error(
          "Zakres grubości nie potwierdza zastosowania do frontu.",
        );
      if (
        !thickness ||
        door.thickness < thickness.min ||
        door.thickness > thickness.max
      )
        throw new Error("Grubość frontu poza potwierdzonym zakresem.");
      const d = required(p.profile.cupDiameter, "cupDiameter"),
        depth = required(p.profile.cupDepth, "cupDepth"),
        setback = required(p.profile.plateSetback, "plateSetback"),
        plateHeight = required(p.profile.plateHeight, "plateHeight");
      const source = p.profile.cupDiameter.sources;
      const hand = intent.hand === "left" ? 1 : -1,
        cupX =
          intent.hand === "left" ? edgeK + d / 2 : door.width - edgeK - d / 2;
      const pivot: Vec = [
        intent.hand === "left"
          ? door.position[0]
          : door.position[0] + door.width,
        door.position[1],
        door.position[2],
      ];
      motions.push({
        id: owner,
        kind: "hinge",
        max: required(p.profile.maxAngle, "maxAngle"),
        pivot,
        direction: hand,
        partIds: [door.id],
        approximate: true,
      });
      for (const mount of intent.mounts) {
        const mountId = `${owner}/${mount.key}`,
          at: [number, number] = [cupX, mount.y - door.position[1]];
        fastenings.push({
          hardwareId: mountId,
          requirements: structuredClone(p.fastenings),
        });
        operations.push(
          drill(
            door.id,
            mountId,
            "cup",
            "cup",
            "back",
            derived(at, source, "K + D/2 od krawędzi; Y z intencji."),
            p.profile.cupDiameter,
            p.profile.cupDepth,
            source,
          ),
        );
        for (const m of family(p).mounts.filter((m) =>
          m.key.startsWith("cup-pilot"),
        )) {
          const pos = valueOf(m.position)!;
          operations.push(
            drill(
              door.id,
              mountId,
              m.key,
              "pilot",
              "back",
              derived(
                [cupX + hand * pos[0], at[1] + pos[1]],
                source,
                "Punkty rodziny względem puszki.",
              ),
              u("Średnica pilotująca unknown."),
              u("Głębokość pilotująca unknown."),
              source,
            ),
          );
        }
        // Inline plate holes run along depth (24 and 56), not vertically ±16.
        for (const m of family(p).mounts.filter((m) =>
          m.key.startsWith("plate-pilot"),
        )) {
          const pos = valueOf(m.position)!;
          operations.push(
            drill(
              side.id,
              mountId,
              m.key,
              "pilot",
              intent.hand === "left" ? "front" : "back",
              derived(
                [
                  door.position[2] + pos[2] - side.position[2],
                  mount.y - side.position[1],
                ],
                source,
                "Punkty rodziny od przedniej krawędzi boku w głąb.",
              ),
              u("Średnica pilotująca unknown."),
              u("Głębokość pilotująca unknown."),
              source,
            ),
          );
        }
        // Cylinder local Y becomes inward +Z; proxy cup is attached to the moving front.
        const cupFrame: Frame = {
          origin: add(door.position, [cupX, at[1], 0]),
          x: [1, 0, 0],
          y: [0, 0, 1],
          z: [0, -1, 0],
        };
        put(mountId, p, cupFrame, owner, 1, "cup");
        const cup = colliders.at(-1)!;
        contacts.push({
          a: cup.id,
          b: door.id,
          region: {
            min: [door.position[0], door.position[1], door.position[2]],
            max: add(door.position, door.size),
          },
          reason: "Puszka w zaplanowanym gnieździe frontu.",
        });
        put(
          `${mountId}/fixed`,
          p,
          {
            ...identityFrame,
            origin: [
              side.position[0] +
                (hand === 1 ? side.thickness : 0) +
                hand * plateHeight,
              mount.y,
              door.position[2] - setback,
            ],
          },
          undefined,
          undefined,
          "plate",
        );
        // Arm is an authored link proxy. Actual four-bar linkage remains unknown.
        put(`${mountId}/link`, p, cupFrame, owner, 1, "arm");
        if (
          at[1] - d / 2 < 0 ||
          at[1] + d / 2 > door.height ||
          depth >= door.thickness
        )
          throw new Error("Puszka poza frontem lub przebija płytę.");
      }
      fastenings.splice(
        fastenings.findIndex((f) => f.hardwareId === owner),
        1,
      );
      report(
        "HINGE_LINKAGE_APPROXIMATE",
        owner,
        "Brak osi ogniw: wizualizacja używa jawnego modelu zastępczego z obrotem i przesunięciem.",
      );
      report(
        "SIDE_THICKNESS_UNKNOWN",
        owner,
        "Karta potwierdza grubość frontu; pełny zakres grubości boku niepotwierdzony.",
      );
    } else if (intent.kind === "handle") {
      if (p.family !== "handle.bar")
        throw new Error("Intencja uchwytu wymaga rodziny handle.bar.");
      const board = part(intent.partId);
      if (board.plane !== "xy")
        throw new Error("Obecnie uchwyt montowany jest na płaszczyźnie XY.");
      const vertical = intent.orientation === "vertical",
        source = p.profile.pitch.sources;
      for (const m of family(p).mounts) {
        const pos = valueOf(m.position)!;
        operations.push(
          drill(
            board.id,
            owner,
            m.key,
            "through",
            "back",
            derived(
              [
                intent.center[0] + (vertical ? 0 : pos[0]),
                intent.center[1] + (vertical ? pos[0] : 0),
              ],
              source,
              "Punkty rodziny względem środka uchwytu.",
            ),
            p.profile.holeDiameter,
            u("Przelot: głębokość wynika z grubości płyty."),
            source,
          ),
        );
      }
      const frame: Frame = {
        origin: add(board.position, [...intent.center, board.thickness]),
        x: vertical ? [0, 1, 0] : [1, 0, 0],
        y: vertical ? [-1, 0, 0] : [0, 1, 0],
        z: [0, 0, 1],
      };
      put(owner, p, frame);
      report(
        "HANDLE_PROCESS_UNKNOWN",
        owner,
        "Nieznana średnica otworu i gwint uniemożliwiają zatwierdzenie wiercenia oraz długości śrub.",
      );
    } else {
      if (p.family !== "slide.ball")
        throw new Error("Intencja prowadnicy wymaga rodziny slide.ball.");
      const left = part(intent.leftId, "side-left"),
        right = part(intent.rightId, "side-right");
      const clearance = required(p.profile.sideClearance, "sideClearance"),
        railLength = required(p.dimensions.nominal.length, "length"),
        railHeight = required(p.dimensions.drawing.height, "height");
      const outerWidth = cabinet.metrics.innerWidth - 2 * clearance,
        innerWidth = outerWidth - 2 * intent.drawerWall;
      if (
        innerWidth <= 0 ||
        (valueOf(p.profile.maxWidthToLength) && outerWidth > railLength)
      )
        throw new Error(
          "Szerokość szuflady przekracza dozwolony zakres prowadnicy.",
        );
      if (
        intent.frontSetback + railLength > cabinet.metrics.bodyDepth ||
        intent.height < left.position[1] ||
        intent.height + Math.max(railHeight, intent.drawerHeight) >
          cabinet.effective.height - cabinet.effective.thickness
      )
        throw new Error("Prowadnica lub szuflada nie mieści się w korpusie.");
      const rear = valueOf(p.profile.rearClearance);
      if (
        rear !== undefined &&
        intent.frontSetback + railLength + rear > cabinet.metrics.bodyDepth
      )
        throw new Error("Brak wymaganego luzu z tyłu.");
      const mechanics = family(p).mechanics;
      if (mechanics.kind !== "telescopic")
        throw new Error("Nieprawidłowa mechanika rodziny.");
      const travel = required(mechanics.travel, "travel");
      drawers.push({
        id: owner,
        outerWidth,
        innerWidth,
        length: railLength,
        height: intent.drawerHeight,
        travel,
        sideClearance: clearance,
        productionReady: false,
      });
      motions.push({
        id: owner,
        kind: "slide",
        max: travel,
        pivot: [0, 0, 0],
        direction: 1,
        partIds: [],
        approximate: true,
      });
      for (const [label, side] of [
        ["left", left],
        ["right", right],
      ] as const) {
        const railX =
          label === "left"
            ? left.position[0] + left.thickness
            : right.position[0] - clearance;
        const frame: Frame = {
          ...identityFrame,
          origin: [
            railX,
            intent.height,
            side.position[2] +
              cabinet.metrics.bodyDepth -
              intent.frontSetback -
              railLength,
          ],
        };
        const count = valueOf(p.profile.segments) ?? 3;
        for (const [stage, name] of (count === 3
          ? ["fixed", "middle", "moving"]
          : ["fixed", "moving"]
        ).entries())
          put(
            `${owner}/${label}`,
            p,
            frame,
            stage === 0 ? undefined : owner,
            stage / (count - 1),
            name,
          );
        const offsets = valueOf(p.profile.fixedHoleOffsets) ?? [];
        for (const [i, offset] of offsets.entries())
          operations.push(
            drill(
              side.id,
              `${owner}/${label}`,
              `pilot-${i}`,
              "pilot",
              label === "left" ? "front" : "back",
              u(
                `Wzdłuż prowadnicy ${offset} mm od przodu; pionowe odniesienie otworu niepotwierdzone.`,
                p.profile.fixedHoleOffsets.sources,
              ),
              u("Średnica pilotująca unknown."),
              u("Głębokość unknown."),
              p.profile.fixedHoleOffsets.sources,
            ),
          );
      }
      const drawer: MountedCollider = {
        id: `${owner}/drawer`,
        ownerId: owner,
        kind: "drawer",
        frame: {
          ...identityFrame,
          origin: [
            left.position[0] + left.thickness + clearance,
            intent.height,
            left.position[2] +
              cabinet.metrics.bodyDepth -
              intent.frontSetback -
              railLength,
          ],
        },
        size: [outerWidth, intent.drawerHeight, railLength],
        confidence: "approximate",
        motionId: owner,
        stage: 1,
      };
      colliders.push(drawer);
      visual.push({ ...drawer, shape: "box", representation: "envelope" });
      report(
        "SLIDE_PROCESS_UNKNOWN",
        owner,
        "Brak pionowego odniesienia wierceń, tolerancji, pełnych warunków obciążenia i luzu z tyłu. Wymiary szuflady są nominalną propozycją, nie dokumentacją produkcyjną.",
      );
    }
  }
  // Handles follow the same front motion even if their intent precedes the hinge intent.
  for (const intent of plan.intents)
    if (intent.kind === "handle") {
      const motion = motions.find((m) => m.partIds.includes(intent.partId)),
        owner = `${cabinet.id}/hardware/${intent.id}`;
      if (motion) {
        for (const v of visual)
          if (v.ownerId === owner) {
            v.motionId = motion.id;
            v.stage = 1;
          }
        for (const c of colliders)
          if (c.ownerId === owner) {
            c.motionId = motion.id;
            c.stage = 1;
          }
      }
    }
  for (const p of parts) {
    const motion = motions.find((m) => m.partIds.includes(p.id));
    colliders.push({
      id: p.id,
      ownerId: p.id,
      kind: p.role === "door" ? "front" : "plate",
      frame: { ...identityFrame, origin: p.position },
      size: p.size,
      confidence: "exact-box",
      motionId: motion?.id,
      stage: motion ? 1 : undefined,
    });
  }
  const checked = inspectOperations(parts, operations);
  diagnostics.push(...checked.diagnostics);
  return {
    hardwareSchemaVersion: 1,
    cabinetId: cabinet.id,
    world: rotateY([...cabinet.position], cabinet.rotationYDeg),
    parts,
    plan,
    visual,
    colliders,
    contacts,
    operations: checked.operations,
    motions,
    drawers,
    fastenings,
    diagnostics,
    productionReady: diagnostics.length === 0 && checked.productionReady,
  };
}

export function inspectAssembly(assembly: Assembly) {
  return checkCollisions(assembly.colliders, assembly.contacts);
}
