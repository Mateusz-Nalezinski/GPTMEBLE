import { boxOpening } from "../engine/cabinet/modules/system-drawers";
import { createApi } from "../api";
import { generateParts, resolveProjectDrawers } from "../engine";
import { buildDrawerSheetDrawing } from "../engine/cabinet/modules/drawer-drawings";
import { resolveSectionDoors } from "../engine/cabinet/section-doors";
import { frontReferences } from "../hardware/authoring/front-references";
import { basicHingeReferences } from "../hardware/authoring/basic-hinges";
import { basicLiftReferences } from "../hardware/authoring/basic-lifts";
import { studioProject } from "../interaction/carcass";
import { addDrawer, updateDrawer } from "../interaction/drawers";
import { addInteriorModule } from "../interaction/interior";
import { addFrontAssembly, updateSectionDoors } from "../interaction/section-doors";

const cabinet = "corpus-1";
type Mechanism = Parameters<typeof addFrontAssembly>[3];
type FrontExample = { sku: string; version: number; mechanism?: Mechanism; height?: number; mass?: number; fit?: "inset"; partition?: boolean };
type DrawerExample = { sku: string; manufacturer: "Blum" | "GTV"; box?: "A" | "B" | "C"; width?: number; patch?: Parameters<typeof updateDrawer>[3] };
export type Example = {
  id: string;
  name: string;
  context: string;
  group: "Zawiasy" | "Podnośniki" | "Szuflady";
  status: "PASS" | "PASS*" | "PARTIAL";
} & ({front: FrontExample} | {drawer: DrawerExample});

export const examples: Example[] = [
  {
    id: "71b3550",
    name: "Blum 71B3550",
    context: "Front nakładany · 110°",
    group: "Zawiasy",
    status: "PASS",
    front: { sku: "71B3550", version: 3 },
  },
  {
    id: "71b3650",
    name: "Blum 71B3650",
    context: "Dwa fronty półnakładane · 110°",
    group: "Zawiasy",
    status: "PASS",
    front: { sku: "71B3650", version: 3, partition: true },
  },
  {
    id: "71b3750",
    name: "Blum 71B3750",
    context: "Front wpuszczany · 110°",
    group: "Zawiasy",
    status: "PASS",
    front: { sku: "71B3750", version: 3, fit: "inset" },
  },
  {
    id: "silento",
    name: "GTV SILENTO PRO 155",
    context: "Front nakładany · 155°",
    group: "Zawiasy",
    status: "PASS",
    front: { sku: "ZM-HCSLKT155-3DBEO", version: 1 },
  },
  {
    id: "hk",
    name: "Blum AVENTOS HK top",
    context: "Klapa unoszona · 107°",
    group: "Podnośniki",
    status: "PASS",
    front: { sku: "AVENTOS-BASIC-HK", version: 4, mechanism: "lift-up", height: 400, mass: 3 },
  },
  {
    id: "hk-xs",
    name: "Blum AVENTOS HK-XS",
    context: "Klapa z zawiasami · 105°",
    group: "Podnośniki",
    status: "PASS*",
    front: { sku: "AVENTOS-BASIC-HKXS", version: 4, mechanism: "lift-up", height: 300, mass: 3 },
  },
  {
    id: "hf",
    name: "Blum AVENTOS HF top",
    context: "Front składany",
    group: "Podnośniki",
    status: "PASS",
    front: { sku: "AVENTOS-BASIC-HF", version: 4, mechanism: "fold-up", height: 600, mass: 5 },
  },
  {
    id: "hs",
    name: "Blum AVENTOS HS top",
    context: "Front odchylany ponad korpus · 105°",
    group: "Podnośniki",
    status: "PASS*",
    front: { sku: "AVENTOS-BASIC-HS", version: 4, mechanism: "up-over", height: 600, mass: 5 },
  },
  {
    id: "hl",
    name: "Blum AVENTOS HL top",
    context: "Front unoszony równolegle",
    group: "Podnośniki",
    status: "PASS",
    front: { sku: "AVENTOS-BASIC-HL", version: 4, mechanism: "parallel-up", height: 400, mass: 4 },
  },
  {
    id: "modern-slide-pro",
    name: "GTV MODERN SLIDE PRO",
    context: "Prowadnice ukryte · NL450",
    group: "Szuflady",
    status: "PARTIAL",
    drawer: { manufacturer: "GTV", sku: "PB-3D0SHX18-450-PRO" },
  },
  {
    id: "tandem-blumotion",
    name: "Blum TANDEM 560F BLUMOTION",
    context: "Szuflada drewniana · NL500",
    group: "Szuflady",
    status: "PARTIAL",
    drawer: { manufacturer: "Blum", sku: "560F5000B" },
  },
  {
    id: "tandem-tip-on",
    name: "Blum TANDEM 560F TIP-ON",
    context: "Szuflada drewniana · NL500",
    group: "Szuflady",
    status: "PARTIAL",
    drawer: { manufacturer: "Blum", sku: "560F5000T" },
  },
  ...(["A", "B", "C"] as const).map((box, index): Example => ({
    id: `modern-box-${box.toLowerCase()}`,
    name: `GTV MODERN BOX ${box}`,
    context: `Bok ${[83, 146, 210][index]} mm · NL450`,
    group: "Szuflady",
    status: box === "A" ? "PASS*" : "PARTIAL",
    drawer: { manufacturer: "GTV", sku: `PB-D-KPL450${box}`, box },
  })),
  {
    id: "soft-move",
    name: "GTV Soft Move",
    context: "2-in-1 · NL500",
    group: "Szuflady",
    status: "PARTIAL",
    drawer: { manufacturer: "GTV", sku: "PB-2IN1-3D0SHX18-500-PRO", width: 600 },
  },
  ...(["A", "B", "C", "D"] as const).map((type): Example => ({
    id: "axis-pro-" + type.toLowerCase(),
    name: "GTV AXIS PRO " + type,
    context: "Boki metalowe · NL450",
    group: "Szuflady",
    status: "PASS*",
    drawer: {
      manufacturer: "GTV",
      sku: "PB-AXISPRO-KPL450" + type,
      patch: { construction: "gtv-axis-pro@1", axisPro: { type, nominalLength: 450 } },
    },
  })),
  ...(["N", "M", "K", "C", "F"] as const).map((type): Example => ({
    id: "legrabox-" + type.toLowerCase(),
    name: "Blum LEGRABOX " + type,
    context: "pure · 40 kg · NL450",
    group: "Szuflady",
    status: "PASS*",
    drawer: {
      manufacturer: "Blum",
      sku: "770" + type + "4502S + 750.4501S",
      patch: { construction: "blum-legrabox@1", legrabox: { type, nominalLength: 450 } },
    },
  })),
  ...(["N", "M", "K", "C", "D"] as const).map((type): Example => ({
    id: "tandembox-" + type.toLowerCase(),
    name: "Blum TANDEMBOX " + type,
    context: "antaro · 30 kg · NL450",
    group: "Szuflady",
    status: "PASS*",
    drawer: {
      manufacturer: "Blum",
      sku: "378" + ("CD".includes(type) ? "M" : type) + "4502SA + 578.4501M",
      patch: { construction: "blum-tandembox@1", tandembox: { type, nominalLength: 450 } },
    },
  })),
  {
    id: "axis-p2o",
    name: "GTV AXIS PRO P2O",
    context: "Synchronizacja · NL450",
    group: "Szuflady",
    status: "PARTIAL",
    drawer: {
      manufacturer: "GTV",
      sku: "PB-AXISPRO-P2O-KPL450C",
      patch: { construction: "gtv-axis-pro@1", axisPro: { type: "C", nominalLength: 450 }, pushToOpen: true },
    },
  },
  {
    id: "modern-box-p2o",
    name: "GTV MODERN BOX P2O",
    context: "Na nacisk · NL450",
    group: "Szuflady",
    status: "PARTIAL",
    drawer: {
      manufacturer: "GTV",
      sku: "PB-D-P2O450A",
      patch: {
        construction: "gtv-modern-box@1",
        modernBox: { type: "A", nominalLength: 450 },
        pushToOpen: true,
      },
    },
  },
  {
    id: "tandembox-tip-on",
    name: "Blum TANDEMBOX TIP-ON",
    context: "BLUMOTION · NL450",
    group: "Szuflady",
    status: "PASS*",
    drawer: {
      manufacturer: "Blum",
      sku: "378M4502SA + 578.4501M",
      patch: {
        construction: "blum-tandembox@1",
        tandembox: { type: "D", nominalLength: 450 },
        pushToOpen: true,
      },
    },
  },
  {
    id: "legrabox-tip-on",
    name: "Blum LEGRABOX TIP-ON",
    context: "BLUMOTION · NL450",
    group: "Szuflady",
    status: "PASS*",
    drawer: {
      manufacturer: "Blum",
      sku: "770M4502S + 750.4501S",
      patch: { construction: "blum-legrabox@1", legrabox: { type: "M", nominalLength: 450 }, pushToOpen: true },
    },
  },
];

export function prepareExample(example: Example) {
  const api = createApi({ ...studioProject(), id: example.id, name: example.name });
  const project = () => api.getSnapshot().project;
  const execute = (command: unknown) => {
    const result = api.execute(command);
    if (!result.ok)
      throw new Error(`${example.id}: ${result.errors.map((error) => error.message).join(" / ")}`);
  };
  const drawer = "drawer" in example ? example.drawer : undefined;
  execute({
    op: "update_params",
    payload: {
      id: cabinet,
      params: {
        width: drawer ? (drawer.width ?? 450) : 600,
        height: drawer ? 300 : (("front" in example ? example.front.height : undefined) ?? 700),
        depth: drawer ? 530 : 350,
        thickness: 18,
        backThickness: 3,
      },
    },
  });

  if (drawer) {
    const opened = addDrawer(project(), cabinet);
    execute(opened.command);
    const patch: Parameters<typeof updateDrawer>[3] =
      drawer.patch ??
      (drawer.box
        ? { construction: "gtv-modern-box@1", modernBox: { type: drawer.box, nominalLength: 450 } }
        : { slide: { mode: "manual", manufacturer: drawer.manufacturer, sku: drawer.sku, version: 1 } });
    const variant = patch.modernBox ?? patch.axisPro ?? patch.legrabox ?? patch.tandembox;
    const frontHeight =
      variant && patch.construction && patch.construction !== "wooden-box@1"
        ? Math.max(150, Math.ceil(boxOpening(patch.construction, variant.type, patch.pushToOpen)))
        : 150;
    execute(updateDrawer(project(), cabinet, opened.drawerId, { wall: 18, frontHeight, ...patch }));
    const resolved = resolveProjectDrawers(project(), cabinet)[0];
    const product = resolved?.system?.kitSku ?? resolved?.product.sku;
    if (product !== drawer.sku || resolved.fitIssue)
      throw new Error(`${example.id}: niezgodny wariant szuflady.`);
    const assemblyId = `${cabinet}/drawers/${opened.drawerId}`;
    const drawings = generateParts(project())
      .filter(
        (part) =>
          part.frontMotion?.assemblyId === assemblyId ||
          resolved.mounting?.marks.some((mark) => mark.partId === part.id),
      )
      .map((part) => buildDrawerSheetDrawing(resolved, part));
    const accessories =
      resolved.mounting?.accessories.map(
        (item) => `${item.quantity} × ${item.manufacturer} ${item.sku ?? item.label}`,
      ) ?? [];
    for (const c of resolved.system?.components ?? [])
      accessories.push(c.quantity + " × " + c.sku + (c.cutLength ? " · " + c.cutLength + " mm" : ""));
    for (const item of resolved.softMove?.bom.slice(1) ?? [])
      accessories.push(item.quantity + " × " + item.sku);
    if (resolved.linkage)
      accessories.push("1 × " + resolved.linkage.sku + " · " + resolved.linkage.cutLength + " mm");
    return {
      api,
      project: project(),
      motionIds: [assemblyId],
      selection: { kind: "drawer" as const, id: opened.drawerId },
      drawings,
      sku: product,
      hardware: [`${drawer.manufacturer} ${product} · para L/P`, ...accessories],
    };
  }

  if (!("front" in example)) throw new Error(example.id);
  const { front } = example;
  const definition = [...basicHingeReferences(), ...basicLiftReferences(), ...frontReferences()].find(
    ({ product }) => product.sku === front.sku && product.version === front.version,
  );
  if (!definition) throw new Error(`Brak definicji ${front.sku}@${front.version}`);
  let targets: [string, Mechanism][] = [["root", front.mechanism ?? "left"]];
  if (front.partition) {
    const partition = addInteriorModule(project(), cabinet, "root", "partition");
    execute(partition.command);
    targets = [
      [`${partition.moduleId}.left`, "right"],
      [`${partition.moduleId}.right`, "left"],
    ];
  }
  const ids = targets.map(([target, mechanism]) => {
    const opened = addFrontAssembly(project(), cabinet, target, mechanism);
    execute(opened.command);
    execute(
      updateSectionDoors(project(), cabinet, opened.frontId, {
        gap: 3,
        fit: front.fit ?? "overlay",
        ...(front.mass !== undefined ? { massKg: front.mass, handleMassKg: 0.2 } : {}),
        hardwareSystem: { mode: "manual", definition },
      }),
    );
    return opened.frontId;
  });
  const resolved = resolveSectionDoors(project(), cabinet);
  const selected = resolved.frontHardware[0]?.selection.selected;
  if (
    resolved.frontHardware.length !== ids.length ||
    !selected ||
    resolved.frontHardware.some((item) => item.selection.selected?.definition.product.sku !== front.sku)
  )
    throw new Error(`${example.id}: resolver nie wybrał okucia.`);
  return {
    api,
    project: project(),
    motionIds: ids.map((id) => `${cabinet}/fronts/${id}`),
    selection: { kind: "front" as const, id: ids[0] },
    drawings: resolved.drawings.filter((d) => d.operations.length || d.mountingMarks?.length),
    sku: selected.planning?.liftSku ?? front.sku,
    hardware: selected.components.flatMap((component) =>
      component.quantity ? [`${component.quantity} × ${component.label}`] : [],
    ),
  };
}
