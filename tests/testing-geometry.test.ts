import { it, expect, describe } from "vitest";
import { testingCatalog } from "../src/benchmarks/testing/catalog";
import { assessAnswer } from "../src/benchmarks/testing/evaluate";
import { generateParts, generateCutlist } from "../src/engine";
import { validateProject, type Project } from "../src/domain/schema";
const find = (id: string) => testingCatalog.find((c) => c.id === id)!;
describe("independent geometry and integration oracles", () => {
  it.each([
    ["F01", { width: 30 }],
    ["F02", { height: 100, shelfCount: 10 }],
    ["F03", { width: -100 }],
    ["F04", { height: 0 }],
    ["F05", { depth: 20 }],
    ["F06", { width: 100, gap: 50 }],
    ["F07", { width: 20001 }],
    ["F08", { materialId: "missing" }],
    ["F09", {}],
    ["F10", { magicFeature: 1 }],
  ])(
    "%s independently rejects the actual invalid input (not only the refusal envelope)",
    (id, patch) => {
      const e = find("A01").steps[0].expected;
      if (e.kind !== "project") throw new Error();
      const invalid = structuredClone(e.project);
      Object.assign(invalid.objects[0].params, patch);
      if (id === "F09")
        invalid.objects.push(structuredClone(invalid.objects[0]));
      expect(validateProject(invalid).ok).toBe(false);
    },
  );
  for (const test of testingCatalog) {
    for (const [step, s] of test.steps.entries())
      if (s.expected.kind === "project")
        it(`${test.id}/${step + 1}: literal dimensions, role counts, bounds, part positions and cutlist`, () => {
          const previous = step > 0 ? test.steps[step - 1].expected : null;
          const r = assessAnswer(
            test,
            step,
            JSON.stringify(
              s.expected.kind === "project" ? s.expected.project : null,
            ),
            previous?.kind === "project" ? previous.project : undefined,
          );
          expect(r, r.checks.map((c) => c.detail).join(";")).toMatchObject({
            status: "PASS",
            category: null,
          });
        });
  }
  const c = find("A01"),
    e = c.steps[0].expected;
  if (e.kind !== "project") throw new Error();
  const p = e.project;
  it("catches a shelf position fault even when external bounds and cutlist dimensions are unchanged", () => {
    const geometry = (p: Project) =>
      generateParts(p).map((v) =>
        v.role === "shelf"
          ? {
              ...v,
              position: [v.position[0], v.position[1] + 1, v.position[2]] as [
                number,
                number,
                number,
              ],
            }
          : v,
      );
    expect(
      assessAnswer(c, 0, JSON.stringify(p), undefined, { geometry }).category,
    ).toBe("GEOMETRY_ERROR");
  });
  it("catches a shared production-material fault in both parts and cutlist", () => {
    const geometry = (p: Project) =>
        generateParts(p).map((v) =>
          v.role === "door" ? { ...v, materialId: "white" } : v,
        ),
      cutlist = (p: Project) =>
        generateCutlist(p).map((v) =>
          v.role === "door"
            ? { ...v, materialId: "white", materialName: p.materials[0].name }
            : v,
        );
    expect(
      assessAnswer(c, 0, JSON.stringify(p), undefined, { geometry, cutlist })
        .category,
    ).toBe("PARTS_ERROR");
  });
  it("separately categorizes importer, validator, engine, cutlist and test failures", () => {
    const raw = JSON.stringify(p);
    expect(
      assessAnswer(c, 0, raw, undefined, { importProject: () => false })
        .category,
    ).toBe("IMPORT_ERROR");
    expect(
      assessAnswer(c, 0, raw, undefined, {
        validate: () => ({ ok: false, errors: [], warnings: [] }),
      }).category,
    ).toBe("VALIDATION_ERROR");
    expect(
      assessAnswer(c, 0, raw, undefined, {
        geometry: () => {
          throw new Error();
        },
      }).category,
    ).toBe("GEOMETRY_ERROR");
    expect(
      assessAnswer(c, 0, raw, undefined, {
        cutlist: () => {
          throw new Error();
        },
      }).category,
    ).toBe("PARTS_ERROR");
    const broken = structuredClone(c);
    if (broken.steps[0].expected.kind === "project")
      broken.steps[0].expected.geometry = {};
    expect(assessAnswer(broken, 0, raw).category).toBe("TEST_ERROR");
  });
});
