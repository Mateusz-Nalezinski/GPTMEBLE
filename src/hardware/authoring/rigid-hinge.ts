import { z } from "zod";
import { localKey, type Vec } from "../schema";
import { add, scale, rotateY, point, compose, type Frame } from "../math";

const coord = z.number().finite().min(-2000).max(2000);
const vector = z.tuple([coord, coord, coord]);
const planar = z.tuple([coord, coord]);
/** Visual-only shapes; exact mounting geometry remains in the existing UVN operations. */
export const rigidHingeModelSchema = z.strictObject({
  version: z.literal(1),
  source: localKey,
  solids: z.array(z.strictObject({
    id: localKey,
    member: z.enum(["cup", "plate", "link-a", "link-b"]),
    anchor: z.enum(["cup", "plate", "cup-pilot-0", "cup-pilot-1", "plate-pilot-0", "plate-pilot-1"]),
    shape: z.enum(["box", "cylinder", "tube", "cone", "L", "U", "polygon"]),
    size: z.tuple([z.number().positive().max(2000), z.number().positive().max(2000), z.number().positive().max(2000)]),
    offset: vector,
    rotationX: z.number().min(-180).max(180).optional(),
    rotationY: z.number().min(-180).max(180).optional(),
    rotationZ: z.number().min(-180).max(180).optional(),
    wall: z.number().positive().max(50).optional(),
    points: z.array(z.tuple([z.number().min(-0.5).max(0.5), z.number().min(-0.5).max(0.5)])).min(3).max(32).optional(),
    holes: z.array(z.strictObject({
      center: z.tuple([z.number().min(-0.5).max(0.5), z.number().min(-0.5).max(0.5)]),
      radius: z.number().positive().max(0.5),
    })).max(8).optional(),
  })).min(2).max(100),
  // Closed positions in the local X/Z plane relative to the cup bore entry.
  // A,D fixed, B,C moving. Input is crank A-B, not front opening angle.
  linkage: z.strictObject({
    a: planar, b: planar, c: planar, d: planar,
    sweepDeg: z.number().finite().min(-180).max(180),
    plateDatum: vector,
    source: localKey,
  }).optional(),
});
export type RigidHingeModel = z.infer<typeof rigidHingeModelSchema>;
export type FourBar = NonNullable<RigidHingeModel["linkage"]>;
type P = [number, number];
const sub = (a: P, b: P): P => [a[0]-b[0], a[1]-b[1]];
const plus = (a: P, b: P): P => [a[0]+b[0], a[1]+b[1]];
const mul = (a: P, s: number): P => [a[0]*s, a[1]*s];
const norm = (a: P) => Math.hypot(...a);
const det = (a: P,b: P) => a[0]*b[1]-a[1]*b[0];
const rot = (a: P,t: number): P => [a[0]*Math.cos(t)-a[1]*Math.sin(t),a[0]*Math.sin(t)+a[1]*Math.cos(t)];
/** Exact circle intersection for a nonsingular planar four-bar. Never stretch a rigid link. */
export function solveFourBar(f: FourBar, progress: number) {
  if (!Number.isFinite(progress) || progress < 0 || progress > 1)
    throw Error("FOUR_BAR_PROGRESS");
  const ab = sub(f.b,f.a), bc = norm(sub(f.c,f.b)), cd = norm(sub(f.c,f.d));
  const closedAxis = sub(f.d,f.b);
  const side = Math.sign(det(closedAxis, sub(f.c,f.b)));
  if (norm(ab)<1e-6 || bc<1e-6 || cd<1e-6 || norm(sub(f.a,f.d))<1e-6 || side===0 || !f.sweepDeg)
    throw Error("FOUR_BAR_DEGENERATE");
  const b = plus(f.a,rot(ab,f.sweepDeg*Math.PI/180*progress));
  const delta = sub(f.d,b), dist = norm(delta);
  if (dist<1e-6 || dist >= bc+cd-1e-8 || dist <= Math.abs(bc-cd)+1e-8)
    throw Error("FOUR_BAR_UNREACHABLE_OR_SINGULAR");
  const u=mul(delta,1/dist), x=(bc*bc-cd*cd+dist*dist)/(2*dist);
  const h=Math.sqrt(Math.max(0,bc*bc-x*x));
  const c=plus(b,plus(mul(u,x),mul([-u[1],u[0]],side*h)));
  return {a:f.a,b,c,d:f.d};
}
export function fourBarFrame(f: FourBar, member: "cup"|"link-a"|"link-b", origin: Vec, hand: 1|-1, progress: number): Frame {
  const p=solveFourBar(f,progress);
  const [start,end,from,to] = member==="cup" ? [f.b,f.c,p.b,p.c] : member==="link-a" ? [f.a,f.b,p.a,p.b] : [f.d,f.c,p.d,p.c];
  const before=sub(end,start), after=sub(to,from);
  const angle=Math.atan2(det(before,after),before[0]*after[0]+before[1]*after[1]);
  const world=(v:P):Vec=>add(origin,[hand*v[0],0,v[1]]);
  const rotation=rotateY([0,0,0],-hand*angle*180/Math.PI);
  return {...rotation,origin:add(world(from),scale(point(rotation,world(start)),-1))};
}

// Local axes of a solid are rotated X, Y, Z in that order. Offset is the
// unrotated cabinet-space anchor displacement, not a second manufacturing datum.
export function rigidSolidFrame(
  g: RigidHingeModel["solids"][number],
  anchor: Vec,
  hand: 1 | -1,
): Frame {
  const x = (g.rotationX ?? 0) * Math.PI / 180;
  const z = (g.rotationZ ?? 0) * Math.PI / 180;
  const rx: Frame = { origin: [0,0,0], x:[1,0,0],
    y:[0,Math.cos(x),Math.sin(x)], z:[0,-Math.sin(x),Math.cos(x)] };
  const rz: Frame = { origin:[0,0,0], x:[Math.cos(z),Math.sin(z),0],
    y:[-Math.sin(z),Math.cos(z),0], z:[0,0,1] };
  const rotation=compose(rz,compose(rotateY([0,0,0],g.rotationY ?? 0),rx));
  const mirror=(v:Vec):Vec=>[hand*v[0],v[1],v[2]];
  const origin=add(anchor,mirror(g.offset));
  if (hand===1) return {...rotation,origin};
  const axis=scale(mirror(rotation.x),-1);
  return {origin:add(origin,scale(axis,-g.size[0])),x:axis,
    y:mirror(rotation.y),z:mirror(rotation.z)};
}

/** Check the extremal circle-center distances analytically, including those
 * between animation samples. The assembly branch cannot switch without
 * passing through a rejected tangent/singular position. */
export function validateFourBar(f: FourBar) {
  solveFourBar(f,0);
  solveFourBar(f,1);
  const a=sub(f.b,f.a), d=sub(f.d,f.a);
  const start=Math.atan2(a[1],a[0]);
  const sweep=f.sweepDeg*Math.PI/180;
  const end=start+sweep, lo=Math.min(start,end), hi=Math.max(start,end);
  const base=Math.atan2(d[1],d[0]);
  for(let k=-3;k<=3;k++){
    const angle=base+k*Math.PI;
    if(angle>lo && angle<hi) solveFourBar(f,(angle-start)/sweep);
  }
}
