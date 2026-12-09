import type { Assembly, Motion, MountedCollider } from "./assembly";
import { fourBarFrame } from "./authoring/rigid-hinge";
import {
  add,
  scale,
  compose,
  rotateY,
  identityFrame,
  point,
  boxBounds,
  cross,
  length,
  type Frame,
  type Bounds,
} from "./math";
import {
  checkCollisions,
  intersectBounds,
  type Collider,
  type Contact,
} from "./collision";
import type { Vec } from "./schema";
export type MotionState = Record<string, number>;
/** Display surrogate only: translation + rotation, not an asserted single-axis real hinge. */
export function motionFrame(m: Motion, progress: number, stage = 1): Frame {
  if (
    !Number.isFinite(progress) ||
    progress < 0 ||
    progress > 1 ||
    !Number.isFinite(stage) ||
    stage < 0 ||
    stage > 1
  )
    throw new Error("Postęp ruchu musi należeć do 0..1.");
  if (m.rigidHinge) {
    const { linkage, member, origin, hand } = m.rigidHinge;
    return fourBarFrame(linkage, member, origin, hand, progress);
  }
  if (m.kind === "slide")
    return {
      ...identityFrame,
      origin: [0, 0, m.direction * m.max * progress * stage],
    };
  if (m.trajectory?.kind === "parallel")
    return {
      ...identityFrame,
      origin: [
        0,
        m.trajectory.rise * progress,
        m.trajectory.reach * Math.sin(Math.PI * progress),
      ],
    };
  const angle = m.max * progress;
  const a = (-m.direction * angle * Math.PI) / 180;
  const rotation: Frame =
    m.axis === "x"
      ? {
          origin: [0, 0, 0],
          x: [1, 0, 0],
          y: [0, Math.cos(a), Math.sin(a)],
          z: [0, -Math.sin(a), Math.cos(a)],
        }
      : rotateY([0, 0, 0], -m.direction * angle);
  const translation: Vec = [
    0,
    0,
    (m.conceptual ? 0 : 3 * Math.sin((angle * Math.PI) / 180)) +
      (m.trajectory?.reach ?? 0) * Math.sin((Math.PI * progress) / 2),
  ];
  translation[1] = (m.trajectory?.rise ?? 0) * progress;
  if (m.trajectory?.kind === "over" && m.trajectory.backtrack !== undefined) {
    translation[2] =
      m.trajectory.reach * Math.sin(Math.PI * progress) -
      m.trajectory.backtrack * Math.max(0, (progress - 0.82) / 0.18) ** 2;
  }
  return {
    ...rotation,
    origin: add(add(m.pivot, translation), scale(point(rotation, m.pivot), -1)),
  };
}
/** Shared graph transform for boards, hardware, inspection and export. */
export function motionTransform(
  motions: Motion[],
  id: string,
  state: MotionState,
  stage = 1,
  active = new Set<string>(),
): Frame {
  const m = motions.find((m) => m.id === id);
  if (!m || active.has(id) || active.size >= 24)
    throw Error("Nieprawidłowy graf ruchu.");
  active.add(id);
  const own = motionFrame(
    m,
    state[m.id] ?? (m.driverId ? state[m.driverId] : undefined) ?? 0,
    stage,
  );
  const result = m.parentId
    ? compose(motionTransform(motions, m.parentId, state, 1, active), own)
    : own;
  active.delete(id);
  return result;
}
export function anglesToMotionState(
  motions: Motion[],
  angles: Record<string, number>,
  cabinetId: string,
): MotionState {
  return Object.fromEntries(
    motions.map((m) => [
      m.id,
      Math.min(
        1,
        Math.max(
          0,
          (angles[m.driverId ?? m.partIds[0]] ??
            angles[m.partIds[0]] ??
            angles[cabinetId] ??
            0) / (m.driverId ? 90 : m.max),
        ),
      ),
    ]),
  );
}
function posedFrame(
  assembly: Assembly,
  frame: Frame,
  motionId: string | undefined,
  stage: number | undefined,
  state: MotionState,
) {
  const motion = motionId
    ? assembly.motions.find((m) => m.id === motionId)
    : undefined;
  return compose(
    assembly.world,
    motion
      ? compose(
          motionTransform(assembly.motions, motion.id, state, stage),
          frame,
        )
      : frame,
  );
}
export function poseAssembly(
  assembly: Assembly,
  state: MotionState = {},
  external: Collider[] = [],
) {
  for (const [id, p] of Object.entries(state))
    if (
      !assembly.motions.some((m) => m.id === id) ||
      !Number.isFinite(p) ||
      p < 0 ||
      p > 1
    )
      throw new Error("Nieznany ruch lub postęp spoza zakresu.");
  const colliders = assembly.colliders.map((c) => ({
    ...c,
    frame: posedFrame(assembly, c.frame, c.motionId, c.stage, state),
  }));
  const contacts: Contact[] = assembly.contacts.map((c) => {
    const a = assembly.colliders.find((x) => x.id === c.a),
      b = assembly.colliders.find((x) => x.id === c.b);
    const motionId = a?.motionId === b?.motionId ? a?.motionId : undefined;
    const frame = posedFrame(
      assembly,
      { ...identityFrame, origin: c.region.min },
      motionId,
      1,
      state,
    );
    return {
      ...c,
      region: boxBounds(
        frame,
        c.region.max.map((v, i) => v - c.region.min[i]) as Vec,
      ),
    };
  });
  return {
    visual: assembly.visual.map((v) => {
      if (v.linkageProxy) {
        const l = v.linkageProxy,
          m = assembly.motions.find((m) => m.id === l.motionId)!;
        const end = point(
            motionTransform(assembly.motions, m.id, state),
            l.moving,
          ),
          delta = add(end, scale(l.fixed, -1)),
          distance = length(delta);
        if (distance < 1e-8) throw new Error("Degenerate conceptual link");
        const y = scale(delta, 1 / distance),
          z0 = cross([0, 1, 0], y),
          z =
            length(z0) < 1e-8 ? ([0, 0, 1] as Vec) : scale(z0, 1 / length(z0)),
          x = cross(y, z);
        const frame = {
          origin: add(
            l.fixed,
            add(scale(x, -v.size[0] / 2), scale(z, -v.size[2] / 2)),
          ),
          x,
          y,
          z,
        };
        return {
          ...v,
          size: [v.size[0], distance, v.size[2]] as Vec,
          frame: compose(assembly.world, frame),
        };
      }
      return {
        ...v,
        frame: posedFrame(assembly, v.frame, v.motionId, v.stage, state),
      };
    }),
    colliders,
    contacts,
    collision: checkCollisions([...colliders, ...external], contacts),
  };
}
function union(bounds: Bounds[]): Bounds {
  return {
    min: [0, 1, 2].map((i) => Math.min(...bounds.map((b) => b.min[i]))) as Vec,
    max: [0, 1, 2].map((i) => Math.max(...bounds.map((b) => b.max[i]))) as Vec,
  };
}
/** Entire motion range; broad swept envelopes include an analytic bound between samples.
 * Envelopes can over-report. Unknown real linkage prevents physical clearance certification.
 */
export function inspectMotionRange(
  assembly: Assembly,
  motionId: string,
  external: Collider[] = [],
  steps = 24,
  baseState: MotionState = {},
) {
  const motion = assembly.motions.find((m) => m.id === motionId);
  if (!motion || !Number.isInteger(steps) || steps < 2 || steps > 360)
    throw new Error("Nieprawidłowy ruch lub liczba próbek (2..360).");
  const sample = (progress: number) => {
    const pose = poseAssembly(
      assembly,
      {
        ...baseState,
        ...Object.fromEntries(
          assembly.motions
            .filter(
              (m) =>
                m.id === motionId ||
                (motion.driverId && m.driverId === motion.driverId),
            )
            .map((m) => [m.id, progress]),
        ),
      },
      external,
    );
    return {
      progress: progress,
      collisions: pose.collision.collisions,
      colliders: pose.colliders,
    };
  };
  const samples = Array.from({ length: steps + 1 }, (_, i) =>
    sample(i / steps),
  );
  // New explicit graph only: refine intervals where the sampled collision set changes.
  // This remains sampling, not proof of clearance between sample points.
  if (motion.driverId) {
    const signature = (s: ReturnType<typeof sample>) =>
      s.collisions
        .filter((c) => c.status !== "intended")
        .map((c) => c.a + ":" + c.b + ":" + c.status)
        .sort()
        .join("|");
    const refine = (
      a: ReturnType<typeof sample>,
      b: ReturnType<typeof sample>,
      depth: number,
    ) => {
      if (depth === 0 || signature(a) === signature(b)) return;
      const mid = sample((a.progress + b.progress) / 2);
      samples.push(mid);
      refine(a, mid, depth - 1);
      refine(mid, b, depth - 1);
    };
    const base = [...samples];
    for (let i = 1; i < base.length; i++) refine(base[i - 1], base[i], 2);
    samples.sort((a, b) => a.progress - b.progress);
  }
  const affected = new Set(
    assembly.motions
      .filter(
        (m) =>
          m.id === motionId ||
          (m.driverId === motion.driverId && motion.driverId !== undefined) ||
          m.parentId === motionId,
      )
      .map((m) => m.id),
  );
  const moving = assembly.colliders.filter(
      (c) => c.motionId && affected.has(c.motionId),
    ),
    swept: {
      id: string;
      bounds: Bounds;
      confidence: "approximate";
      candidates: string[];
    }[] = [];
  const fixed = [
    ...poseAssembly(assembly, baseState).colliders.filter(
      (c) => !c.motionId || !affected.has(c.motionId),
    ),
    ...external,
  ];
  for (const c of moving) {
    const bounds = union(
      samples.map((s) => {
        const posed = s.colliders.find((p) => p.id === c.id)!;
        return boxBounds(posed.frame, posed.size);
      }),
    );
    // A chain bound sums angular speed and translation speed of every ancestor.
    // Absolute radii deliberately overestimate, including displaced child pivots.
    const chain: Motion[] = [];
    let node: Motion | undefined = assembly.motions.find(
      (m) => m.id === c.motionId,
    );
    while (node) {
      if (chain.includes(node) || chain.length >= 24)
        throw Error("Invalid motion graph");
      chain.push(node);
      node = node.parentId
        ? assembly.motions.find((m) => m.id === node!.parentId)
        : undefined;
    }
    const local = boxBounds(c.frame, c.size),
      radius =
        Math.hypot(
          ...local.max.map((v, i) =>
            Math.max(Math.abs(v), Math.abs(local.min[i])),
          ),
        ) +
        chain.reduce(
          (s, m) =>
            s +
            Math.hypot(...m.pivot) +
            (m.trajectory?.rise ?? 0) +
            (m.trajectory?.reach ?? 0) +
            3,
          0,
        );
    const pad =
      chain.reduce(
        (sum, m) =>
          sum +
          (m.kind === "slide"
            ? m.max
            : ((radius + Math.hypot(...m.pivot) + 3) * m.max * Math.PI) / 180) +
          (m.trajectory
            ? Math.abs(m.trajectory.rise) +
              Math.PI * Math.abs(m.trajectory.reach)
            : 0),
        0,
      ) / steps;
    const envelope = {
      min: bounds.min.map((v) => v - pad) as Vec,
      max: bounds.max.map((v) => v + pad) as Vec,
    };
    swept.push({
      id: c.id,
      bounds: envelope,
      confidence: "approximate",
      candidates: fixed
        .filter((f) => intersectBounds(envelope, boxBounds(f.frame, f.size)))
        .map((f) => f.id),
    });
  }
  return {
    motionId,
    samples: samples.map(({ progress, collisions }) => ({
      progress,
      collisions,
    })),
    swept,
    clearanceCertified: false as const,
    realMechanism: "unknown" as const,
    method: "sampled OBB + conservative swept AABB of surrogate" as const,
  };
}
export function isMoving(c: MountedCollider) {
  return c.motionId !== undefined;
}
