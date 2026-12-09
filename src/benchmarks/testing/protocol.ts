import { z } from "zod";
import { createAiDocumentation, fingerprint } from "../../ai/contract";
import { API_VERSION } from "../../api";
import { MAX_IMPORT_BYTES } from "../../domain/schema";
import { testingCatalog, type LabCase } from "./catalog";
export const categories = [
  "CONTRACT_ERROR",
  "AI_ERROR",
  "SCHEMA_ERROR",
  "VALIDATION_ERROR",
  "GEOMETRY_ERROR",
  "PARTS_ERROR",
  "IMPORT_ERROR",
  "UI_ERROR",
  "TEST_ERROR",
  "ENVIRONMENT_ERROR",
  "UNSUPPORTED",
  "REJECTED",
  "NEEDS_CLARIFICATION",
] as const;
export type Category = (typeof categories)[number];
export const refusal = z.discriminatedUnion("status", [
  z.strictObject({
    status: z.literal("unsupported"),
    features: z.array(z.string()).min(1),
    reason: z.string().min(3),
  }),
  z.strictObject({ status: z.literal("rejected"), reason: z.string().min(3) }),
  z.strictObject({
    status: z.literal("needs_clarification"),
    missing: z.array(z.string()).min(1),
    questions: z.array(z.string().min(3)).min(1),
    reason: z.string().min(3),
  }),
]);
export interface Check {
  name: string;
  status: "PASS" | "FAIL" | "N/A" | "BLOCKED";
  category?: Category;
  detail: string;
}
export interface Assessment {
  status: "PASS" | "FAIL" | "SKIPPED";
  category: Category | null;
  checks: Check[];
  actual: unknown;
}
const jsonText = z
  .string()
  .refine(
    (v) => new TextEncoder().encode(v).length <= MAX_IMPORT_BYTES,
    "Tekst przekracza 2 MiB.",
  );
export const runRecordSchema = z.strictObject({
  formatVersion: z.literal(2),
  id: z.string().min(1).max(150),
  caseId: z.string().regex(/^[A-I]\d{2}$/),
  step: z.number().int().min(0).max(10),
  repeat: z.number().int().min(1).max(100),
  attempt: z.number().int().min(1),
  runId: z.string().min(1).max(100),
  conversationId: z.string().min(1).max(150),
  createdAt: z.iso.datetime(),
  durationMs: z.number().nonnegative().finite(),
  source: z.enum(["manual-chatgpt", "api", "reference", "synthetic"]),
  model: z.string().min(1).max(150),
  build: z.strictObject({
    commit: z.string(),
    dirty: z.boolean(),
    applicationVersion: z.string(),
    apiVersion: z.string(),
    schemaVersion: z.literal(1),
  }),
  contractHash: z.string(),
  suiteHash: z.string(),
  caseHash: z.string(),
  prompt: jsonText,
  rawResponse: jsonText,
  expected: z.json(),
  assessment: z.strictObject({
    status: z.enum(["PASS", "FAIL", "SKIPPED"]),
    category: z.enum(categories).nullable(),
    checks: z.array(
      z.strictObject({
        name: z.string(),
        status: z.enum(["PASS", "FAIL", "N/A", "BLOCKED"]),
        category: z.enum(categories).optional(),
        detail: z.string(),
      }),
    ),
    actual: z.json(),
  }),
  attachments: z
    .array(
      z.strictObject({
        file: z.string().max(200),
        sha256: z.string().max(100),
        kind: z.enum(["drawing", "render", "photo"]),
      }),
    )
    .max(4),
  isolation: z.strictObject({
    freshConversation: z.boolean(),
    temporary: z.boolean(),
    customInstructionsOff: z.boolean(),
    operatorAttested: z.boolean(),
  }),
  usage: z
    .strictObject({
      inputTokens: z.number().int().nonnegative(),
      outputTokens: z.number().int().nonnegative(),
      reservedMicroUsd: z.number().int().nonnegative(),
    })
    .optional(),
});
export type RunRecord = z.infer<typeof runRecordSchema>;
export const archiveSchema = z
  .strictObject({
    formatVersion: z.literal(2),
    records: z.array(runRecordSchema).max(2000),
  })
  .superRefine((a, ctx) => {
    if (new Set(a.records.map((r) => r.id)).size !== a.records.length)
      ctx.addIssue({ code: "custom", message: "Powtórzone ID prób." });
    if (
      new TextEncoder().encode(JSON.stringify(a, null, 2)).length >
      20 * 1024 * 1024
    )
      ctx.addIssue({ code: "custom", message: "Archiwum przekracza 20 MiB." });
  });
export function parseArchive(text: string) {
  if (new TextEncoder().encode(text).length > 20 * 1024 * 1024)
    throw new Error("Archiwum przekracza 20 MiB.");
  return archiveSchema.parse(JSON.parse(text));
}
export function mergeRuns(...groups: RunRecord[][]) {
  const records = new Map<string, RunRecord>();
  for (const r of groups.flat()) {
    const old = records.get(r.id);
    if (old && fingerprint(old) !== fingerprint(r))
      throw new Error("Konflikt ID próby.");
    records.set(r.id, r);
  }
  return archiveSchema.parse({
    formatVersion: 2,
    records: [...records.values()].sort(
      (a, b) => a.createdAt.localeCompare(b.createdAt) || a.attempt - b.attempt,
    ),
  }).records;
}
export const contractHash = () => fingerprint(createAiDocumentation());
export const caseHash = (test: LabCase) => fingerprint(test);
export const testingHash = () =>
  fingerprint({ cases: testingCatalog, contract: contractHash(), protocol: 2 });
export function publicPrompt(test: LabCase, step = 0) {
  const s = test.steps[step];
  if (!s) throw new Error("Nieznany krok.");
  // Deliberate allowlist: oracle/expected geometry/source code never enter this boundary.
  return (
    (step === 0 ? createAiDocumentation() + "\n\n" : "") +
    "Polecenie użytkownika:\n" +
    s.prompt +
    (s.initialProject
      ? "\nIstniejący projekt do sprawdzenia lub modyfikacji:\n" +
        JSON.stringify(s.initialProject, null, 2)
      : "")
  );
}
declare const __GPTMEBLE_BUILD__: {
  commit: string;
  dirty: boolean;
  applicationVersion: string;
};
export function buildInfo() {
  return {
    ...(typeof __GPTMEBLE_BUILD__ === "undefined"
      ? { commit: "unknown", dirty: true, applicationVersion: "0.1.0-alpha" }
      : __GPTMEBLE_BUILD__),
    apiVersion: API_VERSION,
    schemaVersion: 1 as const,
  };
}
export function newRunRecord(
  test: LabCase,
  step: number,
  rawResponse: string,
  assessment: Assessment,
  meta: Partial<
    Pick<
      RunRecord,
      | "build"
      | "repeat"
      | "attempt"
      | "runId"
      | "conversationId"
      | "durationMs"
      | "source"
      | "model"
      | "isolation"
      | "attachments"
      | "usage"
    >
  > = {},
): RunRecord {
  return runRecordSchema.parse({
    formatVersion: 2,
    id: crypto.randomUUID(),
    caseId: test.id,
    step,
    repeat: 1,
    attempt: 1,
    runId: "manual",
    conversationId: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    durationMs: 0,
    source: "synthetic",
    model: "nie podano",
    build: buildInfo(),
    contractHash: contractHash(),
    suiteHash: testingHash(),
    caseHash: caseHash(test),
    prompt: publicPrompt(test, step),
    rawResponse,
    expected: test.steps[step].expected,
    assessment: JSON.parse(JSON.stringify(assessment)),
    attachments: [],
    isolation: {
      freshConversation: false,
      temporary: false,
      customInstructionsOff: false,
      operatorAttested: false,
    },
    ...meta,
  });
}
