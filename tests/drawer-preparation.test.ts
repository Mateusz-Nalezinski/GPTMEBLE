import { describe, expect, it } from "vitest";
import { resolveCabinet } from "../src/engine/cabinet";
import { generateResolvedCabinet } from "../src/engine/cabinet/generate";
import { boxLengths } from "../src/engine/cabinet/modules/system-drawers";
import { generateDrawerParts,resolveDrawerAssemblies,resolveDrawer } from "../src/engine/cabinet/modules/drawers";
import { resolveAxisProPanels, resolveAxisProP2o, resolveBlumSystemDrawerPanels, resolveLegraboxTipOn, resolveModernBoxPanels, resolveModernBoxP2o, resolveModernSlideProP2o, resolveModernSlideSoftMove, resolveTandemboxTipOnBlumotion, resolveTandem560fTipOn } from "../src/engine/cabinet/modules/system-drawers";
import { gtvLibrary } from "../src/hardware/gtv";
import { selectedHardwareCatalogueInput } from "../src/hardware/catalogue/gtv";
import { loadCatalogue } from "../src/hardware/catalogue/library";
import { resolveHardware } from "../src/hardware/assembly";
import { createModel } from "../src/render/model";
import { coreEquipmentProjectExamples } from "../src/ai/equipment-contract";
import { createApi } from "../src/api";
const slide = gtvLibrary.products.find((p) => p.family === "slide.ball")!;
const cabinet = (width = 450, depth?: number) =>
  resolveCabinet({
    id: "cab",
    profile: { id: "base", version: 1 },
    instance: {
      modules: {
        dimensions: { width, ...(depth === undefined ? {} : { depth }) },
        shelves: { count: 0 },
        fronts: { enabled: false },
      },
    },
  });
describe("E2 preparation: actual box module inside one cabinet", () => {
  it("resolves source-backed AXIS PRO A-D panels from the shared cabinet width", () => {
    const c = cabinet(450);
    const a = resolveAxisProPanels(c, { key: "axis-a", type: "A", nominalLength: 450, floorY: 0 });
    const b = resolveAxisProPanels(c, { key: "axis-b", type: "B", nominalLength: 450, floorY: 0 });
    const cPlan = resolveAxisProPanels(c, { key: "axis-c", type: "C", nominalLength: 450, floorY: 0 });
    const d = resolveAxisProPanels(c, { key: "axis-d", type: "D", nominalLength: 450, floorY: 0 });
    expect(a.panels).toEqual([
      { role: "drawer-bottom", width: 339, height: 426, thickness: 16 },
      { role: "drawer-back", width: 327, height: 84, thickness: 16 },
    ]);
    expect(b.panels[1].height).toBe(116);
    expect(cPlan.panels[1].height).toBe(167);
    expect(d.panels[1].height).toBe(199);
    expect(d.includedSet.fastenersA).toBe(8);
    expect(d.includedSet.fastenersB).toBe(18);
    expect(d.productionReady).toBe(false);
    const onBottom = resolveAxisProPanels(c, {
      key: "axis-a-on-bottom", type: "A", nominalLength: 450, floorY: 0, backMount: "on-bottom",
    });
    expect(onBottom.panels[0].height).toBe(440);
    expect(onBottom.panels[1].height).toBe(68);
  });

  it("rejects AXIS PRO mounting when cabinet opening, depth or width is insufficient", () => {
    expect(() => resolveAxisProPanels(cabinet(450), {
      key: "too-tall", type: "D", nominalLength: 450, floorY: 700,
    })).toThrow("wysokości");
    expect(() => resolveAxisProPanels(cabinet(450), {
      key: "too-shallow", type: "A", nominalLength: 600, floorY: 0,
    })).toThrow("NL+10");
    expect(() => resolveAxisProPanels(cabinet(900), {
      key: "too-wide", type: "A", nominalLength: 450, floorY: 0,
    })).toThrow("przekracza");
  });

  it("keeps classic MODERN BOX sizing distinct from AXIS PRO and MODERN BOX PRO", () => {
    const c = cabinet(450);
    const a = resolveModernBoxPanels(c, { key: "classic-a", type: "A", nominalLength: 450, floorY: 0 });
    const b = resolveModernBoxPanels(c, { key: "classic-b", type: "B", nominalLength: 450, floorY: 0 });
    const d = resolveModernBoxPanels(c, { key: "classic-c", type: "C", nominalLength: 450, floorY: 0 });
    expect(a.panels).toEqual([
      { role: "drawer-bottom", width: 328, height: 426, thickness: 16 },
      { role: "drawer-back", width: 317, height: 84, thickness: 16 },
    ]);
    expect(b.panels[1].height).toBe(135);
    expect(d.panels[1].height).toBe(199);
    expect(a.fit.minimumDepth).toBe(455);
    expect(() => resolveModernBoxPanels(c, {
      key: "classic-b-too-short", type: "B", nominalLength: 250, floorY: 0,
    })).toThrow("zaczyna się od długości");
    expect(a.productionReady).toBe(false);
  });

  it("resolves all selected LEGRABOX and TANDEMBOX panel height families", () => {
    const c = cabinet(450);
    const legraboxHeights = { N: 39, M: 63, K: 101, C: 148, F: 212 } as const;
    for (const [type, backHeight] of Object.entries(legraboxHeights)) {
      const plan = resolveBlumSystemDrawerPanels(c, {
        key: `legrabox-${type}`, family: "LEGRABOX", type, nominalLength: 450, floorY: 0,
      });
      expect(plan.panels).toEqual([
        { role: "drawer-bottom", width: 379, height: 440, thickness: 16 },
        { role: "drawer-back", width: 376, height: backHeight, thickness: 16 },
      ]);
      expect(plan.fit.minimumDepth).toBe(453);
      expect(plan.productionReady).toBe(false);
    }
    const tandemHeights = { N: 69, M: 84, K: 116, C: 167, D: 199 } as const;
    for (const [type, backHeight] of Object.entries(tandemHeights)) {
      const plan = resolveBlumSystemDrawerPanels(c, {
        key: `tandembox-${type}`, family: "TANDEMBOX", type, nominalLength: 450, floorY: 0,
      });
      expect(plan.panels).toEqual([
        { role: "drawer-bottom", width: 339, height: 426, thickness: 16 },
        { role: "drawer-back", width: 327, height: backHeight, thickness: 16 },
      ]);
    }
  });

  it("rejects unsupported Blum drawer variants and insufficient carcass depth", () => {
    expect(() => resolveBlumSystemDrawerPanels(cabinet(450), {
      key: "legrabox-d", family: "LEGRABOX", type: "D", nominalLength: 450, floorY: 0,
    })).toThrow("Nieobsługiwany wariant");
    expect(() => resolveBlumSystemDrawerPanels(cabinet(450), {
      key: "deep", family: "TANDEMBOX", type: "N", nominalLength: 650, floorY: 0,
    })).toThrow("NL+3");
  });

  it("selects a compatible LEGRABOX TIP-ON rail pair and optional synchronization set", () => {
    const basic = resolveLegraboxTipOn({ nominalLength: 450, capacity: 40, innerCabinetWidth: 564 });
    expect(basic.bom).toEqual([
      { sku: "750.4501T", quantity: 2, unit: "piece", role: "left-right cabinet profiles" },
    ]);
    const synchronized = resolveLegraboxTipOn({
      nominalLength: 650, capacity: 70, innerCabinetWidth: 800, synchronize: true,
    });
    expect(synchronized.bom).toEqual([
      { sku: "753.6501T", quantity: 2, unit: "piece", role: "left-right cabinet profiles" },
      { sku: "T57.7400.01", quantity: 1, unit: "set" },
      { sku: "ZST.1160W", quantity: 1, unit: "piece", cutLength: 571, maximumCabinetWidth: 1389 },
    ]);
    expect(synchronized.recommendedFrontGap).toBe(3.5);
    expect(synchronized.productionReady).toBe(false);
    expect(() => resolveLegraboxTipOn({
      nominalLength: 650, capacity: 40, innerCabinetWidth: 800,
    })).toThrow("długości i nośności");
    expect(() => resolveLegraboxTipOn({
      nominalLength: 450, capacity: 40, innerCabinetWidth: 1400,
    })).toThrow("drążka synchronizującego");
  });

  it("selects TANDEMBOX TIP-ON BLUMOTION sets and matching 30/65 kg profiles by length and load", () => {
    const light = resolveTandemboxTipOnBlumotion({ nominalLength: 450, loadedWeight: 18.5, innerCabinetWidth: 564 });
    expect(light.unit).toBe("L1");
    expect(light.bom.slice(0, 2)).toEqual([
      { sku: "578.4501M", quantity: 2, unit: "piece", role: "left-right 30 kg TANDEMBOX profiles" },
      { sku: "T60B3330", quantity: 1, unit: "set", role: "TIP-ON BLUMOTION L1 activation set" },
    ]);
    const medium = resolveTandemboxTipOnBlumotion({ nominalLength: 500, loadedWeight: 25, innerCabinetWidth: 700 });
    expect(medium.unit).toBe("L3");
    expect(medium.bom[1].sku).toBe("T60B3530");
    const heavy = resolveTandemboxTipOnBlumotion({ nominalLength: 650, loadedWeight: 40, innerCabinetWidth: 700 });
    expect(heavy.unit).toBe("L5");
    expect(heavy.bom[0].sku).toBe("576.6501M");
    expect(heavy.bom[1].sku).toBe("T60B3560");
    expect(heavy.bom.some((item) => item.sku === "578.6501M")).toBe(false);
    expect(light.recommendedFrontGap).toBe(2.5);
    expect(heavy.productionReady).toBe(false);
  });

  it("uses documented narrow or round TIP-ON BLUMOTION synchronizers and rejects unsupported limits", () => {
    const narrow = resolveTandemboxTipOnBlumotion({
      nominalLength: 450, loadedWeight: 12, innerCabinetWidth: 286, synchronize: true,
    });
    expect(narrow.synchronization).toEqual({ kind: "square-unit", sku: "T60.300D", cutLength: 72 });
    const round = resolveTandemboxTipOnBlumotion({
      nominalLength: 450, loadedWeight: 12, innerCabinetWidth: 287, synchronize: true,
    });
    expect(round.synchronization).toEqual({ kind: "round-linkage", sku: "T60.1125W", cutLength: 47, adapters: 2 });
    expect(round.bom.some((item) => item.sku === "T60.000D" && item.quantity === 2)).toBe(true);
    expect(() => resolveTandemboxTipOnBlumotion({
      nominalLength: 450, loadedWeight: 12, innerCabinetWidth: 1366, synchronize: true,
    })).toThrow("1365 mm");
    expect(() => resolveTandemboxTipOnBlumotion({
      nominalLength: 300, loadedWeight: 21, innerCabinetWidth: 600,
    })).toThrow("maks. 20 kg");
    expect(() => resolveTandemboxTipOnBlumotion({
      nominalLength: 650, loadedWeight: 20, innerCabinetWidth: 600,
    })).toThrow("zalecany zakres obciążenia");
    expect(() => resolveTandemboxTipOnBlumotion({
      nominalLength: 450, loadedWeight: 12, innerCabinetWidth: 237, synchronize: true,
    })).toThrow("co najmniej 238 mm");
  });

  it("selects the Blum 560F TIP-ON pair, locking devices and optional cut-to-length synchronizer", () => {
    const basic = resolveTandem560fTipOn({
      nominalLength: 450, innerCabinetWidth: 564, bodyDepth: 453, boardThickness: 18,
    });
    expect(basic.bom).toEqual([
      { sku: "560F4500T", quantity: 2, unit: "piece", role: "left-right 30 kg TANDEM 560F TIP-ON runners" },
      { sku: "T51.1700.04", quantity: 2, unit: "piece", role: "left-right locking devices" },
    ]);
    expect(basic.recommendedFrontGap).toBe(3.5);
    const synchronized = resolveTandem560fTipOn({
      nominalLength: 600, innerCabinetWidth: 1179, bodyDepth: 603, boardThickness: 19,
      synchronize: true, addFrontAdjusters: true,
    });
    expect(synchronized.bom).toContainEqual({
      sku: "T57.1140S", quantity: 1, unit: "piece", role: "TIP-ON synchronization linkage",
      cutLength: 1140, maximumInnerWidth: 1179,
    });
    expect(synchronized.bom).toContainEqual({
      sku: "295.1000", quantity: 2, unit: "piece", role: "optional left-right front adjusters",
    });
    expect(() => resolveTandem560fTipOn({
      nominalLength: 650, innerCabinetWidth: 564, bodyDepth: 653, boardThickness: 18,
    })).toThrow();
    expect(() => resolveTandem560fTipOn({
      nominalLength: 450, innerCabinetWidth: 564, bodyDepth: 452, boardThickness: 18,
    })).toThrow("NL+3");
    expect(() => resolveTandem560fTipOn({
      nominalLength: 450, innerCabinetWidth: 1180, bodyDepth: 453, boardThickness: 18,
      synchronize: true,
    })).toThrow("1179 mm");
    expect(() => resolveTandem560fTipOn({
      nominalLength: 450, innerCabinetWidth: 564, bodyDepth: 453, boardThickness: 16,
    })).toThrow();
  });

  it("resolves GTV AXIS PRO P2O set SKU, included fasteners and cut synchronization bar", () => {
    const unsynchronized = resolveAxisProP2o({
      type: "A", nominalLength: 250, finish: "white", innerCabinetWidth: 464,
    });
    expect(unsynchronized.kitSku).toBe("PB-AXISPRO-P2O-KPL250A1");
    expect(unsynchronized.includedFasteners).toEqual({ A: 4, B: 18 });
    expect(unsynchronized.bom).toHaveLength(1);
    const synchronized = resolveAxisProP2o({
      type: "D", nominalLength: 600, finish: "anthracite", innerCabinetWidth: 464, synchronize: true,
    });
    expect(synchronized.kitSku).toBe("PB-AXISPRO-P2O-KPL600D");
    expect(synchronized.includedFasteners).toEqual({ A: 8, B: 18 });
    expect(synchronized.fit.synchronizationCutLength).toBe(337);
    expect(synchronized.bom[1]).toEqual({
      sku: "PB-AXISPRO-SYNCHRO-P2O", quantity: 1, unit: "set",
      role: "1200 mm synchronization bar with two mounts", cutLength: 337,
    });
    expect(synchronized.recommendedFrontGap).toBe(3.5);
    expect(synchronized.fit.minimumDepthClearance).toBe(2.5);
    expect(synchronized.productionReady).toBe(false);
    expect(() => resolveAxisProP2o({
      type: "A", nominalLength: 275, finish: "anthracite", innerCabinetWidth: 464,
    })).toThrow();
    expect(() => resolveAxisProP2o({
      type: "A", nominalLength: 300, finish: "anthracite", innerCabinetWidth: 1328, synchronize: true,
    })).toThrow("1–1200 mm");
  });

  it("resolves only documented classic GTV MODERN BOX P2O set heights and optional stabilizer", () => {
    const low = resolveModernBoxP2o(cabinet(450), { key: "mb-p2o-a", type: "A", nominalLength: 450, floorY: 0 });
    expect(low.bom[0]).toEqual({
      sku: "PB-D-P2O450A", quantity: 1, unit: "set",
      role: "drawer kit including left-right slides, metal sides, connectors and fasteners",
    });
    expect(low.panels).toEqual([
      { role: "drawer-bottom", width: 328, height: 426, thickness: 16 },
      { role: "drawer-back", width: 317, height: 84, thickness: 16 },
    ]);
    expect(low.fit).toMatchObject({ minimumDepth: 455, loadLimit: 40, testedCycles: 60_000 });
    const high = resolveModernBoxP2o(cabinet(450), {
      key: "mb-p2o-c", type: "C", nominalLength: 450, floorY: 0, addRecommendedStabilizer: true,
    });
    expect(high.bom[1]).toEqual({
      sku: "PB-D-MBSTAB-00", quantity: 1, unit: "set", role: "optional left-right P2O stabilizer",
    });
    expect(high.panels[1].height).toBe(199);
    expect(high.productionReady).toBe(false);
    expect(() => resolveModernBoxP2o(cabinet(450), {
      key: "mb-p2o-b", type: "B", nominalLength: 450, floorY: 0,
    })).toThrow();
    expect(() => resolveModernBoxP2o(cabinet(450, 500), {
      key: "mb-p2o-depth", type: "A", nominalLength: 550, floorY: 0,
    })).toThrow("NL+5");
  });

  it("selects the GTV MODERN SLIDE PRO Soft Move 2-in-1 set and width-specific crossbar", () => {
    const narrow = resolveModernSlideSoftMove({ nominalLength: 450, cabinetWidth: 520, boardThickness: 16 });
    expect(narrow.bom).toEqual([
      { sku: "PB-2IN1-3D0SHX18-450-PRO", quantity: 1, unit: "set", role: "left-right undermount runners and clutches" },
      { sku: "PB-2IN1-MOTION", quantity: 1, unit: "piece", role: "combined push-to-open and soft-close mechanism" },
      { sku: "PB-2IN1-SYNCHROPRO-520-600", quantity: 1, unit: "piece", role: "2-in-1 mechanism mounting crossbar for cabinet width range" },
    ]);
    expect(narrow.loadLimit).toBe(35);
    expect(narrow.adjustments).toEqual({ vertical: [0, 3], lateral: [-1.5, 1.5], depth: [0, 6] });
    expect(resolveModernSlideSoftMove({ nominalLength: 500, cabinetWidth: 600, boardThickness: 19 }).bom[2].sku)
      .toBe("PB-2IN1-SYNCHROPRO-520-600");
    expect(resolveModernSlideSoftMove({ nominalLength: 500, cabinetWidth: 601, boardThickness: 18 }).bom[2].sku)
      .toBe("PB-2IN1-SYNCHROPRO-600-820");
    expect(resolveModernSlideSoftMove({ nominalLength: 500, cabinetWidth: 820, boardThickness: 18 }).bom[2].sku)
      .toBe("PB-2IN1-SYNCHROPRO-600-820");
    expect(resolveModernSlideSoftMove({ nominalLength: 500, cabinetWidth: 821, boardThickness: 18 }).bom[2].sku)
      .toBe("PB-2IN1-SYNCHROPRO-820-1000");
    expect(resolveModernSlideSoftMove({ nominalLength: 450, cabinetWidth: 1000, boardThickness: 18 }).bom[2].sku)
      .toBe("PB-2IN1-SYNCHROPRO-820-1000");
    expect(() => resolveModernSlideSoftMove({ nominalLength: 450, cabinetWidth: 519, boardThickness: 18 }))
      .toThrow("poniżej 520 mm");
    expect(() => resolveModernSlideSoftMove({ nominalLength: 550, cabinetWidth: 800, boardThickness: 18 })).toThrow();
    expect(() => resolveModernSlideSoftMove({ nominalLength: 450, cabinetWidth: 800, boardThickness: 20 })).toThrow();
  });

  it("sizes GTV MODERN SLIDE PRO P2O independently from Soft Move and respects inner-front depth", () => {
    const standard = resolveModernSlideProP2o({
      nominalLength: 450, innerCabinetWidth: 464, bodyDepth: 455, boardThickness: 18,
    });
    expect(standard.bom[0]).toEqual({
      sku: "PB-3D0FPO18-450-PRO", quantity: 1, unit: "set",
      role: "left-right undermount P2O slides, clutches and included clutch screws",
    });
    expect(standard.fit).toEqual({
      innerCabinetWidth: 464, drawerInnerWidth: 415, drawerLength: 440,
      minimumDepth: 455, maximumDrawerSideThickness: 19,
    });
    expect(standard.loadLimit).toBe(35);
    const inner = resolveModernSlideProP2o({
      nominalLength: 450, innerCabinetWidth: 464, bodyDepth: 473, boardThickness: 18,
      drawerKind: "inner", innerFrontThickness: 18, synchronize: true,
    });
    expect(inner.fit.minimumDepth).toBe(473);
    expect(inner.bom[1]).toEqual({
      sku: "PB-SYNCHROP2O-PRO", quantity: 1, unit: "piece", role: "optional 1100 mm P2O synchronizer",
    });
    expect(() => resolveModernSlideProP2o({
      nominalLength: 450, innerCabinetWidth: 464, bodyDepth: 472, boardThickness: 18,
      drawerKind: "inner", innerFrontThickness: 18,
    })).toThrow("NL+X+5");
    expect(() => resolveModernSlideProP2o({
      nominalLength: 450, innerCabinetWidth: 464, bodyDepth: 473, boardThickness: 18,
      drawerKind: "inner",
    })).toThrow("grubości frontu X");
    expect(() => resolveModernSlideProP2o({
      nominalLength: 600, innerCabinetWidth: 464, bodyDepth: 550, boardThickness: 18,
    })).toThrow("NL+5");
  });

  it("sizes the wooden box from GTV MODERN SLIDE PRO planning data", () => {
    const c=cabinet(450), catalogue=loadCatalogue(selectedHardwareCatalogueInput()),
      product=catalogue.get({manufacturer:"GTV",sku:"PB-3D0SHX18-300-PRO",version:1}).product,
      d=resolveDrawer(c,{key:"modern-slide",floorY:40,wall:16},product);
    expect(d.fit.innerWidth).toBe(c.metrics.innerWidth-49);
    expect(d.fit.outerWidth).toBeCloseTo(d.fit.innerWidth+32);
    expect("nominalLength" in d.fit ? d.fit.nominalLength : null).toBe(300);
    expect(d.fit.railLength).toBe(290);
    expect("minCabinetDepth" in d.fit ? d.fit.minCabinetDepth : null).toBe(310);
    expect(generateResolvedCabinet(c,0,[d]).filter(p=>p.role.startsWith("drawer-"))).toHaveLength(6);
    expect(generateResolvedCabinet(c,0,[d]).find(p=>p.role === "drawer-front")?.frontMotion).toBeDefined();
    expect(d.productionReady).toBe(false);
    expect(d.limitations.join(" ")).toContain("wiercenia");
    expect(()=>resolveDrawer(c,{key:"too-thick",floorY:40,wall:20},product)).toThrow("grubość");
    const tip=catalogue.get({manufacturer:"Blum",sku:"560F3000T",version:1}).product;
    expect(tip.features.state==="known"?tip.features.value:[]).toContain("push-to-open");
    expect(resolveDrawer(c,{key:"tip-on",floorY:40,wall:18},tip).fit.railLength).toBe(290);
  });

  it("generates five actual plates and shares slide fit with the hardware resolver", () => {
    const c = cabinet(),
      d = resolveDrawer(c, { key: "socks", floorY: 40 }, slide);
    const parts = generateResolvedCabinet(c, 0, [d]);
    expect(parts.filter((p) => p.role.startsWith("drawer-"))).toHaveLength(6);
    expect(d.fit.outerWidth).toBeCloseTo(388.6);
    expect(d.fit.innerWidth).toBeCloseTo(356.6);
    const hardware = resolveHardware(c, {
      hardwareSchemaVersion: 1,
      cabinetId: c.id,
      intents: [
        {
          id: "rail",
          product: {
            manufacturer: slide.manufacturer,
            sku: slide.sku,
            version: slide.version,
          },
          kind: "slide",
          sectionId: "root",
          leftId: "cab/root/side-left/main",
          rightId: "cab/root/side-right/main",
          drawerWall: 16,
          drawerHeight: 150,
          height: 40,
          frontSetback: 0,
        },
      ],
    });
    expect(hardware.drawers[0].outerWidth).toBe(d.fit.outerWidth);
    expect(hardware.drawers[0].innerWidth).toBe(d.fit.innerWidth);
    expect(d.productionReady).toBe(false);
    expect(d.limitations.join(" ")).toContain("pionowe");
  });
  it("preserves drawer IDs on resize and rejects stale resolutions", () => {
    const a = cabinet(),
      b = cabinet(460),
      d = resolveDrawer(a, { key: "socks", floorY: 40 }, slide);
    expect(() => generateResolvedCabinet(b, 0, [d])).toThrow("Przelicz");
    const updated = resolveDrawer(b, { key: "socks", floorY: 40 }, slide);
    const first = generateResolvedCabinet(a, 0, [d]),
      second = generateResolvedCabinet(b, 0, [updated]);
    expect(first.map((p) => p.id)).toEqual(second.map((p) => p.id));
    expect(
      second.find((p) => p.role === "drawer-bottom")!.width -
        first.find((p) => p.role === "drawer-bottom")!.width,
    ).toBeCloseTo(10);
  });
  it("rejects collisions with shelves, duplicate keys and oversize rail application", () => {
    const c = cabinet(),
      d = resolveDrawer(c, { key: "socks", floorY: 40 }, slide);
    expect(() => generateResolvedCabinet(c, 0, [d, d])).toThrow("Powtórzony");
    expect(() =>
      resolveDrawer(cabinet(900), { key: "wide", floorY: 40 }, slide),
    ).toThrow("Szerokość");
    const withShelf = resolveCabinet({
      id: "cab",
      profile: { id: "base", version: 1 },
      instance: {
        modules: { dimensions: { width: 450 }, fronts: { enabled: false } },
      },
    });
    const box = resolveDrawer(
      withShelf,
      { key: "tall", floorY: 200, height: 200 },
      slide,
    );
    expect(() => generateResolvedCabinet(withShelf, 0, [box])).toThrow(
      "koliduje",
    );
  });
  it("renders the same shelf geometry as the cutlist after a core intent import", () => {
    const project = createApi(coreEquipmentProjectExamples[0]).getSnapshot()
      .project;
    const model = createModel(project, 1);
    const shelf = model.partMeshes.get("cabinet/shelf/0")!;
    expect(shelf.scale.x).toBe(562);
    model.dispose();
  });
});

describe("Studio panel and mounting envelopes for every supported system height", () => {
  for (const [kind, field, baseLoss, backLoss, types] of [
    ["gtv-axis-pro@1", "axisPro", 75, 87, "ABCD"],
    ["gtv-modern-box@1", "modernBox", 86, 97, "ABC"],
    ["blum-legrabox@1", "legrabox", 35, 38, "NMKCF"],
    ["blum-tandembox@1", "tandembox", 75, 87, "NMKCD"],
  ] as const) {
    for (const type of types)
      it(kind + " / " + type + " keeps all marks on their panels at every selectable length", () => {
        for (const n of boxLengths(kind, type)) {
          const c = cabinet(Math.min(460, n + 30), 660);
          const definition = {
            id: "d-1",
            floorY: 21,
            frontHeight: 280,
            wall: 16,
            height: 120,
            bottom: 6,
            frontSetback: 0,
            slide: { mode: "auto" as const },
            construction: kind,
            [field]: { type, nominalLength: n },
          };
          const [drawer] = resolveDrawerAssemblies(c, [definition]);
          expect(drawer.fitIssue).toBeNull();
          if (!drawer.system) throw Error(kind);
          const panels = generateDrawerParts(c, drawer);
          const [base, back, front] = panels;
          expect(base.width).toBe(c.metrics.innerWidth - baseLoss);
          expect(back.width).toBe(c.metrics.innerWidth - backLoss);
          expect(base.height).toBe(n - (field === "legrabox" ? 10 : 24));
          expect(base.position[2] + base.height).toBeLessThanOrEqual(front.position[2]);
          expect(
            back.position[2] + back.thickness <= base.position[2] ||
              back.position[1] >= base.position[1] + base.thickness,
          ).toBe(true);
          expect(
            Math.max(
              ...panels.slice(0, 2).map((p) => p.position[1] + (p.plane === "xz" ? p.thickness : p.height)),
            ),
          ).toBeLessThanOrEqual(21 + drawer.system.minimumOpening);
          const ids = new Set<string>();
          for (const m of [
            ...drawer.system.frontMarks,
            ...drawer.system.galleryMarks,
            ...drawer.system.backMarks,
          ]) {
            const panel = panels.find((p) => p.id === m.partId)!;
            const radius = (m.diameterMm ?? 0) / 2;
            expect(ids.has(m.id)).toBe(false);
            ids.add(m.id);
            expect(m.uv[0] - radius).toBeGreaterThan(0);
            expect(m.uv[1] - radius).toBeGreaterThan(0);
            expect(m.uv[0] + radius).toBeLessThan(panel.width);
            expect(m.uv[1] + radius).toBeLessThan(panel.height);
            expect(m.depthMm ?? 0).toBeLessThan(panel.thickness);
          }
          expect(drawer.mounting!.marks.length).toBeGreaterThanOrEqual(4);
          for (const mark of drawer.mounting!.marks) {
            expect(mark.uv[0]).toBeGreaterThan(0);
            expect(mark.uv[0]).toBeLessThan(c.metrics.bodyDepth);
            expect(mark.uv[1]).toBeLessThan(21 + drawer.system.minimumOpening);
          }
        }
      });
  }
});
