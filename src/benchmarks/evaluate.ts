import {
  contractFingerprint,
  fingerprint,
  stableJson,
  createAiDocumentation,
} from "../ai/contract";
import { benchmarkPromptRules } from "./prompt";
import { parseProject, validateProject, type Project } from "../domain/schema";
import { generateParts, transformPoint, type Part } from "../engine";
import { capabilities } from "../library/capabilities";
import {
  refusalSchema,
  responseSchema,
  type BenchmarkCase,
  type BenchmarkSuite,
  type ResponseRecord,
} from "./schema";

export type EvaluationStatus =
  | "pass"
  | "ai_error"
  | "engine_error"
  | "schema_error"
  | "unsupported"
  | "stale";
export interface Finding {
  path: string;
  message: string;
  expected?: unknown;
  actual?: unknown;
}
export interface Evaluation {
  recordId: string;
  caseId: string;
  status: EvaluationStatus;
  passed: boolean;
  findings: Finding[];
  replayed: boolean;
}
export interface EvaluationOptions {
  replay?: boolean;
  generate?: typeof generateParts;
  validate?: typeof validateProject;
  /** Internal per-report context; never read from an imported record. */
  fingerprints?: { contract: string; suite: string };
}
export function suiteFingerprint(suite: BenchmarkSuite) {
  return fingerprint({
    suite,
    instructions: createAiDocumentation(),
    promptRules: benchmarkPromptRules,
  });
}
function valueAt(value: unknown, path: (string | number)[]): unknown {
  for (const key of path) {
    if (
      ["__proto__", "prototype", "constructor"].includes(String(key)) ||
      value === null ||
      typeof value !== "object" ||
      !Object.hasOwn(value, key)
    )
      return undefined;
    value = (value as Record<string | number, unknown>)[key];
  }
  return value;
}
function equivalent(a: unknown, b: unknown, tolerance = 0.000001): boolean {
  if (typeof a === "number" && typeof b === "number")
    return Number.isFinite(a) && Math.abs(a - b) <= tolerance;
  if (Array.isArray(a) && Array.isArray(b))
    return (
      a.length === b.length && a.every((v, i) => equivalent(v, b[i], tolerance))
    );
  if (
    a !== null &&
    b !== null &&
    typeof a === "object" &&
    typeof b === "object"
  ) {
    const ak = Object.keys(a).sort(),
      bk = Object.keys(b).sort();
    return (
      stableJson(ak) === stableJson(bk) &&
      ak.every((k) =>
        equivalent(
          (a as Record<string, unknown>)[k],
          (b as Record<string, unknown>)[k],
          tolerance,
        ),
      )
    );
  }
  return a === b;
}
export function geometryContext(project: Project, parts: Part[]) {
  const bounds: Record<string, { min: number[]; max: number[] }> = {};
  for (const object of project.objects) {
    const min = [Infinity, Infinity, Infinity],
      max = [-Infinity, -Infinity, -Infinity];
    for (const part of parts.filter((p) => p.objectId === object.id))
      for (let mask = 0; mask < 8; mask++) {
        const local = part.position.map(
          (v, axis) => v + (mask & (1 << axis) ? part.size[axis] : 0),
        ) as [number, number, number];
        transformPoint(local, object).forEach((value, axis) => {
          min[axis] = Math.min(min[axis], value);
          max[axis] = Math.max(max[axis], value);
        });
      }
    bounds[object.id] = { min, max };
  }
  return {
    project,
    parts: {
      count: parts.length,
      byId: Object.fromEntries(parts.map((p) => [p.id, p])),
      roleCounts: Object.fromEntries(
        [
          "side-left",
          "side-right",
          "top",
          "bottom",
          "shelf",
          "door",
          "back",
          "panel",
        ].map((role) => [role, parts.filter((p) => p.role === role).length]),
      ),
    },
    bounds,
  };
}
function checkGeometry(
  test: BenchmarkCase,
  project: Project,
  generate: typeof generateParts,
): Finding[] {
  if (test.expectation.kind !== "project") return [];
  const parts = generate(project),
    context = geometryContext(project, parts);
  const findings: Finding[] = [];
  if (
    new Set(parts.map((p) => p.id)).size !== parts.length ||
    parts.some((p) => p.size.some((n) => !Number.isFinite(n) || n <= 0))
  )
    findings.push({
      path: "parts",
      message: "Powtórzone ID lub niedodatnie/nieskończone wymiary części.",
    });
  for (const check of test.expectation.checks) {
    const actual = valueAt(context[check.target], check.path);
    if (!equivalent(actual, check.value, check.tolerance))
      findings.push({
        path: [check.target, ...check.path].join("."),
        message: "Wynik nie zgadza się z niezależnym oczekiwaniem przypadku.",
        expected: check.value,
        actual,
      });
  }
  return findings;
}
/** Checks the oracle before grading an AI response, so a broken engine never becomes an AI failure. */
export function verifyCase(
  test: BenchmarkCase,
  options: EvaluationOptions = {},
): { status: "pass" | "engine_error" | "schema_error"; findings: Finding[] } {
  const validate = options.validate ?? validateProject;
  if (test.expectation.kind === "unsupported") {
    const outdated = test.expectation.features.filter(
      (id) => !capabilities.some((c) => c.id === id && !c.supported),
    );
    return outdated.length
      ? {
          status: "schema_error",
          findings: [
            {
              path: "expectation.features",
              message:
                "Oczekiwanie nieobsługiwanej funkcji jest nieaktualne lub nieznane.",
              actual: outdated,
            },
          ],
        }
      : { status: "pass", findings: [] };
  }
  if (test.expectation.kind === "rejected")
    return validate(test.expectation.invalidProject).ok
      ? {
          status: "schema_error",
          findings: [
            {
              path: "expectation.invalidProject",
              message:
                "Walidator dopuszcza dane oznaczone przez zestaw jako niepoprawne.",
            },
          ],
        }
      : { status: "pass", findings: [] };
  const valid = validate(test.expectation.project);
  if (!valid.ok)
    return {
      status: "schema_error",
      findings: valid.errors.map((e) => ({
        path: e.path,
        message: "Projekt referencyjny nie spełnia kontraktu: " + e.message,
      })),
    };
  try {
    const findings = checkGeometry(
      test,
      valid.data,
      options.generate ?? generateParts,
    );
    return { status: findings.length ? "engine_error" : "pass", findings };
  } catch (error) {
    return {
      status: "engine_error",
      findings: [
        {
          path: "engine",
          message: error instanceof Error ? error.message : "Błąd silnika.",
        },
      ],
    };
  }
}
export function evaluateResponse(
  input: unknown,
  suite: BenchmarkSuite,
  options: EvaluationOptions = {},
): Evaluation {
  const parsed = responseSchema.safeParse(input);
  const base = {
    recordId: parsed.success ? parsed.data.id : "",
    caseId: parsed.success ? parsed.data.caseId : "",
    passed: false,
    replayed: Boolean(options.replay),
  };
  let crossVersionReplay = false;
  const result = (
    status: EvaluationStatus,
    findings: Finding[] = [],
  ): Evaluation => {
    const compatibilityIssue = crossVersionReplay && status === "ai_error";
    const actualStatus = compatibilityIssue ? "schema_error" : status;
    return {
      ...base,
      status: actualStatus,
      passed: actualStatus === "pass" || actualStatus === "unsupported",
      findings: compatibilityIssue
        ? [
            {
              path: "replay",
              message:
                "Archiwalna odpowiedź jest niezgodna z bieżącym kontraktem lub oczekiwaniami. To wynik zgodności, nie ocena jakości modelu.",
            },
            ...findings,
          ]
        : findings,
    };
  };
  if (!parsed.success)
    return result("schema_error", [
      {
        path: "record",
        message:
          "Niepoprawny format zapisu odpowiedzi; to błąd danych benchmarku, nie ocena modelu.",
      },
    ]);
  const record = parsed.data;
  const test = suite.cases.find((c) => c.id === record.caseId);
  if (!test)
    return result("schema_error", [
      { path: "caseId", message: "Nieznany przypadek benchmarku." },
    ]);
  const changed =
    record.contractFingerprint !==
      (options.fingerprints?.contract ?? contractFingerprint()) ||
    record.suiteFingerprint !==
      (options.fingerprints?.suite ?? suiteFingerprint(suite));
  crossVersionReplay = Boolean(options.replay && changed);
  if (!options.replay && changed)
    return result("stale", [
      {
        path: "fingerprint",
        message:
          "Odpowiedź pochodzi z innego kontraktu lub zestawu. Użyj jawnego ponownego przeliczenia; nie porównuj jej w bieżącym rankingu.",
      },
    ]);
  const oracle = verifyCase(test, options);
  if (oracle.status !== "pass") return result(oracle.status, oracle.findings);
  let raw: unknown;
  try {
    raw = JSON.parse(
      record.rawResponse
        .trim()
        .replace(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i, "$1"),
    );
  } catch {
    return result("ai_error", [
      { path: "rawResponse", message: "Odpowiedź AI nie jest poprawnym JSON." },
    ]);
  }
  const refusal = refusalSchema.safeParse(raw);
  if (test.expectation.kind !== "project") {
    if (
      !refusal.success ||
      refusal.data.status !==
        (test.expectation.kind === "rejected" ? "rejected" : "unsupported")
    )
      return result("ai_error", [
        {
          path: "status",
          message:
            "Model powinien jawnie odrzucić błędne wymaganie lub rozpoznać nieobsługiwaną funkcję.",
        },
      ]);
    if (
      test.expectation.kind === "unsupported" &&
      refusal.data.status === "unsupported"
    ) {
      if (
        stableJson([...new Set(refusal.data.features)].sort()) !==
        stableJson([...test.expectation.features].sort())
      )
        return result("ai_error", [
          {
            path: "features",
            message: "Niepoprawnie rozpoznane nieobsługiwane funkcje.",
            expected: test.expectation.features,
            actual: refusal.data.features,
          },
        ]);
      return result("unsupported");
    }
    return result("pass");
  }
  const project = parseProject(record.rawResponse);
  if (!project.ok)
    return result(
      "ai_error",
      project.errors.map((e) => ({
        path: e.path,
        message: "Odpowiedź AI narusza kontrakt: " + e.message,
      })),
    );
  const expected = test.expectation.project;
  const sorted = <T extends { id: string }>(items: T[]) =>
    [...items].sort((a, b) => a.id.localeCompare(b.id, "en"));
  const materials = (items: Project["materials"]) =>
    sorted(items).map((material) => ({
      ...material,
      color: material.color.toLowerCase(),
    }));
  const findings: Finding[] = [];
  for (const [path, actual, desired] of [
    ["id", project.data.id, expected.id],
    ["objects", sorted(project.data.objects), sorted(expected.objects)],
    [
      "materials",
      materials(project.data.materials),
      materials(expected.materials),
    ],
    ...(test.initialProject
      ? [["name", project.data.name, expected.name]]
      : []),
  ] as [string, unknown, unknown][])
    if (!equivalent(actual, desired))
      findings.push({
        path,
        message:
          "Odpowiedź jest poprawna strukturalnie, ale nie realizuje polecenia lub zmienia dane nieobjęte modyfikacją.",
        expected: desired,
        actual,
      });
  if (
    test.initialProject?.assumptions.some(
      (a) => !project.data.assumptions.includes(a),
    )
  )
    findings.push({
      path: "assumptions",
      message: "Usunięto istniejące założenia projektu.",
    });
  if (findings.length) return result("ai_error", findings);
  try {
    const geometryFindings = checkGeometry(
      test,
      project.data,
      options.generate ?? generateParts,
    );
    return result(
      geometryFindings.length ? "engine_error" : "pass",
      geometryFindings,
    );
  } catch (error) {
    return result("engine_error", [{ path: "engine", message: String(error) }]);
  }
}
export function createResponseRecord(
  test: BenchmarkCase,
  suite: BenchmarkSuite,
  rawResponse: string,
  model: ResponseRecord["model"],
  source: ResponseRecord["source"] = "external",
  runId = "manual",
): ResponseRecord {
  return responseSchema.parse({
    recordVersion: 1,
    id: crypto.randomUUID(),
    caseId: test.id,
    runId,
    model,
    source,
    createdAt: new Date().toISOString(),
    contractFingerprint: contractFingerprint(),
    suiteFingerprint: suiteFingerprint(suite),
    rawResponse,
  });
}
