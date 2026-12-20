import {examples,prepareExample} from "../src/audit-preview/examples";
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
  it.each([
    [{ pushToOpen: true }, "560F5000T", "560F4500T"],
    [{ runnerFamily: "gtv-soft-move@1" as const }, "PB-2IN1-3D0SHX18-500-PRO", "PB-2IN1-3D0SHX18-450-PRO"],
    [
      {
        construction: "blum-legrabox@1" as const,
        legrabox: { type: "M" as const, nominalLength: 450 },
        autoLength: true,
      },
      "770M5002S",
      "770M4502S",
    ],
  ] as const)(
    "keeps the automatic runner intent %j across resizing, undo and import",
    (patch, long, short) => {
      const api = createApi(studioProject());
      const snapshot = () => api.getSnapshot().project;
      const id = "corpus-1",
        added = addDrawer(snapshot(), id);
      expect(api.execute(added.command).ok).toBe(true);
      expect(api.execute(updateDrawer(snapshot(), id, added.drawerId, patch)).ok).toBe(true);
      const resolved = () => resolveProjectDrawers(snapshot(), id)[0];
      const parts = () => generateParts(snapshot()).filter((p) => p.id.includes("/drawer/"));
      const initial = parts();
      expect(resolved().product.sku).toBe(long);
      expect(api.execute({ op: "update_params", payload: { id, params: { depth: 490 } } }).ok).toBe(true);
      expect(resolved().product.sku).toBe(short);
      expect(parts().map((p) => p.id)).toEqual(initial.map((p) => p.id));
      const bottom = (items: typeof initial) => items.find((p) => p.role === "drawer-bottom")!;
      expect(bottom(parts()).size[2]).toBeCloseTo(bottom(initial).size[2] - 50);
      expect(api.execute({ op: "undo", payload: {} }).ok).toBe(true);
      expect(resolved().product.sku).toBe(long);
      expect(api.execute({ op: "redo", payload: {} }).ok).toBe(true);
      const restored = createApi();
      expect(restored.importText(api.serializeProject()).ok).toBe(true);
      expect(resolveProjectDrawers(restored.getSnapshot().project, id)[0].product.sku).toBe(short);
      expect(generateCutlist(restored.getSnapshot().project)).toEqual(generateCutlist(snapshot()));
    },
  );

  it("drops the Soft Move family on a deliberate switch to a metal box and restores it on undo", () => {
    const api = createApi(studioProject()), id = "corpus-1";
    const snapshot = () => api.getSnapshot().project;
    const added = addDrawer(snapshot(), id);
    expect(api.execute(added.command).ok).toBe(true);
    expect(api.execute(updateDrawer(snapshot(), id, added.drawerId, {runnerFamily:"gtv-soft-move@1"})).ok).toBe(true);
    expect(api.execute(updateDrawer(snapshot(), id, added.drawerId, {
      construction:"blum-legrabox@1", autoLength: true, legrabox: {type:"M", nominalLength:450},
    })).ok).toBe(true);
    expect(resolveProjectDrawers(snapshot(),id)[0].product.sku).toBe("770M5002S");
    expect(api.execute({op:"undo", payload:{}}).ok).toBe(true);
    expect(resolveProjectDrawers(snapshot(),id)[0].softMove).not.toBeNull();
  });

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
    expect(drawer.fitIssue).toBeNull();
    expect(drawer.product.manufacturer).toBe("Blum");
    expect(drawer.product.sku).toBe("560F5000B");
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
    expect(parts.every((part) => part.frontMotion?.assemblyId === `corpus-1/drawers/${added.drawerId}`)).toBe(
      true,
    );

    const motionKey = `corpus-1/drawers/${added.drawerId}`;
    const model = createModel(project),
      fixedRunner = model.root.getObjectByName(`corpus-1/hardware/drawer/${added.drawerId}/runner-left-fixed`),
      movingRunner = model.root.getObjectByName(
        `corpus-1/hardware/drawer/${added.drawerId}/runner-left-moving`,
      );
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

    const saved = api.serializeProject(),
      restored = createApi();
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
    const option = drawerSlideOptions().find(
      (item) => item.manufacturer === "Blum" && item.sku === "560F5000B",
    )!;
    expect(option.packageQuantity).toBe(1);
    const changed = updateDrawer(project, "corpus-1", added.drawerId, {
      wall: 18,
      slide: { mode: "manual", manufacturer: option.manufacturer, sku: option.sku, version: option.version },
    });
    expect(api.execute(changed).ok).toBe(true);
    project = api.getSnapshot().project;
    expect(resolveProjectDrawers(project, "corpus-1")[0].product).toMatchObject({
      manufacturer: "Blum",
      sku: option.sku,
    });
    const resolved = resolveProjectDrawers(project, "corpus-1")[0];
    expect(resolved.mounting?.fastener).toMatchObject({
      kind: "chipboard-screw",
      diameterMm: 4,
      lengthMm: 15,
      sourceOption: "A",
    });
    expect(resolved.mounting?.accessories).toEqual([
      {
        manufacturer: "Blum",
        sku: "T51.1700.04",
        label: "T51.1700.04",
        quantity: 2,
        handedness: "left-and-right",
        included: false,
        sourceId: "blum-2027-28-catalogue-p454",
      },
    ]);
    const carcassSides = generateParts(project).filter(
        (part) => part.role === "side-left" || part.role === "side-right",
      ),
      leftSide = carcassSides.find((part) => part.role === "side-left")!,
      rightSide = carcassSides.find((part) => part.role === "side-right")!;
    expect(resolved.mounting?.marks).toHaveLength(12);
    expect(resolved.mounting?.marks.map((mark) => mark.distanceFromFrontMm)).toEqual([
      19, 37, 69, 243, 261, 284, 19, 37, 69, 243, 261, 284,
    ]);
    expect(
      resolved.mounting?.marks
        .filter((mark) => mark.side === "left")
        .every((mark) => mark.face === "B" && mark.partId === leftSide.id),
    ).toBe(true);
    expect(
      resolved.mounting?.marks
        .filter((mark) => mark.side === "right")
        .every((mark) => mark.face === "A" && mark.partId === rightSide.id),
    ).toBe(true);
    expect(resolved.mounting?.verticalDatum).toBe("opening-base");
    expect(resolved.mounting!.marks[0].uv[1]).toBe(resolved.params.floorY + 37);
    expect(carcassSides).toHaveLength(2);
    expect(
      resolved.mounting?.marks.every(
        (mark) =>
          mark.uv[0] >= 0 &&
          mark.uv[0] <= carcassSides[0].width &&
          mark.uv[1] > 0 &&
          mark.uv[1] < carcassSides[0].height,
      ),
    ).toBe(true);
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
    expect(model.root.getObjectByName("corpus-1/hardware/drawer/d-1/lock-left")?.userData.sku).toBe(
      "T51.1700.04",
    );
    model.dispose();
    const unavailable = updateDrawer(project, "corpus-1", added.drawerId, {
      slide: { mode: "manual", manufacturer: "Other", sku: "UNKNOWN", version: 1 },
    });
    expect(api.preview(unavailable).ok).toBe(false);
    expect(resolveProjectDrawers(project, "corpus-1")[0].product.sku).toBe(option.sku);
  });

  it.each([
    ["560F5000B", 455],
    ["560F5000T", 537],
  ])("keeps the legacy %s rear hook bores without CNC coordinates", (sku, page) => {
    const api = createApi(studioProject());
    const added = addDrawer(api.getSnapshot().project, "corpus-1");
    expect(api.execute(added.command).ok).toBe(true);
    const change = updateDrawer(api.getSnapshot().project, "corpus-1", added.drawerId, {
      wall: 18,
      woodenProfile: undefined,
      slide: { mode: "manual", manufacturer: "Blum", sku, version: 1 },
    });
    expect(api.execute(change).ok).toBe(true);
    const project = api.getSnapshot().project;
    const drawer = resolveProjectDrawers(project, "corpus-1")[0];
    const parts = generateParts(project).filter((part) => part.id.includes(`/drawer/${added.drawerId}/`));
    const back = parts.find((part) => part.role === "drawer-back")!;
    const drawing = buildDrawerSheetDrawing(drawer, back);
    expect(drawing.operations.map((operation) => operation.templateKey)).toEqual([
      "rear-hook-L",
      "rear-hook-P",
    ]);
    for (const operation of drawing.operations) {
      expect(operation).toMatchObject({
        face: "B",
        kind: "blind",
        through: false,
        diameter: { state: "known", value: 6 },
        depth: { state: "known", value: 10 },
        uv: { state: "unknown" },
        entry: { state: "unknown" },
        sources: [`blum-2026-pl-${page}`],
      });
    }
    expect(drawing.dimensions).toEqual([]);
    expect(drawing.machiningReady).toBe(false);
    expect(
      parts.filter((part) => part !== back).flatMap((part) => buildDrawerSheetDrawing(drawer, part).operations),
    ).toEqual([]);
  });

  it("mounts GTV MODERN SLIDE PRO marks, included couplings, BOM and moving model in Studio", () => {
    const api = createApi(studioProject());
    expect(api.execute({ op: "update_params", payload: { id: "corpus-1", params: { width: 450 } } }).ok).toBe(
      true,
    );
    const added = addDrawer(api.getSnapshot().project, "corpus-1");
    expect(api.execute(added.command).ok).toBe(true);
    let project = api.getSnapshot().project;
    const option = drawerSlideOptions().find(
      (item) => item.manufacturer === "GTV" && item.sku === "PB-3D0SHX18-450-PRO",
    );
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
    expect(
      resolved.mounting?.marks.filter((mark) => mark.side === "left").map((mark) => mark.distanceFromFrontMm),
    ).toEqual([37, 69, 197, 293]);
    expect(
      resolved.mounting?.marks.filter((mark) => mark.side === "right").map((mark) => mark.distanceFromFrontMm),
    ).toEqual([37, 69, 197, 293]);
    expect(resolved.mounting?.fastener).toMatchObject({
      manufacturer: "MATRIX",
      sku: "GP3516SBO",
      diameterMm: 3.5,
      lengthMm: 16,
      sourceOption: "workshop",
    });
    expect(resolved.mounting?.accessories).toEqual([
      {
        manufacturer: "GTV",
        sku: null,
        label: "sprzęgła prowadnicy L/P",
        quantity: 2,
        handedness: "left-and-right",
        included: true,
        sourceId: "gtv-modern-slide-pro-tech-sheet-p1",
      },
    ]);
    expect(resolved.limitations.some((limitation) => limitation.includes("wybór warsztatowy"))).toBe(true);
    expect(resolved.productionReady).toBe(false);

    const side = generateParts(project).find((part) => part.role === "side-left")!;
    const marks = resolved
      .mounting!.marks.filter((mark) => mark.partId === side.id)
      .map(({ id, hardwareId, face, uv, distanceFromFrontMm, fastenerLabel, sourceId }) => ({
        id,
        hardwareId,
        face,
        uv: [...uv] as [number, number],
        distanceFromFrontMm,
        fastenerLabel,
        sourceId,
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
    expect(fixedRunner!.position.y - fixedRunner!.scale.y / 2).toBeGreaterThanOrEqual(resolved.params.floorY);
    expect(coupling?.userData).toMatchObject({ manufacturer: "GTV", included: true, approximate: true });
    expect(coupling!.position.y + coupling!.scale.y / 2).toBeCloseTo(resolved.params.floorY + 27.5, 5);
    expect(firstScrew?.userData.hardwareKind).toBe("drawer-screw-schematic");
    const closedCouplingZ = coupling!.position.z;
    model.setAngles({ [motionKey]: 90 });
    expect(coupling!.position.z - closedCouplingZ).toBeCloseTo(resolved.fit.railLength, 5);
    model.dispose();

    const saved = api.serializeProject(),
      restored = createApi();
    expect(restored.importText(saved).ok).toBe(true);
    expect(
      resolveProjectDrawers(restored.getSnapshot().project, "corpus-1")[0].mounting?.marks.map(
        (mark) => mark.id,
      ),
    ).toEqual(resolved.mounting?.marks.map((mark) => mark.id));
    expect(api.execute({ op: "update_params", payload: { id: "corpus-1", params: { width: 800 } } }).ok).toBe(
      true,
    );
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
    expect(
      resolved.mounting?.limitations.some((limitation) => limitation.includes("pilot nie jest generowany")),
    ).toBe(true);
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
    expect(coupling?.userData).toMatchObject({
      manufacturer: "Blum",
      sku: "T51.1700.04",
      included: false,
      approximate: true,
    });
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
    expect(api.execute({ op: "update_params", payload: { id: "corpus-1", params: { width: 450 } } }).ok).toBe(
      true,
    );
    project = api.getSnapshot().project;
    const layout =
      project.schemaVersion === 3 ? project.layouts.find((item) => item.cabinetId === "corpus-1") : undefined;
    expect(layout?.layoutVersion).toBe(5);
    const resolvedA = resolveProjectDrawers(project, "corpus-1")[0];
    if (!resolvedA.system) throw new Error("Expected a resolved GTV MODERN BOX assembly");
    expect(resolvedA.product).toMatchObject({ manufacturer: "GTV", sku: "PB-D-KPL450A" });
    expect(resolvedA.system).toMatchObject({
      sideHeight: 83,
      sideLength: 447,
      bottomWidth: 328,
      bottomLength: 426,
      backWidth: 317,
      backHeight: 84,
    });
    expect(resolvedA.fit.minimumDepth).toBe(455);
    expect(resolvedA.mounting?.marks).toHaveLength(4);
    expect(resolvedA.mounting?.marks.map((mark) => mark.distanceFromFrontMm)).toEqual([37, 261, 37, 261]);
    expect(resolvedA.mounting?.fastener).toMatchObject({
      manufacturer: "MATRIX",
      sku: "GP3516SBO",
      diameterMm: 3.5,
      lengthMm: 16,
      sourceOption: "workshop",
    });
    expect(resolvedA.system.frontMarks).toHaveLength(4);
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
    const marks = resolvedA
      .mounting!.marks.filter((mark) => mark.partId === leftSide.id)
      .map(({ id, hardwareId, face, uv, distanceFromFrontMm, fastenerLabel, sourceId }) => ({
        id,
        hardwareId,
        face,
        uv: [...uv] as [number, number],
        distanceFromFrontMm,
        fastenerLabel,
        sourceId,
      }));
    const svg = renderSheetSvg(buildSheetDrawing(leftSide, [], identityFrame, marks));
    expect(svg).toContain("Oznaczenia montażowe");
    expect(svg.match(/class="mount"/g)).toHaveLength(6);
    const frontA = panelsA.find((part) => part.role === "drawer-front")!,
      frontMarksA = resolvedA.system.frontMarks.map(
        ({ id, hardwareId, face, uv, sourceId, diameterMm, depthMm }) => ({
          id,
          hardwareId,
          face,
          uv: [...uv] as [number, number],
          sourceId,
          fastenerLabel: `Otwór zaczepu frontu Ø${diameterMm} × ${depthMm} mm; pozioma pozycja warsztatowa`,
        }),
      ),
      frontSvgA = renderSheetSvg(buildSheetDrawing(frontA, [], identityFrame, frontMarksA));
    expect(frontSvgA).toContain("Otwór zaczepu frontu Ø2 × 12 mm");
    expect(frontSvgA.match(/class="mount"/g)).toHaveLength(12);

    const model = createModel(project),
      metalSide = model.root.getObjectByName(`corpus-1/hardware/drawer/${added.drawerId}/modern-box-side-left`),
      motionKey = `corpus-1/drawers/${added.drawerId}`;
    expect(metalSide?.userData.hardwareKind).toBe("gtv-modern-box-side-schematic");
    model.setAngles({ [motionKey]: 0 });
    const closedZ = metalSide!.position.z;
    model.setAngles({ [motionKey]: 90 });
    expect(metalSide!.position.z - closedZ).toBeCloseTo(447, 5);
    model.dispose();

    const saved = api.serializeProject(),
      restored = createApi();
    expect(restored.importText(saved).ok).toBe(true);
    expect(generateParts(restored.getSnapshot().project).map((part) => part.id)).toEqual(
      generateParts(project).map((part) => part.id),
    );
    expect(resolveProjectDrawers(restored.getSnapshot().project, "corpus-1")[0].system?.kitSku).toBe(
      "PB-D-KPL450A",
    );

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

  it("connects existing GTV AXIS PRO panel calculations to shared Drawer A-D", () => {
    const initial = studioProject(),
      cabinet = initial.objects[0];
    if (cabinet.type !== "cabinet.basic") throw new Error("Expected a cabinet fixture");
    initial.objects[0] = { ...cabinet, params: { ...cabinet.params, width: 600, depth: 650 } };
    const api = createApi(initial),
      added = addDrawer(api.getSnapshot().project, "corpus-1");
    expect(api.execute(added.command).ok).toBe(true);
    const selected = updateDrawer(api.getSnapshot().project, "corpus-1", added.drawerId, {
      construction: "gtv-axis-pro@1",
      axisPro: { type: "A", nominalLength: 600 },
    });
    expect(api.execute(selected).ok).toBe(true);
    let project = api.getSnapshot().project,
      resolved = resolveProjectDrawers(project, "corpus-1")[0];
    if (!resolved.system || resolved.system.family !== "GTV AXIS PRO")
      throw new Error("Expected a resolved GTV AXIS PRO set");
    expect(resolved.product.sku).toBe("PB-AXISPRO-KPL600A");
    expect(resolved.system).toMatchObject({
      sideHeight: 86,
      sideLength: 593,
      sideThickness: 14,
      bottomWidth: 489,
      bottomLength: 576,
      backWidth: 477,
      backHeight: 84,
      includedFastenersA: 4,
      includedFastenersB: 18,
    });
    expect(resolved.fit).toMatchObject({ nominalLength: 600, minimumDepth: 610, minimumOpening: 115 });
    expect(resolved.mounting?.marks.map((m) => m.distanceFromFrontMm)).toEqual([37, 261, 389, 37, 261, 389]);
    expect(resolved.mounting?.fastener).toMatchObject({
      manufacturer: "MATRIX",
      sku: "GP3516SBO",
      diameterMm: 3.5,
      lengthMm: 16,
      sourceOption: "workshop",
    });
    expect(resolved.system.frontMarks).toHaveLength(4);
    const panels = generateParts(project).filter((part) => part.id.includes(`/drawer/${added.drawerId}/`));
    expect(panels.map((part) => part.role)).toEqual(["drawer-bottom", "drawer-back", "drawer-front"]);
    expect(panels.find((part) => part.role === "drawer-bottom")?.size).toEqual([489, 16, 576]);
    expect(panels.find((part) => part.role === "drawer-back")?.size).toEqual([477, 84, 16]);
    const front = panels.find((part) => part.role === "drawer-front")!,
      frontMarks = resolved.system.frontMarks.map(
        ({ id, hardwareId, face, uv, sourceId, diameterMm, depthMm }) => ({
          id,
          hardwareId,
          face,
          uv: [...uv] as [number, number],
          sourceId,
          fastenerLabel: `Otwór zaczepu frontu Ø${diameterMm} × ${depthMm} mm; pozioma pozycja warsztatowa`,
        }),
      ),
      frontSvg = renderSheetSvg(buildSheetDrawing(front, [], identityFrame, frontMarks));
    expect(frontSvg).toContain("Otwór zaczepu frontu Ø2 × 12 mm");
    expect(frontSvg.match(/class="mount"/g)).toHaveLength(12);
    const model = createModel(project),
      side = model.root.getObjectByName(`corpus-1/hardware/drawer/${added.drawerId}/axis-pro-side-left`),
      frontClip = model.root.getObjectByName(`corpus-1/hardware/drawer/${added.drawerId}/front-clip-left`),
      motionKey = `corpus-1/drawers/${added.drawerId}`;
    expect(side?.userData.hardwareKind).toBe("gtv-axis-pro-side-schematic");
    expect(frontClip?.userData.hardwareKind).toBe("drawer-front-clip-schematic");
    model.setAngles({ [motionKey]: 0 });
    const closedZ = side!.position.z;
    model.setAngles({ [motionKey]: 90 });
    expect(side!.position.z - closedZ).toBeCloseTo(593, 5);
    model.dispose();

    for (const [type, sideHeight, backHeight, screwA] of [
      ["B", 120, 116, 4],
      ["C", 168, 167, 8],
      ["D", 200, 199, 8],
    ] as const) {
      const change = updateDrawer(project, "corpus-1", added.drawerId, {
        axisPro: { type, nominalLength: 600 },
        ...(type === "C" || type === "D" ? { frontHeight: 192 } : {}),
      });
      expect(api.execute(change).ok).toBe(true);
      project = api.getSnapshot().project;
      resolved = resolveProjectDrawers(project, "corpus-1")[0];
      if (!resolved.system || resolved.system.family !== "GTV AXIS PRO")
        throw new Error("Expected a resolved GTV AXIS PRO set");
      expect(resolved.system).toMatchObject({
        sideHeight,
        backHeight,
        includedFastenersA: screwA,
        includedFastenersB: 18,
      });
      expect(resolved.system.frontMarks).toHaveLength(type === "C" || type === "D" ? 8 : 4);
      expect(resolved.product.sku).toBe(`PB-AXISPRO-KPL600${type}`);
    }
    const incompatible = updateDrawer(project, "corpus-1", added.drawerId, {
      axisPro: { type: "D", nominalLength: 500 },
    });
    expect(api.preview(incompatible).ok).toBe(false);
  });
  it("connects Blum LEGRABOX N-F to shared Drawer, front fasteners, BOM and live 3D", () => {
    const initial = studioProject(),
      cabinet = initial.objects[0];
    if (cabinet.type !== "cabinet.basic") throw new Error("Expected a cabinet fixture");
    initial.objects[0] = { ...cabinet, params: { ...cabinet.params, width: 600, depth: 650 } };
    const api = createApi(initial),
      added = addDrawer(api.getSnapshot().project, "corpus-1");
    expect(api.execute(added.command).ok).toBe(true);
    const select = updateDrawer(api.getSnapshot().project, "corpus-1", added.drawerId, {
      construction: "blum-legrabox@1",
      legrabox: { type: "N", nominalLength: 450 },
      frontHeight: 257,
    });
    expect(api.execute(select).ok).toBe(true);
    let project = api.getSnapshot().project;
    const resolved = resolveProjectDrawers(project, "corpus-1")[0];
    if (!resolved.system || resolved.system.family !== "Blum LEGRABOX")
      throw new Error("Expected a resolved Blum LEGRABOX set");
    expect(resolved.product.sku).toBe("770N4502S");
    expect(resolved.system).toMatchObject({
      type: "N",
      nominalLength: 450,
      capacityKg: 40,
      sideHeight: 66.5,
      sideLength: 450,
      sideThickness: 12.8,
      bottomWidth: 529,
      bottomLength: 440,
      backWidth: 526,
      backHeight: 39,
      frontFastener: "Blum 609.1500 Ø3,5×15 mm",
    });
    expect(resolved.fit).toMatchObject({ railLength: 450, minimumDepth: 453, minimumOpening: 80 });
    expect(resolved.mounting?.fastener).toMatchObject({ diameterMm: 4, lengthMm: 15, sourceOption: "A" });
    expect(resolved.mounting?.marks.map((m) => m.distanceFromFrontMm)).toEqual([
      19, 37, 69, 243, 261, 293, 19, 37, 69, 243, 261, 293,
    ]);
    expect(resolved.system.frontMarks).toHaveLength(4);
    expect(resolved.system.components.map(({ sku }) => sku)).toEqual([
      "770N4502S",
      "750.4501S",
      "ZB7N000S",
      "ZF7N7002",
    ]);
    const parts = generateParts(project).filter((part) => part.id.includes(`/drawer/${added.drawerId}/`));
    expect(parts.map((part) => part.role)).toEqual(["drawer-bottom", "drawer-back", "drawer-front"]);
    expect(parts.find((part) => part.role === "drawer-bottom")?.size).toEqual([529, 16, 440]);
    const drawingPart = parts.find((part) => part.role === "drawer-front")!,
      drawingMarks = resolved.system.frontMarks.map(
        ({ id, hardwareId, face, uv, sourceId, fastenerLabel }) => ({
          id,
          hardwareId,
          face,
          uv: [...uv] as [number, number],
          sourceId,
          fastenerLabel,
        }),
      ),
      frontSvg = renderSheetSvg(buildSheetDrawing(drawingPart, [], identityFrame, drawingMarks));
    expect(frontSvg).toContain("Blum 609.1500 Ø3,5 × 15 mm");
    const model = createModel(project),
      side = model.root.getObjectByName(`corpus-1/hardware/drawer/${added.drawerId}/legrabox-side-left`),
      moving = model.root.getObjectByName(`corpus-1/hardware/drawer/${added.drawerId}/runner-left-moving`),
      motionKey = `corpus-1/drawers/${added.drawerId}`;
    expect(side?.userData.hardwareKind).toBe("blum-legrabox-side-schematic");
    model.setAngles({ [motionKey]: 0 });
    const closedZ = side!.position.z;
    model.setAngles({ [motionKey]: 90 });
    expect(side!.position.z - closedZ).toBeCloseTo(450, 5);
    expect(moving).toBeDefined();
    model.dispose();

    const saved = api.serializeProject(),
      restored = createApi();
    expect(restored.importText(saved).ok).toBe(true);
    project = restored.getSnapshot().project;
    const roundtrip = resolveProjectDrawers(project, "corpus-1")[0];
    expect(roundtrip.product.sku).toBe("770N4502S");
    expect(generateParts(project).map((part) => part.id)).toEqual(
      generateParts(api.getSnapshot().project).map((part) => part.id),
    );

    const typeExpectations = [
      ["M", 90.5, 63, 106],
      ["K", 128.5, 101, 144],
      ["C", 177, 148, 193],
      ["F", 241, 212, 257],
    ] as const;
    for (const [type, sideHeight, backHeight, minHeight] of typeExpectations) {
      const change = updateDrawer(project, "corpus-1", added.drawerId, {
        legrabox: { type, nominalLength: 450 },
        frontHeight: minHeight,
      });
      expect(api.execute(change).ok).toBe(true);
      project = api.getSnapshot().project;
      const selection = resolveProjectDrawers(project, "corpus-1")[0];
      if (!selection.system || selection.system.family !== "Blum LEGRABOX")
        throw new Error("Expected the Blum LEGRABOX drawer family");
      expect(selection.system).toMatchObject({ type, sideHeight, backHeight, minHeight });
      expect(selection.product.sku).toBe(`770${type}4502S`);
    }
    const unsupported = updateDrawer(project, "corpus-1", added.drawerId, {
      legrabox: { type: "N", nominalLength: 300 },
    });
    expect(api.preview(unsupported).ok).toBe(false);
  });

  it.each([
    ["N", 69, 82.5, "378N4502SA", "Z30N000S.04", [32.5, 64.5], [47, 31]],
    ["M", 84, 98.5, "378M4502SA", "Z30M000S.04", [47.5, 79.5], [64, 32]],
    ["K", 116, 130.5, "378K4502SA", "Z30K000S", [47.5, 79.5, 111.5], [94, 62, 30]],
    ["C", 167, 192, "378M4502SA", "Z30C000S", [47.5, 79.5], [128, 96, 64, 32]],
    ["D", 199, 224, "378M4502SA", "Z30D000SL", [47.5, 79.5], [191, 159, 95, 63, 31]],
  ] as const)(
    "builds antaro %s from one intent, including the paired holes and the back datum",
    (type, h, min, side, holder, frontRows, backRows) => {
      const api = createApi(studioProject());
      expect(api.execute({ op: "update_params", payload: { id: "corpus-1", params: { width: 500 } } }).ok).toBe(
        true,
      );
      const add = addDrawer(api.getSnapshot().project, "corpus-1");
      expect(api.execute(add.command).ok).toBe(true);
      const patch = updateDrawer(api.getSnapshot().project, "corpus-1", add.drawerId, {
        construction: "blum-tandembox@1",
        tandembox: { type, nominalLength: 450 },
        frontHeight: 250,
      });
      expect(api.execute(patch).ok).toBe(true);
      const project = api.getSnapshot().project;
      const d = resolveProjectDrawers(project, "corpus-1")[0];
      const s = d.system!;
      expect(s.components.map((x) => x.sku)).toEqual([
        side,
        "578.4501M",
        holder,
        "ZSF.35A2",
        ...(type === "C" || type === "D" ? ["ZRG.387RSIC"] : []),
      ]);
      expect(s.minimumOpening).toBe(min);
      expect(s.frontMarks.filter((_, i) => !(i % 2)).map((m) => m.uv[1])).toEqual(frontRows);
      expect(s.backMarks.filter((_, i) => !(i % 2)).map((m) => m.uv[1])).toEqual(backRows);
      const parts = generateParts(project);
      const panel = (name: string) => parts.find((p) => p.role === "drawer-" + name)!;
      expect(panel("bottom").size).toEqual([389, 16, 426]);
      expect(panel("back").size).toEqual([377, h, 16]);
      expect(panel("back").position[2] + 16).toBe(panel("bottom").position[2]);
      const front = buildDrawerSheetDrawing(d, panel("front"));
      expect(front.mountingMarks!.every((m) => m.face === "B")).toBe(true);
      expect(front.mountingMarks![0].uv).toEqual([12.5, frontRows[0]]);
      expect(front.operations).toHaveLength(type === "C" || type === "D" ? 2 : 0);
      for (const op of front.operations)
        expect(op).toMatchObject({
          kind: "blind",
          face: "B",
          diameter: { value: 10 },
          depth: { value: 12 },
          direction: { value: [0, 0, 1] },
        });
      const left = parts.find((p) => p.role === "side-left")!;
      expect(buildDrawerSheetDrawing(d, left).mountingMarks!.map((m) => m.distanceFromFrontMm)).toEqual([
        37, 165, 261,
      ]);
      const model = createModel(project);
      const rail = model.root.getObjectByName("corpus-1/hardware/drawer/d-1/gallery-left");
      expect(!!rail).toBe(type === "C" || type === "D");
      model.dispose();
    },
  );

  it("uses physical rear faces, side recesses and a continuous travel envelope after system changes", () => {
    const api = createApi(studioProject());
    expect(
      api.execute({ op: "update_params", payload: { id: "corpus-1", params: { width: 450, depth: 550 } } }).ok,
    ).toBe(true);
    const project = () => api.getSnapshot().project;
    const add = addDrawer(project(), "corpus-1");
    expect(api.execute(add.command).ok).toBe(true);
    const update = (patch: Parameters<typeof updateDrawer>[3]) =>
      api.execute(updateDrawer(project(), "corpus-1", add.drawerId, patch));
    const current = () => resolveProjectDrawers(project(), "corpus-1")[0];
    const part = (role: string) => generateParts(project()).find((p) => p.role === role)!;
    expect(
      update({ construction: "blum-legrabox@1", legrabox: { type: "F", nominalLength: 450 }, frontHeight: 257 })
        .ok,
    ).toBe(true);
    const base = part("drawer-bottom"),
      rear = part("drawer-back");
    expect(base.position[1] + 16).toBe(rear.position[1]);
    expect(base.position[2] + base.size[2]).toBeLessThanOrEqual(part("drawer-front").position[2]);
    const dto = buildDrawerSheetDrawing(current(), base);
    expect(dto.operations.map((o) => (o.uv.state === "known" ? o.uv.value : undefined))).toEqual([
      [0, 0],
      [341, 0],
    ]);
    expect(renderSheetSvg(dto)).toContain("Wybranie 38 × 440");
    expect(
      current()
        .system?.frontMarks.filter((_, i) => !(i % 2))
        .map((m) => m.uv),
    ).toEqual([51, 83, 179, 211, 243].map((v) => [11, v]));
    expect(
      update({ construction: "gtv-axis-pro@1", axisPro: { type: "C", nominalLength: 450 }, pushToOpen: true })
        .ok,
    ).toBe(true);
    const axis = current();
    expect(axis.product.sku).toBe("PB-AXISPRO-P2O-KPL450C");
    expect(axis.system?.components[0]).toMatchObject({ cutLength: 287 });
    expect(axis.system?.backMarks.filter((_, i) => !(i % 2)).map((m) => m.uv)).toEqual([
      [9.5, 148],
      [9.5, 84],
      [9.5, 20],
    ]);
    expect(buildDrawerSheetDrawing(axis, part("drawer-bottom")).operations).toEqual([]);
    const front = part("drawer-front"),
      drawing = buildDrawerSheetDrawing(axis, front);
    expect(drawing.operations).toHaveLength(8);
    expect(drawing.operations[0]).toMatchObject({
      kind: "pilot",
      face: "B",
      uv: { value: [12.5, 47.5] },
      diameter: { value: 2 },
      depth: { value: 12 },
      entry: { value: [33.5, 68.5, front.position[2]] },
    });
    expect(
      update({
        construction: "gtv-modern-box@1",
        modernBox: { type: "A", nominalLength: 450 },
        pushToOpen: true,
      }).ok,
    ).toBe(true);
    expect(current().product.sku).toBe("PB-D-P2O450A");
    expect(current().system?.components).toHaveLength(0);
    expect(update({ modernBox: { type: "B", nominalLength: 450 } }).ok).toBe(false);
    expect(current().product.sku).toBe("PB-D-P2O450A");
    expect(
      update({
        construction: "blum-tandembox@1",
        tandembox: { type: "D", nominalLength: 450 },
        pushToOpen: true,
        loadedWeight: 24,
      }).ok,
    ).toBe(true);
    expect(current().system?.components.map((c) => c.sku)).toContain("T60B3530");
    expect(current().system?.minimumOpening).toBe(227);
    expect(
      update({
        construction: "blum-legrabox@1",
        legrabox: { type: "M", nominalLength: 270 },
        pushToOpen: true,
        loadedWeight: 21,
      }).ok,
    ).toBe(false);
    expect(
      update({
        construction: "blum-legrabox@1",
        legrabox: { type: "M", nominalLength: 270 },
        pushToOpen: true,
        loadedWeight: 9,
      }).ok,
    ).toBe(true);
    expect(current().system?.components.map((c) => c.sku)).toContain("T60L7040");
    const roundtrip = createApi();
    expect(roundtrip.importText(api.serializeProject()).ok).toBe(true);
    expect(resolveProjectDrawers(roundtrip.getSnapshot().project, "corpus-1")[0]).toEqual(current());
  });
  it("detects overlapping boxes even with non-overlapping fronts and draws both sets on the same side", () => {
    const api = createApi(studioProject());
    const project = () => api.getSnapshot().project;
    const a = addDrawer(project(), "corpus-1");
    expect(api.execute(a.command).ok).toBe(true);
    const b = addDrawer(project(), "corpus-1");
    expect(api.execute(b.command).ok).toBe(true);
    const before = api.serializeProject();
    expect(api.execute(updateDrawer(project(), "corpus-1", a.drawerId, { height: 190 })).ok).toBe(false);
    expect(api.serializeProject()).toBe(before);
    for (const id of [a.drawerId, b.drawerId]) {
      expect(
        api.execute(
          updateDrawer(project(), "corpus-1", id, {
            construction: "blum-tandembox@1",
            tandembox: { type: "M", nominalLength: 450 },
          }),
        ).ok,
      ).toBe(true);
    }
    const all = resolveProjectDrawers(project(), "corpus-1"),
      left = generateParts(project()).find((p) => p.role === "side-left")!;
    expect(buildDrawerSheetDrawing(all[0], left, all).mountingMarks!.map((m) => m.uv[1])).toEqual([
      54, 54, 54, 207, 207, 207,
    ]);
  });

  it.each([
    ["Blum", "560F5000B", 37, 27.5],
    ["Blum", "560F5000T", 38, 28.5],
    ["GTV", "PB-3D0SHX18-500-PRO", 37, 27.5],
    ["GTV", "PB-2IN1-3D0SHX18-500-PRO", 41, 32],
  ] as const)(
    "resolves %s %s rear hook centres on a real back above the runners",
    (manufacturer, sku, row, baseHeight) => {
      const api = createApi(studioProject()),
        project = () => api.getSnapshot().project;
      const soft = sku.includes("2IN1");
      expect(
        api.execute({
          op: "update_params",
          payload: { id: "corpus-1", params: { width: soft ? 600 : 500, depth: 550 } },
        }).ok,
      ).toBe(true);
      const add = addDrawer(project(), "corpus-1");
      expect(api.execute(add.command).ok).toBe(true);
      expect(
        api.execute(
          updateDrawer(project(), "corpus-1", add.drawerId, {
            wall: 18,
            slide: { mode: "manual", manufacturer, sku, version: 1 },
          }),
        ).ok,
      ).toBe(true);
      const d = resolveProjectDrawers(project(), "corpus-1")[0],
        parts = generateParts(project());
      const back = parts.find((p) => p.role === "drawer-back")!,
        base = parts.find((p) => p.role === "drawer-bottom")!;
      expect(d.fitIssue).toBeNull();
      expect(d.mounting?.marks[0].uv[1]).toBe(d.params.floorY + row);
      expect(base.position[1]).toBe(d.params.floorY + baseHeight);
      expect(back.position[1]).toBe(base.position[1]);
      expect(back.position[2] + back.thickness).toBe(base.position[2]);
      expect(base.height).toBe(472);
      expect(base.width).toBe((soft ? 600 : 500) - 36 - 49);
      const drawing = buildDrawerSheetDrawing(d, back);
      expect(drawing.operations.map((o) => (o.uv.state === "known" ? o.uv.value : []))).toEqual([
        [7, 11],
        [back.width - 7, 11],
      ]);
      for (const o of drawing.operations)
        expect(o).toMatchObject({
          face: "B",
          diameter: { value: 6 },
          depth: { value: 10 },
          direction: { value: [0, 0, 1] },
        });
      expect(renderSheetSvg(drawing).match(/class="hole"/g)).toHaveLength(2);
      if (sku === "560F5000T") expect(d.linkage).toMatchObject({ sku: "T57.1140S", cutLength: 425 });
      if (soft) {
        expect(d.mounting?.marks.map((m) => m.distanceFromFrontMm)).toEqual([37, 165, 293, 37, 165, 293]);
        expect(d.softMove?.bom.map((m) => m.sku)).toEqual([
          sku,
          "PB-2IN1-MOTION",
          "PB-2IN1-SYNCHROPRO-520-600",
        ]);
        const model = createModel(project()),
          bar = model.root.getObjectByName("corpus-1/hardware/drawer/d-1/crossbar")!;
        const z = bar.position.z;
        model.setAngles({ "corpus-1/drawers/d-1": 90 });
        expect(bar.position.z).toBe(z);
        model.dispose();
        const saved = api.serializeProject();
        expect(
          api.execute({ op: "update_params", payload: { id: "corpus-1", params: { width: 519 } } }).ok,
        ).toBe(false);
        expect(api.serializeProject()).toBe(saved);
        expect(
          api.execute({ op: "update_params", payload: { id: "corpus-1", params: { width: 825 } } }).ok,
        ).toBe(true);
        expect(resolveProjectDrawers(project(), "corpus-1")[0].softMove?.bom[2].sku).toBe(
          "PB-2IN1-SYNCHROPRO-820-1000",
        );
        expect(api.execute({ op: "undo", payload: {} }).ok).toBe(true);
        expect(resolveProjectDrawers(project(), "corpus-1")[0]).toEqual(d);
      }
    },
  );

  it("reopens legacy 3 mm gaps without exporting the box missing 4 mm of runner clearance", () => {
    const api = createApi(studioProject()),
      project = () => api.getSnapshot().project;
    const a = addDrawer(project(), "corpus-1");
    expect(api.execute(a.command).ok).toBe(true);
    expect(api.execute(addDrawer(project(), "corpus-1").command).ok).toBe(true);
    const old = JSON.parse(api.serializeProject());
    const [first, second] = old.layouts[0].drawers;
    delete first.woodenProfile;
    delete second.woodenProfile;
    first.height = 150; // 3 mm physical gap was valid before the 7 mm TANDEM clearance check.
    const restored = createApi();
    expect(restored.importText(JSON.stringify(old)).ok).toBe(true);
    const p = restored.getSnapshot().project;
    expect(resolveProjectDrawers(p, "corpus-1")[0].fitIssue).toContain("Brakuje 4 mm");
    expect(generateCutlist(p).some((row) => row.id.includes("/drawer/d-1/"))).toBe(false);
  });

  it("opens all 25 gallery drawer projects with real sheets and restorable motions", () => {
    const items = examples.filter((e) => "drawer" in e);
    expect(new Set(items.map((item) => item.id)).size).toBe(25);
    for (const example of items) {
      const demo = prepareExample(example);
      expect(demo.sku).toBe(example.drawer.sku);
      const [d] = resolveProjectDrawers(demo.project, "corpus-1");
      expect(demo.drawings).toHaveLength(d.system ? 5 : 8);
      expect(
        demo.drawings.filter((sheet) => sheet.partId.includes("/side-") && sheet.mountingMarks?.length),
      ).toHaveLength(2);
      expect(demo.api.setFrontOpening(demo.motionIds[0], 1).ok).toBe(true);
      const reopened = createApi();
      expect(reopened.importText(demo.api.serializeProject()).ok).toBe(true);
      expect(generateCutlist(reopened.getSnapshot().project)).toEqual(generateCutlist(demo.project));
    }
  });
});
