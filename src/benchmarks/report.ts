import { z } from "zod";
import { contractFingerprint, fingerprint, stableJson } from "../ai/contract";
import {
  evaluateResponse,
  suiteFingerprint,
  type Evaluation,
  type EvaluationOptions,
  type EvaluationStatus,
} from "./evaluate";
import {
  responseFileSchema,
  type BenchmarkSuite,
  type ResponseRecord,
} from "./schema";
const statuses: EvaluationStatus[] = [
  "pass",
  "ai_error",
  "engine_error",
  "schema_error",
  "unsupported",
  "stale",
];
const countsSchema = z.strictObject({
  pass: z.number().int().nonnegative(),
  ai_error: z.number().int().nonnegative(),
  engine_error: z.number().int().nonnegative(),
  schema_error: z.number().int().nonnegative(),
  unsupported: z.number().int().nonnegative(),
  stale: z.number().int().nonnegative(),
});
const groupSchema = z.strictObject({
  key: z.string(),
  recordIds: z.array(z.string()),
  responseContractFingerprint: z.string(),
  responseSuiteFingerprint: z.string(),
  model: z.string(),
  runId: z.string(),
  source: z.enum(["external", "reference", "synthetic"]),
  attempts: z.number(),
  answeredCases: z.number(),
  missingCaseIds: z.array(z.string()),
  counts: countsSchema,
  correct: z.number(),
  evaluatedAttempts: z.number(),
  successRate: z.number().nullable(),
  rankingEligible: z.boolean(),
});
export const reportSchema = z.strictObject({
  formatVersion: z.literal(1),
  suiteId: z.string(),
  suiteVersion: z.string(),
  suiteFingerprint: z.string(),
  contractFingerprint: z.string(),
  generatedAt: z.iso.datetime(),
  replay: z.boolean(),
  totalCases: z.number().int(),
  responseCount: z.number().int(),
  groups: z.array(groupSchema),
  results: z.array(
    z.strictObject({
      recordId: z.string(),
      caseId: z.string(),
      status: z.enum(statuses as [EvaluationStatus, ...EvaluationStatus[]]),
      passed: z.boolean(),
      replayed: z.boolean(),
      findings: z.array(
        z.strictObject({
          path: z.string(),
          message: z.string(),
          expected: z.unknown().optional(),
          actual: z.unknown().optional(),
        }),
      ),
    }),
  ),
});
export type BenchmarkReport = z.infer<typeof reportSchema>;
export function mergeResponses(...files: ResponseRecord[][]): ResponseRecord[] {
  const records = new Map<string, ResponseRecord>();
  for (const record of files.flat()) {
    const previous = records.get(record.id);
    if (previous && stableJson(previous) !== stableJson(record))
      throw new Error(`Konflikt treści dla ID odpowiedzi ${record.id}.`);
    records.set(record.id, record);
  }
  return responseFileSchema.parse({
    formatVersion: 1,
    responses: [...records.values()],
  }).responses;
}
export function createBenchmarkReport(
  input: ResponseRecord[],
  suite: BenchmarkSuite,
  options: EvaluationOptions = {},
  generatedAt = new Date().toISOString(),
): BenchmarkReport {
  const records = mergeResponses(input);
  const currentContract = contractFingerprint(),
    currentSuite = suiteFingerprint(suite);
  const results = records.map((record) =>
    evaluateResponse(record, suite, {
      ...options,
      fingerprints: { contract: currentContract, suite: currentSuite },
    }),
  );
  const groups = new Map<
    string,
    { records: ResponseRecord[]; evaluations: Evaluation[] }
  >();
  records.forEach((record, i) => {
    const key = fingerprint({
      model: record.model,
      runId: record.runId,
      source: record.source,
      contract: record.contractFingerprint,
      suite: record.suiteFingerprint,
    });
    const group = groups.get(key) ?? { records: [], evaluations: [] };
    group.records.push(record);
    group.evaluations.push(results[i]);
    groups.set(key, group);
  });
  return {
    formatVersion: 1,
    suiteId: suite.suiteId,
    suiteVersion: suite.suiteVersion,
    suiteFingerprint: currentSuite,
    contractFingerprint: currentContract,
    generatedAt,
    replay: Boolean(options.replay),
    totalCases: suite.cases.length,
    responseCount: records.length,
    results,
    groups: [...groups.entries()].map(([key, group]) => {
      const first = group.records[0];
      const answered = new Set(
        group.records
          .filter((r) => suite.cases.some((c) => c.id === r.caseId))
          .map((r) => r.caseId),
      );
      const counts = Object.fromEntries(
        statuses.map((status) => [
          status,
          group.evaluations.filter((e) => e.status === status).length,
        ]),
      ) as z.infer<typeof countsSchema>;
      const correct = counts.pass + counts.unsupported,
        evaluatedAttempts = correct + counts.ai_error;
      return {
        key,
        recordIds: group.records.map((r) => r.id),
        responseContractFingerprint: first.contractFingerprint,
        responseSuiteFingerprint: first.suiteFingerprint,
        model: `${first.model.provider} / ${first.model.name} / ${first.model.version}`,
        runId: first.runId,
        source: first.source,
        attempts: group.records.length,
        answeredCases: answered.size,
        missingCaseIds: suite.cases
          .filter((c) => !answered.has(c.id))
          .map((c) => c.id),
        counts,
        correct,
        evaluatedAttempts,
        successRate: evaluatedAttempts
          ? +((correct / evaluatedAttempts) * 100).toFixed(2)
          : null,
        rankingEligible:
          first.source === "external" &&
          !options.replay &&
          first.contractFingerprint === currentContract &&
          first.suiteFingerprint === currentSuite &&
          evaluatedAttempts > 0,
      };
    }),
  };
}
const cell = (value: string | number) =>
  String(value)
    .replace(/[\\`*_<>|]/g, "\\$&")
    .replace(/[\r\n]+/g, " ");
export function reportMarkdown(report: BenchmarkReport): string {
  const lines = [
    "# GPTMEBLE — raport benchmarku AI",
    "",
    `Zestaw: ${report.suiteId} ${report.suiteVersion}; przypadki: ${report.totalCases}; zapisane odpowiedzi: ${report.responseCount}.`,
    `Kontrakt: ${report.contractFingerprint}; zestaw: ${report.suiteFingerprint}.`,
    `Utworzono: ${report.generatedAt}; ponowne przeliczenie: ${report.replay ? "tak — wynik diagnostyczny, poza rankingiem" : "nie"}.`,
    "",
    "Źródło external oznacza ręcznie zadeklarowaną odpowiedź modelu. Reference/synthetic to kontrola narzędzi, nigdy dowód skuteczności zewnętrznego AI. Każda próba jest liczona, bez wybierania najlepszej odpowiedzi. Wynik procentowy obejmuje odpowiedzi poprawne, poprawne odrzucenia i poprawnie wykryte ograniczenia; błędy infrastruktury i nieaktualne odpowiedzi są liczone osobno.",
    "",
    "| Model / wersja | Seria | Źródło | Pokrycie | Próby | Poprawne | Błędy AI | Silnik | Schemat | Nieaktualne | Skuteczność | Ranking |",
    "|---|---|---|---|---|---|---|---|---|---|---|---|",
  ];
  for (const group of report.groups)
    lines.push(
      `| ${cell(group.model)} | ${cell(group.runId)} | ${group.source} | ${group.answeredCases}/${report.totalCases} | ${group.attempts} | ${group.correct} (w tym ograniczenia ${group.counts.unsupported}) | ${group.counts.ai_error} | ${group.counts.engine_error} | ${group.counts.schema_error} | ${group.counts.stale} | ${group.successRate ?? "—"}${group.successRate === null ? "" : "%"} | ${group.rankingEligible ? "tak" : "nie"} |`,
    );
  if (!report.groups.some((g) => g.rankingEligible))
    lines.push(
      "",
      "**Brak wyników zewnętrznych modeli kwalifikujących się do rankingu.**",
    );
  for (const group of report.groups)
    lines.push(
      "",
      `Grupa ${group.key}: kontrakt odpowiedzi ${cell(group.responseContractFingerprint)}, zestaw odpowiedzi ${cell(group.responseSuiteFingerprint)}.`,
    );
  lines.push(
    "",
    "## Wyniki przypadków",
    "",
    "| ID odpowiedzi | Przypadek | Wynik | Diagnostyka |",
    "|---|---|---|---|",
  );
  for (const result of report.results)
    lines.push(
      `| ${cell(result.recordId)} | ${cell(result.caseId)} | ${result.status} | ${cell(result.findings.map((f) => `${f.path}: ${f.message}`).join("; ") || "OK")} |`,
    );
  return lines.join("\n") + "\n";
}
export function compareReports(a: BenchmarkReport, b: BenchmarkReport) {
  if (
    a.contractFingerprint !== b.contractFingerprint ||
    a.suiteFingerprint !== b.suiteFingerprint ||
    a.replay ||
    b.replay
  )
    return {
      comparable: false as const,
      reason:
        "Inny kontrakt/zestaw lub diagnostyczny replay. Przelicz archiwum jawnie albo zbierz nowe odpowiedzi; nie twórz rankingu różnych poleceń.",
      rows: [],
    };
  const externalResults = (report: BenchmarkReport) => {
    const eligible = new Set(
      report.groups.filter((g) => g.rankingEligible).flatMap((g) => g.key),
    );
    return {
      eligible: eligible.size,
      results: report.results
        .filter((result) =>
          report.groups.some(
            (group) =>
              group.rankingEligible &&
              group.recordIds.includes(result.recordId),
          ),
        )
        .filter((result) =>
          ["pass", "ai_error", "unsupported"].includes(result.status),
        ),
      groups: report.groups
        .filter((g) => g.rankingEligible)
        .map((g) => ({
          model: g.model,
          runId: g.runId,
          successRate: g.successRate,
          answeredCases: g.answeredCases,
          missingCases: g.missingCaseIds.length,
          attempts: g.attempts,
        })),
    };
  };
  const left = externalResults(a),
    right = externalResults(b);
  if (!left.eligible || !right.eligible)
    return {
      comparable: false as const,
      reason:
        "Oba raporty muszą zawierać bieżące odpowiedzi external. Kontrole referencyjne nie są oceną modelu AI.",
      rows: [],
    };
  if (left.groups.length !== 1 || right.groups.length !== 1)
    return {
      comparable: false as const,
      reason:
        "Porównanie punktów procentowych wymaga jednej grupy model/wersja/seria w każdym raporcie. Wygeneruj raporty z odpowiednich plików prób; grupy wielomodelowe są pokazane osobno w tabeli raportu.",
      rows: [],
    };
  const commonCases = [...new Set(left.results.map((r) => r.caseId))]
    .filter((id) => right.results.some((r) => r.caseId === id))
    .sort();
  if (!commonCases.length)
    return {
      comparable: false as const,
      reason:
        "Brak wspólnie ocenionych przypadków. Nie porównuj różnych fragmentów zestawu.",
      rows: [],
    };
  const score = (results: typeof left.results, caseId: string) => {
    const attempts = results.filter((r) => r.caseId === caseId);
    return {
      attempts: attempts.length,
      successRate: +(
        (100 * attempts.filter((r) => r.passed).length) /
        attempts.length
      ).toFixed(2),
    };
  };
  return {
    comparable: true as const,
    reason:
      "Ten sam kontrakt i polecenia. Porównuj łącznie skuteczność, pokrycie i liczbę prób.",
    rows: [
      { report: "A", groups: left.groups },
      { report: "B", groups: right.groups },
    ],
    commonCases: commonCases.map((caseId) => {
      const A = score(left.results, caseId),
        B = score(right.results, caseId);
      return {
        caseId,
        A,
        B,
        deltaPercentagePoints: +(B.successRate - A.successRate).toFixed(2),
      };
    }),
  };
}
