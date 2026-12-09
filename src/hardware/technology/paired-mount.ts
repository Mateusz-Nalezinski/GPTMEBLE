import type { Part } from "../../engine/parts";
import type { CatalogueEntry } from "../../engine/cabinet/equipment-selection";
import type { WorkshopDrilling } from "../../domain/interior-mounting";
import { known, unknown, valueOf, type Vec } from "../schema";
import { add, scale, dot, compose, cross, type Frame } from "../math";
import { faceSpace } from "./frames";
import { instantiateTemplate, derived } from "./templates";
import type { Face, MachiningTemplate, OperationV2 } from "./schema";

export const JOINT_SOURCE = "fixed-joints-v1";
export const WORKSHOP_SOURCE = "user-workshop-drilling-v1";
/** Point in cabinet coordinates -> physical face coordinates, independent of camera/world rotation. */
export function faceCoordinates(
  part: Part,
  face: Face,
  point: Vec,
): [number, number] {
  const s = faceSpace(part, face),
    d = add(point, scale(s.entry, -1));
  return [dot(d, s.a), dot(d, s.b)];
}
const opposite = (face: "A" | "B") => (face === "A" ? "B" : "A");
const measured = (n: number | undefined) =>
  n === undefined
    ? undefined
    : known(
        n,
        WORKSHOP_SOURCE,
        "Jawne dane warsztatowe użytkownika; nie dane producenta.",
      );

/** A paired assembly is ONE mounting pattern, instantiated on both real plates. */
export function instantiatePairedMount(input: {
  id: string;
  entry: CatalogueEntry;
  host: Part;
  edge: Part;
  hostFace: "A" | "B";
  edgeFace: Face;
  contact: Vec;
  drilling?: WorkshopDrilling;
  detailed?: boolean;
}) {
  const {
    id,
    entry,
    host,
    edge,
    hostFace,
    edgeFace,
    contact,
    detailed = false,
    drilling: d = {},
  } = input;
  const confirmat = entry.product.family === "fastener.confirmat";
  if (!confirmat && entry.product.family !== "joint.dowel")
    throw Error("Wymagany konfirmat lub kołek.");
  const templates = entry.templates.map((raw) => {
    const t: MachiningTemplate = { ...raw, authority: "workshop" };
    if (!detailed) return t;
    t.offset = derived<[number, number]>(
      [0, 0],
      [JOINT_SOURCE],
      "Oś styku rzeczywistych płyt według fixed-joints@1.",
    );
    const primary = t.targetRole === "primary";
    t.fastening = known(
      {
        manufacturer: entry.product.manufacturer,
        sku: entry.product.sku,
        version: entry.product.version,
      },
      JOINT_SOURCE,
      "Konkretny łącznik tej stacji.",
      "derived",
    );
    const diameter = confirmat
      ? primary
        ? d.confirmatClearance
        : d.confirmatPilotDiameter
      : d.dowelDiameter;
    const depth = confirmat
      ? primary
        ? undefined
        : d.confirmatPilotDepth
      : primary
        ? d.dowelHostDepth
        : d.dowelEdgeDepth;
    t.diameter = measured(diameter) ?? t.diameter;
    t.depth = measured(depth) ?? t.depth;
    t.tolerance = measured(d.tolerance) ?? t.tolerance;
    t.edgeMargin = measured(d.minimumEdge) ?? t.edgeMargin;
    t.remainingMaterial = measured(d.minimumRemaining) ?? t.remainingMaterial;
    t.sources = [
      ...new Set([
        ...t.sources,
        JOINT_SOURCE,
        ...(Object.keys(d).length ? [WORKSHOP_SOURCE] : []),
      ]),
    ];
    return t;
  });
  if (detailed && confirmat) {
    const product = entry.product;
    if (product.family !== "fastener.confirmat") throw Error();
    templates.push({
      ...templates[0],
      key: "head-seat",
      kind: "countersink",
      through: false,
      diameter: product.profile.headDiameter,
      depth:
        measured(d.headSeatDepth) ?? unknown("Brak głębokości osadzenia łba."),
      angle:
        measured(d.headSeatAngle) ??
        unknown("Brak potwierdzonego kąta pogłębienia."),
    });
  }
  const operations: OperationV2[] = templates.map((t) => {
    const primary = t.targetRole === "primary",
      p = primary ? host : edge;
    const face = primary
      ? confirmat
        ? opposite(hostFace)
        : hostFace
      : edgeFace;
    const uv = faceCoordinates(p, face, contact);
    return instantiateTemplate({ ...t, face }, p, id, {
      u: uv[0],
      v: uv[1],
      angle: 0,
    });
  });
  const inward = faceSpace(host, hostFace).inward,
    axis = scale(inward, -1);
  const length =
    "length" in entry.product.profile
      ? valueOf(entry.product.profile.length)
      : undefined;
  const insertionInHost = confirmat ? host.thickness : d.dowelHostInsertion;
  // Unknown dowel embedment has a centred VISUAL proxy only, never inferred drilling depths.
  const origin = confirmat
    ? add(contact, scale(inward, host.thickness))
    : add(
        contact,
        scale(
          axis,
          insertionInHost === undefined || length === undefined
            ? 0
            : length / 2 - insertionInHost,
        ),
      );
  const x = faceSpace(host, hostFace).a;
  const frame: Frame = { origin, x, y: axis, z: cross(x, axis) };
  const visual = entry.model.visual.map((v) => ({
    ...v,
    id: `${id}/${v.id.split("/").at(-1)}`,
    ownerId: id,
    frame: compose(frame, v.frame),
  }));
  const control = entry.model.control.map((v) => ({
    ...v,
    id: `${id}/${v.id.split("/").at(-1)}`,
    ownerId: id,
    frame: compose(frame, v.frame),
  }));
  return {
    operations,
    visual,
    control,
    axis: derived(axis, [JOINT_SOURCE], "Oś wspólnego montażu."),
    insertionInHost,
  };
}
