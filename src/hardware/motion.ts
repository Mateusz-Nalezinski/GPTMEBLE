import type { Assembly, Motion, MountedCollider } from "./assembly";
import {
  add,
  scale,
  compose,
  rotateY,
  identityFrame,
  point,
  boxBounds,
  cross, length,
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
  if (m.kind === "slide")
    return { ...identityFrame, origin: [0, 0, m.max * progress * stage] };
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
    m.conceptual ? 0 : 3 * Math.sin((angle * Math.PI) / 180),
  ];
  return {
    ...rotation,
    origin: add(add(m.pivot, translation), scale(point(rotation, m.pivot), -1)),
  };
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
      ? compose(motionFrame(motion, state[motion.id] ?? 0, stage), frame)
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
      if(v.linkageProxy){
        const l=v.linkageProxy,m=assembly.motions.find(m=>m.id===l.motionId)!;
        const end=point(motionFrame(m,state[m.id]??0),l.moving),delta=add(end,scale(l.fixed,-1)),distance=length(delta);
        if(distance<1e-8)throw new Error("Degenerate conceptual link");
        const y=scale(delta,1/distance),z0=cross([0,1,0],y),z=length(z0)<1e-8?[0,0,1] as Vec:scale(z0,1/length(z0)),x=cross(y,z);
        const frame={origin:add(l.fixed,add(scale(x,-v.size[0]/2),scale(z,-v.size[2]/2))),x,y,z};
        return {...v,size:[v.size[0],distance,v.size[2]] as Vec,frame:compose(assembly.world,frame)};
      }
      return {...v,frame:posedFrame(assembly,v.frame,v.motionId,v.stage,state)};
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
) {
  const motion = assembly.motions.find((m) => m.id === motionId);
  if (!motion || !Number.isInteger(steps) || steps < 2 || steps > 360)
    throw new Error("Nieprawidłowy ruch lub liczba próbek (2..360).");
  const samples = Array.from({ length: steps + 1 }, (_, i) => {
    const pose = poseAssembly(assembly, { [motionId]: i / steps }, external);
    return {
      progress: i / steps,
      collisions: pose.collision.collisions,
      colliders: pose.colliders,
    };
  });
  const moving = assembly.colliders.filter((c) => c.motionId === motionId),
    swept: {
      id: string;
      bounds: Bounds;
      confidence: "approximate";
      candidates: string[];
    }[] = [];
  const fixed = [
    ...assembly.colliders
      .filter((c) => c.motionId !== motionId)
      .map((c) => ({ ...c, frame: compose(assembly.world, c.frame) })),
    ...external,
  ];
  for (const c of moving) {
    const bounds = union(
      samples.map((s) => {
        const posed = s.colliders.find((p) => p.id === c.id)!;
        return boxBounds(posed.frame, posed.size);
      }),
    );
    // Any point moves no farther than r*dTheta between consecutive samples.
    // Add translation derivative (<=3 mm/radian) for the surrogate hinge.
    const local = boxBounds(c.frame, c.size),
      r = Math.hypot(
        ...local.max.map((v, i) =>
          Math.max(
            Math.abs(v - motion.pivot[i]),
            Math.abs(local.min[i] - motion.pivot[i]),
          ),
        ),
      );
    const pad =
      motion.kind === "hinge"
        ? (r + 3) * ((motion.max * Math.PI) / 180 / steps)
        : 0;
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
