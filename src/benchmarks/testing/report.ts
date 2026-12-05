import {
  caseHash,
  contractHash,
  testingHash,
  type RunRecord,
} from "./protocol";
import { testingCatalog } from "./catalog";
export function testingReport(records: RunRecord[], runId?: string) {
  const selected = records
    .filter((r) => !runId || r.runId === runId)
    .sort(
      (a, b) => a.createdAt.localeCompare(b.createdAt) || a.attempt - b.attempt,
    );
  const grouped = new Map<string, RunRecord[]>();
  for (const r of selected) {
    const k = JSON.stringify([
      r.model,
      r.source,
      r.runId,
      r.contractHash,
      r.suiteHash,
    ]);
    const list = grouped.get(k) ?? [];
    list.push(r);
    grouped.set(k, list);
  }
  const groups = [...grouped.values()].map((rs) => {
    const first = rs[0],
      pass = rs.filter((r) => r.assessment.status === "PASS").length,
      fail = rs.filter((r) => r.assessment.status === "FAIL").length,
      skipped = rs.filter((r) => r.assessment.status === "SKIPPED").length;
    return {
      model: first.model,
      source: first.source,
      runId: first.runId,
      contractHash: first.contractHash,
      suiteHash: first.suiteHash,
      pass,
      fail,
      skipped,
      attempts: rs.length,
      answeredCases: new Set(rs.map((r) => r.caseId)).size,
      successRate: pass + fail ? (100 * pass) / (pass + fail) : null,
      rankingEligible:
        ["manual-chatgpt", "api"].includes(first.source) &&
        rs.every(
          (r) => r.source !== "manual-chatgpt" || r.isolation.operatorAttested,
        ),
      current:
        first.contractHash === contractHash() &&
        first.suiteHash === testingHash(),
    };
  });
  const cases = testingCatalog.map((c) => {
    const rs = selected.filter(
      (r) =>
        r.caseId === c.id &&
        r.contractHash === contractHash() &&
        r.caseHash === caseHash(c),
    );
    const latest = new Map<string, RunRecord>();
    for (const r of rs) latest.set(`${r.conversationId}/${r.step}`, r);
    const attempts = [...latest.values()];
    const complete =
      attempts.length > 0 &&
      [...new Set(attempts.map((r) => r.conversationId))].every((id) =>
        c.steps.every((_, step) =>
          attempts.some((r) => r.conversationId === id && r.step === step),
        ),
      );
    return {
      id: c.id,
      group: c.group,
      status: !attempts.length
        ? "NOT_RUN"
        : attempts.some((r) => r.assessment.status === "FAIL")
          ? "FAIL"
          : attempts.some((r) => r.assessment.status === "SKIPPED")
            ? "SKIPPED"
            : complete
              ? "PASS"
              : "NOT_RUN",
    };
  });
  const errors: Record<string, number> = {};
  const outcomes: Record<string, number> = {};
  for (const r of selected)
    if (r.assessment.category) {
      outcomes[r.assessment.category] =
        (outcomes[r.assessment.category] ?? 0) + 1;
      if (r.assessment.status === "FAIL")
        errors[r.assessment.category] =
          (errors[r.assessment.category] ?? 0) + 1;
    }
  return {
    formatVersion: 2,
    createdAt: new Date().toISOString(),
    contractHash: contractHash(),
    suiteHash: testingHash(),
    caseCount: testingCatalog.length,
    pass: cases.filter((c) => c.status === "PASS").length,
    fail: cases.filter((c) => c.status === "FAIL").length,
    skipped: cases.filter((c) => c.status === "SKIPPED").length,
    notRun: cases.filter((c) => c.status === "NOT_RUN").length,
    groups,
    cases,
    errors,
    outcomes,
    records: selected,
  };
}
export function compareTestingRuns(a: RunRecord[], b: RunRecord[]) {
  const eligible = (r: RunRecord) =>
    ["manual-chatgpt", "api"].includes(r.source) &&
    r.assessment.status !== "SKIPPED" &&
    (r.source !== "manual-chatgpt" || r.isolation.operatorAttested);
  const left = a.filter(eligible),
    right = b.filter(eligible);
  const cohorts = (rs: RunRecord[]) =>
    new Set(
      rs.map((r) =>
        JSON.stringify([
          r.model,
          r.source,
          r.runId,
          r.contractHash,
          r.suiteHash,
        ]),
      ),
    ).size;
  if (cohorts(left) !== 1 || cohorts(right) !== 1)
    return {
      comparable: false,
      reason:
        "Wymagana jedna rzeczywista seria/model/kontrakt z każdej strony. Referencje i symulacje nie są pomiarami AI.",
      rows: [],
    };
  const ids = [...new Set(left.map((r) => r.caseId))].filter((id) =>
    right.some((r) => r.caseId === id),
  );
  const rows = ids
    .filter((id) =>
      left
        .filter((r) => r.caseId === id)
        .every((l) =>
          right
            .filter((r) => r.caseId === id)
            .every((r) => l.caseHash === r.caseHash),
        ),
    )
    .flatMap((id) => {
      const c = testingCatalog.find((c) => c.id === id);
      if (!c || left.find((r) => r.caseId === id)?.caseHash !== caseHash(c))
        return [];
      const score = (rs: RunRecord[]) => {
        const conversations = [
          ...new Set(
            rs.filter((r) => r.caseId === id).map((r) => r.conversationId),
          ),
        ];
        const complete = conversations.flatMap((conv) => {
          const steps = c.steps.map((_, step) =>
            rs
              .filter(
                (r) =>
                  r.caseId === id &&
                  r.conversationId === conv &&
                  r.step === step,
              )
              .sort((a, b) => a.attempt - b.attempt)
              .at(-1),
          );
          return steps.every(Boolean)
            ? [steps.every((r) => r!.assessment.status === "PASS")]
            : [];
        });
        const pass = complete.filter(Boolean).length;
        return {
          attempts: complete.length,
          pass,
          rate: complete.length ? (pass / complete.length) * 100 : null,
        };
      };
      const A = score(left),
        B = score(right);
      return A.rate === null || B.rate === null
        ? []
        : [{ id, A, B, delta: B.rate - A.rate }];
    });
  return {
    comparable: rows.length > 0,
    reason:
      "Porównanie obserwacyjne wspólnych niezmienionych przypadków. Różne kontrakty/model/ustawienia mogą wpływać na wynik; nie dowodzi związku przyczynowego.",
    contracts: [...new Set([...left, ...right].map((r) => r.contractHash))],
    rows,
  };
}
const escape = (s: unknown) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
export function testingHtml(report: ReturnType<typeof testingReport>) {
  return `<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>GPTMEBLE — AI Testing Lab</title><style>body{font:16px system-ui;max-width:1200px;margin:2rem auto;padding:1rem;color:#183d33}table{border-collapse:collapse;width:100%}td,th{padding:.5rem;border:1px solid #ccc;text-align:left}pre{white-space:pre-wrap;overflow-wrap:anywhere}summary{cursor:pointer}</style><h1>GPTMEBLE — AI Testing Lab</h1><p>${report.caseCount} przypadków: PASS ${report.pass}, FAIL ${report.fail}, pominięte ${report.skipped}, nieuruchomione ${report.notRun}.</p><p>Źródła reference/synthetic są kontrolą narzędzia. Pochodzenie ręcznych odpowiedzi deklaruje operator. Procent dotyczy prób, razem z pokryciem.</p><table><tr><th>Model</th><th>Źródło</th><th>Seria</th><th>PASS/FAIL/SKIP</th><th>Skuteczność</th><th>Kontrakt</th></tr>${report.groups.map((g) => `<tr><td>${escape(g.model)}</td><td>${escape(g.source)}</td><td>${escape(g.runId)}</td><td>${g.pass}/${g.fail}/${g.skipped}</td><td>${g.successRate?.toFixed(2) ?? "—"}%</td><td>${escape(g.contractHash)}</td></tr>`).join("")}</table>${report.records.map((r) => `<details><summary>${escape(r.caseId)} krok ${r.step + 1}, próba ${r.attempt}: ${escape(r.assessment.status)} ${escape(r.assessment.category ?? "")}</summary><p>Commit ${escape(r.build.commit)}, dirty ${r.build.dirty}, kontrakt ${escape(r.contractHash)}, model ${escape(r.model)}, czas ${r.durationMs} ms.</p><h3>Prompt przekazany modelowi</h3><pre>${escape(r.prompt)}</pre><h3>Odpowiedź</h3><pre>${escape(r.rawResponse)}</pre><h3>Oczekiwanie — tylko dla oceny</h3><pre>${escape(JSON.stringify(r.expected, null, 2))}</pre><h3>Ocena i wynik rzeczywisty</h3><pre>${escape(JSON.stringify(r.assessment, null, 2))}</pre></details>`).join("")}</html>`;
}
