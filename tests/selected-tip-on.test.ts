import { describe, expect, it } from "vitest";
import {
  resolveAventosHkTopTipOn,
  resolveAventosHkXsTipOn,
  resolveBlumDoorTipOn,
  resolveGtvHorizonP2o,
  resolveGtvHorizonSc,
  resolveGtvPushDoor,
  resolveBlumPlus45Hinge,
} from "../src/engine/cabinet/modules/system-tip-on";

describe("selected Blum TIP-ON internal selectors", () => {
  it("selects HK top force sets by the documented power-factor bands", () => {
    expect(resolveAventosHkTopTipOn({ powerFactor: 1200 }).setSku).toBe("22K2300T");
    expect(resolveAventosHkTopTipOn({ powerFactor: 2000 }).setSku).toBe("22K2500T");
    expect(resolveAventosHkTopTipOn({ powerFactor: 4000 }).openingAngle.maximum).toBe(100);
    expect(() => resolveAventosHkTopTipOn({ powerFactor: 200 })).toThrow("nie mieści się w tabeli");
  });

  it("doubles HK-XS power factor for a two-sided installation and returns its documented BOM", () => {
    const selection = resolveAventosHkXsTipOn({ powerFactorPerSide: 450, sides: 2 });
    expect(selection.effectivePowerFactor).toBe(900);
    expect(selection.setSku).toBe("20K1301T");
    expect(selection.bom).toEqual([
      { sku: "20K1301T", quantity: 2, unit: "piece", role: "TIP-ON lift mechanism" },
      { sku: "20K5101", quantity: 2, unit: "piece", role: "cabinet fixing bracket" },
      { sku: "20K4101", quantity: 2, unit: "piece", role: "wooden-front fixing bracket" },
    ]);
    expect(selection.productionReady).toBe(false);
  });

  it("selects door TIP-ON length, spring compatibility and magnetic catch plate", () => {
    const short = resolveBlumDoorTipOn({ frontHeight: 1200, hingeSpring: "unsprung", catchPlate: "screw" });
    expect(short.tipOnSku).toBe("958.1002");
    expect(short.bore).toEqual({ diameter: 10, minimumDepth: 50 });
    expect(short.catchPlateSku).toBe("958.1008S");

    const long = resolveBlumDoorTipOn({ frontHeight: 1400, hingeSpring: "unsprung", catchPlate: "knock-in" });
    expect(long.tipOnSku).toBe("958A1002");
    expect(long.bore.minimumDepth).toBe(76);
    expect(long.catchPlateSku).toBe("958.1008D");

    const sprung = resolveBlumDoorTipOn({ frontHeight: 1400, hingeSpring: "sprung", springStrength: "strong" });
    expect(sprung.tipOnSku).toBe("958A1006+");
    expect(sprung.catchPlateSku).toBeNull();
    expect(() => resolveBlumDoorTipOn({ frontHeight: 1000, hingeSpring: "unsprung", springStrength: "strong" })).toThrow("jest udokumentowana dla zawiasu ze sprężyną");
  });

  it("selects the GTV HORIZON P2O set by front height, effective mass and F-factor", () => {
    const light = resolveGtvHorizonP2o({ frontHeight: 400, frontMass: 3, handleMass: 0.1, frontThickness: 19, finish: "white" });
    expect(light.setSku).toBe("PD-H-P2O-LIGHT-10");
    expect(light.powerFactor).toBe(1280);
    expect(light.geometry.frontOffsetX).toBe(58);
    expect(light.geometry.frontOffsetY).toBeCloseTo(110);
    expect(light.bom).toHaveLength(1);
    expect(light.includedFasteners.exactSkuAndCoordinates).toBe("unknown");

    const stronger = resolveGtvHorizonP2o({ frontHeight: 550, frontMass: 8, frontThickness: 16, finish: "anthracite" });
    expect(stronger.setSku).toBe("PD-H-P2O-STRONG-PLUS-80");
    expect(stronger.geometry.openingAngle.maximum).toBe(105);
    expect(() => resolveGtvHorizonP2o({ frontHeight: 300, frontMass: 1, frontThickness: 16, finish: "white" })).toThrow("Nie znaleziono zestawu");
  });

  it("uses the same source-backed sizing for GTV HORIZON soft-close without inventing motion or drilling", () => {
    const selection = resolveGtvHorizonSc({ frontHeight: 500, frontMass: 4, handleMass: 0.1, frontThickness: 22, finish: "anthracite" });
    expect(selection.setSku).toBe("PD-H-MEDIUM-80");
    expect(selection.powerFactor).toBe(2100);
    expect(selection.geometry).toMatchObject({ frontOffsetX: 49, openingAngle: { minimum: 90, maximum: 105 } });
    expect(selection.includedFasteners).toMatchObject({ cabinet: 6, front: 8, exactSkuAndCoordinates: "unknown" });
    expect(selection.productionReady).toBe(false);
  });

  it("selects a documented GTV door bumper and enforces its gap and hinge-action compatibility", () => {
    expect(resolveGtvPushDoor({ mounting: "surface", plunger: "long-magnetic", hingeAction: "reverse-spring", availableGap: 3 }).sku)
      .toBe("AM-PL-DL-MAG");
    expect(resolveGtvPushDoor({ mounting: "surface", plunger: "long-rubber", hingeAction: "unsprung", availableGap: 5 }).includedScrews)
      .toBe("unknown");
    expect(resolveGtvPushDoor({ mounting: "recessed", plunger: "short-rubber", hingeAction: "push-to-open", availableGap: 3.5 }).sku)
      .toBe("AM-OWM-KR-GM-30");
    expect(() => resolveGtvPushDoor({ mounting: "surface", plunger: "long-magnetic", hingeAction: "reverse-spring", availableGap: 2 }))
      .toThrow("co najmniej 2.5 mm");
    expect(() => resolveGtvPushDoor({ mounting: "recessed", plunger: "long-magnetic", hingeAction: "unsprung", availableGap: 4 }))
      .toThrow("nie jest potwierdzony");
  });

  it("keeps the two documented Blum +45° II installation situations separate", () => {
    const md0 = resolveBlumPlus45Hinge({ installationSituation: "9", cabinetFrontWidth: 450, cabinetInnerWidth: 600 });
    expect(md0).toMatchObject({ hingeSku: "79B3558", constructionAngle: 45, openingAngle: 110, mountingPlate: { sku: "173H7100", distance: 0 } });
    expect(md0.sourceDimensionSet).toEqual({ values: [74, 45.5, 32.5], axes: "unassigned" });
    const md18 = resolveBlumPlus45Hinge({ installationSituation: "24", cabinetFrontWidth: 450, cabinetInnerWidth: 600 });
    expect(md18.mountingPlate).toEqual({ sku: "175H7190.22", distance: 18 });
    expect(md18.sourceDimensionSet.values).toEqual([84.5, 56, 31]);
    expect(md18.productionReady).toBe(false);
    expect(() => resolveBlumPlus45Hinge({ installationSituation: "9", cabinetFrontWidth: 450, cabinetInnerWidth: 600, plateDistance: 18 })).toThrow();
  });
});
