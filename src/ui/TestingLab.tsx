import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { ProjectApi } from "../api";
import { projectSchema, type Project } from "../domain/schema";
import {
  testingCatalog,
  groups,
  type Group,
  type Suite,
} from "../benchmarks/testing/catalog";
import {
  mergeRuns,
  parseArchive,
  publicPrompt,
  newRunRecord,
  type RunRecord,
} from "../benchmarks/testing/protocol";
import {
  apiJob,
  evaluateTask,
  planTasks,
  replayRuns,
  type Task,
} from "../benchmarks/testing/run";
import {
  testingReport,
  testingHtml,
  compareTestingRuns,
} from "../benchmarks/testing/report";
import { readHistory, writeHistory } from "../benchmarks/testing/storage";
import assets from "../../public/testing-assets/manifest.json";
import "./testing-lab.css";
const Preview = lazy(() =>
  import("./Viewport").then((m) => ({ default: m.Viewport })),
);
function download(value: string, name: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([value], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const toProject = (value: unknown) => {
  const r = projectSchema.safeParse(value);
  return r.success ? r.data : null;
};
export default function TestingLab({
  api,
  onClose,
}: {
  api: ProjectApi;
  onClose: () => void;
}) {
  const [records, setRecords] = useState<RunRecord[]>([]),
    [loaded, setLoaded] = useState(false),
    [notice, setNotice] = useState("");
  const [suite, setSuite] = useState<Suite>("STANDARD"),
    [group, setGroup] = useState(""),
    [selected, setSelected] = useState("A01"),
    [repeat, setRepeat] = useState(1);
  const [model, setModel] = useState("ChatGPT — wersja nie podana"),
    [source, setSource] = useState<RunRecord["source"]>("manual-chatgpt"),
    [runId, setRunId] = useState(
      "seria-" + new Date().toISOString().slice(0, 19),
    ),
    [historyRun, setHistoryRun] = useState("");
  const [queue, setQueue] = useState<Task[]>([]),
    [cursor, setCursor] = useState(0),
    [raw, setRaw] = useState(""),
    [prompt, setPrompt] = useState(""),
    [attested, setAttested] = useState(false),
    [saving, setSaving] = useState(false);
  const [showExpected, setShowExpected] = useState(false),
    [preview, setPreview] = useState(false),
    [replay, setReplay] = useState(false),
    [last, setLast] = useState<RunRecord | null>(null),
    [photo, setPhoto] = useState<{
      name: string;
      sha256: string;
      url: string;
    } | null>(null);
  const [compareRun, setCompareRun] = useState("");
  const imported = useRef<HTMLInputElement>(null),
    photoInput = useRef<HTMLInputElement>(null),
    started = useRef(0);
  useEffect(() => {
    let active = true;
    readHistory()
      .then((rs) => {
        if (active) setRecords(rs);
      })
      .catch(() => {
        if (active)
          setNotice(
            "Nie można odczytać trwałej historii. Nowe próby pozostaną w sesji do eksportu. Stary zapis nie zostanie usunięty.",
          );
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo.url);
    },
    [photo],
  );
  const report = useMemo(
    () => testingReport(records, historyRun || undefined),
    [records, historyRun],
  );
  const task = queue[cursor],
    test = testingCatalog.find((c) => c.id === (task?.caseId ?? selected))!,
    step = task?.step ?? 0;
  const expected = test.steps[step].expected,
    expectedProject = expected.kind === "project" ? expected.project : null;
  const actualProject =
    last && last.caseId === test.id && last.step === step
      ? toProject(last.assessment.actual)
      : null;
  const failed = new Set(
    report.cases.filter((c) => c.status === "FAIL").map((c) => c.id),
  );
  function prepare(kind: "all" | "single" | "group" | "failed") {
    const tasks = planTasks({
      suite: kind === "single" ? "EXTENDED" : suite,
      ...(kind === "single" ? { caseId: selected } : {}),
      ...(kind === "group" && group ? { group: group as Group } : {}),
      ...(kind === "failed" ? { failed } : {}),
      repeats: suite === "EXTENDED" ? Math.max(3, repeat) : repeat,
    });
    // Single ordinary case need not repeat three times unless EXTENDED was selected.
    const selectedTasks =
      kind === "single" && suite !== "EXTENDED"
        ? tasks.filter((t) => t.repeat <= repeat)
        : tasks;
    setQueue(selectedTasks);
    setCursor(0);
    setRaw("");
    setLast(null);
    setPreview(false);
    setShowExpected(false);
    setAttested(false);
    started.current = Date.now();
    setPrompt(
      selectedTasks[0]
        ? publicPrompt(
            testingCatalog.find((c) => c.id === selectedTasks[0].caseId)!,
            selectedTasks[0].step,
          )
        : "",
    );
    setNotice(
      selectedTasks.length
        ? `Przygotowano ${selectedTasks.length} kroków. Tryb ręczny czeka na rzeczywiste odpowiedzi — nie uruchamia automatycznie ChatGPT.`
        : "Brak przypadków w wybranym zakresie.",
    );
  }
  async function persist(record: RunRecord) {
    const next = mergeRuns(records, [record]);
    setRecords(next);
    setLast(record);
    try {
      await writeHistory(next);
      setNotice(
        "Próba zapisana trwale w IndexedDB. Eksport JSON jest przenośną kopią.",
      );
    } catch {
      setNotice(
        "Zapis trwały nie powiódł się. Próba pozostała w sesji — pobierz archiwum JSON.",
      );
    }
  }
  function next() {
    const n = cursor + 1;
    setCursor(n);
    setRaw("");
    setLast(null);
    setPreview(false);
    setShowExpected(false);
    if (queue[n]?.step === 0) setAttested(false);
    started.current = Date.now();
    setPrompt(
      queue[n]
        ? publicPrompt(
            testingCatalog.find((c) => c.id === queue[n].caseId)!,
            queue[n].step,
          )
        : "",
    );
  }
  async function save(skip: boolean, now: number) {
    if (!task) return;
    setSaving(true);
    try {
      const meta = {
        runId,
        source,
        model,
        durationMs: Math.max(0, now - started.current),
        isolation: {
          freshConversation: task.step === 0,
          temporary: source === "manual-chatgpt" && attested,
          customInstructionsOff: source === "manual-chatgpt" && attested,
          operatorAttested: source === "manual-chatgpt" && attested,
        },
        attachments: test.image
          ? [
              {
                file:
                  photo && test.image.kind === "photo-required"
                    ? photo.name
                    : test.image.file,
                sha256:
                  photo && test.image.kind === "photo-required"
                    ? photo.sha256
                    : (assets.assets.find((a) => a.file === test.image?.file)
                        ?.sha256 ?? "missing"),
                kind:
                  photo && test.image.kind === "photo-required"
                    ? ("photo" as const)
                    : test.image.kind === "drawing"
                      ? ("drawing" as const)
                      : ("render" as const),
              },
            ]
          : [],
      };
      const result = skip
        ? newRunRecord(
            test,
            task.step,
            "",
            {
              status: "SKIPPED",
              category: "ENVIRONMENT_ERROR",
              actual: null,
              checks: [
                {
                  name: "environment",
                  status: "BLOCKED",
                  category: "ENVIRONMENT_ERROR",
                  detail:
                    raw ||
                    "Operator pominął próbę: model/przeglądarka/obraz niedostępne.",
                },
              ],
            },
            {
              ...meta,
              repeat: task.repeat,
              conversationId: task.conversationId,
            },
          )
        : evaluateTask(task, raw, records, meta);
      await persist(result);
    } catch {
      setNotice(
        "Nie można zapisać próby. Sprawdź metadane, limit odpowiedzi 2 MiB i archiwum 20 MiB.",
      );
    } finally {
      setSaving(false);
    }
  }
  const validForSave = Boolean(
    task &&
    raw.trim() &&
    loaded &&
    !saving &&
    model.trim() &&
    runId.trim() &&
    (source !== "manual-chatgpt" || attested) &&
    !(test.image?.kind === "photo-required" && !photo),
  );
  return (
    <section className="ai-lab testing-lab" aria-label="AI Testing Lab">
      <header className="lab-header">
        <div>
          <h2>AI Testing Lab</h2>
          <p>
            Pięć warstw testów · ręczny ChatGPT · automatyczna ocena ·{" "}
            {testingCatalog.length} scenariuszy
          </p>
        </div>
        <button onClick={onClose}>Wróć do AI Lab</button>
      </header>
      {notice && (
        <p role="status" className="lab-notice">
          {notice}
        </p>
      )}
      <p className="lab-notice">
        Chrome „Mateusz”: otwórz laboratorium w tym profilu. Strona nie wybiera
        ani nie odczytuje profili Chrome. Odpowiedzi konsumenckiego ChatGPT
        przekazujesz ręcznie. Bez scrapingu i dostępu do danych logowania.
      </p>
      <div className="testing-stats" aria-label="Statystyki testów">
        {[
          ["Testy", report.caseCount],
          ["PASS", report.pass],
          ["FAIL", report.fail],
          ["Pominięte", report.skipped],
          ["Nieuruchomione", report.notRun],
          [
            "Skuteczność przypadków",
            report.pass + report.fail
              ? ((100 * report.pass) / (report.pass + report.fail)).toFixed(1) +
                "%"
              : "—",
          ],
        ].map(([label, n]) => (
          <div key={label}>
            <strong>{n}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <p className="muted">
        Statystyki dotyczą wybranej historii, również referencji i symulacji.
        Rzeczywiste pomiary AI porównuj osobno według źródła, modelu i kontraktu
        w tabeli historii.
      </p>
      <p aria-label="Kategorie błędów">
        Kategorie błędów:{" "}
        {Object.entries(report.errors)
          .map(([category, count]) => `${category}: ${count}`)
          .join(" · ") || "brak zarejestrowanych FAIL"}
        . Pominięcia i poprawne odmowy są osobnymi wynikami.
      </p>
      <div className="lab-metadata">
        <label>
          Zestaw
          <select
            aria-label="Zestaw testowy"
            value={suite}
            onChange={(e) => {
              setSuite(e.target.value as Suite);
              if (e.target.value === "EXTENDED") setRepeat(3);
            }}
          >
            {["SMOKE", "STANDARD", "EXTENDED"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Kategoria
          <select
            aria-label="Kategoria testowa"
            value={group}
            onChange={(e) => {
              setGroup(e.target.value);
              setSelected(
                testingCatalog.find(
                  (c) => !e.target.value || c.group === e.target.value,
                )!.id,
              );
            }}
          >
            <option value="">Wszystkie</option>
            {Object.entries(groups).map(([k, v]) => (
              <option value={k} key={k}>
                {k} — {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          Przypadek
          <select
            aria-label="Przypadek Testing Lab"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          >
            {testingCatalog
              .filter((c) => !group || c.group === group)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} — {c.title}
                </option>
              ))}
          </select>
        </label>
        <label>
          Powtórzenia
          <input
            aria-label="Powtórzenia"
            type="number"
            min={suite === "EXTENDED" ? 3 : 1}
            max={10}
            value={repeat}
            onChange={(e) =>
              setRepeat(
                Math.min(
                  10,
                  Math.max(
                    suite === "EXTENDED" ? 3 : 1,
                    Number(e.target.value) || 1,
                  ),
                ),
              )
            }
          />
        </label>
        <label>
          Tryb
          <select
            aria-label="Tryb Testing Lab"
            value={source}
            onChange={(e) => setSource(e.target.value as RunRecord["source"])}
          >
            <option value="manual-chatgpt">
              Rzeczywisty ChatGPT — ręcznie
            </option>
            <option value="api">Oficjalne API — zadanie CLI</option>
            <option value="synthetic">Symulacja kontroli narzędzia</option>
          </select>
        </label>
        <label>
          Model / wersja
          <input
            aria-label="Model Testing Lab"
            maxLength={150}
            value={model}
            onChange={(e) => setModel(e.target.value)}
          />
        </label>
        <label>
          Seria
          <input
            aria-label="Seria Testing Lab"
            value={runId}
            maxLength={100}
            onChange={(e) => setRunId(e.target.value)}
          />
        </label>
      </div>
      <div className="lab-actions">
        <button onClick={() => prepare("all")}>Przygotuj cały zestaw</button>
        <button onClick={() => prepare("single")}>Przygotuj jeden test</button>
        <button onClick={() => prepare("group")}>Przygotuj kategorię</button>
        <button onClick={() => prepare("failed")}>Powtórz błędne</button>
        <button
          disabled={!queue.length || !model.trim()}
          onClick={() =>
            download(
              JSON.stringify(apiJob(queue, model), null, 2),
              "gptmeble-api-job.json",
            )
          }
        >
          Pobierz zadanie API
        </button>
      </div>
      <p className="muted">
        A/B/geometry i E2E uruchamiaj przez terminal (test, test:geometry,
        test:e2e). Przyciski przygotowują kolejkę testów AI. Tryb API wykonuje
        osobny runner Node po jawnej konfiguracji kosztów; klucz nie trafia do
        przeglądarki.
      </p>
      {task ? (
        <div className="lab-columns">
          <div className="lab-case">
            <h3>
              {test.id} — {test.title}
            </h3>
            <p>
              Krok {step + 1}/{test.steps.length} · powtórzenie {task.repeat} ·
              kolejka {cursor + 1}/{queue.length}
            </p>
            <p>
              {step === 0
                ? "Rozpocznij NOWĄ rozmowę, najlepiej tymczasową, bez kontekstu repozytorium i instrukcji niestandardowych."
                : "Kontynuuj TĘ SAMĄ rozmowę. Nie wklejaj referencyjnego rozwiązania zamiast odpowiedzi modelu."}
            </p>
            <a
              className="testing-link"
              href="https://chatgpt.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Otwórz ChatGPT w bieżącym profilu
            </a>
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(publicPrompt(test, step));
                  setNotice(
                    "Skopiowano wyłącznie publiczny kontrakt, polecenie i dozwolony projekt wejściowy.",
                  );
                } catch {
                  setNotice("Skopiuj tekst z pola promptu.");
                }
                setPrompt(publicPrompt(test, step));
              }}
            >
              Kopiuj prompt testowy
            </button>
            <textarea
              aria-label="Prompt Testing Lab"
              readOnly
              value={prompt}
              onFocus={(e) => e.currentTarget.select()}
            />
            {test.image && (
              <div>
                <p>{test.image.note}</p>
                <img
                  className="testing-image"
                  src={
                    photo && test.image.kind === "photo-required"
                      ? photo.url
                      : import.meta.env.BASE_URL +
                        "testing-assets/" +
                        test.image.file
                  }
                  alt="Materiał referencyjny do ręcznego załączenia"
                />
                <a
                  download
                  href={
                    import.meta.env.BASE_URL +
                    "testing-assets/" +
                    test.image.file
                  }
                >
                  Pobierz obraz PNG
                </a>
                {test.image.kind === "photo-required" && (
                  <button onClick={() => photoInput.current?.click()}>
                    Wybierz rzeczywistą fotografię
                  </button>
                )}
              </div>
            )}
            <label className="testing-check">
              <input
                aria-label="Potwierdzenie izolacji rozmowy"
                type="checkbox"
                checked={attested}
                onChange={(e) => setAttested(e.target.checked)}
              />
              Potwierdzam nową rozmowę dla scenariusza/powtórzenia, tryb
              tymczasowy i brak instrukcji niestandardowych. Kroki wieloetapowe
              kontynuuję razem.
            </label>
            <button
              className="outline"
              onClick={() => setShowExpected(!showExpected)}
            >
              Oczekiwanie — tylko dla oceniającego
            </button>
            {showExpected && <pre>{JSON.stringify(expected, null, 2)}</pre>}
          </div>
          <div className="lab-response">
            <label>
              Rzeczywista odpowiedź modelu
              <textarea
                aria-label="Odpowiedź Testing Lab"
                value={raw}
                onChange={(e) => {
                  setRaw(e.target.value);
                  setLast(null);
                  setPreview(false);
                }}
                placeholder="Wklej niezmienioną odpowiedź…"
              />
            </label>
            <div className="lab-actions">
              <button
                disabled={!validForSave || source === "api"}
                onClick={() => void save(false, Date.now())}
              >
                Oceń i zapisz odpowiedź
              </button>
              <button
                disabled={saving || !loaded}
                onClick={() => void save(true, Date.now())}
              >
                Pomiń — problem środowiska
              </button>
              <button disabled={!last || saving} onClick={next}>
                Następny krok
              </button>
            </div>
            {last && (
              <div
                className={
                  "lab-result " +
                  (last.assessment.status === "PASS" ? "success" : "failure")
                }
                role="status"
              >
                <strong>
                  {last.assessment.status} {last.assessment.category ?? ""}
                </strong>
                {last.assessment.checks.map((c, i) => (
                  <p key={i}>
                    {c.name}: {c.status} — {c.detail}
                  </p>
                ))}
              </div>
            )}
            {actualProject && (
              <button onClick={() => setPreview(!preview)}>
                Podgląd oczekiwanego i uzyskanego 3D
              </button>
            )}
            {last?.assessment.status === "PASS" && actualProject && (
              <button
                onClick={() => {
                  const r = api.importText(JSON.stringify(actualProject));
                  setNotice(
                    r.ok
                      ? "Projekt otwarto w pracowni; import można cofnąć."
                      : "Import nie powiódł się.",
                  );
                }}
              >
                Otwórz wynik w pracowni
              </button>
            )}
          </div>
        </div>
      ) : (
        <p>
          Przygotuj zakres testów lub zakończ serię i pobierz raport.
          Nieuruchomione testy nie są traktowane jako PASS.
        </p>
      )}
      {preview && actualProject && expectedProject && (
        <div className="testing-previews">
          <Suspense fallback={<p>Ładowanie widoku…</p>}>
            {(
              [
                ["Oczekiwany", expectedProject],
                ["Uzyskany", actualProject],
              ] as [string, Project][]
            ).map(([label, p]) => (
              <div key={label}>
                <h3>{label}</h3>
                <ViewportWrapper project={p} />
              </div>
            ))}
          </Suspense>
        </div>
      )}
      <div className="lab-report">
        <h3>Historia i raporty</h3>
        <label>
          Historia serii
          <select
            aria-label="Historia serii"
            value={historyRun}
            onChange={(e) => setHistoryRun(e.target.value)}
          >
            <option value="">Wszystkie — grupy osobno</option>
            {[...new Set(records.map((r) => r.runId))].map((id) => (
              <option key={id}>{id}</option>
            ))}
          </select>
        </label>
        <p className="muted">
          Referencje/symulacje nie są pomiarami AI. Wszystkie próby pozostają w
          archiwum; status przypadku wymaga kompletu kroków. Czas ręczny
          obejmuje oczekiwanie operatora, nie jest czasem inferencji.
        </p>
        <div className="lab-actions">
          <button
            onClick={() =>
              download(
                JSON.stringify({ formatVersion: 2, records }, null, 2),
                "testing-history.json",
              )
            }
          >
            Pobierz historię JSON
          </button>
          <button
            onClick={() =>
              download(JSON.stringify(report, null, 2), "testing-report.json")
            }
          >
            Raport JSON
          </button>
          <button
            onClick={() =>
              download(
                testingHtml(report),
                "testing-report.html",
                "text/html;charset=utf-8",
              )
            }
          >
            Raport HTML
          </button>
          <button onClick={() => imported.current?.click()}>
            Importuj historię
          </button>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {[
                  "Model",
                  "Źródło",
                  "Seria",
                  "Pokrycie",
                  "PASS",
                  "FAIL",
                  "SKIP",
                  "Skuteczność",
                  "Kontrakt",
                ].map((s) => (
                  <th key={s}>{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.groups.map((g, i) => (
                <tr key={i}>
                  <td>{g.model}</td>
                  <td>{g.source}</td>
                  <td>{g.runId}</td>
                  <td>{g.answeredCases}/70</td>
                  <td>{g.pass}</td>
                  <td>{g.fail}</td>
                  <td>{g.skipped}</td>
                  <td>{g.successRate?.toFixed(1) ?? "—"}%</td>
                  <td>
                    {g.contractHash}
                    {g.current ? "" : " — archiwalny"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <details>
          <summary>Kategorie i wyniki przypadków</summary>
          <pre>
            {JSON.stringify(
              {
                errors: report.errors,
                outcomes: report.outcomes,
                cases: report.cases,
              },
              null,
              2,
            )}
          </pre>
        </details>
        <label>
          Porównaj wybraną serię z
          <select
            aria-label="Porównanie serii"
            value={compareRun}
            onChange={(e) => setCompareRun(e.target.value)}
          >
            <option value="">Wybierz drugą serię</option>
            {[...new Set(records.map((r) => r.runId))].map((id) => (
              <option key={id}>{id}</option>
            ))}
          </select>
        </label>
        {compareRun && (
          <pre>
            {JSON.stringify(
              compareTestingRuns(
                records.filter((r) => r.runId === historyRun),
                records.filter((r) => r.runId === compareRun),
              ),
              null,
              2,
            )}
          </pre>
        )}
        <label className="testing-check">
          <input
            type="checkbox"
            checked={replay}
            onChange={(e) => setReplay(e.target.checked)}
          />
          Diagnostyczny replay według aktualnego kontraktu — poza rankingiem,
          bez zmiany archiwum
        </label>
        {replay && <pre>{JSON.stringify(replayRuns(records), null, 2)}</pre>}
      </div>
      <input
        hidden
        ref={imported}
        type="file"
        accept=".json"
        aria-label="Import historii Testing Lab"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          try {
            if (f.size > 20 * 1024 * 1024) throw new Error();
            const next = mergeRuns(
              records,
              parseArchive(await f.text()).records,
            );
            await writeHistory(next);
            setRecords(next);
            setNotice(
              "Historia zaimportowana bez zmiany surowych danych i wersji.",
            );
          } catch {
            setNotice(
              "Import odrzucony. Sprawdź plik, rozmiar i konflikty ID. Dotychczasowa historia nie została zmieniona.",
            );
          }
        }}
      />
      <input
        hidden
        ref={photoInput}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        aria-label="Fotografia referencyjna"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          if (
            f.size > 5 * 1024 * 1024 ||
            !["image/png", "image/jpeg", "image/webp"].includes(f.type)
          ) {
            setNotice("Wybierz obraz PNG/JPEG/WebP do 5 MiB.");
            return;
          }
          const digest = await crypto.subtle.digest(
            "SHA-256",
            await f.arrayBuffer(),
          );
          setPhoto({
            name: f.name,
            sha256: Array.from(new Uint8Array(digest))
              .map((n) => n.toString(16).padStart(2, "0"))
              .join(""),
            url: URL.createObjectURL(f),
          });
          setNotice(
            "Fotografia wybrana lokalnie. Potwierdź zgodność z gabarytami testu i załącz ją ręcznie w ChatGPT.",
          );
        }}
      />
    </section>
  );
}
function ViewportWrapper({ project }: { project: Project }) {
  return (
    <Preview project={project} selected={null} angles={{}} onPick={() => {}} />
  );
}
