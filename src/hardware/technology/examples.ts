import {
  resolveCabinet,
  generateResolvedCabinet,
  type CabinetInput,
} from "../../engine/cabinet";
import { cabinetInputSchema } from "../../engine/cabinet/model";
import { demoCabinetInput, hardwareExample } from "../examples";
import { known, unknown, type HardwarePlan } from "../schema";
import { deriveEntry } from "./templates";
import type { HardwarePlanV2 } from "./plan";
import type { OperationV2 } from "./schema";
export const technologyCases = [
  ["two-hinges", "Front z dwoma zawiasami"],
  ["three-hinges", "Front z trzema zawiasami"],
  ["right-hinge", "Zawias po prawej"],
  ["handles", "Uchwyt poziomy i pionowy"],
  ["rails", "Para prowadnic"],
  ["resize", "Zmiana szerokości szafki"],
  ["confirmats", "Połączenie konfirmatami"],
  ["cams-dowels", "Mimośrody i kołki"],
  ["shelf-row", "Rząd podpórek"],
  ["legs", "Nóżki pod wieńcem"],
  ["collision", "Celowa kolizja otworów"],
  ["breakthrough", "Celowe przebicie"],
  ["both-faces", "Otwory z obu powierzchni"],
  ["edge-drill", "Wiercenie krawędziowe"],
  ["rotated", "Obrócona szafka"],
] as const;
export type TechnologyCaseId = (typeof technologyCases)[number][0];
export function technologyExample(key: TechnologyCaseId = "two-hinges") {
  const cabinet: CabinetInput = cabinetInputSchema.parse({
    ...structuredClone(demoCabinetInput),
    ...(key === "rotated"
      ? { position: [123, 27, -85] as const, rotationYDeg: 37 }
      : {}),
    instance: {
      modules: {
        ...demoCabinetInput.instance.modules,
        ...(key === "rails" ? { fronts: { count: 0, enabled: false } } : {}),
      },
    },
  });
  const parts = generateResolvedCabinet(resolveCabinet(cabinet)),
    id = (role: string) => parts.find((p) => p.role === role)!.id;
  const ref = (sku: string) => ({ manufacturer: "GTV", sku, version: 1 });
  const plan: HardwarePlanV2 = {
    hardwareSchemaVersion: 2,
    cabinetId: cabinet.id,
    legacyIntents: [],
    mounts: [],
    workshopOperations: [],
  };
  const old = hardwareExample(key === "rails" ? "drawer" : "front").plan;
  const attach = (
    name: string,
    sku: string,
    role: string,
    partRole: string,
    face: "A" | "B",
    anchor: [number, number],
    offset: [number, number],
    angle: 0 | 90 = 0,
  ) => {
    plan.mounts.push({
      id: name,
      kind: "attach",
      product: ref(sku),
      bindings: { [role]: id(partRole) },
      face,
      anchor,
      offset,
      angle,
    });
  };
  if (["two-hinges", "three-hinges", "right-hinge", "rotated"].includes(key)) {
    const h = structuredClone(
      old.intents.find((i) => i.kind === "hinge")!,
    ) as Extract<HardwarePlan["intents"][number], { kind: "hinge" }>;
    if (key === "three-hinges")
      h.mounts.splice(1, 0, { key: "middle", y: 360 });
    if (key === "right-hinge") {
      h.hand = "right";
      h.sideId = id("side-right");
    }
    plan.legacyIntents.push(h);
  }
  if (key === "handles" || key === "resize") {
    attach(
      "horizontal",
      "UZ-G1-128-05",
      "front",
      "door",
      "B",
      [0.5, 0.5],
      [0, 0],
    );
    if (key === "handles")
      attach(
        "vertical",
        "UZ-G1-160-05",
        "front",
        "door",
        "B",
        [1, 0.5],
        [-40, 0],
        90,
      );
  }
  if (key === "rails") plan.legacyIntents = old.intents;
  if (key === "confirmats" || key === "cams-dowels" || key === "edge-drill")
    for (const [name, sku] of key === "cams-dowels"
      ? [
          ["cam", "WK-CAM-15-13-D"],
          ["dowel", "KOL-DREW-KG15-8X30"],
        ]
      : [["confirmat", "WK-CF0750-01"]])
      plan.mounts.push({
        id: name,
        product: ref(sku),
        kind: "joint",
        sideId: id("side-left"),
        crossId: id("bottom"),
        stations: name === "cam" ? [80, 450] : [120, 410],
      });
  if (key === "shelf-row")
    plan.mounts.push({
      id: "row",
      product: ref("MR-TDL011-01"),
      kind: "row",
      partId: id("side-left"),
      face: "B",
      start: 100,
      pitch: 32,
      count: 8,
      columns: [37, 500],
    });
  if (key === "legs")
    for (const [n, u, v] of [
      ["fl", 0, 0],
      ["fr", 1, 0],
      ["bl", 0, 1],
      ["br", 1, 1],
    ] as const)
      attach(
        n,
        "NM-MLA-85-125",
        "bottom",
        "bottom",
        "A",
        [u, v],
        [u ? -80 : 80, v ? -80 : 80],
      );
  if (["collision", "breakthrough", "both-faces"].includes(key)) {
    const part = parts.find((p) => p.role === "door")!;
    const k = (v: number) =>
      known(
        v,
        "workshop-example",
        "Jawna polityka demonstracyjna, nie dane producenta.",
      );
    const op: OperationV2 = {
      schemaVersion: 2,
      id: "workshop/hole-1",
      hardwareId: "workshop",
      partId: part.id,
      templateKey: "hole-1",
      kind: "blind",
      face: "A",
      uv: known([60, 80], "workshop-example"),
      entry: unknown(),
      direction: unknown(),
      diameter: k(8),
      depth: k(key === "breakthrough" ? 25 : 10),
      length: unknown(),
      width: unknown(),
      angle: unknown(),
      axis: "u",
      through: false,
      tolerance: k(0.1),
      constraints: { edgeMargin: k(5), remainingMaterial: k(3) },
      fastening: unknown(),
      authority: "workshop",
      sources: ["workshop-example"],
    };
    plan.workshopOperations.push(deriveEntry(part, op));
    if (key !== "breakthrough")
      plan.workshopOperations.push(
        deriveEntry(part, {
          ...op,
          id: "workshop/hole-2",
          templateKey: "hole-2",
          face: key === "both-faces" ? "B" : "A",
          uv: known(
            key === "both-faces" ? [150, 180] : [62, 80],
            "workshop-example",
          ),
        }),
      );
  }
  return { key, cabinet, plan };
}
