import type { HardwareDefinition } from "./schema";
import { compileDefinition } from "./compiler";
import { resolveCabinet, generateResolvedCabinet } from "../../engine/cabinet";
import type { HardwarePlan } from "../schema";
import { resolveAuthored } from "./resolve";
import { hingeStandOff } from "./stand-off";
const source = "authoring-fchc090-p2";
export function hingeDefinition(): HardwareDefinition {
  const parameters: HardwareDefinition["parameters"] = {};
  for (const [key, value] of Object.entries({
    cupDiameter: 35,
    cupDepth: 12,
    cupPitch: 45,
    cupScrewOffset: 9.5,
    plateHeight: 0,
    plateSetback: 37,
    platePitch: 32,
    overlay: 15,
    k: 4,
    frontMin: 16,
    frontMax: 18,
    platePilotDiameter: 2,
    openingAngle: 96,
  }))
    parameters[key] = {
      value,
      unit: key === "openingAngle" ? "deg" : "mm",
      status: "documented",
      source,
    };
  parameters.cupPilotDiameter = {
    status: "unknown",
    unit: "mm",
    reason: "The Ø2 mark belongs to mounting-plate installation; the cup screw pilot is not dimensioned in this sheet.",
  };
  return {
    authoringVersion: 1,
    product: {
      manufacturer: "GTV",
      sku: "ZM-FCHC090BEO",
      version: 4,
      label: "FCHC090 H0 — authoring reference (NF15/K4)",
    },
    template: { id: "hinge.cup", version: 1 },
    units: "mm",
    sources: [
      {
        id: source,
        kind: "technical-sheet",
        title: "GTV FCHC090 — mounting / PDF2",
        url: "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf",
        pdfPage: 2,
        sha256:
          "b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f",
        checkedAt: "2026-12-07",
      },
    ],
    parameters,
    motion: {
      mode: "conceptual",
      note: "OEM linkage axes are not documented. Connector glyphs telescope; not rigid OEM links. Cup and screws follow front; plate stays on side.",
    },
    fastenings: [
      {
        mount: "cup",
        pilotDiameter: "cupPilotDiameter",
        lengthConvention: "unknown",
      },
      {
        mount: "plate",
        pilotDiameter: "platePilotDiameter",
        lengthConvention: "unknown",
      },
    ],
    geometry: [],
    notes: [
      "This reference corrects the unverified cup pilot; archived definitions and catalogue@1 remain unchanged. This is not a new OEM variant.",
      "Cup pilot diameter, screw length, screw diameter, pilot depths, load, linkage axes and tolerances unknown. No production qualification.",
    ],
  };
}
export function syntheticDefinition(
  family: "slide.ball" | "handle.bar",
): HardwareDefinition {
  const source = "synthetic-authoring",
    parameters: HardwareDefinition["parameters"] = {};
  for (const [key, value] of Object.entries(
    family === "slide.ball"
      ? {
          length: 250,
          width: 13,
          height: 45,
          segments: 3,
          sideClearance: 13,
          extensionLoss: 0,
        }
      : { length: 156, width: 10, height: 28, pitch: 128, holeDiameter: 5 },
  ))
    parameters[key] = {
      value,
      unit: key === "segments" ? "count" : "mm",
      source,
      status: "workshop",
    };
  return {
    authoringVersion: 1,
    product: {
      manufacturer: "DEMO",
      sku: family === "slide.ball" ? "TEST-SLIDE-250" : "TEST-HANDLE-128",
      version: 1,
      label: "SYNTHETIC — " + family,
    },
    template: { id: family, version: 1 },
    units: "mm",
    sources: [
      {
        id: source,
        kind: "workshop",
        title:
          "Synthetic authored dimensions and test process, not a sale product",
        checkedAt: "2026-12-07",
      },
    ],
    parameters,
    motion: {
      mode: "conceptual",
      note: "Authored proportions and segment synchronization; not manufacturer data",
    },
    fastenings: [],
    geometry: [],
    notes: ["Synthetic fixture only; not production data."],
  };
}
export function authoringExample(
  d: HardwareDefinition,
  hand: "left" | "right" = "left",
) {
  const c = compileDefinition(d),
    cabinet = resolveCabinet({
      id: "authoring-cabinet",
      instance: {
        modules: {
          dimensions: { width: 450, height: 360, depth: 300 },
          shelves: { count: 0 },
          fronts: { count: d.template.id === "slide.ball" ? 0 : 1, gap: 3 },
        },
      },
    }),
    parts = generateResolvedCabinet(cabinet),
    id = (role: string) => parts.find((p) => p.role === role)!.id;
  // Lab deliberately offsets the sample front; the production layout keeps
  // total depth by reserving the same clearance within its body depth.
  const standOff = hingeStandOff(d);
  for (const part of parts)
    if (part.role === "door" && standOff) {
      part.position = [part.position[0], part.position[1], part.position[2] + standOff];
      if (part.hinge)
        part.hinge = {...part.hinge, pivot: [part.hinge.pivot[0], part.hinge.pivot[1], part.hinge.pivot[2] + standOff]};
    }
  const base = { id: "authored", product: d.product, sectionId: "root" };
  const plan: HardwarePlan = {
    hardwareSchemaVersion: 1,
    cabinetId: cabinet.id,
    intents: [
      d.template.id === "hinge.cup"
        ? {
            ...base,
            kind: "hinge",
            doorId: id("door"),
            sideId: id(hand === "left" ? "side-left" : "side-right"),
            hand,
            mounts: [{ key: "middle", y: 180 }],
          }
        : d.template.id === "handle.bar"
          ? {
              ...base,
              kind: "handle",
              partId: id("door"),
              center: [225, 180],
              orientation: "horizontal",
            }
          : {
              ...base,
              kind: "slide",
              leftId: id("side-left"),
              rightId: id("side-right"),
              height: 100,
              frontSetback: 10,
              drawerWall: 16,
              drawerHeight: 100,
            },
    ],
  };
  // Product references are strict; omit label from the intent ref.
  plan.intents.forEach(
    (i) =>
      (i.product = {
        manufacturer: d.product.manufacturer,
        sku: d.product.sku,
        version: d.product.version,
      }),
  );
  return { cabinet, plan, ...resolveAuthored(cabinet, plan, [c], parts) };
}

export function extendedDefinition(): HardwareDefinition {
  const d = syntheticDefinition("handle.bar");
  d.product.sku = "EXTENDED-HANDLE-TEST";
  d.parameters.halfPitch = {
    status: "derived",
    unit: "mm",
    source: d.sources[0].id,
    expr: { op: "div", args: [{ ref: "pitch" }, 2] },
  };
  d.parameters.screwLength = {
    status: "unknown",
    reason: "No screw specification",
  };
  d.fastenings = [
    { mount: "handle", length: "screwLength", lengthConvention: "unknown" },
  ];
  d.geometry = [
    {
      id: "schematic-channel",
      component: "handle",
      shape: "U",
      size: [10, 6, { ref: "halfPitch" }],
      origin: [-5, -3, 0],
      wall: 1,
      accuracy: "visual",
    },
  ];
  return d;
}
