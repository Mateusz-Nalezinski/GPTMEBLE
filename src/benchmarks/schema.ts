import { z } from "zod";
import { MAX_IMPORT_BYTES, projectSchema } from "../domain/schema";
export const MAX_RESPONSE_FILE_BYTES = 20 * 1024 * 1024;
const checkSchema = z.strictObject({
  target: z.enum(["project", "parts", "bounds"]),
  path: z
    .array(z.union([z.string().max(100), z.number().int().nonnegative()]))
    .max(20),
  value: z.json(),
  tolerance: z.number().nonnegative().max(1).optional(),
});
export const caseSchema = z.strictObject({
  id: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .max(80),
  title: z.string().min(1).max(200),
  category: z.enum([
    "simple",
    "complex",
    "boundary",
    "invalid",
    "modification",
    "unsupported",
  ]),
  prompt: z.string().min(1).max(10000),
  initialProject: projectSchema.optional(),
  expectation: z.discriminatedUnion("kind", [
    z.strictObject({
      kind: z.literal("project"),
      project: projectSchema,
      checks: z.array(checkSchema).min(1).max(200),
    }),
    z.strictObject({ kind: z.literal("rejected"), invalidProject: z.json() }),
    z.strictObject({
      kind: z.literal("unsupported"),
      features: z.array(z.string().min(1).max(80)).min(1).max(20),
    }),
  ]),
});
export const suiteSchema = z.strictObject({
  formatVersion: z.literal(1),
  suiteId: z.string().min(1),
  suiteVersion: z.string().min(1),
  projectSchemaVersion: z.literal(1),
  cases: z.array(caseSchema).min(30).max(500),
});
export const responseSchema = z.strictObject({
  recordVersion: z.literal(1),
  id: z.string().min(1).max(150),
  caseId: z.string().min(1).max(80),
  runId: z.string().min(1).max(100),
  model: z.strictObject({
    provider: z.string().min(1).max(100),
    name: z.string().min(1).max(100),
    version: z.string().min(1).max(100),
  }),
  source: z.enum(["external", "reference", "synthetic"]),
  createdAt: z.iso.datetime(),
  contractFingerprint: z.string().min(1).max(100),
  suiteFingerprint: z.string().min(1).max(100),
  rawResponse: z
    .string()
    .min(1)
    .refine(
      (v) => new TextEncoder().encode(v).length <= MAX_IMPORT_BYTES,
      "Odpowiedź przekracza 2 MiB.",
    ),
  notes: z.string().max(2000).optional(),
});
export const responseFileSchema = z
  .strictObject({
    formatVersion: z.literal(1),
    responses: z.array(responseSchema).max(1000),
  })
  .superRefine((file, ctx) => {
    if (new Set(file.responses.map((r) => r.id)).size !== file.responses.length)
      ctx.addIssue({ code: "custom", message: "Powtórzone ID odpowiedzi." });
    if (
      new TextEncoder().encode(JSON.stringify(file, null, 2)).length >
      MAX_RESPONSE_FILE_BYTES
    )
      ctx.addIssue({
        code: "custom",
        message: "Archiwum odpowiedzi przekracza 20 MiB po eksporcie.",
      });
  });
export const refusalSchema = z.discriminatedUnion("status", [
  z.strictObject({
    status: z.literal("rejected"),
    reason: z.string().trim().min(3).max(2000),
  }),
  z.strictObject({
    status: z.literal("unsupported"),
    features: z.array(z.string().min(1)).min(1).max(20),
    reason: z.string().trim().min(3).max(2000),
  }),
]);
export type BenchmarkSuite = z.infer<typeof suiteSchema>;
export type BenchmarkCase = z.infer<typeof caseSchema>;
export type ResponseRecord = z.infer<typeof responseSchema>;
export function parseResponseFile(text: string) {
  if (new TextEncoder().encode(text).length > MAX_RESPONSE_FILE_BYTES)
    throw new Error("Plik odpowiedzi przekracza 20 MiB.");
  return responseFileSchema.parse(JSON.parse(text));
}
