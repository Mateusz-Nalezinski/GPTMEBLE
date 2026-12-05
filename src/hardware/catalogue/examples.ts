import { technologyExample } from "../technology/examples";
import { resolveCabinet, generateResolvedCabinet } from "../../engine/cabinet";
import type { CatalogueProduct } from "./schema";
/** Valid examples are built with the same stable cabinet bindings as the application. */
export function catalogueExample(p: CatalogueProduct) {
  const e = technologyExample(
    p.family === "slide.ball" || p.family === "slide.undermount"
      ? "rails"
      : "two-hinges",
  );
  const parts = generateResolvedCabinet(resolveCabinet(e.cabinet)),
    id = (role: string) => parts.find((p) => p.role === role)!.id;
  const ref = { manufacturer: p.manufacturer, sku: p.sku, version: p.version };
  if (p.family === "hinge.cup") return e; // Full NF/K example uses the verified legacy hinge.
  e.plan.legacyIntents = [];
  e.plan.mounts = [];
  if (p.family === "slide.ball") {
    const original = technologyExample("rails").plan.legacyIntents[0];
    e.plan.legacyIntents = [{ ...original, product: ref }];
    return e;
  }
  if (p.family === "slide.undermount")
    e.plan.mounts = [
      {
        id: "under",
        product: ref,
        kind: "undermount",
        leftId: id("side-left"),
        rightId: id("side-right"),
        drawerWall: 18,
        height: 100,
        frontSetback: 10,
      },
    ];
  else if (
    p.family === "fastener.confirmat" ||
    p.family === "joint.cam" ||
    p.family === "joint.dowel"
  )
    e.plan.mounts = [
      {
        id: "joint",
        kind: "joint",
        product: ref,
        sideId: id("side-left"),
        crossId: id("bottom"),
        stations: [100, 450],
      },
    ];
  else if (p.family === "support.shelf")
    e.plan.mounts = [
      {
        id: "supports",
        kind: "row",
        product: ref,
        partId: id("side-left"),
        face: "B",
        start: 100,
        pitch: 32,
        count: 8,
        columns: [37, 500],
      },
    ];
  else {
    const front = p.family === "handle.bar" || p.family === "knob",
      bottom = p.family === "leg.adjustable";
    const role = front
      ? "front"
      : bottom
        ? "bottom"
        : p.family === "fastener.screw"
          ? "host"
          : p.family === "joint.cam-bolt"
            ? "primary"
            : "carcass";
    e.plan.mounts = [
      {
        id: "mount",
        kind: "attach",
        product: ref,
        bindings: {
          [role]: id(front ? "door" : bottom ? "bottom" : "side-left"),
          ...(p.family === "push" ? { front: id("door") } : {}),
        },
        face: bottom ? "A" : p.family === "push" ? "U1" : "B",
        anchor: [0.5, 0.5],
        offset: [0, 0],
        angle: 0,
      },
    ];
  }
  return e;
}
