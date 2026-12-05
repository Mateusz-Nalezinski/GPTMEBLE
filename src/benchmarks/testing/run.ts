import { assessAnswer } from "./evaluate";
import { testingCatalog, type Group, type Suite } from "./catalog";
import {
  caseHash,
  contractHash,
  newRunRecord,
  publicPrompt,
  type RunRecord,
} from "./protocol";
import type { Project } from "../../domain/schema";
export interface Task {
  caseId: string;
  step: number;
  repeat: number;
  conversationId: string;
}
export function planTasks({
  suite = "STANDARD",
  group,
  caseId,
  failed,
  repeats,
}: {
  suite?: Suite;
  group?: Group;
  caseId?: string;
  failed?: Set<string>;
  repeats?: number;
} = {}): Task[] {
  const count =
    suite === "EXTENDED"
      ? Math.max(3, repeats ?? 3)
      : Math.max(1, repeats ?? 1);
  if (!Number.isInteger(count) || count > 10)
    throw new Error("Liczba powtórzeń: 1–10.");
  return testingCatalog
    .filter(
      (c) =>
        c.suites.includes(suite) &&
        (!group || c.group === group) &&
        (!caseId || c.id === caseId) &&
        (!failed || failed.has(c.id)),
    )
    .flatMap((c) =>
      Array.from({ length: count }, (_, i) => {
        const conversationId = crypto.randomUUID();
        return c.steps.map((_, step) => ({
          caseId: c.id,
          step,
          repeat: i + 1,
          conversationId,
        }));
      }).flat(),
    );
}
export function previousProject(
  task: Task,
  records: RunRecord[],
  runId: string,
): Project | undefined {
  const r = [...records]
    .reverse()
    .find(
      (r) =>
        r.caseId === task.caseId &&
        r.conversationId === task.conversationId &&
        r.runId === runId &&
        r.step === task.step - 1,
    );
  return r?.assessment.status === "PASS" &&
    r.assessment.actual &&
    typeof r.assessment.actual === "object" &&
    "schemaVersion" in r.assessment.actual
    ? (r.assessment.actual as unknown as Project)
    : undefined;
}
export function evaluateTask(
  task: Task,
  raw: string,
  records: RunRecord[],
  meta: Parameters<typeof newRunRecord>[4],
) {
  const test = testingCatalog.find((c) => c.id === task.caseId)!;
  const previous = previousProject(task, records, meta?.runId ?? "manual");
  const result =
    task.step > 0 && !previous
      ? {
          status: "SKIPPED" as const,
          category: "AI_ERROR" as const,
          actual: null,
          checks: [
            {
              name: "dependency",
              status: "BLOCKED" as const,
              category: "AI_ERROR" as const,
              detail:
                "Poprzedni krok nie dał poprawnego projektu. Nie podstawiono referencji.",
            },
          ],
        }
      : assessAnswer(test, task.step, raw, previous);
  return newRunRecord(test, task.step, raw, result, {
    ...meta,
    repeat: task.repeat,
    conversationId: task.conversationId,
    attempt:
      records.filter(
        (r) =>
          r.runId === meta?.runId &&
          r.caseId === task.caseId &&
          r.step === task.step &&
          r.repeat === task.repeat,
      ).length + 1,
  });
}
export function replayRuns(records: RunRecord[]) {
  return records.map((r) => {
    const c = testingCatalog.find((c) => c.id === r.caseId);
    const task = {
      caseId: r.caseId,
      step: r.step,
      repeat: r.repeat,
      conversationId: r.conversationId,
    };
    const result =
      r.assessment.status === "SKIPPED"
        ? r.assessment
        : c
          ? assessAnswer(
              c,
              r.step,
              r.rawResponse,
              previousProject(task, records, r.runId),
            )
          : {
              status: "FAIL" as const,
              category: "TEST_ERROR" as const,
              checks: [],
              actual: null,
            };
    return {
      recordId: r.id,
      originalContract: r.contractHash,
      currentContract: contractHash(),
      caseChanged: !c || caseHash(c) !== r.caseHash,
      assessment: result,
      replay: true,
      rankingEligible: false,
    };
  });
}
export function apiJob(tasks: Task[], model: string) {
  return {
    formatVersion: 1,
    model,
    tasks: tasks.map((t) => {
      const c = testingCatalog.find((c) => c.id === t.caseId)!;
      return {
        ...t,
        prompt: publicPrompt(c, t.step),
        ...(c.image
          ? { image: { file: c.image.file, kind: c.image.kind } }
          : {}),
      };
    }),
    contractHash: contractHash(),
    paid: false,
  };
}
