import {
  known,
  unknown,
  valueOf,
  productSchema,
  familyModelSchema,
  type FamilyModel,
  type Primitive,
  type Product,
  type Vec,
  type MountingPoint,
  type MountingPlane,
} from "./schema";
import { identityFrame } from "./math";
import type { Collider } from "./collision";

export type { Primitive, FamilyModel } from "./schema";
export function required(
  value: ReturnType<typeof known<number>>,
  label: string,
): number {
  const n = valueOf(value);
  if (n === undefined) throw new Error(`Brak wymiaru: ${label}.`);
  return n;
}
const dims = (p: Product) => p.dimensions.drawing;
/** Versioned family dispatch only. A second SKU requires data, never a new switch branch. */
export function generateFamily(product: Product): FamilyModel {
  product = productSchema.parse(product);
  const visual: Primitive[] = [],
    control: Collider[] = [],
    mounts: MountingPoint[] = [],
    planes: MountingPlane[] = [];
  let mechanics: FamilyModel["mechanics"] = { kind: "none" };
  const mount = (
    key: string,
    position: Vec,
    normal: Vec,
    purpose: MountingPoint["purpose"],
    sources: string[],
  ) =>
    mounts.push({
      key,
      position: {
        ...known(
          position,
          sources[0],
          "Wyprowadzone z parametrów rodziny.",
          "derived",
        ),
        sources,
      },
      normal: known(
        normal,
        sources[0],
        "Konwencja lokalnego układu generatora.",
        "derived",
      ),
      purpose,
    });
  const put = (
    name: string,
    size: Vec,
    origin: Vec = [0, 0, 0],
    shape: Primitive["shape"] = "box",
    representation: Primitive["representation"] = "authored-proxy",
  ) => {
    if (size.some((v) => !Number.isFinite(v) || v <= 0))
      throw new Error("Nieprawidłowy wymiar generatora rodziny.");
    const id = `${product.sku}/${name}`,
      frame = { ...identityFrame, origin };
    visual.push({
      id,
      ownerId: product.sku,
      shape,
      frame,
      size,
      representation,
    });
    control.push({
      id,
      ownerId: product.sku,
      kind: "hardware",
      frame,
      size,
      confidence: "approximate",
    });
  };
  if (product.family === "hinge.cup") {
    mechanics = {
      kind: "multi-link",
      maxAngle: product.profile.maxAngle,
      linkage: product.profile.linkage,
      accuracy: "approximate",
    };
    const d = required(product.profile.cupDiameter, "cupDiameter"),
      h = required(product.profile.cupDepth, "cupDepth");
    const source = product.profile.cupDiameter.sources,
      pitch = required(product.profile.cupPitch, "cupPitch"),
      offset = required(product.profile.cupScrewOffset, "cupScrewOffset");
    mount("cup", [0, 0, 0], [0, 0, 1], "cup", source);
    for (const [i, s] of [-1, 1].entries())
      mount(
        `cup-pilot-${i}`,
        [-offset, (s * pitch) / 2, 0],
        [0, 0, 1],
        "pilot",
        source,
      );
    const setback = required(product.profile.plateSetback, "plateSetback"),
      platePitch = required(product.profile.platePitch, "platePitch");
    const platePoints: Vec[] =
      product.profile.plateLayout === "cross"
        ? [
            [0, -platePitch / 2, -setback],
            [0, platePitch / 2, -setback],
          ]
        : [
            [0, 0, -setback],
            [0, 0, -setback - platePitch],
          ];
    for (const [i, point] of platePoints.entries())
      mount(`plate-pilot-${i}`, point, [1, 0, 0], "pilot", source);
    planes.push({
      key: "front-back",
      origin: known(
        [0, 0, 0] as Vec,
        source[0],
        "Początek w środku puszki na tylnej powierzchni frontu.",
        "derived",
      ),
      normal: known(
        [0, 0, 1] as Vec,
        source[0],
        "Oś wiercenia puszki.",
        "derived",
      ),
    });
    put("cup", [d, h, d], [-d / 2, 0, -d / 2], "cylinder");
    // Arm/plate proportions are authored display proxies, not production dimensions.
    put("arm", [d * 0.4, h * 0.3, d], [-d * 0.2, h, -d]);
    put("plate", [d * 0.8, h * 0.25, d * 0.7], [-d * 0.4, h, -d * 1.5]);
  } else if (product.family === "slide.ball") {
    const l = required(dims(product).length, "length"),
      w = required(dims(product).width, "width"),
      h = required(dims(product).height, "height");
    const stages = required(product.profile.segments, "segments");
    const travel =
      required(product.dimensions.nominal.length, "nominal.length") -
      required(product.profile.extensionLoss, "extensionLoss");
    mechanics = {
      kind: "telescopic",
      travel: known(
        travel,
        product.profile.extensionLoss.sources[0],
        "Nominalny pełny wysuw; dokładny skok niepotwierdzony.",
        "approximate",
      ),
      segments: product.profile.segments,
      synchronization: unknown(
        "Brak udokumentowanej zależności wysuwu segmentów.",
      ),
      accuracy: "approximate",
    };
    for (const [label, holes] of [
      ["fixed", product.profile.fixedHoleOffsets],
      ["moving", product.profile.movingHoleOffsets],
    ] as const)
      for (const [i, offset] of (valueOf(holes) ?? []).entries())
        mounts.push({
          key: `${label}-${i}`,
          position: unknown(
            `Znana odległość wzdłużna ${offset} mm; pionowe odniesienie unknown.`,
            holes.sources,
          ),
          normal: known(
            [1, 0, 0] as Vec,
            holes.sources[0],
            "Konwencja generatora.",
            "derived",
          ),
          purpose: "pilot",
        });
    planes.push({
      key: "side",
      origin: unknown("Pionowy punkt odniesienia unknown."),
      normal: known(
        [1, 0, 0] as Vec,
        product.profile.sideClearance.sources[0],
        "Montaż boczny.",
        "derived",
      ),
    });
    for (let i = 0; i < stages; i++)
      put(
        ["fixed", "middle", "moving"][i === stages - 1 ? 2 : i],
        [w / stages, h * (1 - i * 0.15), l],
        [(i * w) / stages, i * h * 0.075, 0],
      );
  } else if (product.family === "handle.bar") {
    const l = required(dims(product).length, "length"),
      w = required(dims(product).width, "width"),
      h = required(dims(product).height, "height"),
      pitch = required(product.profile.pitch, "pitch");
    for (const [i, s] of [-1, 1].entries())
      mount(
        `through-${i}`,
        [(s * pitch) / 2, 0, 0],
        [0, 0, 1],
        "through",
        product.profile.pitch.sources,
      );
    planes.push({
      key: "front",
      origin: known(
        [0, 0, 0] as Vec,
        product.profile.pitch.sources[0],
        "Środek uchwytu na powierzchni frontu.",
        "derived",
      ),
      normal: known(
        [0, 0, 1] as Vec,
        product.profile.pitch.sources[0],
        "Wystawanie w +Z.",
        "derived",
      ),
    });
    put("bar", [l, w, h * 0.3], [-l / 2, -w / 2, h * 0.7]);
    for (const s of [-1, 1])
      put(
        `leg-${s === -1 ? "a" : "b"}`,
        [Math.min(w, l - pitch), w, h],
        [(s * pitch) / 2 - Math.min(w, l - pitch) / 2, -w / 2, 0],
      );
    // Single envelope is conservative for the full handle extent, separate from visual proxy.
    control.splice(0, control.length, {
      id: `${product.sku}/envelope`,
      ownerId: product.sku,
      kind: "hardware",
      frame: { ...identityFrame, origin: [-l / 2, -w / 2, 0] },
      size: [l, w, h],
      confidence: "approximate",
    });
  } else {
    const d = required(product.profile.diameter, "diameter"),
      l = required(product.profile.length, "length");
    mount(
      "shaft",
      [0, 0, 0],
      [0, 1, 0],
      "attachment",
      product.profile.length.sources,
    );
    put("shaft", [d, l, d], [-d / 2, 0, -d / 2], "cylinder");
    const head = valueOf(product.profile.headDiameter),
      hh = valueOf(product.profile.headHeight);
    if (head && hh)
      put("head", [head, hh, head], [-head / 2, -hh, -head / 2], "cylinder");
    control.forEach((c) => {
      c.kind = "screw";
      c.confidence = "partial";
    });
  }
  return familyModelSchema.parse({
    representationVersion: 1,
    visual,
    control,
    mounts,
    planes,
    mechanics,
    approximate: true,
  });
}
export function checkFastening(
  product: Product,
  requirement: Product["fastenings"][number],
) {
  if (
    product.family !== "fastener.screw" &&
    product.family !== "fastener.confirmat"
  )
    return "incompatible" as const;
  const expected =
    requirement.kind === "confirmat"
      ? "fastener.confirmat"
      : requirement.kind === "wood-screw"
        ? "fastener.screw"
        : undefined;
  if (expected && product.family !== expected) return "incompatible" as const;
  const fields = ["diameter", "length", "headDiameter", "thread"] as const;
  for (const field of fields) {
    const a = valueOf<number | string>(product.profile[field]),
      b = valueOf<number | string>(requirement[field]);
    if (a !== undefined && b !== undefined && a !== b)
      return "incompatible" as const;
  }
  const pin = valueOf(requirement.product);
  if (
    pin &&
    (pin.manufacturer !== product.manufacturer ||
      pin.sku !== product.sku ||
      pin.version !== product.version)
  )
    return "incompatible" as const;
  if (
    !expected ||
    !pin ||
    (requirement.product.state === "known" &&
      requirement.product.verification === "approximate") ||
    fields.some((field) =>
      [requirement[field], product.profile[field]].some(
        (f) => f.state === "unknown" || f.verification === "approximate",
      ),
    )
  )
    return "unknown" as const;
  return "compatible" as const;
}
