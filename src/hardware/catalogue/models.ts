import { generateFamily } from "../families";
import {
  familyModelSchema,
  valueOf,
  unknown,
  type FamilyModel,
  type Vec,
} from "../schema";
import { identityFrame } from "../math";
import { toLegacyProduct } from "./adapters";
import type { CatalogueProduct } from "./schema";
/** Geometry is a separate, deliberately approximate view. Missing dimensions never become bores. */
export function catalogueModel(p: CatalogueProduct): FamilyModel {
  const old = toLegacyProduct(p);
  if (old) {
    // Older families keep the existing geometry implementation.
    try {
      return generateFamily(old);
    } catch (error) {
      if (
        !(error instanceof Error) ||
        !error.message.startsWith("Brak wymiaru:")
      )
        throw error;
    }
  }
  const model: FamilyModel = {
    representationVersion: 1,
    visual: [],
    control: [],
    mounts: [],
    planes: [],
    mechanics: { kind: "none" },
    approximate: true,
  };
  const put = (
    key: string,
    size: Vec,
    shape: "box" | "cylinder" = "box",
    origin: Vec = [0, 0, 0],
  ) => {
    const id = `${p.sku}/${key}`,
      frame = { ...identityFrame, origin };
    model.visual.push({
      id,
      ownerId: p.sku,
      shape,
      size,
      frame,
      representation: "authored-proxy",
    });
    model.control.push({
      id,
      ownerId: p.sku,
      kind: "hardware",
      size,
      frame,
      confidence: "partial",
    });
  };
  if (p.family === "knob") {
    const d = valueOf(p.profile.diameter),
      h = valueOf(p.profile.height);
    if (d && h) put("body", [d, h, d], "cylinder", [-d / 2, 0, -d / 2]);
  } else if (
    p.family === "joint.dowel" ||
    p.family === "joint.cam-bolt" ||
    p.family === "joint.cam"
  ) {
    const d = valueOf(p.profile.diameter),
      h = valueOf(
        p.family === "joint.cam" ? p.profile.height : p.profile.length,
      );
    // Dowel's centred visual proxy does not assert an embedment split.
    if (d && h)
      put("body", [d, h, d], "cylinder", [
        -d / 2,
        p.family === "joint.dowel" ? -h / 2 : 0,
        -d / 2,
      ]);
  } else if (p.family === "push") {
    const d = valueOf(p.profile.bodyDiameter),
      h = valueOf(p.profile.bodyLength);
    if (d && h) put("body", [d, h, d], "cylinder", [-d / 2, 0, -d / 2]);
  } else if (p.family === "leg.adjustable") {
    const d = valueOf(p.profile.legDiameter),
      range = valueOf(p.profile.heightRange);
    if (d && range)
      put("leg", [d, range.min, d], "cylinder", [-d / 2, -range.min, -d / 2]);
  } else if (
    p.family === "support.shelf" &&
    p.profile.style === "pin" &&
    valueOf(p.profile.contactHeight) !== undefined
  ) {
    const height = valueOf(p.profile.contactHeight)!,
      insertion = valueOf(p.profile.insertion),
      length = valueOf(p.profile.body.length);
    if (insertion !== undefined && length !== undefined)
      put("body", [2 * height, 2 * height, length], "box", [
        -height,
        -height,
        -insertion,
      ]);
  } else {
    const d = p.dimensions.drawing,
      l = valueOf(d.length),
      w = valueOf(d.width),
      h = valueOf(d.height);
    if (l && w && h) put("body", [l, h, w]);
  }
  if (p.family === "hinge.cup")
    model.mechanics = {
      kind: "multi-link",
      maxAngle: p.profile.maxAngle,
      linkage: p.profile.linkage,
      accuracy: "approximate",
    };
  if (p.family === "slide.undermount")
    model.mechanics = {
      kind: "telescopic",
      travel:
        p.profile.nominalLength.state === "known" &&
        p.profile.extensionLoss.state === "known"
          ? {
              ...p.profile.nominalLength,
              value:
                p.profile.nominalLength.value - p.profile.extensionLoss.value,
              verification: "derived",
            }
          : unknown("Brak długości lub straty wysuwu."),
      segments: {
        state: "unknown",
        reason: "Kinematyka segmentów nie jest potwierdzona.",
        sources: [],
      },
      synchronization: {
        state: "unknown",
        reason: "Niepotwierdzona synchronizacja.",
        sources: [],
      },
      accuracy: "approximate",
    };
  return familyModelSchema.parse(model);
}
