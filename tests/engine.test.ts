import { describe, expect, it } from "vitest";
import {
  generateCutlist,
  generateObject,
  generateParts,
  transformPoint,
} from "../src/engine";
import { exampleProject, makeObject } from "../src/library";
import { validateProject } from "../src/domain/schema";
describe("deterministic cabinet engine", () => {
  it("matches the complete alpha reference geometry", () => {
    const project = exampleProject(),
      parts = generateParts(project);
    expect(parts).toHaveLength(12);
    expect(
      parts
        .filter((p) => p.role === "door")
        .map((p) => [p.width, p.height, p.thickness]),
    ).toEqual([
      [445.5, 2094, 18],
      [445.5, 2094, 18],
    ]);
    expect(parts.find((p) => p.role === "side-left")!.size).toEqual([
      18, 2100, 379,
    ]);
    expect(parts.find((p) => p.role === "back")!.position).toEqual([0, 0, 0]);
    expect(parts.find((p) => p.role === "door")!.position).toEqual([3, 3, 382]);
    expect(parts.filter((p) => p.role === "shelf")).toHaveLength(5);
    expect(generateCutlist(project)).toHaveLength(12);
    expect(new Set(parts.map((p) => p.id)).size).toBe(12);
    expect(generateParts(project)).toEqual(parts);
  });
  it("recomputes dependent parts while preserving identities", () => {
    const project = exampleProject(),
      before = generateParts(project);
    project.objects[0].params.width = 1000;
    const after = generateParts(project);
    expect(after.map((p) => p.id)).toEqual(before.map((p) => p.id));
    expect(after.find((p) => p.role === "shelf")!.width).toBe(964);
    expect(after.find((p) => p.role === "door")!.width).toBe(495.5);
    expect(after.find((p) => p.role === "side-right")!.position[0]).toBe(982);
  });
  it("places shelves evenly with positive and equal clearances", () => {
    const parts = generateParts(exampleProject());
    const shelves = parts.filter((p) => p.role === "shelf");
    const gap = shelves[0].position[1] - 18;
    for (let i = 1; i < shelves.length; i++)
      expect(
        shelves[i].position[1] - shelves[i - 1].position[1] - 18,
      ).toBeCloseTo(gap);
    expect(2100 - 18 - (shelves.at(-1)!.position[1] + 18)).toBeCloseTo(gap);
  });
  it.each([0, 1, 2] as const)("handles %i doors and missing back", (count) => {
    const cabinet = makeObject("cabinet.basic", "test");
    if (cabinet.type !== "cabinet.basic") throw new Error();
    cabinet.params.doorCount = count;
    cabinet.params.backThickness = 0;
    cabinet.params.shelfCount = 0;
    const parts = generateObject(cabinet);
    expect(parts).toHaveLength(4 + count);
    expect(parts.some((p) => p.role === "back")).toBe(false);
    expect(parts[0].width).toBe(400 - (count ? 18 : 0));
    expect(parts.filter((p) => p.hinge).map((p) => p.hinge!.direction)).toEqual(
      count === 2 ? [-1, 1] : count ? [-1] : [],
    );
    for (const part of parts)
      expect(part.size.every((n) => Number.isFinite(n) && n > 0)).toBe(true);
  });
  it("supports valid dimensions just above structural limits", () => {
    const project = exampleProject();
    const cabinet = project.objects[0];
    if (cabinet.type !== "cabinet.basic") throw new Error();
    Object.assign(cabinet.params, {
      width: 36.1,
      height: 36.1,
      depth: 0.1,
      shelfCount: 0,
      doorCount: 0,
      backThickness: 0,
    });
    expect(validateProject(project).ok).toBe(true);
    expect(
      generateParts(project).every((p) => p.size.every((n) => n > 0)),
    ).toBe(true);
    cabinet.params.width = 36;
    expect(validateProject(project).ok).toBe(false);
  });
  it("keeps production dimensions, edges and grain in the cutlist", () => {
    const project = exampleProject();
    const panel = makeObject("panel.rect", "panel");
    if (panel.type !== "panel.rect") throw new Error();
    panel.params.edges = { top: "ABS 2 mm", left: "Dąb" };
    panel.params.grainAxis = "width";
    project.objects = [panel];
    expect(generateCutlist(project)[0]).toMatchObject({
      width: 600,
      height: 800,
      thickness: 18,
      grainAxis: "width",
      edges: panel.params.edges,
      quantity: 1,
      materialName: "Biała płyta",
    });
    expect(
      transformPoint([600, 800, 18], {
        ...panel,
        position: [10, 20, 30],
        rotationYDeg: 90,
      }),
    ).toEqual([expect.closeTo(28), 820, expect.closeTo(-570)]);
  });
});
