import { BASIC_DOOR_POLICY } from "../../domain/equipment-policy";
import { resolveCabinetLayout, isSectionDoorLayout } from "../../domain/layout";
import { generateParts, type Part } from "../../engine";
import { resolveCabinetV1 } from "../../engine/cabinet";
import type { Project } from "../../domain/schema";
import {
  resolveHardware,
  loadHardwareLibrary,
  type Assembly,
  type MountedPrimitive,
} from "../assembly";
import { gtvLibrary } from "../gtv";
import {
  identityFrame,
  add,
  scale,
  cross,
  length,
  compose,
  boxBounds,
  type Frame,
} from "../math";
import {
  known,
  unknown,
  valueOf,
  type Vec,
  type HardwarePlan,
  type Intent,
} from "../schema";
import { migrateOperationV1 } from "../technology/migrate";
import { faceSpace } from "../technology/frames";
import { inspectTechnology } from "../technology/validate";
import {
  compileDefinition,
  templateParameters,
  productIdentity,
  type CompiledHardware,
} from "./compiler";
import { reject, type HardwareBundle } from "./schema";
import { checkCollisions } from "../collision";
import { rigidSolidFrame } from "./rigid-hinge";
export interface FasteningInstance {
  id: string;
  partId: string;
  entry: Vec;
  axis: Vec;
  head: Vec;
  quantity: 1;
  product: HardwareBundle["bindings"][number]["product"] | null;
  status: "partial" | "specified";
  penetration: number | null;
}
export function axisFrame(base: Vec, axis: Vec): Frame {
  const x0 = Math.abs(axis[0]) < 0.9 ? ([1, 0, 0] as Vec) : ([0, 1, 0] as Vec);
  const z = cross(x0, axis),
    x = cross(axis, z);
  return {
    origin: base,
    x: scale(x, 1 / length(x)),
    y: axis,
    z: scale(z, 1 / length(z)),
  };
}
function addSolid(
  scene: Assembly,
  id: string,
  ownerId: string,
  shape: MountedPrimitive["shape"],
  size: Vec,
  frame: Frame,
  motionId?: string,
  geometry?: MountedPrimitive["authoringGeometry"],
) {
  const v: MountedPrimitive = {
    id,
    ownerId,
    shape,
    size,
    frame,
    representation: "authored-proxy",
    motionId,
    authoringGeometry: geometry,
  };
  scene.visual.push(v);
  return v;
}
function cylinder(
  scene: Assembly,
  id: string,
  owner: string,
  base: Vec,
  axis: Vec,
  d: number,
  h: number,
  motionId?: string,
  shape?: MountedPrimitive["authoringGeometry"],
) {
  const f = axisFrame(base, axis);
  f.origin = add(base, add(scale(f.x, -d / 2), scale(f.z, -d / 2)));
  return addSolid(scene, id, owner, "cylinder", [d, h, d], f, motionId, shape);
}
/** Enhance an existing resolved assembly: anchors are its operations, not a second cabinet calculation. */
export function authorAssembly(
  scene: Assembly,
  definitions: CompiledHardware[],
) {
  const operations = scene.operations.map((o) =>
    migrateOperationV1(
      scene.parts.find((p) => p.id === o.partId)!,
      o,
    ),
  );
  const screws: FasteningInstance[] = [];
  for (const intent of scene.plan.intents) {
    const c = definitions.find(
      (c) => productIdentity(c.product) === productIdentity(intent.product),
    );
    if (!c) continue;
    const owner = `${scene.cabinetId}/hardware/${intent.id}`;
    const old = scene.visual.filter(
      (v) => v.ownerId === owner || v.ownerId.startsWith(owner + "/"),
    );
    scene.visual = scene.visual.filter((v) => !old.includes(v));
    const required = Object.keys(templateParameters[c.definition.template.id]);
    const technicalPlacement = required.every(
      (key) => c.values.get(key)?.trusted,
    );
    const workshop = required.some((key) => {
      const f = c.definition.parameters[key];
      return (
        f &&
        "source" in f &&
        c.definition.sources.some(
          (s) => s.id === f.source && s.kind === "workshop",
        )
      );
    });
    for (const op of operations.filter(
      (o) => o.hardwareId === owner || o.hardwareId.startsWith(owner + "/"),
    )) {
      op.authority = workshop ? "workshop" : "manufacturer";
      if (!technicalPlacement) {
        op.uv = unknown("Visual-only placement is not machining data");
        op.entry = unknown("Visual-only placement");
        op.direction = unknown("Visual-only placement");
      }
      for (const field of ["diameter", "depth", "length", "width"] as const) {
        const fact = op[field];
        if (fact.state === "known" && fact.verification === "approximate")
          op[field] = unknown(
            "Visual-only dimension is not machining data",
            fact.sources,
          );
      }
    }
    const n = c.n;
    if (c.definition.motion.mode === "conceptual")
      for (const motion of scene.motions)
        if (motion.id === owner) motion.conceptual = true;
    const report = (
      code: string,
      id: string,
      severity: "unknown" | "error" = "unknown",
    ) => scene.diagnostics.push({ code, id, message: code, severity });
    if (intent.kind === "hinge") {
      const firstVisual = scene.visual.length;
      const cupOps = operations.filter(
        (o) => o.hardwareId.startsWith(owner + "/") && o.kind === "cup",
      );
      for (const op of cupOps) {
        const base = valueOf(op.entry)!,
          axis = valueOf(op.direction)!,
          mount = op.hardwareId;
        const d = n("cupDiameter")!,
          depth = n("cupDepth")!,
          motionId = owner;
        const replacement = c.definition.rigidModel;
        if (replacement) {
          const stationOps = operations.filter((o) => o.hardwareId === mount);
          const entries = new Map(stationOps.flatMap((o) => {
            const p = valueOf(o.entry);
            return p ? [[o.templateKey,p] as const] : [];
          }));
          const p0 = entries.get("plate-pilot-0"), p1 = entries.get("plate-pilot-1");
          if (!p0 || !p1) reject("rigidModel", "ANCHOR", "both plate holes");
          const plateCenter = scale(add(p0,p1),0.5);
          entries.set("plate",plateCenter);
          const hand = intent.hand === "left" ? 1 : -1;
          const driver = scene.motions.find((m) => m.id === owner)!;
          if (replacement.linkage) {
            const f = replacement.linkage;
            const expected = add(base,[hand*f.plateDatum[0],f.plateDatum[1],f.plateDatum[2]]);
            if (length(add(expected,scale(plateCenter,-1))) > 0.05)
              reject("rigidModel.linkage.plateDatum","FIT","matches actual mounting plate");
            driver.rigidHinge ??= {linkage:f,member:"cup",origin:base,hand};
            driver.driverId = owner;
            for (const member of ["link-a","link-b"] as const)
              scene.motions.push({
                id: mount + "/" + member, kind:"hinge", max:driver.max,
                pivot:base, direction:hand, partIds:[], driverId:owner,
                approximate:true, conceptual:true,
                rigidHinge:{linkage:f,member,origin:base,hand},
              });
          }
          for (const g of replacement.solids) {
            const at = entries.get(g.anchor);
            if (!at) reject("rigidModel.solids." + g.id,"ANCHOR","actual drilling entry");
            const frame = rigidSolidFrame(g, at, hand);
            const motion = g.member === "cup" ? owner : g.member === "plate" ? undefined : mount+"/"+g.member;
            const v=addSolid(scene,mount+"/model/"+g.id,mount,
              ["cylinder","tube","cone"].includes(g.shape)?"cylinder":"box",
              g.size,frame,motion,{kind:g.shape,wall:g.wall,points:g.points,holes:g.holes,...(hand===-1?{mirrorX:true}:{})});
            v.mountedPartId=g.member==="cup"?intent.doorId:intent.sideId;
          }
          report("RIGID_MODEL_CONTROL_PROXY_UNQUALIFIED", mount);
          if (!replacement.linkage) report("RIGID_MODEL_MOTION_UNKNOWN",mount);
          continue;
        }
        cylinder(
          scene,
          mount + "/cup-shell",
          mount,
          base,
          axis,
          d,
          depth,
          motionId,
          { kind: "tube", wall: 1 },
        );
        cylinder(
          scene,
          mount + "/cup-bottom",
          mount,
          add(base, scale(axis, depth - 1)),
          axis,
          d,
          1,
          motionId,
        );
        cylinder(
          scene,
          mount + "/flange",
          mount,
          add(base, scale(axis, -1.2)),
          axis,
          d * 1.3,
          1.2,
          motionId,
          { kind: "tube", wall: 4 },
        );
        for (const pilot of operations.filter(
          (o) =>
            o.hardwareId === mount && o.templateKey.startsWith("cup-pilot"),
        )) {
          const e = valueOf(pilot.entry);
          if (e)
            cylinder(
              scene,
              pilot.id + "/mount-ear",
              mount,
              add(e, scale(axis, -1.2)),
              axis,
              11,
              1.2,
              motionId,
              { kind: "tube", wall: 3 },
            );
        }
        const plateOps = operations.filter(
          (o) =>
            o.hardwareId === mount && o.templateKey.startsWith("plate-pilot"),
        );
        const positions = plateOps.flatMap((o) =>
          valueOf(o.entry) ? [valueOf(o.entry)!] : [],
        );
        if (positions.length === 2) {
          const center = scale(add(positions[0], positions[1]), 0.5),
            inward = valueOf(plateOps[0].direction)!,
            normal = scale(inward, -1),
            f = axisFrame(center, normal);
          f.origin = add(
            f.origin,
            add(scale(f.x, -(n("platePitch")! + 12) / 2), scale(f.z, -10)),
          );
          addSolid(
            scene,
            mount + "/mounting-plate",
            mount,
            "box",
            [n("platePitch")! + 12, 2, 20],
            f,
          );
          const crossFrame = axisFrame(center, normal);
          crossFrame.origin = add(
            center,
            add(scale(crossFrame.x, -4), scale(crossFrame.z, -20)),
          );
          addSolid(
            scene,
            mount + "/plate-crossbar",
            mount,
            "box",
            [8, 2, 40],
            crossFrame,
          );
          const moving = add(base, scale(axis, -3)),
            fixed = add(center, scale(normal, 8));
          const basic = n("basicHingePreview");
          for (const [i, offset] of (basic===2?[-8,8]:[-5, 5]).entries()) {
            const start = add(fixed, [0, offset, 0]),
              end = add(moving, [0, offset, 0]);
            const link = addSolid(
              scene,
              mount + "/concept-link-" + i,
              mount,
              "box",
              basic===2?[9,20,5]:basic===1?[6,20,3]:[4, 20, 3],
              identityFrame,
            );
            link.linkageProxy = { fixed: start, moving: end, motionId };
            cylinder(
              scene,
              mount + "/fixed-pin-" + i,
              mount,
              start,
              [0, 1, 0],
              4,
              4,
            );
            cylinder(
              scene,
              mount + "/moving-pin-" + i,
              mount,
              end,
              [0, 1, 0],
              4,
              4,
              motionId,
            );
          }
          const armFrame = axisFrame(add(center, scale(normal, 3)), normal);
          armFrame.origin = add(
            armFrame.origin,
            add(scale(armFrame.x, -5), scale(armFrame.z, -24)),
          );
          addSolid(
            scene,
            mount + "/arm-channel",
            mount,
            "box",
            basic===2?[16,10,40]:basic===1?[12,11,24]:[10, 7, 24],
            armFrame,
            undefined,
            { kind: "U", wall: 1.5 },
          );
        } else report("PLATE_ANCHORS_UNKNOWN", mount);
      }
      for (const v of scene.visual.slice(firstVisual))
        v.mountedPartId ??= v.motionId === owner ? intent.doorId : intent.sideId;
      if (!c.definition.rigidModel)
        report("CONCEPT_LINKS_NOT_RIGID_KINEMATICS", owner);
    } else if (intent.kind === "slide") {
      for (const v of old) {
        scene.visual.push({
          ...v,
          authoringGeometry:
            v.representation === "envelope"
              ? undefined
              : { kind: "U", wall: 1.2 },
        });
      }
      report("SEGMENT_SYNCHRONIZATION_APPROXIMATE", owner);
    } else {
      scene.visual.push(...old);
    }
    // A hinge definition describes one left-hand station. Instantiate its
    // visual details for EVERY matching host, preserving the actual mount frame.
    // These are display-only additions: the drill operations remain authoritative.
    for (const g of c.definition.geometry) {
      const matching = old.filter(
        (v) => g.component === "handle" || v.id.endsWith("/" + g.component),
      );
      const hosts = intent.kind === "hinge" ? matching : matching.slice(0, 1);
      const size = g.size.map((x) => c.evaluate(x).value!) as Vec;
      for (const host of hosts) {
        const origin = g.origin.map((x) => c.evaluate(x).value ?? 0) as Vec,
          mirrored = intent.kind === "hinge" && intent.hand === "right";
        if (mirrored) origin[0] = host.size[0] - origin[0] - size[0];
        const hostOwner = intent.kind === "hinge" ? host.ownerId : owner;
        const visual = addSolid(
          scene,
          hostOwner + "/custom/" + g.id,
          hostOwner,
          g.shape === "cylinder" || g.shape === "tube" || g.shape === "cone"
            ? "cylinder"
            : "box",
          size,
          compose(host.frame, { ...identityFrame, origin }),
          host.motionId,
          {
            kind: g.shape,
            wall: g.wall === undefined ? undefined : c.evaluate(g.wall).value,
            points: g.points,
            holes: g.holes,
            ...(mirrored ? { mirrorX: true } : {}),
          },
        );
        if (intent.kind === "hinge")
          visual.mountedPartId =
            g.component === "plate" ? intent.sideId : intent.doorId;
        else if (intent.kind === "handle") visual.mountedPartId = intent.partId;
      }
    }
    for (const op of operations.filter(
      (o) =>
        (o.hardwareId === owner || o.hardwareId.startsWith(owner + "/")) &&
        o.kind !== "cup",
    )) {
      const entry = valueOf(op.entry),
        axis = valueOf(op.direction);
      if (!entry || !axis) {
        report("FASTENING_POSITION_UNKNOWN", op.id);
        continue;
      }
      const role = op.templateKey.startsWith("cup")
        ? "cup"
        : op.templateKey.startsWith("plate")
          ? "plate"
          : intent.kind === "handle"
            ? "handle"
            : "fixed";
      const fastening = c.definition.fastenings.find((f) => f.mount === role),
        part = scene.parts.find((p) => p.id === op.partId)!;
      const get = (
        key:
          | "diameter"
          | "length"
          | "headDiameter"
          | "headHeight"
          | "hardwareThickness"
          | "seatingDepth"
          | "minimumAnchorage"
          | "pilotDiameter"
          | "pilotDepth",
      ) => (fastening?.[key] ? n(fastening[key]!) : undefined);
      const trusted = (key: "pilotDiameter" | "pilotDepth") =>
        fastening?.[key] && c.values.get(fastening[key]!)?.trusted
          ? c.fact(fastening[key]!)
          : unknown("Unverified " + key);
      if (fastening?.pilotDiameter && op.kind !== "through")
        op.diameter = trusted("pilotDiameter");
      if (fastening?.pilotDepth && op.kind !== "through")
        op.depth = trusted("pilotDepth");
      const dia = get("diameter"),
        len = get("length"),
        hd = get("headDiameter"),
        hh = get("headHeight"),
        metal = get("hardwareThickness"),
        seat = get("seatingDepth");
      const trustedDimensions = [
        "diameter",
        "length",
        "headDiameter",
        "headHeight",
        "hardwareThickness",
        "seatingDepth",
      ].every((k) => {
        const ref = fastening?.[k as "diameter"];
        return ref && c.values.get(ref)?.trusted;
      });
      const fullyKnown =
        trustedDimensions &&
        [dia, len, hd, hh, metal, seat].every((v) => v !== undefined) &&
        fastening?.lengthConvention !== "unknown";
      const nominalShaftKnown =
        ["diameter", "length"].every((key) => {
          const ref = fastening?.[key as "diameter" | "length"];
          return ref && c.values.get(ref)?.trusted;
        }) && dia !== undefined && len !== undefined;
      const h = hh ?? 2,
        hardware = metal ?? 2,
        // An unknown seating stack cannot move the manufacturing mark.
        head = fullyKnown ? add(entry, scale(axis, -hardware + (seat ?? 0))) : entry,
        effective =
          (len ?? 8) -
          (fastening?.lengthConvention === "including-head" ? h : 0);
      const id = op.id + "/fastener",
        motionId = scene.motions.find((m) => m.partIds.includes(part.id))?.id;
      const shaft = cylinder(
        scene,
        id + "/shaft",
        op.hardwareId,
        head,
        axis,
        dia ?? 3,
        Math.max(1, effective),
        motionId,
        { kind: "cylinder", proxy: !fullyKnown },
      );
      shaft.mountedPartId = part.id;
      const headVisual = cylinder(
        scene,
        id + "/head",
        op.hardwareId,
        add(head, scale(axis, -h)),
        axis,
        hd ?? 6,
        h,
        motionId,
        { kind: "cylinder", proxy: !fullyKnown },
      );
      headVisual.mountedPartId = part.id;
      const tipVisual = cylinder(
        scene,
        id + "/tip",
        op.hardwareId,
        add(head, scale(axis, Math.max(0, effective - 1))),
        axis,
        dia ?? 3,
        1,
        motionId,
        { kind: "cone", proxy: !fullyKnown },
      );
      tipVisual.mountedPartId = part.id;
      // The nominal shaft can be tested conservatively when its diameter and
      // length are known. Unknown length convention/head seating means this is
      // only a potential-collision envelope, never a production clearance claim.
      if (nominalShaftKnown) {
        scene.colliders.push({
          id: id + "/body",
          ownerId: op.hardwareId,
          kind: "screw",
          frame: shaft.frame,
          size: shaft.size,
          confidence: "partial",
          motionId,
        });
        scene.contacts.push({
          a: id + "/body",
          b: part.id,
          region: boxBounds(shaft.frame, shaft.size),
          reason: "Screw-to-host-board contact is intentional; nominal envelope is conservative because head seating and length convention are unknown",
        });
      }
      const penetration = fullyKnown
        ? effective - hardware + (seat ?? 0)
        : null;
      const instance: FasteningInstance = {
        id,
        partId: part.id,
        entry,
        axis,
        head,
        quantity: 1,
        product: fastening?.product ?? null,
        status: fullyKnown ? "specified" : "partial",
        penetration,
      };
      screws.push(instance);
      if (penetration !== null) {
        const extent = faceSpace(part, op.face).extent;
        if (penetration >= extent) report("FASTENER_BREAKTHROUGH", id, "error");
        if (
          penetration <= 0 ||
          (get("minimumAnchorage") !== undefined &&
            penetration < get("minimumAnchorage")!)
        )
          report("FASTENER_ANCHORAGE", id, "error");
      }
      if (!fullyKnown) report("FASTENER_PROXY_UNKNOWN_DIMENSIONS", id);
      if (fastening?.product) {
        op.fastening = known(fastening.product, c.definition.sources[0].id);
      }
    }
  }
  // Proxy bounds are diagnostic only. Intended screws/cups are not reported as accidental board intersections.
  if (scene.visual.length > 1000)
    reject(
      "geometry",
      "AGGREGATE_LIMIT",
      "<=1000 mounted visual solids per cabinet",
    );
  scene.productionReady = false;
  const checked = inspectTechnology(scene.parts, operations);
  scene.diagnostics.push(...checked.diagnostics);
  return {
    scene,
    operations,
    fastenings: screws,
    readiness: {
      visual: true,
      placement: true,
      motion: definitions.every((c) => c.product.family === "handle.bar")
        ? "none"
        : definitions.some((c) => c.definition.motion.mode === "conceptual")
          ? "conceptual"
          : "approximate",
      machining:
        checked.diagnostics.length === 0 &&
        operations.length > 0 &&
        operations.every(
          (o) =>
            o.diameter.state === "known" &&
            o.tolerance.state === "known" &&
            (o.through || o.depth.state === "known"),
        ),
      fastening:
        screws.length > 0 && screws.every((s) => s.status === "specified"),
      production: false,
    },
    collision: checkCollisions(scene.colliders, scene.contacts),
  };
}
export function authoredLibrary(definitions: CompiledHardware[]) {
  const keys = new Set(gtvLibrary.products.map(productIdentity));
  const sources = [...gtvLibrary.sources],
    products = [...gtvLibrary.products];
  for (const c of definitions) {
    if (keys.has(productIdentity(c.product)))
      reject(
        "product",
        "BUILTIN_VERSION",
        "new product/version; historical definitions are frozen",
      );
    keys.add(productIdentity(c.product));
    const prefix = `authoring/${c.product.manufacturer}/${c.product.sku}/v${c.product.version}/`;
    sources.push(
      ...c.definition.sources.map((s) => ({
        id: prefix + s.id,
        title: s.title,
        kind: s.kind === "workshop" ? ("design" as const) : s.kind,
        url: s.url ?? "urn:gptmeble:local-source:" + s.id,
        checkedAt: s.checkedAt,
        ...(s.pdfPage ? { pdfPage: s.pdfPage } : {}),
        ...(s.sha256 ? { sha256: s.sha256 } : {}),
      })),
    );
    const product = structuredClone(c.product);
    const walk = (v: unknown) => {
      if (v && typeof v === "object") {
        if ("state" in v && "sources" in v)
          (v as { sources: string[] }).sources = (
            v as { sources: string[] }
          ).sources.map((id) => prefix + id);
        Object.values(v).forEach(walk);
      }
    };
    walk(product);
    products.push(product);
  }
  return loadHardwareLibrary({
    schemaVersion: 1,
    version: "authoring-1",
    sources,
    products,
  });
}
export function resolveAuthored(
  cabinet: Parameters<typeof resolveHardware>[0],
  plan: HardwarePlan,
  definitions: CompiledHardware[],
  parts?: Part[],
) {
  return authorAssembly(
    resolveHardware(cabinet, plan, authoredLibrary(definitions), parts),
    definitions,
  );
}
export function resolveAuthoredProject(
  project: Project,
  bundle: HardwareBundle,
) {
  const compiled = bundle.definitions.map(compileDefinition),
    parts = generateParts(project);
  return project.objects
    .filter((o) => o.type === "cabinet.basic")
    .flatMap((object) => {
      const bindings = bundle.bindings.filter((b) => b.cabinetId === object.id);
      if (!bindings.length) return [];
      const cabinet = resolveCabinetV1(object),
        own = parts.filter((p) => p.objectId === object.id),
        intents: Intent[] = [];
      for (const b of bindings) {
        const product = compiled.find(
          (c) => productIdentity(c.product) === productIdentity(b.product),
        );
        if (!product)
          reject(
            "bindings." + b.id,
            "DEPENDENCY",
            "embedded exact product version",
          );
        if (!product.readiness.placement)
          reject(
            "bindings." + b.id,
            "PLACEMENT",
            "complete placement parameters",
          );
        const door = own.find((p) => p.id === b.partId),
          side = own.find((p) => p.id === b.sideId);
        if (b.kind === "hinge") {
          const layout =
            project.schemaVersion === 3
              ? project.layouts.find((l) => l.cabinetId === object.id)
              : undefined;
      if (layout && isSectionDoorLayout(layout)) {
            const front = resolveCabinetLayout(
              object.params,
              layout,
            ).fronts?.find((f) => f.panels.some((p) => p.id === b.partId));
            const panel = front?.panels.find((p) => p.id === b.partId);
            if (
              front?.definition.fit === "inset" ||
              (panel && panel.hand !== b.hand)
            )
              reject(
                "bindings." + b.id,
                "HINGE_APPLICATION",
                "overlay front with matching left/right hand; no flaps",
              );
          }
          if (!door || !side)
            reject("bindings." + b.id, "PART", "existing front and side");
          intents.push({
            id: b.id,
            product: b.product,
            kind: "hinge",
            sectionId: "root",
            doorId: door.id,
            sideId: side.id,
            hand: b.hand,
            mounts: [
              {
                key: "lower",
                y:
                  door.position[1] +
                  Math.min(
                    BASIC_DOOR_POLICY.hingeEndInsetMm,
                    door.height * BASIC_DOOR_POLICY.shortDoorInsetFraction,
                  ),
              },
              {
                key: "upper",
                y:
                  door.position[1] +
                  door.height -
                  Math.min(
                    BASIC_DOOR_POLICY.hingeEndInsetMm,
                    door.height * BASIC_DOOR_POLICY.shortDoorInsetFraction,
                  ),
              },
            ],
          });
        } else if (b.kind === "handle") {
          if (!door) reject("bindings." + b.id, "PART", "existing board");
          intents.push({
            id: b.id,
            product: b.product,
            kind: "handle",
            sectionId: "root",
            partId: door.id,
            center: [
              b.hand === "left"
                ? door.width - BASIC_DOOR_POLICY.handleEdgeInsetMm
                : BASIC_DOOR_POLICY.handleEdgeInsetMm,
              door.height / 2,
            ],
            orientation: "vertical",
          });
        } else {
          reject(
            "bindings." + b.id,
            "DRAWER_NOT_IMPLEMENTED",
            "ball slide preview in Lab only; no real Drawer module in this stage",
          );
        }
      }
      const resolved = resolveAuthored(
        cabinet,
        { hardwareSchemaVersion: 1, cabinetId: object.id, intents },
        compiled,
        own,
      );
      return [{ cabinetId: object.id, parts: own, technology: resolved }];
    });
}

export function mergeAuthoredScene(
  base: Assembly,
  authored: Assembly,
): Assembly {
  const replaced = base.plan.intents.filter((i) =>
    authored.plan.intents.some(
      (a) =>
        a.kind === i.kind &&
        (a.kind === "hinge" && i.kind === "hinge"
          ? a.doorId === i.doorId
          : a.kind === "handle" && i.kind === "handle"
            ? a.partId === i.partId
            : true),
    ),
  );
  const owners = replaced.map((i) => `${base.cabinetId}/hardware/${i.id}`),
    remove = (id: string) =>
      owners.some((o) => id === o || id.startsWith(o + "/"));
  const keep = base.plan.intents.filter((i) => !replaced.includes(i));
  const motionMap = new Map(
    base.motions
      .filter((m) => remove(m.id))
      .map((m) => [
        m.id,
        authored.motions.find((a) =>
          a.partIds.some((p) => m.partIds.includes(p)),
        )?.id,
      ]),
  );
  const visuals = base.visual
    .filter((v) => !remove(v.ownerId))
    .map((v) => ({
      ...v,
      motionId:
        v.motionId && motionMap.has(v.motionId)
          ? motionMap.get(v.motionId)
          : v.motionId,
    }));
  const colliders = base.colliders
    .filter((c) => !base.parts.some((p) => p.id === c.id) && !remove(c.ownerId))
    .map((c) => ({
      ...c,
      motionId:
        c.motionId && motionMap.has(c.motionId)
          ? motionMap.get(c.motionId)
          : c.motionId,
    }));
  return {
    ...authored,
    visual: [...visuals, ...authored.visual],
    colliders: [...colliders, ...authored.colliders],
    motions: [
      ...base.motions.filter((m) => !remove(m.id)),
      ...authored.motions,
    ],
    contacts: [
      ...base.contacts.filter((c) => !remove(c.a) && !remove(c.b)),
      ...authored.contacts,
    ],
    fastenings: [
      ...base.fastenings.filter((f) => !remove(f.hardwareId)),
      ...authored.fastenings,
    ],
    diagnostics: [
      ...base.diagnostics.filter((d) => !remove(d.id)),
      ...authored.diagnostics,
    ],
    operations: [
      ...base.operations.filter((o) => !remove(o.hardwareId)),
      ...authored.operations,
    ],
    plan: { ...authored.plan, intents: [...keep, ...authored.plan.intents] },
    productionReady: false,
  };
}

export function visualDraft(c: CompiledHardware) {
  const scene: Assembly = {
    hardwareSchemaVersion: 1,
    cabinetId: "draft",
    world: identityFrame,
    parts: [],
    plan: { hardwareSchemaVersion: 1, cabinetId: "draft", intents: [] },
    visual: [],
    colliders: [],
    contacts: [],
    operations: [],
    motions: [],
    drawers: [],
    fastenings: [],
    diagnostics: [
      {
        id: "draft",
        code: "PLACEMENT_UNKNOWN",
        message: "Missing placement parameters",
        severity: "unknown",
      },
    ],
    productionReady: false,
  };
  if (c.definition.template.id === "hinge.cup") {
    const d = c.n("cupDiameter") ?? 35,
      h = c.n("cupDepth") ?? 12;
    cylinder(
      scene,
      "draft/cup",
      "draft",
      [0, 0, 0],
      [0, 1, 0],
      d,
      h,
      undefined,
      { kind: "tube", wall: 1, proxy: true },
    );
    addSolid(scene, "draft/arm", "draft", "box", [14, 4, 50], {
      ...identityFrame,
      origin: [-7, 0, -45],
    });
  } else
    addSolid(
      scene,
      "draft/body",
      "draft",
      "box",
      [c.n("width") ?? 10, c.n("height") ?? 20, c.n("length") ?? 100],
      identityFrame,
    );
  return {
    scene,
    operations: [],
    fastenings: [],
    readiness: {
      ...c.readiness,
      placement: false,
      machining: false,
      fastening: false,
      production: false,
    },
  };
}
