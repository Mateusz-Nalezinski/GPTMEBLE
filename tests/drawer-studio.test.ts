import { describe, expect, it } from "vitest";
import { createApi } from "../src/api";
import { generateCutlist, generateParts, resolveProjectDrawers } from "../src/engine";
import { buildDrawerSheetDrawing } from "../src/engine/cabinet/modules/drawer-drawings";
import { drawerSlideOptions } from "../src/engine/cabinet/modules/drawers";
import { studioProject } from "../src/interaction/carcass";
import { addDrawer, updateDrawer } from "../src/interaction/drawers";
import { createModel } from "../src/render/model";
import { identityFrame } from "../src/hardware/math";
import { buildSheetDrawing, renderSheetSvg } from "../src/hardware/technology/drawing";

describe("shared Cabinet drawer in Studio", () => {
  it("adds a versioned drawer through the API and keeps one stable animated assembly", () => {
    const api = createApi(studioProject()),
      initial = api.getSnapshot().project,
      added = addDrawer(initial, "corpus-1");
    expect(api.execute(added.command).ok).toBe(true);
    let project = api.getSnapshot().project;
    expect(project.schemaVersion).toBe(3);
    if (project.schemaVersion !== 3) throw new Error("Expected project v3");
    const layout = project.layouts.find((item) => item.cabinetId === "corpus-1");
    expect(layout?.layoutVersion).toBe(5);
    const drawer = resolveProjectDrawers(project, "corpus-1")[0];
    expect(drawer.product.manufacturer).toBe("GTV");
    expect(drawer.fit.railLength).toBeGreaterThan(0);
    const parts = generateParts(project).filter((part) => part.id.includes(`/drawer/${added.drawerId}/`));
    expect(parts.map((part) => part.role)).toEqual([
      "drawer-side-left",
      "drawer-side-right",
      "drawer-back",
      "drawer-box-front",
      "drawer-bottom",
      "drawer-front",
    ]);
    expect(parts.every((part) => part.frontMotion?.assemblyId === `corpus-1/drawers/${added.drawerId}`)).toBe(true);

    const motionKey = `corpus-1/drawers/${added.drawerId}`;
    const model = createModel(project),
      fixedRunner = model.root.getObjectByName(`corpus-1/hardware/drawer/${added.drawerId}/runner-left-fixed`),
      movingRunner = model.root.getObjectByName(`corpus-1/hardware/drawer/${added.drawerId}/runner-left-moving`);
    expect(fixedRunner).toBeDefined();
    expect(movingRunner).toBeDefined();
    model.setAngles({ [motionKey]: 0 });
    const closedRunnerZ = movingRunner!.position.z;
    model.setAngles({ [motionKey]: 90 });
    expect(movingRunner!.position.z - closedRunnerZ).toBeCloseTo(drawer.fit.railLength, 5);
    expect(fixedRunner!.position.z).toBeCloseTo(drawer.z + drawer.fit.railLength / 2, 5);
    model.dispose();
    expect(api.setFrontOpening(motionKey, 1).ok).toBe(true);
    expect(api.getSnapshot().doorAngles[motionKey]).toBe(90);

    const saved = api.serializeProject(), restored = createApi();
    expect(restored.importText(saved).ok).toBe(true);
    expect(generateParts(restored.getSnapshot().project).map((part) => part.id)).toEqual(
      generateParts(project).map((part) => part.id),
    );

    const change = updateDrawer(project, "corpus-1", added.drawerId, { height: 170 });
    expect(api.execute(change).ok).toBe(true);
    project = api.getSnapshot().project;
    expect(generateParts(project).find((part) => part.id.endsWith("/side-left"))?.height).toBe(170);
    expect(api.execute({ op: "undo", payload: {} }).ok).toBe(true);
    expect(api.execute({ op: "redo", payload: {} }).ok).toBe(true);
    expect(resolveProjectDrawers(api.getSnapshot().project, "corpus-1")[0].params.height).toBe(170);
  });

  it("supports a manual exact slide reference and rejects silent substitution", () => {
    const api = createApi(studioProject()),
      added = addDrawer(api.getSnapshot().project, "corpus-1");
    expect(api.execute(added.command).ok).toBe(true);
    let project = api.getSnapshot().project;
    const option = drawerSlideOptions().find((item) => item.manufacturer === "Blum" && item.sku === "560F5000B")!;
    expect(option.packageQuantity).toBe(1);
    const changed = updateDrawer(project, "corpus-1", added.drawerId, {
      wall: 18,
      slide: { mode: "manual", manufacturer: option.manufacturer, sku: option.sku, version: option.version },
    });
    expect(api.execute(changed).ok).toBe(true);
    project = api.getSnapshot().project;
    expect(resolveProjectDrawers(project, "corpus-1")[0].product).toMatchObject({ manufacturer: "Blum", sku: option.sku });
    const resolved = resolveProjectDrawers(project, "corpus-1")[0];
    expect(resolved.mounting?.fastener).toMatchObject({
      kind: "chipboard-screw",
      diameterMm: 4,
      lengthMm: 15,
      sourceOption: "A",
    });
    expect(resolved.mounting?.accessories).toEqual([{
      manufacturer: "Blum",
      sku: "T51.1700.04",
      label: "T51.1700.04",
      quantity: 2,
      handedness: "left-and-right",
      included: false,
      sourceId: "blum-2027-28-catalogue-p454",
    }]);
    const carcassSides = generateParts(project).filter((part) => part.role === "side-left" || part.role === "side-right"),
      leftSide = carcassSides.find((part) => part.role === "side-left")!,
      rightSide = carcassSides.find((part) => part.role === "side-right")!;
    expect(resolved.mounting?.marks).toHaveLength(12);
    expect(resolved.mounting?.marks.map((mark) => mark.distanceFromFrontMm)).toEqual([
      19, 37, 69, 243, 261, 284,
      19, 37, 69, 243, 261, 284,
    ]);
    expect(resolved.mounting?.marks.filter((mark) => mark.side === "left").every((mark) => mark.face === "B" && mark.partId === leftSide.id)).toBe(true);
    expect(resolved.mounting?.marks.filter((mark) => mark.side === "right").every((mark) => mark.face === "A" && mark.partId === rightSide.id)).toBe(true);
    expect(resolved.mounting?.limitations.join(" ")).toContain("nie podaje jej względem dna");
    expect(carcassSides).toHaveLength(2);
    expect(resolved.mounting?.marks.every((mark) => mark.uv[0] >= 0 && mark.uv[0] <= carcassSides[0].width && mark.uv[1] > 0 && mark.uv[1] < carcassSides[0].height)).toBe(true);
    const drawing = buildDrawerSheetDrawing(resolved, leftSide),
      svg = renderSheetSvg(drawing);
    expect(drawing.operations).toHaveLength(0);
    expect(drawing.mountingMarks).toHaveLength(6);
    expect(svg).toContain("Oznaczenia montażowe");
    expect(svg).toContain("bez otworów pilotujących");
    expect(svg.match(/class="mount"/g)).toHaveLength(18);
    const model = createModel(project);
    expect(model.root.getObjectByName(`${resolved.mounting!.marks[0].id}/head`)).toBeDefined();
    expect(model.root.getObjectByName(`${resolved.mounting!.marks.at(-1)!.id}/shaft`)).toBeDefined();
    expect(model.root.getObjectByName("corpus-1/hardware/drawer/d-1/lock-left")?.userData.sku).toBe("T51.1700.04");
    model.dispose();
    const unavailable = updateDrawer(project, "corpus-1", added.drawerId, {
      slide: { mode: "manual", manufacturer: "Other", sku: "UNKNOWN", version: 1 },
    });
    expect(api.preview(unavailable).ok).toBe(false);
    expect(resolveProjectDrawers(project, "corpus-1")[0].product.sku).toBe(option.sku);
  });

  it.each([["560F5000B", 455], ["560F5000T", 537]])("lists the %s rear hook bores without CNC coordinates", (sku, page) => {
    const api = createApi(studioProject());
    const added = addDrawer(api.getSnapshot().project, "corpus-1");
    expect(api.execute(added.command).ok).toBe(true);
    const change = updateDrawer(api.getSnapshot().project, "corpus-1", added.drawerId, {
      wall: 18,
      slide: { mode: "manual", manufacturer: "Blum", sku, version: 1 },
    });
    expect(api.execute(change).ok).toBe(true);
    const project = api.getSnapshot().project;
    const drawer = resolveProjectDrawers(project, "corpus-1")[0];
    const parts = generateParts(project).filter((part) => part.id.includes(`/drawer/${added.drawerId}/`));
    const back = parts.find((part) => part.role === "drawer-back")!;
    const drawing = buildDrawerSheetDrawing(drawer, back);
    expect(drawing.operations.map((operation) => operation.templateKey)).toEqual(["rear-hook-L", "rear-hook-P"]);
    for (const operation of drawing.operations) {
      expect(operation).toMatchObject({
        face: "B", kind: "blind", through: false,
        diameter: { state: "known", value: 6 }, depth: { state: "known", value: 10 },
        uv: { state: "unknown" }, entry: { state: "unknown" }, sources: [`blum-2026-pl-${page}`],
      });
    }
    expect(drawing.dimensions).toEqual([]);
    expect(drawing.machiningReady).toBe(false);
    expect(parts.filter((part) => part !== back).flatMap((part) => buildDrawerSheetDrawing(drawer, part).operations)).toEqual([]);
  });

  it("mounts GTV MODERN SLIDE PRO marks, included couplings, BOM and moving model in Studio", () => {
    const api = createApi(studioProject());
    expect(api.execute({ op: "update_params", payload: { id: "corpus-1", params: { width: 450 } } }).ok).toBe(true);
    const added = addDrawer(api.getSnapshot().project, "corpus-1");
    expect(api.execute(added.command).ok).toBe(true);
    let project = api.getSnapshot().project;
    const option = drawerSlideOptions().find((item) => item.manufacturer === "GTV" && item.sku === "PB-3D0SHX18-450-PRO");
    expect(option).toBeDefined();
    if (!option) throw new Error("GTV MODERN SLIDE PRO 450 not found in the drawer catalogue");
    const changed = updateDrawer(project, "corpus-1", added.drawerId, {
      wall: 18,
      slide: { mode: "manual", manufacturer: option.manufacturer, sku: option.sku, version: option.version },
    });
    expect(api.execute(changed).ok).toBe(true);
    project = api.getSnapshot().project;
    const resolved = resolveProjectDrawers(project, "corpus-1")[0];
    expect(resolved.product.sku).toBe(option.sku);
    expect(resolved.mounting?.sourceId).toBe("gtv-modern-slide-pro-tech-sheet-p2");
    expect(resolved.mounting?.marks).toHaveLength(8);
    expect(resolved.mounting?.marks.filter((mark) => mark.side === "left").map((mark) => mark.distanceFromFrontMm)).toEqual([37, 69, 197, 293]);
    expect(resolved.mounting?.marks.filter((mark) => mark.side === "right").map((mark) => mark.distanceFromFrontMm)).toEqual([37, 69, 197, 293]);
    expect(resolved.mounting?.fastener).toMatchObject({
      manufacturer: "MATRIX",
      sku: "GP3516SBO",
      diameterMm: 3.5,
      lengthMm: 16,
      sourceOption: "workshop",
    });
    expect(resolved.mounting?.accessories).toEqual([{
      manufacturer: "GTV",
      sku: null,
      label: "sprzęgła prowadnicy L/P",
      quantity: 2,
      handedness: "left-and-right",
      included: true,
      sourceId: "gtv-modern-slide-pro-tech-sheet-p1",
    }]);
    expect(resolved.limitations.some((limitation) => limitation.includes("wybór warsztatowy"))).toBe(true);
    expect(resolved.productionReady).toBe(false);

    const side = generateParts(project).find((part) => part.role === "side-left")!;
    const marks = resolved.mounting!.marks
      .filter((mark) => mark.partId === side.id)
      .map(({ id, hardwareId, face, uv, distanceFromFrontMm, fastenerLabel, sourceId }) => ({
        id, hardwareId, face, uv: [...uv] as [number, number], distanceFromFrontMm, fastenerLabel, sourceId,
      }));
    const svg = renderSheetSvg(buildSheetDrawing(side, [], identityFrame, marks));
    expect(svg).toContain("Oznaczenia montażowe");
    expect(svg.match(/class="mount"/g)).toHaveLength(12);

    const motionKey = `corpus-1/drawers/${added.drawerId}`;
    const model = createModel(project),
      fixedRunner = model.root.getObjectByName(`corpus-1/hardware/drawer/${added.drawerId}/runner-left-fixed`),
      coupling = model.root.getObjectByName(`corpus-1/hardware/drawer/${added.drawerId}/coupling-left`),
      firstScrew = model.root.getObjectByName(resolved.mounting!.marks[0].id + "/head");
    expect(fixedRunner).toBeDefined();
    expect(fixedRunner!.position.y).toBeCloseTo(resolved.params.floorY - 5, 5);
    expect(coupling?.userData).toMatchObject({ manufacturer: "GTV", included: true, approximate: true });
    expect(coupling!.position.y).toBeCloseTo(resolved.params.floorY - 3, 5);
    expect(firstScrew?.userData.hardwareKind).toBe("drawer-screw-schematic");
    const closedCouplingZ = coupling!.position.z;
    model.setAngles({ [motionKey]: 90 });
    expect(coupling!.position.z - closedCouplingZ).toBeCloseTo(resolved.fit.railLength, 5);
    model.dispose();

    const saved = api.serializeProject(), restored = createApi();
    expect(restored.importText(saved).ok).toBe(true);
    expect(resolveProjectDrawers(restored.getSnapshot().project, "corpus-1")[0].mounting?.marks.map((mark) => mark.id))
      .toEqual(resolved.mounting?.marks.map((mark) => mark.id));
    expect(api.execute({ op: "update_params", payload: { id: "corpus-1", params: { width: 800 } } }).ok).toBe(true);
    const wideProject = api.getSnapshot().project;
    const preview = resolveProjectDrawers(wideProject, "corpus-1")[0];
    expect(preview.product.sku).toBe(option.sku);
    expect(preview.fitIssue).toContain("751 mm przekracza NL450");
    expect(preview.mounting).toBeNull();
    expect(generateCutlist(wideProject).some((part) => part.role.startsWith("drawer-"))).toBe(false);
  });

  it("exposes Blum TANDEM 560F TIP-ON as an exact manual drawer option without changing auto selection", () => {
    const api = createApi(studioProject()),
      added = addDrawer(api.getSnapshot().project, "corpus-1"),
      option = drawerSlideOptions().find((item) => item.manufacturer === "Blum" && item.sku === "560F5000T");
    expect(api.execute(added.command).ok).toBe(true);
    const automaticSku = resolveProjectDrawers(api.getSnapshot().project, "corpus-1")[0].product.sku;
    expect(drawerSlideOptions().find((item) => item.sku === automaticSku)?.label).not.toContain("TIP-ON");
    expect(option).toBeDefined();
    if (!option) throw new Error("Blum TANDEM 560F TIP-ON 500 not found in the drawer catalogue");
    const changed = updateDrawer(api.getSnapshot().project, "corpus-1", added.drawerId, {
      wall: 18,
      slide: { mode: "manual", manufacturer: option.manufacturer, sku: option.sku, version: option.version },
    });
    expect(api.execute(changed).ok).toBe(true);
    const project = api.getSnapshot().project,
      resolved = resolveProjectDrawers(project, "corpus-1")[0];
    expect(resolved.product.sku).toBe("560F5000T");
    expect(resolved.mounting?.sourceId).toBe("blum-2027-28-catalogue-p477");
    expect(resolved.mounting?.marks).toHaveLength(12);
    expect(resolved.mounting?.fastener).toMatchObject({ diameterMm: 4, lengthMm: 15, sourceOption: "A" });
    expect(resolved.mounting?.accessories[0]).toMatchObject({
      manufacturer: "Blum",
      sku: "T51.1700.04",
      included: false,
      sourceId: "blum-2027-28-catalogue-p536",
    });
    expect(resolved.mounting?.limitations.some((limitation) => limitation.includes("pilot nie jest generowany"))).toBe(true);
    const panels = generateParts(project);
    const bottom = panels.find((part) => part.role === "drawer-bottom")!;
    const boxSide = panels.find((part) => part.role === "drawer-side-left")!;
    const front = panels.find((part) => part.role === "drawer-front")!;
    const cabinetSide = panels.find((part) => part.role === "side-left")!;
    expect(bottom.position[1] - boxSide.position[1]).toBe(12);
    expect(front.position[2] - (cabinetSide.position[2] + cabinetSide.width)).toBe(3.5);
    expect(resolved.limitations.some((limitation) => limitation.includes("Ø6"))).toBe(true);
    const model = createModel(project),
      coupling = model.root.getObjectByName(`corpus-1/hardware/drawer/${added.drawerId}/lock-left`);
    expect(coupling?.userData).toMatchObject({ manufacturer: "Blum", sku: "T51.1700.04", included: false, approximate: true });
    model.dispose();
    const restored = createApi();
    expect(restored.importText(api.serializeProject()).ok).toBe(true);
    expect(resolveProjectDrawers(restored.getSnapshot().project, "corpus-1")[0].product.sku).toBe("560F5000T");
  });

  it("integrates GTV MODERN BOX A/B/C into the shared drawer, cutlist, mounting drawings and live motion", () => {
    const api = createApi(studioProject()),
      added = addDrawer(api.getSnapshot().project, "corpus-1");
    expect(api.execute(added.command).ok).toBe(true);
    const selected = updateDrawer(api.getSnapshot().project, "corpus-1", added.drawerId, {
      construction: "gtv-modern-box@1",
      modernBox: { type: "A", nominalLength: 450 },
    });
    expect(api.execute(selected).ok).toBe(true);
    let project = api.getSnapshot().project;
    expect(resolveProjectDrawers(project, "corpus-1")[0].fitIssue).toContain("764 mm przekracza NL450");
    expect(generateCutlist(project).some((part) => part.role.startsWith("drawer-"))).toBe(false);
    const restoredPreview = createApi();
    expect(restoredPreview.importText(api.serializeProject()).ok).toBe(true);
    expect(resolveProjectDrawers(restoredPreview.getSnapshot().project, "corpus-1")[0].mounting).toBeNull();
    expect(api.execute({ op: "update_params", payload: { id: "corpus-1", params: { width: 450 } } }).ok).toBe(true);
    project = api.getSnapshot().project;
    const layout = project.schemaVersion === 3 ? project.layouts.find((item) => item.cabinetId === "corpus-1") : undefined;
    expect(layout?.layoutVersion).toBe(5);
    const resolvedA = resolveProjectDrawers(project, "corpus-1")[0];
    if (!resolvedA.system) throw new Error("Expected a resolved GTV MODERN BOX assembly");
    expect(resolvedA.product).toMatchObject({ manufacturer: "GTV", sku: "PB-D-KPL450A" });
    expect(resolvedA.system).toMatchObject({ sideHeight: 83, sideLength: 447, bottomWidth: 328, bottomLength: 426, backWidth: 317, backHeight: 84 });
    expect(resolvedA.fit.minimumDepth).toBe(455);
    expect(resolvedA.mounting?.marks).toHaveLength(4);
    expect(resolvedA.mounting?.marks.map((mark) => mark.distanceFromFrontMm)).toEqual([37, 261, 37, 261]);
    expect(resolvedA.mounting?.fastener).toMatchObject({ manufacturer: "MATRIX", sku: "GP3516SBO", diameterMm: 3.5, lengthMm: 16, sourceOption: "workshop" });
    expect(resolvedA.productionReady).toBe(false);

    const panelsA = generateParts(project).filter((part) => part.id.includes(`/drawer/${added.drawerId}/`));
    expect(panelsA.map((part) => part.role)).toEqual(["drawer-bottom", "drawer-back", "drawer-front"]);
    const bottomA = panelsA.find((part) => part.role === "drawer-bottom")!;
    const backA = panelsA.find((part) => part.role === "drawer-back")!;
    expect(bottomA.size).toEqual([328, 16, 426]);
    expect(backA.size).toEqual([317, 84, 16]);
    expect(backA.position[2]).toBe(resolvedA.z);
    expect(backA.position[2] + backA.thickness).toBe(bottomA.position[2]);
    const leftSide = generateParts(project).find((part) => part.role === "side-left")!;
    const marks = resolvedA.mounting!.marks
      .filter((mark) => mark.partId === leftSide.id)
      .map(({ id, hardwareId, face, uv, distanceFromFrontMm, fastenerLabel, sourceId }) => ({
        id, hardwareId, face, uv: [...uv] as [number, number], distanceFromFrontMm, fastenerLabel, sourceId,
      }));
    const svg = renderSheetSvg(buildSheetDrawing(leftSide, [], identityFrame, marks));
    expect(svg).toContain("Oznaczenia montażowe");
    expect(svg.match(/class="mount"/g)).toHaveLength(6);

    const model = createModel(project),
      metalSide = model.root.getObjectByName(`corpus-1/hardware/drawer/${added.drawerId}/modern-box-side-left`),
      motionKey = `corpus-1/drawers/${added.drawerId}`;
    expect(metalSide?.userData.hardwareKind).toBe("gtv-modern-box-side-schematic");
    model.setAngles({ [motionKey]: 0 });
    const closedZ = metalSide!.position.z;
    model.setAngles({ [motionKey]: 90 });
    expect(metalSide!.position.z - closedZ).toBeCloseTo(447, 5);
    model.dispose();

    const saved = api.serializeProject(), restored = createApi();
    expect(restored.importText(saved).ok).toBe(true);
    expect(generateParts(restored.getSnapshot().project).map((part) => part.id)).toEqual(generateParts(project).map((part) => part.id));
    expect(resolveProjectDrawers(restored.getSnapshot().project, "corpus-1")[0].system?.kitSku).toBe("PB-D-KPL450A");

    for (const [type, nominalLength, expectedHeight, expectedBack] of [
      ["B", 450, 146, 135],
      ["C", 450, 210, 199],
    ] as const) {
      const change = updateDrawer(project, "corpus-1", added.drawerId, { modernBox: { type, nominalLength } });
      expect(api.execute(change).ok).toBe(true);
      project = api.getSnapshot().project;
      const resolved = resolveProjectDrawers(project, "corpus-1")[0];
      expect(resolved.system?.sideHeight).toBe(expectedHeight);
      expect(resolved.system?.backHeight).toBe(expectedBack);
      expect(resolved.product.sku).toBe(`PB-D-KPL${nominalLength}${type}`);
    }
    expect(api.execute({ op: "undo", payload: {} }).ok).toBe(true);
    expect(resolveProjectDrawers(api.getSnapshot().project, "corpus-1")[0].system?.type).toBe("B");
    expect(api.execute({ op: "redo", payload: {} }).ok).toBe(true);
    expect(resolveProjectDrawers(api.getSnapshot().project, "corpus-1")[0].system?.type).toBe("C");
  });
});
