import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { benchmarkSuite } from "../src/benchmarks/catalog";
import { parseResponseFile } from "../src/benchmarks/schema";
import {
  mergeResponses,
  createBenchmarkReport,
  reportMarkdown,
  reportSchema,
  compareReports,
} from "../src/benchmarks/report";

const args = process.argv.slice(2);
function value(flag: string) {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
}
try {
  const out = value("--out") ?? "test-results/benchmark-report";
  mkdirSync(dirname(out), { recursive: true });
  if (args[0] === "compare") {
    if (!args[1] || !args[2])
      throw new Error(
        "Użycie: npm run benchmark -- compare raport-A.json raport-B.json --out ścieżka",
      );
    const comparison = compareReports(
      reportSchema.parse(JSON.parse(readFileSync(args[1], "utf8"))),
      reportSchema.parse(JSON.parse(readFileSync(args[2], "utf8"))),
    );
    writeFileSync(out + ".json", JSON.stringify(comparison, null, 2) + "\n");
    console.log(JSON.stringify(comparison, null, 2));
    if (!comparison.comparable) process.exitCode = 2;
  } else {
    const paths = args.flatMap((arg, i) =>
      arg === "--responses" && args[i + 1] ? [args[i + 1]] : [],
    );
    if (!paths.length) paths.push("benchmarks/responses/reference.v1.json");
    const records = mergeResponses(
      ...paths.map(
        (path) => parseResponseFile(readFileSync(path, "utf8")).responses,
      ),
    );
    const report = createBenchmarkReport(records, benchmarkSuite, {
      replay: args.includes("--replay"),
    });
    writeFileSync(out + ".json", JSON.stringify(report, null, 2) + "\n");
    writeFileSync(out + ".md", reportMarkdown(report));
    console.log(
      JSON.stringify(
        {
          cases: report.totalCases,
          responses: report.responseCount,
          groups: report.groups.map(
            ({
              model,
              source,
              attempts,
              answeredCases,
              counts,
              successRate,
              rankingEligible,
            }) => ({
              model,
              source,
              attempts,
              answeredCases,
              counts,
              successRate,
              rankingEligible,
            }),
          ),
          output: out,
        },
        null,
        2,
      ),
    );
    if (report.results.some((r) => !r.passed)) process.exitCode = 1;
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
