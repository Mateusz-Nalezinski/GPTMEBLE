import { describe, expect, it } from "vitest";
import { createApi } from "../src/api";
import { generateParts, resolveProjectDrawers } from "../src/engine";
import { drawerSlideOptions } from "../src/engine/cabinet/modules/drawers";
import { studioProject } from "../src/interaction/carcass";
import { addDrawer, updateDrawer } from "../src/interaction/drawers";
import { createModel } from "../src/render/model";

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
    expect(layout?.layoutVersion).toBe(4);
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
    const unavailable = updateDrawer(project, "corpus-1", added.drawerId, {
      slide: { mode: "manual", manufacturer: "Other", sku: "UNKNOWN", version: 1 },
    });
    expect(api.preview(unavailable).ok).toBe(false);
    expect(resolveProjectDrawers(project, "corpus-1")[0].product.sku).toBe(option.sku);
  });
});
