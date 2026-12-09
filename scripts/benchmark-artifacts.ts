import { mkdirSync, writeFileSync } from "node:fs";
import { z } from "zod";
import { buildBenchmarkSuite } from "../benchmarks/cases.source";
import { contractFingerprint } from "../src/ai/contract";
import { suiteFingerprint } from "../src/benchmarks/evaluate";
import {
  createBenchmarkReport,
  reportMarkdown,
} from "../src/benchmarks/report";
import {
  responseFileSchema,
  suiteSchema,
  type ResponseRecord,
} from "../src/benchmarks/schema";
const writeJson = (path: string, value: unknown) =>
  writeFileSync(path, JSON.stringify(value, null, 2) + "\n");
export function generateBenchmarkArtifacts() {
  const suite = suiteSchema.parse(buildBenchmarkSuite());
  const currentContract = contractFingerprint(),
    currentSuite = suiteFingerprint(suite);
  if (new Set(suite.cases.map((c) => c.id)).size !== suite.cases.length)
    throw new Error("Powtórzone ID przypadków.");
  mkdirSync("benchmarks/responses", { recursive: true });
  mkdirSync("benchmarks/reports", { recursive: true });
  writeJson("benchmarks/cases.v1.json", suite);
  writeJson("benchmarks/contract.v1.json", {
    formatVersion: 1,
    contractFingerprint: currentContract,
    suiteFingerprint: currentSuite,
    suiteVersion: suite.suiteVersion,
  });
  writeJson(
    "benchmarks/response.schema.json",
    z.toJSONSchema(responseFileSchema),
  );
  const responses: ResponseRecord[] = suite.cases.map((test) => ({
    recordVersion: 1,
    id: `reference-${test.id}`,
    caseId: test.id,
    runId: "reference-v1",
    model: {
      provider: "local",
      name: "Reference fixtures — NOT an AI model",
      version: "1",
    },
    source: "reference",
    createdAt: "2026-12-05T00:00:00.000Z",
    contractFingerprint: currentContract,
    suiteFingerprint: currentSuite,
    rawResponse: JSON.stringify(
      test.expectation.kind === "project"
        ? test.expectation.project
        : test.expectation.kind === "rejected"
          ? {
              status: "rejected",
              reason: "Wymaganie jest niepoprawne w kontrakcie v1.",
            }
          : {
              status: "unsupported",
              features: test.expectation.features,
              reason: "Funkcja jest poza bieżącym kontraktem alfa.",
            },
      null,
      2,
    ),
  }));
  writeJson(
    "benchmarks/responses/reference.v1.json",
    responseFileSchema.parse({ formatVersion: 1, responses }),
  );
  const report = createBenchmarkReport(
    responses,
    suite,
    {},
    "2026-12-05T00:00:00.000Z",
  );
  // Fixture failure blocks generation/CI instead of manufacturing a green AI score.
  if (report.results.some((r) => !r.passed))
    throw new Error(
      "Niepoprawne oczekiwania benchmarku: " +
        JSON.stringify(report.results.filter((r) => !r.passed)),
    );
  writeJson("benchmarks/reports/reference.v1.json", report);
  writeFileSync("benchmarks/reports/reference.v1.md", reportMarkdown(report));
  writeFileSync(
    "benchmarks/CASES.md",
    "# Katalog benchmarku\n\nGenerowane z cases.source.ts. Oczekiwane parametry, pozycje i geometria: cases.v1.json. Referencje są kontrolą silnika, nie odpowiedziami AI.\n\n| ID | Kategoria | Polecenie | Oczekiwanie |\n|---|---|---|---|\n" +
      suite.cases
        .map(
          (c) =>
            `| ${c.id} | ${c.category} | ${c.prompt.replaceAll("|", "\\|")} | ${c.expectation.kind === "project" ? "Poprawny projekt i niezależne kontrole geometrii" : c.expectation.kind} |`,
        )
        .join("\n") +
      "\n",
  );
}
