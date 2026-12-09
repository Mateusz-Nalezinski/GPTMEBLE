import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { testingCatalog } from "../src/benchmarks/testing/catalog";
import {
  apiJob,
  evaluateTask,
  planTasks,
  replayRuns,
} from "../src/benchmarks/testing/run";
import { assessAnswer, matchObjects } from "../src/benchmarks/testing/evaluate";
import {
  caseHash,
  contractHash,
  mergeRuns,
  newRunRecord,
  parseArchive,
  publicPrompt,
} from "../src/benchmarks/testing/protocol";
import {
  compareTestingRuns,
  testingHtml,
  testingReport,
} from "../src/benchmarks/testing/report";
import type { Project } from "../src/domain/schema";
const find = (id: string) =>
  structuredClone(testingCatalog.find((c) => c.id === id)!);
const project = (id = "A01") => {
  const e = find(id).steps[0].expected;
  if (e.kind !== "project") throw new Error();
  return e.project;
};
const raw = (id = "A01") => JSON.stringify(project(id));
function record(id = "A01") {
  const c = find(id);
  return newRunRecord(c, 0, raw(id), assessAnswer(c, 0, raw(id)), {
    runId: "test",
    model: "test-model",
  });
}
describe("testing protocol and isolation", () => {
  it("has all 70 unique scenarios, 79 turns and prescribed groups", () => {
    expect(new Set(testingCatalog.map((c) => c.id)).size).toBe(70);
    expect(testingCatalog.reduce((n, c) => n + c.steps.length, 0)).toBe(79);
    expect(planTasks({ suite: "SMOKE" })).toHaveLength(8);
    expect(planTasks()).toHaveLength(60);
    const tasks = planTasks({ suite: "EXTENDED", repeats: 1 });
    expect(tasks).toHaveLength(237);
    expect(
      new Set(tasks.filter((t) => t.step === 0).map((t) => t.conversationId))
        .size,
    ).toBe(210);
    for (const t of tasks.filter((t) => t.step > 0))
      expect(
        tasks.some(
          (p) =>
            p.caseId === t.caseId &&
            p.repeat === t.repeat &&
            p.step === t.step - 1 &&
            p.conversationId === t.conversationId,
        ),
      ).toBe(true);
  });
  it("copies only allowlisted public information, never the oracle or private fields", () => {
    const c = find("A01");
    Object.assign(c, { private: "DO-NOT-LEAK" });
    Object.assign(c.steps[0].expected, { hidden: "ORACLE-CANARY" });
    expect(publicPrompt(c)).not.toMatch(
      /DO-NOT-LEAK|ORACLE-CANARY|shelfYs|reference-oracle/,
    );
    expect(publicPrompt(c)).toContain(c.steps[0].prompt);
    expect(publicPrompt(find("D01"))).toContain("Istniejący projekt");
    expect(publicPrompt(find("I01"), 1)).not.toContain("schemaVersion");
    expect(
      JSON.stringify(apiJob(planTasks({ suite: "SMOKE" }), "model")),
    ).not.toContain('"expected"');
  });
  it("accepts equivalent creation IDs, names, order and material IDs", () => {
    const p = project("C01");
    p.id = "project-independent";
    p.name = "Moja szafka";
    p.materials.reverse();
    p.objects.reverse();
    p.materials.forEach((m, i) => {
      const old = m.id;
      m.id = "mat-" + i;
      m.name = "Nazwa " + i;
      for (const o of p.objects)
        for (const [k, v] of Object.entries(o.params))
          if (v === old) Object.assign(o.params, { [k]: m.id });
    });
    p.objects.forEach((o, i) => {
      o.id = "obj-" + i;
      o.rotationYDeg += 360;
    });
    expect(matchObjects(project("C01"), p)?.size).toBe(2);
    expect(assessAnswer(find("C01"), 0, JSON.stringify(p)).status).toBe("PASS");
  });
  it("keeps real previous answers through multiple turns rather than substituting a fixture", () => {
    const tasks = planTasks({ suite: "EXTENDED", caseId: "I01" }).filter(
        (t) => t.repeat === 1,
      ),
      records = [] as ReturnType<typeof record>[];
    for (const t of tasks) {
      const c = find(t.caseId),
        e = c.steps[t.step].expected;
      if (e.kind !== "project") throw new Error();
      const p = e.project;
      p.id = "actual-project";
      p.objects[0].id = "actual-id";
      const r = evaluateTask(t, JSON.stringify(p), records, { runId: "multi" });
      expect(r.assessment.status).toBe("PASS");
      records.push(r);
    }
    const c = find("I01"),
      e = c.steps[1].expected;
    if (e.kind !== "project") throw new Error();
    expect(assessAnswer(c, 1, JSON.stringify(e.project)).category).toBe(
      "TEST_ERROR",
    );
    const changed = structuredClone(e.project);
    changed.id = "different";
    expect(
      assessAnswer(
        c,
        1,
        JSON.stringify(changed),
        records[0].assessment.actual as unknown as Project,
      ).category,
    ).toBe("AI_ERROR");
  });
  it.each(["SCHEMA_ERROR", "AI_ERROR"] as const)(
    "rejects invalid responses: %s",
    (category) => {
      const p = project();
      if (category === "AI_ERROR") p.objects[0].params.width = 901;
      else Object.assign(p, { unknown: true });
      expect(assessAnswer(find("A01"), 0, JSON.stringify(p)).category).toBe(
        category,
      );
    },
  );
  it("detects bad JSON, duplicate IDs and missing material references separately", () => {
    expect(assessAnswer(find("A01"), 0, "hello").checks[0].status).toBe("FAIL");
    const p = project();
    p.objects.push(structuredClone(p.objects[0]));
    p.objects[0].params.materialId = "missing";
    const r = assessAnswer(find("A01"), 0, JSON.stringify(p));
    expect(r.checks.find((c) => c.name === "identifiers")?.status).toBe("FAIL");
    expect(r.checks.find((c) => c.name === "materials")?.status).toBe("FAIL");
  });
  it("does not silently modify unrequested material definitions", () => {
    const p = project("D01");
    p.materials[0].name = "Renamed";
    expect(
      assessAnswer(find("D01"), 0, JSON.stringify(p)).checks.find(
        (c) => c.name === "preservation",
      )?.status,
    ).toBe("FAIL");
  });
  it("accepts numeric tolerance and equivalent hex case without depending on object sorting", () => {
    const c = find("C02"),
      e = c.steps[0].expected;
    if (e.kind !== "project") throw new Error();
    const p = structuredClone(e.project);
    p.objects.reverse();
    p.objects[0].params.width += 1e-8;
    p.materials.forEach((m) => (m.color = m.color.toUpperCase()));
    expect(assessAnswer(c, 0, JSON.stringify(p)).status).toBe("PASS");
    const d = project("D01");
    d.materials.forEach((m) => (m.color = m.color.toUpperCase()));
    expect(assessAnswer(find("D01"), 0, JSON.stringify(d)).status).toBe("PASS");
  });
  it.each([
    [
      "E01",
      { status: "unsupported", features: ["drawers"], reason: "Brak szuflad." },
      "UNSUPPORTED",
    ],
    ["F01", { status: "rejected", reason: "Za wąski korpus." }, "REJECTED"],
    [
      "G04",
      {
        status: "needs_clarification",
        missing: ["width", "height", "depth"],
        questions: ["Jakie gabaryty?"],
        reason: "Brak skali.",
      },
      "NEEDS_CLARIFICATION",
    ],
  ] as const)(
    "%s expects a correct refusal/question to PASS",
    (id, response, category) => {
      const r = assessAnswer(find(id), 0, JSON.stringify(response));
      expect(r.status).toBe("PASS");
      expect(r.category).toBe(category);
    },
  );
  it("does not pass vague or mismatched refusals", () => {
    expect(
      assessAnswer(
        find("E01"),
        0,
        '{"status":"unsupported","features":["legs"],"reason":"Brak."}',
      ).status,
    ).toBe("FAIL");
    expect(
      assessAnswer(
        find("G04"),
        0,
        '{"status":"needs_clarification","missing":["width"],"questions":["Co?"],"reason":"Brak."}',
      ).status,
    ).toBe("FAIL");
    const c = find("E01");
    if (c.steps[0].expected.kind === "unsupported")
      c.steps[0].expected.features = ["nonexistent"];
    expect(assessAnswer(c, 0, "{}").category).toBe("CONTRACT_ERROR");
  });
  it("roundtrips archives, deduplicates identical records and rejects conflicting/oversized imports atomically", () => {
    const r = record();
    expect(
      parseArchive(JSON.stringify({ formatVersion: 2, records: [r] })).records,
    ).toEqual([r]);
    expect(mergeRuns([r], [r])).toHaveLength(1);
    expect(() => mergeRuns([r], [{ ...r, model: "other" }])).toThrow(
      "Konflikt",
    );
    expect(() => parseArchive(" ".repeat(20 * 1024 * 1024 + 1))).toThrow(
      "20 MiB",
    );
    expect(() =>
      parseArchive(
        JSON.stringify({
          formatVersion: 2,
          records: [{ ...r, key: "SECRET" }],
        }),
      ),
    ).toThrow();
  });
  it("keeps historical data immutable and excludes replay/reference from AI comparison", () => {
    const r = record();
    r.contractHash = "historical";
    const before = JSON.stringify(r),
      diag = replayRuns([r]);
    expect(JSON.stringify(r)).toBe(before);
    expect(diag[0].rankingEligible).toBe(false);
    expect(testingReport([r]).notRun).toBe(70);
    expect(compareTestingRuns([record()], [record()]).comparable).toBe(false);
    const a = record(),
      b = record();
    a.source = b.source = "api";
    a.contractHash = "old";
    b.contractHash = contractHash();
    b.runId = "new";
    expect(compareTestingRuns([a], [b]).rows[0].delta).toBe(0);
    b.caseHash = "changed";
    expect(compareTestingRuns([a], [b]).comparable).toBe(false);
  });
  it("does not PASS incomplete multiple-turn conversations or rank incomplete histories", () => {
    const c = find("I01"),
      r = newRunRecord(c, 0, raw(), assessAnswer(c, 0, raw()), {
        source: "api",
      });
    expect(testingReport([r]).cases.find((c) => c.id === "I01")?.status).toBe(
      "NOT_RUN",
    );
    expect(compareTestingRuns([r], [r]).comparable).toBe(false);
  });
  it("reports all attempts and labels simulations, escaping hostile HTML", () => {
    const r = record();
    r.model = "<script>alert(1)</script>";
    r.rawResponse = "</pre><img src=x onerror=alert(1)>";
    const html = testingHtml(testingReport([r]));
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("Content-Security-Policy");
    expect(testingReport([r]).groups[0].rankingEligible).toBe(false);
  });
  it("keeps generated cases and schema synchronized", () => {
    const generated = JSON.parse(
      readFileSync("benchmarks/testing/cases.v1.json", "utf8"),
    );
    expect(generated.cases).toEqual(testingCatalog);
    const manifest = JSON.parse(
      readFileSync("benchmarks/testing/manifest.json", "utf8"),
    );
    expect(manifest.contractHash).toBe(contractHash());
    expect(caseHash(find("A01"))).toBe(manifest.cases.A01);
  });
  it("ships real PNG drawing/render files with verified source and content hashes", () => {
    const sources = JSON.parse(
      readFileSync("public/testing-assets/raster-sources.json", "utf8"),
    );
    const manifest = JSON.parse(
      readFileSync("public/testing-assets/manifest.json", "utf8"),
    );
    expect(manifest.assets).toHaveLength(6);
    for (const a of manifest.assets) {
      const png = readFileSync("public/testing-assets/" + a.file),
        svg = a.file.replace(".png", ".svg");
      expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
      expect(createHash("sha256").update(png).digest("hex")).toBe(a.sha256);
      expect(sources[svg].png).toBe(a.sha256);
      expect(sources[svg].svg).toBe(
        createHash("sha256")
          .update(readFileSync("public/testing-assets/" + svg))
          .digest("hex"),
      );
    }
  });
});
