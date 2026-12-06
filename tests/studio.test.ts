import { describe, expect, it, vi } from "vitest";
import { createApi } from "../src/api";
import {
  cabinetRect,
  fitFront,
  frontProjection,
  newCarcass,
  screenToWorld,
  snapCoordinate,
  studioProject,
  transformCarcass,
  zoomAt,
  type Handle,
} from "../src/interaction/carcass";
import { generateCutlist, generateParts } from "../src/engine";
import { createModel } from "../src/render/model";
import { Box3, Vector3 } from "three";

describe("carcass studio uses the shared API and engine", () => {
  it("creates a simple stage1 carcass without changing legacy type defaults", () => {
    const api = createApi(studioProject());
    expect(api.getSnapshot().project.objects[0].params).toMatchObject({
      width: 800,
      height: 1800,
      depth: 550,
      thickness: 18,
      shelfCount: 0,
      doorCount: 0,
    });
    expect(generateParts(api.getSnapshot().project)).toHaveLength(5);
    expect(createApi().getSnapshot().project.objects[0].params).toMatchObject({
      width: 900,
      shelfCount: 5,
      doorCount: 2,
    });
  });
  it("previews many movements without history or notifications and commits a gesture once", () => {
    const api = createApi(studioProject()),
      snapshot = api.getSnapshot(),
      listener = vi.fn();
    api.subscribe(listener);
    const object = newCarcass("corpus-1");
    for (let dx = 1; dx <= 100; dx++)
      expect(api.preview(transformCarcass(object, "e", dx, 0)).ok).toBe(true);
    expect(api.getSnapshot()).toBe(snapshot);
    expect(listener).not.toHaveBeenCalled();
    const command = transformCarcass(object, "e", 100, 0);
    const preview = api.preview(command);
    if (!preview.ok) throw Error();
    expect(Object.isFrozen(preview.data.objects[0])).toBe(true);
    expect(
      api.execute(command, { expectedRevision: preview.revision }).ok,
    ).toBe(true);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(api.getSnapshot().revision).toBe(1);
    api.execute({ op: "undo", payload: {} });
    expect(api.getSnapshot().project).toEqual(snapshot.project);
    expect(api.getSnapshot().canUndo).toBe(false);
    api.execute({ op: "redo", payload: {} });
    expect(api.getSnapshot().project).toEqual(preview.data);
  });
  it.each<Handle>(["n", "ne", "e", "se", "s", "sw", "w", "nw"])(
    "keeps the opposite edges fixed for handle %s",
    (handle) => {
      const object = newCarcass("corpus-1"),
        api = createApi(studioProject());
      expect(api.execute(transformCarcass(object, handle, 100, 50)).ok).toBe(
        true,
      );
      const r = cabinetRect(api.getSnapshot().project.objects[0]);
      expect(r.width).toBe(
        800 + (handle.includes("e") ? 100 : handle.includes("w") ? -100 : 0),
      );
      expect(r.height).toBe(
        1800 + (handle.includes("n") ? 50 : handle.includes("s") ? -50 : 0),
      );
      if (handle.includes("w")) expect(r.x + r.width).toBe(800);
      else expect(r.x).toBe(0);
      if (handle.includes("s")) expect(r.y + r.height).toBe(1800);
      else expect(r.y).toBe(0);
      expect(api.getSnapshot().revision).toBe(1);
    },
  );
  it("rejects invalid previews atomically and guards the revision on commit", () => {
    const api = createApi(studioProject()),
      object = newCarcass("corpus-1");
    expect(api.preview(transformCarcass(object, "w", 790, 0)).ok).toBe(false);
    expect(api.getSnapshot().revision).toBe(0);
    expect(api.preview({ op: "undo", payload: {} }).ok).toBe(false);
    api.execute(transformCarcass(object, "e", 100, 0));
    const before = api.getSnapshot();
    expect(
      api.execute(transformCarcass(object, "e", 200, 0), {
        expectedRevision: 0,
      }).ok,
    ).toBe(false);
    expect(api.getSnapshot()).toBe(before);
  });
  it("projects actual panel sizes, positions and rotations from the existing geometry", () => {
    const api = createApi(studioProject()),
      first = frontProjection(api.getSnapshot().project);
    expect(first.parts.find((p) => p.role === "side-left")?.rect).toEqual({
      x: 0,
      y: 0,
      width: 18,
      height: 1800,
    });
    expect(first.parts.find((p) => p.role === "top")?.rect).toEqual({
      x: 18,
      y: 1782,
      width: 764,
      height: 18,
    });
    api.execute({
      op: "set_transform",
      payload: { id: "corpus-1", position: [100, 50, 0], rotationYDeg: 90 },
    });
    expect(frontProjection(api.getSnapshot().project).bounds.width).toBeCloseTo(
      550,
    );
    expect(frontProjection(api.getSnapshot().project).bounds.height).toBe(1800);
  });
  it("keeps zoom anchored at the cursor and snapping tolerance in screen pixels", () => {
    const view = fitFront(
        { x: -500, y: 200, width: 800, height: 1800 },
        { width: 800, height: 700 },
      ),
      point = { x: 310, y: 180 };
    const before = screenToWorld(point, view),
      after = screenToWorld(point, zoomAt(view, point, 1.7));
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
    expect(snapCoordinate(104, [100], 1, true)).toEqual({
      value: 100,
      guide: 100,
    });
    expect(snapCoordinate(104, [100], 2, true).guide).toBeUndefined();
    expect(snapCoordinate(104, [100], 1, false)).toEqual({
      value: 104,
      guide: undefined,
    });
  });
  it("updates existing 3D meshes in place with the same dimensions and cutlist", () => {
    const api = createApi(studioProject()),
      before = api.getSnapshot().project,
      model = createModel(before, 0.001, true);
    const bottom = model.partMeshes.get("corpus-1/bottom/0")!,
      geometry = bottom.geometry;
    api.execute(transformCarcass(newCarcass("corpus-1"), "ne", 200, 100));
    const after = api.getSnapshot().project;
    expect(model.updateProject(after)).toBe(true);
    expect(model.partMeshes.get(bottom.name)).toBe(bottom);
    expect(bottom.geometry).toBe(geometry);
    expect(bottom.scale.x).toBe(964);
    expect(
      generateCutlist(after).find((p) => p.id === bottom.name)?.width,
    ).toBe(964);
    const bounds = new Box3().setFromObject(model.root).getSize(new Vector3());
    expect(bounds.x).toBeCloseTo(1);
    expect(bounds.y).toBeCloseTo(1.9);
    expect(bounds.z).toBeCloseTo(0.55);
    model.dispose();
  });
  it("keeps the old renderer fallback for articulated models and topology changes", () => {
    const model = createModel(createApi().getSnapshot().project);
    expect(model.updateProject(studioProject())).toBe(false);
    model.dispose();
  });
});
