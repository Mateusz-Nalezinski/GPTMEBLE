import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  renameSync,
} from "node:fs";
import { basename, dirname, extname } from "node:path";
import { z } from "zod";
import {
  testingCatalog,
  type Group,
  type Suite,
} from "../src/benchmarks/testing/catalog";
import {
  apiJob,
  evaluateTask,
  planTasks,
  previousProject,
  replayRuns,
} from "../src/benchmarks/testing/run";
import {
  buildInfo,
  contractHash,
  mergeRuns,
  newRunRecord,
  parseArchive,
  publicPrompt,
  type Category,
  type RunRecord,
} from "../src/benchmarks/testing/protocol";
import {
  compareTestingRuns,
  testingHtml,
  testingReport,
} from "../src/benchmarks/testing/report";
import { createOpenAiProvider, type InputMessage } from "./providers/openai";
const args = process.argv.slice(2);
function value(flag: string) {
  const i = args.indexOf(flag);
  if (i < 0) return undefined;
  if (!args[i + 1] || args[i + 1].startsWith("--"))
    throw new Error("Brak wartości " + flag);
  return args[i + 1];
}
const out = value("--out") ?? "test-results/ai-testing";
function write(path: string, data: unknown) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(
    path + ".tmp",
    typeof data === "string" ? data : JSON.stringify(data, null, 2) + "\n",
  );
  renameSync(path + ".tmp", path);
}
const load = (path: string) => parseArchive(readFileSync(path, "utf8")).records;
function report(records: RunRecord[]) {
  const result = testingReport(records);
  write(out + ".json", result);
  write(out + ".html", testingHtml(result));
  console.log(
    JSON.stringify(
      {
        cases: result.caseCount,
        PASS: result.pass,
        FAIL: result.fail,
        SKIP: result.skipped,
        NOT_RUN: result.notRun,
        groups: result.groups,
      },
      null,
      2,
    ),
  );
  return result;
}
function git(args: string[]) {
  try {
    return execFileSync("git", args, { encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
}
const build = {
  ...buildInfo(),
  commit: git(["rev-parse", "HEAD"]),
  dirty: git(["status", "--porcelain"]) !== "",
};
async function main() {
  if (args[0] === "report" || args[0] === "replay") {
    const records = load(
      value("--responses") ?? "test-results/ai-testing.history.json",
    );
    report(records);
    if (args[0] === "replay") write(out + ".replay.json", replayRuns(records));
    return;
  }
  if (args[0] === "compare") {
    if (!args[1] || !args[2])
      throw new Error("compare archiwum-A.json archiwum-B.json");
    const r = compareTestingRuns(load(args[1]), load(args[2]));
    write(out + ".comparison.json", r);
    console.log(JSON.stringify(r, null, 2));
    if (!r.comparable) process.exitCode = 2;
    return;
  }
  const suite = z
    .enum(["SMOKE", "STANDARD", "EXTENDED"])
    .parse(value("--suite") ?? "STANDARD") as Suite;
  let tasks = planTasks({
    suite,
    group: value("--group") as Group | undefined,
    caseId: value("--case"),
    repeats: value("--repeat") ? Number(value("--repeat")) : undefined,
  });
  if (!tasks.length)
    throw new Error("Pusty zakres testów. Sprawdź kategorię, ID i zestaw.");
  if (args[0] === "prepare") {
    write(
      out + ".job.json",
      apiJob(tasks, value("--model") ?? "WYBIERZ MODEL"),
    );
    console.log("Publiczne zadanie zapisane. Nie wykonano wywołań modelu.");
    return;
  }
  const providerName = value("--provider") ?? "reference";
  if (!["reference", "openai"].includes(providerName))
    throw new Error(
      "Provider: reference albo openai. Dla ChatGPT użyj panelu ręcznego.",
    );
  let provider: ReturnType<typeof createOpenAiProvider> | undefined;
  if (providerName === "openai") {
    const config = value("--config"),
      ledger = value("--ledger");
    if (!config || !ledger)
      throw new Error("API wymaga --config i --ledger oraz --allow-paid.");
    provider = createOpenAiProvider({
      config: JSON.parse(readFileSync(config, "utf8")),
      key: process.env.OPENAI_API_KEY ?? "",
      allowPaid: args.includes("--allow-paid"),
      ledger,
    });
    const jobPath = value("--job");
    if (jobPath) {
      const job = z
        .strictObject({
          formatVersion: z.literal(1),
          model: z.string(),
          contractHash: z.string(),
          paid: z.literal(false),
          tasks: z
            .array(
              z.object({
                caseId: z.string(),
                step: z.number().int().nonnegative(),
                repeat: z.number().int().min(1).max(10),
                conversationId: z.string(),
                prompt: z.string(),
                image: z
                  .object({ file: z.string(), kind: z.string() })
                  .optional(),
              }),
            )
            .min(1)
            .max(1000),
        })
        .parse(JSON.parse(readFileSync(jobPath, "utf8")));
      if (job.contractHash !== contractHash() || job.model !== provider.model)
        throw new Error(
          "Nieaktualne zadanie lub niezgodny model. Przygotuj nowe zadanie.",
        );
      const seen = new Map<
        string,
        { caseId: string; repeat: number; step: number }
      >();
      for (const t of job.tasks) {
        const c = testingCatalog.find((c) => c.id === t.caseId),
          prev = seen.get(t.conversationId);
        if (
          !c ||
          !c.steps[t.step] ||
          t.prompt !== publicPrompt(c, t.step) ||
          JSON.stringify(t.image) !==
            JSON.stringify(
              c.image ? { file: c.image.file, kind: c.image.kind } : undefined,
            ) ||
          t.step !== (prev ? prev.step + 1 : 0) ||
          (prev && (prev.caseId !== t.caseId || prev.repeat !== t.repeat))
        )
          throw new Error(
            "Niezgodny prompt/obraz lub kolejność rozmowy w zadaniu.",
          );
        seen.set(t.conversationId, { ...t });
      }
      tasks = job.tasks.map(({ caseId, step, repeat, conversationId }) => ({
        caseId,
        step,
        repeat,
        conversationId,
      }));
    }
  }
  console.log(
    provider
      ? "Oficjalne płatne API: jawnie skonfigurowane."
      : "REFERENCE: kontrola oceniającego, NIE pomiar ChatGPT ani innego AI.",
  );
  const runId =
    value("--run") ??
    `${provider ? "api" : "reference"}-${new Date().toISOString().replaceAll(":", "-")}`;
  const records: RunRecord[] = [],
    conversations = new Map<string, InputMessage[]>();
  const archivePath = out + ".history.json";
  mkdirSync(dirname(archivePath), { recursive: true });
  if (existsSync(archivePath))
    throw new Error(
      "Archiwum już istnieje. Wybierz inny --out, aby zachować historię.",
    );
  writeFileSync(
    archivePath,
    JSON.stringify({ formatVersion: 2, records: [] }) + "\n",
    { flag: "wx" },
  );
  let halted = false;
  for (const task of tasks) {
    const started = Date.now(),
      test = testingCatalog.find((c) => c.id === task.caseId)!,
      e = test.steps[task.step].expected;
    const meta = {
      runId,
      build,
      source: provider ? ("api" as const) : ("reference" as const),
      model: provider?.model ?? "reference-oracle",
      repeat: task.repeat,
      conversationId: task.conversationId,
      isolation: {
        freshConversation: task.step === 0,
        temporary: false,
        customInstructionsOff: true,
        operatorAttested: false,
      },
    };
    const skip = (reason: string, category: Category = "ENVIRONMENT_ERROR") =>
      newRunRecord(
        test,
        task.step,
        "",
        {
          status: "SKIPPED",
          category,
          actual: null,
          checks: [
            {
              name: "environment/dependency",
              status: "BLOCKED",
              category,
              detail: reason,
            },
          ],
        },
        { ...meta, durationMs: Date.now() - started },
      );
    let record: RunRecord;
    if (halted)
      record = skip(
        "Seria API zatrzymana po błędzie środowiska lub limicie. Brak kolejnego żądania.",
      );
    else if (task.step > 0 && !previousProject(task, records, runId))
      record = skip(
        "Poprzedni krok nie dał poprawnego projektu. Nie podstawiono referencji.",
        "AI_ERROR",
      );
    else {
      try {
        let image:
          | {
              file: string;
              sha256: string;
              kind: "photo" | "drawing" | "render";
              data: string;
            }
          | undefined;
        if (test.image) {
          const path =
            test.image.kind === "photo-required"
              ? value("--photo")
              : "public/testing-assets/" + test.image.file;
          if (!path || !existsSync(path)) {
            record = skip(
              "Brak fotografii/załącznika. Render zastępczy nie jest testem zdjęcia.",
            );
            records.push(record);
            write(archivePath, { formatVersion: 2, records });
            continue;
          }
          const data = readFileSync(path),
            extension = extname(path).toLowerCase(),
            mime =
              extension === ".png"
                ? "image/png"
                : [".jpg", ".jpeg"].includes(extension)
                  ? "image/jpeg"
                  : extension === ".webp"
                    ? "image/webp"
                    : null;
          if (!mime || data.length > 5 * 1024 * 1024)
            throw new Error("Obraz: PNG/JPEG/WebP do 5 MiB.");
          image = {
            file: basename(path),
            sha256: createHash("sha256").update(data).digest("hex"),
            kind:
              test.image.kind === "photo-required"
                ? "photo"
                : test.image.kind === "drawing"
                  ? "drawing"
                  : "render",
            data: `data:${mime};base64,${data.toString("base64")}`,
          };
        }
        const attachments = image
          ? [{ file: image.file, sha256: image.sha256, kind: image.kind }]
          : [];
        let raw: string, usage: RunRecord["usage"];
        if (provider) {
          const history = conversations.get(task.conversationId) ?? [],
            prompt = publicPrompt(test, task.step);
          const message: InputMessage = {
            role: "user",
            content: image
              ? [
                  { type: "input_text", text: prompt },
                  {
                    type: "input_image",
                    image_url: image.data,
                    detail: "high",
                  },
                ]
              : prompt,
          };
          const result = await provider.answer([...history, message]);
          raw = result.raw;
          usage = result.usage;
          conversations.set(task.conversationId, [
            ...history,
            message,
            { role: "assistant", content: raw },
          ]);
        } else
          raw = JSON.stringify(
            e.kind === "project"
              ? e.project
              : e.kind === "unsupported"
                ? {
                    status: e.kind,
                    features: e.features,
                    reason: "Funkcja nieobsługiwana w bieżącym kontrakcie.",
                  }
                : e.kind === "rejected"
                  ? {
                      status: e.kind,
                      reason:
                        "Niepoprawne wymagania konstrukcyjne lub kontrakt.",
                    }
                  : {
                      status: e.kind,
                      missing: e.missing,
                      questions: ["Jakie są brakujące lub prawidłowe dane?"],
                      reason: "Brak jednoznacznych danych.",
                    },
          );
        record = evaluateTask(task, raw, records, {
          ...meta,
          attachments,
          ...(usage ? { usage } : {}),
          durationMs: Date.now() - started,
        });
      } catch (error) {
        // API errors are not application failures; stop rather than spending on more requests.
        record = skip(
          error instanceof Error && error.name === "ProviderError"
            ? error.message
            : "Błąd konfiguracji/odpowiedzi/załącznika środowiska. Szczegóły sprawdź lokalnie bez publikowania sekretów.",
        );
        halted = Boolean(provider);
      }
    }
    records.push(record);
    write(archivePath, { formatVersion: 2, records: mergeRuns(records) });
  }
  const result = report(records);
  if (result.groups.some((g) => g.fail > 0)) process.exitCode = 1;
  else if (provider && halted) process.exitCode = 2;
}
main().catch(() => {
  console.error(
    "Nie uruchomiono/zakończono testów. Sprawdź parametry, publiczne zadanie, konfigurację i wolną ścieżkę --out. Bez automatycznych wywołań ponownych. Instrukcja: docs/AI_TESTING.md.",
  );
  process.exitCode = 2;
});
