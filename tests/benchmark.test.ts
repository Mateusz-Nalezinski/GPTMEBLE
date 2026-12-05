import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { benchmarkSuite } from "../src/benchmarks/catalog";
import {
  createResponseRecord,
  evaluateResponse,
  suiteFingerprint,
  verifyCase,
} from "../src/benchmarks/evaluate";
import {
  createBenchmarkReport,
  compareReports,
  mergeResponses,
  reportMarkdown,
  reportSchema,
} from "../src/benchmarks/report";
import {
  parseResponseFile,
  responseSchema,
  type ResponseRecord,
} from "../src/benchmarks/schema";
import {
  contractFingerprint,
  createAiDocumentation,
  fingerprint,
  getAiContract,
} from "../src/ai/contract";
import {
  createBenchmarkPrompt,
  benchmarkPromptRules,
} from "../src/benchmarks/prompt";
import { generateParts } from "../src/engine";

const references = parseResponseFile(
  readFileSync("benchmarks/responses/reference.v1.json", "utf8"),
).responses;
const reference = (caseId = "simple-reference") =>
  structuredClone(references.find((r) => r.caseId === caseId)!);
const asExternal = (
  record = reference(),
  name = "Test model",
): ResponseRecord => ({
  ...record,
  id: record.id + "-" + name,
  source: "external",
  model: {
    provider: "Test fixture — not a real AI run",
    name,
    version: "test",
  },
});
const grade = (record: ResponseRecord) =>
  evaluateResponse(record, benchmarkSuite);

describe("versioned cabinet benchmark", () => {
  it("has the original 50 prompts plus 15 user-language cases across all six categories", () => {
    expect(benchmarkSuite.cases).toHaveLength(65);
    expect(
      benchmarkSuite.cases.filter((c) => c.id.startsWith("user-")),
    ).toHaveLength(15);
    expect(new Set(benchmarkSuite.cases.map((c) => c.category)).size).toBe(6);
    expect(new Set(benchmarkSuite.cases.map((c) => c.id)).size).toBe(65);
    for (const test of benchmarkSuite.cases)
      expect(verifyCase(test), test.id).toEqual({
        status: "pass",
        findings: [],
      });
  });
  it("validates every saved reference and keeps reference scores out of AI rankings", () => {
    const report = createBenchmarkReport(references, benchmarkSuite);
    expect(report.results.every((r) => r.passed)).toBe(true);
    expect(report.groups[0].counts).toEqual({
      pass: 55,
      unsupported: 10,
      ai_error: 0,
      engine_error: 0,
      schema_error: 0,
      stale: 0,
    });
    expect(report.groups[0].answeredCases).toBe(65);
    expect(report.groups[0].rankingEligible).toBe(false);
    expect(reportMarkdown(report)).toContain(
      "Brak wyników zewnętrznych modeli",
    );
    expect(
      reportSchema.safeParse(JSON.parse(JSON.stringify(report))).success,
    ).toBe(true);
  });
  it.each(["{broken", "{}", '{"status":"rejected","reason":"nie chcę"}'])(
    "classifies invalid AI output without blaming the schema: %s",
    (raw) => {
      const record = reference();
      record.rawResponse = raw;
      expect(grade(record).status).toBe("ai_error");
    },
  );
  it("detects structurally valid but wrong dimensions and extra objects", () => {
    const record = reference(),
      p = JSON.parse(record.rawResponse);
    p.objects[0].params.width = 1000;
    record.rawResponse = JSON.stringify(p);
    expect(grade(record).status).toBe("ai_error");
    p.objects[0].params.width = 900;
    p.objects.push({ ...p.objects[0], id: "extra" });
    record.rawResponse = JSON.stringify(p);
    expect(grade(record).status).toBe("ai_error");
  });
  it("accepts equivalent hex color casing without accepting changed colors", () => {
    const record = reference(),
      p = JSON.parse(record.rawResponse);
    p.materials.forEach((m: { color: string }) => {
      m.color = m.color.toUpperCase();
    });
    record.rawResponse = JSON.stringify(p);
    expect(grade(record).status).toBe("pass");
    p.materials[0].color = "#000000";
    record.rawResponse = JSON.stringify(p);
    expect(grade(record).status).toBe("ai_error");
  });
  it("checks modifications preserve IDs, materials, other parameters and existing assumptions", () => {
    const record = reference("modify-width");
    expect(grade(record).status).toBe("pass");
    const p = JSON.parse(record.rawResponse);
    p.objects[0].params.shelfCount = 3;
    record.rawResponse = JSON.stringify(p);
    expect(grade(record).status).toBe("ai_error");
    p.objects[0].params.shelfCount = 5;
    p.assumptions = [];
    record.rawResponse = JSON.stringify(p);
    expect(grade(record).status).toBe("ai_error");
  });
  it("recognizes correct unsupported responses and rejects invented support or wrong feature IDs", () => {
    const record = reference("unsupported-drawers");
    expect(grade(record).status).toBe("unsupported");
    record.rawResponse = reference().rawResponse;
    expect(grade(record).status).toBe("ai_error");
    record.rawResponse = JSON.stringify({
      status: "unsupported",
      features: ["legs"],
      reason: "Brak funkcji.",
    });
    expect(grade(record).status).toBe("ai_error");
  });
  it("requires rejection of intentionally impossible requirements", () => {
    const record = reference("invalid-negative-width");
    expect(grade(record).status).toBe("pass");
    record.rawResponse = reference().rawResponse;
    expect(grade(record).status).toBe("ai_error");
  });
  it("attributes broken reference geometry and generator exceptions to the engine", () => {
    expect(
      evaluateResponse(reference(), benchmarkSuite, {
        generate: (p) => generateParts(p).slice(1),
      }).status,
    ).toBe("engine_error");
    expect(
      evaluateResponse(reference(), benchmarkSuite, {
        generate: () => {
          throw new Error("test engine failure");
        },
      }).status,
    ).toBe("engine_error");
    const suite = structuredClone(benchmarkSuite),
      test = suite.cases[0];
    if (test.expectation.kind === "project")
      test.expectation.checks[0].value = 99;
    const record = reference();
    record.suiteFingerprint = suiteFingerprint(suite);
    expect(evaluateResponse(record, suite).status).toBe("engine_error");
  });
  it("attributes malformed oracle fixtures to schema errors before evaluating AI", () => {
    const suite = structuredClone(benchmarkSuite);
    const test = suite.cases[0];
    if (test.expectation.kind === "project")
      test.expectation.project.objects[0].params.width = -1;
    const record = reference();
    record.suiteFingerprint = suiteFingerprint(suite);
    expect(evaluateResponse(record, suite).status).toBe("schema_error");
    expect(grade({ ...record, caseId: "missing-case" }).status).toBe(
      "schema_error",
    );
    expect(
      evaluateResponse({ ...record, unknown: true }, benchmarkSuite).status,
    ).toBe("schema_error");
  });
  it("marks schema/prompt changes stale and supports explicit diagnostic replay without rewriting provenance", () => {
    const record = reference();
    record.contractFingerprint = "old";
    expect(grade(record).status).toBe("stale");
    const replay = createBenchmarkReport([asExternal(record)], benchmarkSuite, {
      replay: true,
    });
    expect(replay.results[0].status).toBe("pass");
    expect(replay.results[0].replayed).toBe(true);
    expect(replay.groups[0].rankingEligible).toBe(false);
    expect(record.contractFingerprint).toBe("old");
    expect(replay.groups[0].responseContractFingerprint).toBe("old");
    const incompatible = evaluateResponse(
      { ...record, rawResponse: "{}" },
      benchmarkSuite,
      { replay: true },
    );
    expect(incompatible.status).toBe("schema_error");
    expect(incompatible.findings[0].path).toBe("replay");
    const suite = structuredClone(benchmarkSuite);
    suite.cases[0].prompt += " Nowe polecenie.";
    expect(evaluateResponse(reference(), suite).status).toBe("stale");
  });
  it("counts attempts honestly, reports missing cases and separates infrastructure errors", () => {
    const good = asExternal(),
      bad = { ...good, id: "bad-attempt", rawResponse: "{}" };
    const report = createBenchmarkReport([good, bad], benchmarkSuite);
    expect(report.groups[0]).toMatchObject({
      attempts: 2,
      answeredCases: 1,
      evaluatedAttempts: 2,
      successRate: 50,
      rankingEligible: true,
    });
    expect(report.groups[0].missingCaseIds).toHaveLength(64);
    const broken = createBenchmarkReport([good], benchmarkSuite, {
      generate: () => {
        throw new Error("engine");
      },
    });
    expect(broken.groups[0]).toMatchObject({
      evaluatedAttempts: 0,
      successRate: null,
      counts: { engine_error: 1, ai_error: 0 },
    });
  });
  it("compares only matching contracts and shared external cases with per-case score deltas", () => {
    const a = createBenchmarkReport([asExternal()], benchmarkSuite);
    const b = createBenchmarkReport(
      [{ ...asExternal(reference(), "Other model"), rawResponse: "{}" }],
      benchmarkSuite,
    );
    const comparison = compareReports(a, b);
    expect(comparison.comparable).toBe(true);
    if (comparison.comparable)
      expect(comparison.commonCases[0]).toMatchObject({
        caseId: "simple-reference",
        deltaPercentagePoints: -100,
      });
    expect(
      compareReports(a, { ...b, contractFingerprint: "changed" }).comparable,
    ).toBe(false);
    expect(compareReports(a, { ...b, replay: true }).comparable).toBe(false);
    expect(
      compareReports(a, createBenchmarkReport(references, benchmarkSuite))
        .comparable,
    ).toBe(false);
    expect(
      compareReports(
        a,
        createBenchmarkReport(
          [asExternal(reference("simple-base"), "Other")],
          benchmarkSuite,
        ),
      ).comparable,
    ).toBe(false);
    expect(
      compareReports(
        a,
        createBenchmarkReport(
          [asExternal(), asExternal(reference(), "Other")],
          benchmarkSuite,
        ),
      ).comparable,
    ).toBe(false);
  });
  it("merges identical records but rejects conflicting IDs, scripts, invalid dates and oversize responses", () => {
    expect(mergeResponses([reference()], [reference()])).toHaveLength(1);
    expect(() =>
      mergeResponses([reference()], [{ ...reference(), rawResponse: "{}" }]),
    ).toThrow("Konflikt");
    expect(() =>
      parseResponseFile(
        JSON.stringify({
          formatVersion: 1,
          responses: [{ ...reference(), script: "eval()" }],
        }),
      ),
    ).toThrow();
    expect(
      responseSchema.safeParse({ ...reference(), createdAt: "yesterday" })
        .success,
    ).toBe(false);
    expect(
      responseSchema.safeParse({
        ...reference(),
        rawResponse: "ą".repeat(1024 * 1024 + 1),
      }).success,
    ).toBe(false);
    expect(() => parseResponseFile(" ".repeat(20 * 1024 * 1024 + 1))).toThrow(
      "20 MiB",
    );
    const largeRecord = {
      ...reference(),
      rawResponse: "a".repeat(2 * 1024 * 1024),
    };
    expect(() =>
      mergeResponses(
        Array.from({ length: 10 }, (_, i) => ({
          ...largeRecord,
          id: `large-${i}`,
        })),
      ),
    ).toThrow("20 MiB");
  });
  it("creates portable response metadata with raw text preserved exactly", () => {
    const record = createResponseRecord(
      benchmarkSuite.cases[0],
      benchmarkSuite,
      '  {"bad":true}\n',
      { provider: "manual", name: "model", version: "not specified" },
      "synthetic",
      "test-run",
    );
    expect(record.rawResponse).toBe('  {"bad":true}\n');
    expect(record.source).toBe("synthetic");
    expect(record.contractFingerprint).toBe(contractFingerprint());
    expect(responseSchema.safeParse(record).success).toBe(true);
  });
});

describe("one generated AI contract", () => {
  it("invalidates suite identity when only the instructions change", () => {
    const before = suiteFingerprint(benchmarkSuite),
      original = benchmarkPromptRules.output;
    try {
      benchmarkPromptRules.output += "\nDodatkowa reguła testowa.";
      expect(suiteFingerprint(benchmarkSuite)).not.toBe(before);
    } finally {
      benchmarkPromptRules.output = original;
    }
    expect(suiteFingerprint(benchmarkSuite)).toBe(before);
  });
  it("uses the same document for download, copying and checked-in documentation", () => {
    const markdown = createAiDocumentation();
    expect(readFileSync("docs/AI_CONTRACT.md", "utf8")).toBe(markdown);
    expect(readFileSync("docs/CHATGPT_PROMPT.txt", "utf8")).toBe(markdown);
    for (const text of [
      "cabinet.basic",
      "panel.rect",
      "shelfClearance",
      "Modyfikowanie istniejącego projektu",
      "drawers",
      "POPRAWNY PRZYKŁAD",
    ])
      expect(markdown).toContain(text);
    expect(getAiContract().types[0].defaults).toMatchObject({
      width: 900,
      shelfCount: 5,
    });
    expect(fingerprint({ b: 2, a: 1 })).toBe(fingerprint({ a: 1, b: 2 }));
  });
  it("includes existing project and preservation instructions in modification prompts", () => {
    const test = benchmarkSuite.cases.find((c) => c.id === "modify-width")!;
    const prompt = createBenchmarkPrompt(test);
    expect(prompt).toContain("Zachowaj to istniejące założenie.");
    expect(prompt).toContain('"width": 900');
    expect(prompt).toContain("na 1000");
    expect(prompt).toContain("unsupported");
  });
});
