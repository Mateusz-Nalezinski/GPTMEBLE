import type { Part } from "../../engine";
import type { ResolvedCabinet } from "../../engine/cabinet";
import { resolveHardware } from "../assembly";
import { valueOf, type Vec } from "../schema";
import { add, scale, cross, compose, type Frame } from "../math";
import type { Diagnostic } from "../operations";
import type { HardwareCatalogue } from "../catalogue/library";
import type { CatalogueProduct } from "../catalogue/schema";
import { faceSpace, localPoint, sheetFrame } from "./frames";
import { instantiateTemplate } from "./templates";
import { planV2Schema, type HardwarePlanV2 } from "./plan";
import { migrateOperationV1 } from "./migrate";
import { inspectTechnologyCollisions } from "./validate";
import { limits, type Face, type MachiningTemplate } from "./schema";
import { poseAssembly } from "../motion";
export interface MountRequirement {
  hardwareId: string;
  role: string;
  reason: string;
}
/** Mount-view axes are RH. Mirroring is applied once, only when mapping template offsets. */
export function mountFrame(
  part: Part,
  face: Face,
  uv: [number, number],
  angle = 0,
): Frame {
  const s = faceSpace(part, face, uv),
    a = (angle * Math.PI) / 180,
    sign = ["B", "U0", "V1"].includes(face) ? -1 : 1;
  return {
    origin: s.entry,
    x: add(scale(s.a, sign * Math.cos(a)), scale(s.b, sign * Math.sin(a))),
    y: add(scale(s.a, -Math.sin(a)), scale(s.b, Math.cos(a))),
    z: scale(s.inward, -1),
  };
}
export function resolveTechnology(
  cabinet: ResolvedCabinet,
  input: unknown,
  library: HardwareCatalogue,
  preparedParts?: Part[],
) {
  const plan = planV2Schema.parse(input);
  // Reuse caller geometry or generate once in the existing assembly pipeline.
  const scene = resolveHardware(
    cabinet,
    {
      hardwareSchemaVersion: 1,
      cabinetId: plan.cabinetId,
      intents: plan.legacyIntents,
    },
    library.legacy,
    preparedParts,
  );
  const operations = scene.operations.map((o) =>
    migrateOperationV1(
      scene.parts.find((p) => p.id === o.partId)!,
      o,
    ),
  );
  for (const op of plan.workshopOperations) {
    if (op.authority !== "workshop")
      throw new Error("Operacja użytkownika wymaga authority: workshop.");
    operations.push(op);
  }
  const diagnostics: Diagnostic[] = [...scene.diagnostics],
    requirements: MountRequirement[] = [];
  const fastenings: Array<{
    hardwareId: string;
    instances: number;
    requirements: CatalogueProduct["fastenings"];
  }> = plan.legacyIntents.map((i) => ({
    hardwareId: i.id,
    instances:
      i.kind === "hinge" ? i.mounts.length : i.kind === "slide" ? 2 : 1,
    requirements: library.get(i.product).product.fastenings,
  }));
  const fits: Array<{
    id: string;
    innerWidth: number;
    outerWidth: number;
    length: number;
    travel: number;
    minimumCabinetDepth: number;
  }> = [];
  const report = (
    id: string,
    code: string,
    message: string,
    severity: Diagnostic["severity"] = "unknown",
  ) => diagnostics.push({ id, code, message, severity });
  const need = (hardwareId: string, role: string, reason: string) => {
    requirements.push({ hardwareId, role, reason });
    report(hardwareId, "MOUNT_REQUIREMENT", reason);
  };
  const part = (id: string) => {
    const p = scene.parts.find((p) => p.id === id);
    if (!p) throw new Error("Nie istnieje formatka: " + id);
    return p;
  };
  const addOp = (
    t: MachiningTemplate,
    p: Part,
    id: string,
    face: Face,
    uv: [number, number],
    angle = 0,
  ) => {
    operations.push(
      instantiateTemplate({ ...t, face }, p, id, {
        u: uv[0],
        v: uv[1],
        angle: angle as 0 | 90 | 180 | 270,
      }),
    );
    if (operations.length > limits.operations)
      throw new Error("Przekroczony limit operacji.");
  };
  const thickness = (p: Part, product: CatalogueProduct, id: string) => {
    if (
      product.mounting.boardRole === "drawer-wall" &&
      !p.role.startsWith("drawer")
    ) {
      report(
        id,
        "BOARD_THICKNESS_SCOPE",
        "Zakres grubości dotyczy boku szuflady, nie tej płyty korpusu.",
      );
      return;
    }
    const r = valueOf(product.boardThickness);
    if (!r)
      report(
        id,
        "BOARD_THICKNESS_UNKNOWN",
        "Niepotwierdzony zakres grubości płyty.",
      );
    else if (p.thickness < r.min || p.thickness > r.max)
      report(id, "BOARD_THICKNESS", "Nieobsługiwana grubość płyty.", "error");
  };
  const place = (
    entry: ReturnType<HardwareCatalogue["get"]>,
    host: Part,
    face: Face,
    uv: [number, number],
    id: string,
    angle = 0,
  ) => {
    const family = entry.product.family;
    // Handles are mounted opposite the screw-entry face.
    const visualFace =
      family === "handle.bar" || family === "knob"
        ? face === "B"
          ? "A"
          : face === "A"
            ? "B"
            : face
        : face;
    let f = mountFrame(host, visualFace, uv, angle);
    if (family === "knob")
      f = { origin: f.origin, x: f.x, y: f.z, z: cross(f.x, f.z) };
    if (
      [
        "leg.adjustable",
        "joint.dowel",
        "joint.cam",
        "joint.cam-bolt",
        "push",
        "fastener.screw",
        "fastener.confirmat",
      ].includes(family)
    )
      f = {
        origin: f.origin,
        x: f.x,
        y: scale(f.z, -1),
        z: cross(f.x, scale(f.z, -1)),
      };
    const motionId = scene.motions.find((m) => m.partIds.includes(host.id))?.id;
    for (const v of entry.model.visual)
      scene.visual.push({
        ...v,
        id: id + "/" + v.id.split("/").at(-1),
        ownerId: id,
        motionId,
        frame: compose(f, v.frame),
      });
    for (const c of entry.model.control)
      scene.colliders.push({
        ...c,
        id: id + "/" + c.id.split("/").at(-1),
        ownerId: id,
        motionId,
        frame: compose(f, c.frame),
        confidence: "partial",
      });
  };
  for (const intent of plan.mounts) {
    const entry = library.get(intent.product),
      product = entry.product,
      templates = entry.templates;
    fastenings.push({
      hardwareId: intent.id,
      instances:
        intent.kind === "row"
          ? (intent.occupiedRows?.length ?? intent.count) *
            intent.columns.length
          : intent.kind === "joint"
            ? intent.stations.length
            : intent.kind === "undermount"
              ? 2
              : 1,
      requirements: product.fastenings,
    });
    for (const c of product.conflicts)
      report(intent.id, "SOURCE_CONFLICT", c.field + ": " + c.reason);
    if (intent.kind === "attach") {
      if (
        ["fastener.confirmat", "joint.dowel", "joint.cam"].includes(
          product.family,
        )
      )
        throw new Error(
          "Połączenie dwóch płyt wymaga intencji joint i obu rzeczywistych płyt.",
        );
      const hosts = Object.entries(intent.bindings).map(([role, id]) => ({
        role,
        p: part(id),
      }));
      const host = (
          hosts.find((h) => h.role === templates[0]?.targetRole) ?? hosts[0]
        ).p,
        s = faceSpace(host, intent.face);
      const origin: [number, number] = [
        s.span[0] * intent.anchor[0] + intent.offset[0],
        s.span[1] * intent.anchor[1] + intent.offset[1],
      ];
      if (product.family === "push") {
        const front = hosts.find((h) => h.role === "front")?.p;
        if (host.plane !== "yz" || intent.face !== "U1")
          report(
            intent.id,
            "PUSH_ORIENTATION",
            "Montaż wpuszczany wymaga przedniej krawędzi U1 pionowego boku; inny wariant pozostaje nieobsługiwany.",
            "error",
          );
        if (front) {
          const gap = front.position[2] - (host.position[2] + host.size[2]),
            minimum = valueOf(product.profile.frontGap);
          if (minimum !== undefined && gap < minimum)
            report(
              intent.id,
              "PUSH_ACTIVATION_SPACE",
              "Za mała przestrzeń między krawędzią korpusu a frontem na wymagany docisk push-to-open.",
              "error",
            );
        }
        report(
          intent.id,
          "PUSH_MECHANISM_UNKNOWN",
          "Niepotwierdzony skok i położenie końcówki w spoczynku; animacja mechanizmu nie jest dostępna.",
        );
      }
      thickness(host, product, intent.id);
      place(entry, host, intent.face, origin, intent.id, intent.angle);
      for (const t of templates) {
        const target = hosts.find(
          (h) =>
            h.role === t.targetRole ||
            (h.role === "host" &&
              templates.every((x) => x.targetRole === t.targetRole)),
        );
        if (!target) {
          need(
            intent.id,
            t.targetRole,
            "Brak powiązania rzeczywistej płyty: " + t.targetRole,
          );
          continue;
        }
        addOp(
          t,
          target.p,
          intent.id,
          target.p === host ? intent.face : t.face,
          origin,
          intent.angle,
        );
      }
    } else if (intent.kind === "row") {
      if (product.family !== "support.shelf")
        throw new Error("Rząd wymaga podpórki półki.");
      const p = part(intent.partId);
      thickness(p, product, intent.id);
      for (let col = 0; col < intent.columns.length; col++)
        for (let row = 0; row < intent.count; row++) {
          const uv: [number, number] = [
              intent.columns[col],
              intent.start + row * intent.pitch,
            ],
            id = `${intent.id}/c${col}/r${row}`;
          for (const t of templates)
            addOp({ ...t, authority: "workshop" }, p, id, intent.face, uv);
          if (!intent.occupiedRows || intent.occupiedRows.includes(row))
            place(entry, p, intent.face, uv, id);
        }
      report(
        intent.id,
        "WORKSHOP_LAYOUT",
        "Rozstaw rzędu i odległość od krawędzi są intencją użytkownika, nie regułą producenta.",
        "warning",
      );
    } else if (intent.kind === "joint") {
      if (
        !["fastener.confirmat", "joint.dowel", "joint.cam"].includes(
          product.family,
        )
      )
        throw new Error("Nieobsługiwana rodzina połączenia.");
      const side = part(intent.sideId),
        board = part(intent.crossId);
      if (side.plane !== "yz" || board.plane !== "xz")
        throw new Error("Ten szablon łączy pionowy bok YZ z poziomą płytą XZ.");
      const left =
          Math.abs(board.position[0] - (side.position[0] + side.thickness)) <
          1e-6,
        right =
          Math.abs(side.position[0] - (board.position[0] + board.width)) < 1e-6;
      if (!left && !right) throw new Error("Płyty nie stykają się krawędzią.");
      const face: Face = left ? "B" : "A",
        outer: Face = left ? "A" : "B",
        edge: Face = left ? "U0" : "U1";
      thickness(board, product, intent.id);
      for (const [index, z] of intent.stations.entries()) {
        if (z >= Math.min(side.width, board.height))
          throw new Error("Stacja połączenia poza wspólną głębokością.");
        const point: Vec = [
          left ? board.position[0] : side.position[0],
          board.position[1] + board.thickness / 2,
          board.position[2] + z,
        ];
        const sf = localPoint(sheetFrame(side), point),
          bf = localPoint(sheetFrame(board), point);
        const id = `${intent.id}/station-${index}`;
        for (const original of templates) {
          const t =
            product.family === "joint.cam"
              ? original
              : { ...original, authority: "workshop" as const };
          if (product.family === "joint.cam") {
            const p = t.targetRole === "primary" ? side : board;
            addOp(
              t,
              p,
              id,
              t.kind === "edge" ? edge : p === side ? face : "B",
              [0, 0],
            );
          } else if (t.targetRole === "primary")
            addOp(
              t,
              side,
              id,
              product.family === "fastener.confirmat" ? outer : face,
              [sf[0], sf[1]],
            );
          else addOp(t, board, id, edge, [bf[1], bf[2]]);
        }
        if (product.family !== "joint.cam")
          place(
            entry,
            side,
            product.family === "fastener.confirmat" ? outer : face,
            [sf[0], sf[1]],
            id,
          );
      }
      if (product.family === "joint.cam")
        need(
          intent.id,
          "cam-bolt",
          "Wybierz zgodny trzpień; brak potwierdzonego osadzenia i odległości od krawędzi blokuje współrzędne.",
        );
    } else {
      if (product.family !== "slide.undermount")
        throw new Error("Wymagana prowadnica ukryta.");
      const l = part(intent.leftId),
        r = part(intent.rightId);
      if (l.role !== "side-left" || r.role !== "side-right")
        throw new Error("Nieprawidłowe boki prowadnic.");
      const pr = product.profile,
        nom = valueOf(pr.nominalLength),
        reduction = valueOf(pr.insideWidthReduction),
        shortening = valueOf(pr.drawerLengthReduction),
        loss = valueOf(pr.extensionLoss),
        rear = valueOf(pr.rearClearance),
        wall = valueOf(pr.wallThickness);
      if (!wall || intent.drawerWall < wall.min || intent.drawerWall > wall.max)
        report(
          intent.id,
          "DRAWER_WALL",
          "Nieobsługiwana lub niepotwierdzona grubość boku szuflady.",
          "error",
        );
      if (
        nom !== undefined &&
        reduction !== undefined &&
        shortening !== undefined &&
        loss !== undefined &&
        rear !== undefined
      ) {
        const inner = r.position[0] - (l.position[0] + l.thickness) - reduction,
          outer = inner + 2 * intent.drawerWall;
        if (inner <= 0 || outer > r.position[0] - (l.position[0] + l.thickness))
          report(
            intent.id,
            "DRAWER_WIDTH",
            "Szuflada nie mieści się w korpusie.",
            "error",
          );
        const min = nom + rear + intent.frontSetback;
        if (Math.min(l.width, r.width) < min)
          report(
            intent.id,
            "INSTALLATION_SPACE",
            "Za mała głębokość na prowadnicę i rezerwę.",
            "error",
          );
        fits.push({
          id: intent.id,
          innerWidth: inner,
          outerWidth: outer,
          length: nom - shortening,
          travel: nom - loss,
          minimumCabinetDepth: min,
        });
      }
      for (const [p, face] of [
        [l, "B"],
        [r, "A"],
      ] as const) {
        thickness(p, product, intent.id);
        for (const t of templates.filter((t) => t.targetRole === "carcass"))
          addOp(t, p, intent.id + "/" + p.role, face, [
            intent.frontSetback,
            intent.height,
          ]);
      }
      for (const role of ["drawer-side", "drawer-bottom", "drawer-back"])
        need(
          intent.id,
          role,
          "Generator cabinet nie udostępnia jeszcze rzeczywistej płyty " +
            role +
            ".",
        );
    }
  }
  // Legacy slide's moving bores must remain explicit unmet requirements.
  for (const i of plan.legacyIntents)
    if (i.kind === "slide")
      need(
        i.id,
        "drawer-side",
        "Brak rzeczywistych płyt skrzynki; otwory ruchome pozostają wymaganiem.",
      );
  const check = inspectTechnologyCollisions(
    scene.parts,
    operations,
    scene.colliders.filter((c) => c.kind === "screw"),
  );
  const staticCollision = poseAssembly(scene, {}).collision;
  diagnostics.push(...check.check.diagnostics);
  for (const c of check.collision.collisions)
    report(c.a, "POTENTIAL_MACHINING_COLLISION", c.a + " / " + c.b, "warning");
  const products = [...plan.legacyIntents, ...plan.mounts].map((i) =>
    library.get(i.product),
  );
  const applicationReadiness = {
    visual:
      products.every((e) => e.readiness.visual) &&
      [...plan.legacyIntents, ...plan.mounts].every((i) =>
        scene.visual.some(
          (v) => v.ownerId === i.id || v.ownerId.startsWith(i.id + "/"),
        ),
      ),
    placement:
      check.check.operations.length > 0 &&
      check.check.operations.every((o) => o.uv.state === "known"),
    coordinates:
      check.check.operations.length > 0 &&
      check.check.operations.every(
        (o) => o.uv.state === "known" && o.uv.verification !== "approximate",
      ),
    drilling: check.check.machiningReady,
    fastenings:
      products.length > 0 && products.every((e) => e.readiness.fastenings),
    mechanics: products.every((e) => e.readiness.mechanics),
  };
  const productionReady =
    Object.values(applicationReadiness).every(Boolean) &&
    requirements.length === 0 &&
    diagnostics.every((d) => d.severity === "warning") &&
    check.collision.collisions.every((c) => c.status === "intended") &&
    staticCollision.collisions.every((c) => c.status === "intended");
  return {
    technologyVersion: 2 as const,
    plan,
    scene,
    operations: check.check.operations,
    requirements,
    fastenings,
    drawers: fits,
    diagnostics,
    collision: check.collision,
    staticCollision,
    readiness: applicationReadiness,
    productionReady,
  };
}
export type TechnologyResult = ReturnType<typeof resolveTechnology>;
export function currentPlan(result: TechnologyResult): HardwarePlanV2 {
  return structuredClone(result.plan);
}
