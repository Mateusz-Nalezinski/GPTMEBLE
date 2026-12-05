import type { CabinetEquipment, EquipmentChoice } from "../../domain/equipment";
import { CABINET_CORE_POLICY as policy } from "../../domain/construction-policy";
import type { Part } from "../parts";
import type { HardwareCatalogue } from "../../hardware/catalogue/library";
import type { HardwarePlanV2 } from "../../hardware/technology/plan";
import { valueOf } from "../../hardware/schema";
import { selectEquipment, type SelectionTrace } from "./equipment-selection";
import type { EquipmentRequirement } from "./equipment";

/** Construction intents share the existing paired-plate and grid technology resolver. */
export function resolveConstruction(
  parts: Part[],
  equipment: CabinetEquipment,
  library: HardwareCatalogue,
  plan: HardwarePlanV2,
  requirements: EquipmentRequirement[],
  traces: SelectionTrace[],
) {
  if (equipment.policy !== policy.id) return;
  const sides = parts.filter(
    (p) => p.role === "side-left" || p.role === "side-right",
  );
  function report(
    componentId: string,
    role: EquipmentRequirement["role"],
    status: EquipmentRequirement["status"],
    message: string,
  ) {
    requirements.push({
      id: `${componentId}/${role}`,
      componentId,
      role,
      status,
      message,
    });
  }
  function run(
    componentId: string,
    role: EquipmentRequirement["role"],
    choice: EquipmentChoice,
    body: () => void,
  ) {
    if (choice.mode === "none" || choice.mode === "generic") {
      report(
        componentId,
        role,
        choice.mode === "none" ? "disabled" : "unknown",
        "Brak montażu SKU; tryb " + choice.mode + ".",
      );
      return;
    }
    try {
      body();
    } catch (e) {
      report(
        componentId,
        role,
        "incompatible",
        e instanceof Error ? e.message : "Nieprawidłowy montaż.",
      );
    }
  }
  const shelfSettings = equipment.shelves;
  for (const shelf of parts.filter((p) => p.role === "shelf")) {
    const componentId = shelf.id + "/component";
    if (shelfSettings?.kind !== "adjustable") continue;
    const choice = shelfSettings.support ?? { mode: "auto" };
    run(componentId, "shelf-support", choice, () => {
      const selected = selectEquipment(
        library,
        choice,
        "support.shelf",
        ({ product: p }) => {
          if (p.family !== "support.shelf" || p.profile.style !== "pin")
            throw new Error("Wymagana podpórka trzpieniowa.");
          if (valueOf(p.profile.contactHeight) === undefined)
            throw new Error("Nieznana wysokość styku podpórki z półką.");
          const range = valueOf(p.boardThickness);
          if (
            range &&
            (shelf.thickness < range.min || shelf.thickness > range.max)
          )
            throw new Error("Niezgodna grubość półki.");
          const insertion = valueOf(p.profile.insertion);
          if (
            insertion === undefined ||
            sides.some((s) => s.thickness <= insertion)
          )
            throw new Error("Trzpień nie mieści się w boku.");
          if (shelfSettings.clearance < 0.6)
            throw new Error(
              "Reguła nominalna wymaga luzu półki co najmniej 0,6 mm na kołnierz; potwierdź tolerancję.",
            );
          if (shelf.height <= 2 * policy.depthInsetMm)
            throw new Error("Brak miejsca na dwie kolumny podpórek.");
        },
        componentId + "/support",
        traces,
      );
      if (!selected || selected.product.family !== "support.shelf") return;
      const h = valueOf(selected.product.profile.contactHeight)!;
      const y = shelf.position[1] - h;
      const zColumns = [
        shelf.position[2] + policy.depthInsetMm,
        shelf.position[2] + shelf.height - policy.depthInsetMm,
      ];
      const pitch = shelfSettings.gridPitch;
      // Grid is anchored to the unchanged shelf level; no hidden snapping of furniture dimensions.
      const levels = Array.from(
        { length: 2 * policy.gridRadius + 1 },
        (_, i) => y + (i - policy.gridRadius) * pitch,
      ).filter(
        (v) => v >= shelf.thickness && v <= sides[0].height - shelf.thickness,
      );
      if (!levels.includes(y))
        throw new Error("Poziom podparcia poza światłem korpusu.");
      if (plan.mounts.length + sides.length > 100)
        throw new Error(
          "Przekroczony limit100 intencji montażu; zmniejsz zakres wyposażenia.",
        );
      for (const side of sides)
        plan.mounts.push({
          id: `shelf-${shelf.id.split("/").at(-1)}-${side.role}`,
          kind: "row",
          product: {
            manufacturer: selected.product.manufacturer,
            sku: selected.product.sku,
            version: selected.product.version,
          },
          partId: side.id,
          face: side.role === "side-left" ? "B" : "A",
          start: levels[0] - side.position[1],
          pitch,
          count: levels.length,
          columns: zColumns.map((z) => z - side.position[2]),
          occupiedRows: [levels.indexOf(y)],
        });
      report(
        componentId,
        "shelf-support",
        "resolved",
        `4 × ${selected.product.sku}@${selected.product.version}; siatka ${pitch} mm, nominalny styk. Ø/głębokość otworów, tolerancje i nośność unknown.`,
      );
    });
  }
  const settings = equipment.carcass;
  const system = settings?.system ?? "none";
  const family =
    system === "confirmat"
      ? "fastener.confirmat"
      : system === "dowel"
        ? "joint.dowel"
        : "joint.cam";
  const choice =
    system === "none"
      ? { mode: "none" as const }
      : (settings?.connector ?? { mode: "auto" as const });
  const fixed = parts.filter(
    (p) =>
      ["top", "bottom"].includes(p.role) ||
      (p.role === "shelf" && shelfSettings?.kind !== "adjustable"),
  );
  run(equipment.cabinetId + "/carcass", "carcass-joints", choice, () => {
    const entry = selectEquipment(
      library,
      choice,
      family,
      ({ product: p }) => {
        const t = valueOf(p.boardThickness);
        if (t && fixed.some((b) => b.thickness < t.min || b.thickness > t.max))
          throw new Error("Połączenie nie obsługuje grubości płyty.");
        if (fixed.some((b) => b.height <= 2 * policy.jointInsetMm))
          throw new Error("Brak miejsca na stacje połączeń.");
        if (p.family === "fastener.confirmat") {
          const length = valueOf(p.profile.length);
          if (length === undefined || sides.some((s) => s.thickness >= length))
            throw new Error("Konfirmat nie sięga drugiej płyty.");
          if (fixed.some((b) => b.width <= length))
            throw new Error("Za mała szerokość płyty dla tego łącznika.");
        }
      },
      equipment.cabinetId + "/carcass/connector",
      traces,
    );
    if (!entry) return;
    if (plan.mounts.length + fixed.length * sides.length > 100)
      throw new Error(
        "Przekroczony limit100 połączeń; brak częściowego montażu korpusu.",
      );
    for (const board of fixed)
      for (const side of sides)
        plan.mounts.push({
          id: `joint-${board.role}-${board.id.split("/").at(-1)}-${side.role}`,
          kind: "joint",
          product: {
            manufacturer: entry.product.manufacturer,
            sku: entry.product.sku,
            version: entry.product.version,
          },
          sideId: side.id,
          crossId: board.id,
          stations: [policy.jointInsetMm, board.height - policy.jointInsetMm],
        });
    report(
      equipment.cabinetId + "/carcass",
      "carcass-joints",
      system === "cam" ? "unknown" : "resolved",
      `${entry.product.sku}@${entry.product.version}: skoordynowane operacje obu płyt; reguła warsztatowa. ` +
        (system === "cam"
          ? "Brak potwierdzonego trzpienia i osadzenia mimośrodu; współrzędne unknown."
          : "Brak potwierdzenia pilotów, pasowania i wytrzymałości."),
    );
    for (const shelf of fixed.filter((p) => p.role === "shelf"))
      report(
        shelf.id + "/component",
        "shelf-support",
        "resolved",
        "Półka stała: połączenie z bokami wspólnym systemem korpusu; kwalifikacja wierceń pozostaje unknown.",
      );
  });
  for (const shelf of fixed.filter((p) => p.role === "shelf"))
    if (
      !requirements.some(
        (r) =>
          r.componentId === shelf.id + "/component" &&
          r.role === "shelf-support",
      )
    )
      report(
        shelf.id + "/component",
        "shelf-support",
        "unknown",
        "Półka stała wymaga zgodnego systemu łączenia korpusu.",
      );
}
