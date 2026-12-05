import { lazy, Suspense, useMemo, useRef, useState } from "react";
const TestingLab = lazy(() => import("./TestingLab"));
import type { ProjectApi } from "../api";
import { benchmarkSuite } from "../benchmarks/catalog";
import { createBenchmarkPrompt } from "../benchmarks/prompt";
import {
  createResponseRecord,
  evaluateResponse,
  type Evaluation,
} from "../benchmarks/evaluate";
import {
  createBenchmarkReport,
  mergeResponses,
  reportMarkdown,
} from "../benchmarks/report";
import {
  MAX_RESPONSE_FILE_BYTES,
  parseResponseFile,
  type ResponseRecord,
} from "../benchmarks/schema";
import "./ai-lab.css";

const STORAGE_KEY = "gptmeble.ai-lab.responses.v1";
const categoryLabels = {
  simple: "Proste",
  complex: "Złożone",
  boundary: "Graniczne",
  invalid: "Niepoprawne",
  modification: "Modyfikacje",
  unsupported: "Nieobsługiwane",
};
const labels = {
  pass: "Poprawnie",
  ai_error: "Błąd AI",
  engine_error: "Błąd silnika",
  schema_error: "Błąd schematu / zestawu",
  unsupported: "Rozpoznano ograniczenie",
  stale: "Nieaktualny kontrakt / zestaw",
};
function saveFile(value: string, name: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([value], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function restore() {
  try {
    const json = localStorage.getItem(STORAGE_KEY);
    return {
      records: json ? parseResponseFile(json).responses : [],
      error: "",
    };
  } catch {
    return {
      records: [],
      error:
        "Nie udało się odczytać zapisanych prób. Stary zapis pozostaje w pamięci do jawnego zapisania nowej próby lub importu.",
    };
  }
}
export default function AiLab({
  api,
  onClose,
}: {
  api: ProjectApi;
  onClose: () => void;
}) {
  const [initial] = useState(restore);
  const [testing, setTesting] = useState(false);
  const [records, setRecords] = useState<ResponseRecord[]>(initial.records);
  const [caseId, setCaseId] = useState(benchmarkSuite.cases[0].id);
  const [raw, setRaw] = useState("");
  const [provider, setProvider] = useState("OpenAI");
  const [model, setModel] = useState("ChatGPT");
  const [version, setVersion] = useState("nie podano");
  const [runId, setRunId] = useState("seria-1");
  const [source, setSource] = useState<ResponseRecord["source"]>("external");
  const [notice, setNotice] = useState(initial.error);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [replay, setReplay] = useState(false);
  const [fallback, setFallback] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const test = benchmarkSuite.cases.find((c) => c.id === caseId)!;
  const report = useMemo(
    () => createBenchmarkReport(records, benchmarkSuite, { replay }),
    [records, replay],
  );
  function persist(next: ResponseRecord[]) {
    setRecords(next);
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ formatVersion: 1, responses: next }),
      );
      setNotice(
        "Próby zapisane lokalnie. Pobierz odpowiedzi JSON, aby przenieść je do repozytorium lub innej przeglądarki.",
      );
    } catch {
      setNotice(
        "Pamięć lokalna jest pełna lub zablokowana. Próby są w bieżącej sesji — pobierz odpowiedzi JSON przed zamknięciem.",
      );
    }
  }
  if (testing)
    return (
      <Suspense fallback={<p>Ładowanie środowiska testowego…</p>}>
        <TestingLab api={api} onClose={() => setTesting(false)} />
      </Suspense>
    );
  return (
    <section className="ai-lab" aria-label="AI Lab">
      <header className="lab-header">
        <div>
          <h2>
            AI Lab <small>tryb deweloperski</small>
          </h2>
          <p>
            Ręczne testy zewnętrznych modeli. Bez klucza API i backendu. Zestaw:{" "}
            {benchmarkSuite.cases.length} przypadków.
          </p>
        </div>
        <button onClick={onClose}>Zamknij AI Lab</button>
        <button onClick={() => setTesting(true)}>AI Testing Lab</button>
      </header>
      {notice && (
        <p className="lab-notice" role="status">
          {notice}
        </p>
      )}
      <div className="lab-columns">
        <div className="lab-case">
          <label>
            Przypadek benchmarku
            <select
              aria-label="Przypadek benchmarku"
              value={caseId}
              onChange={(e) => {
                setCaseId(e.target.value);
                setEvaluation(null);
              }}
            >
              {benchmarkSuite.cases.map((c) => (
                <option value={c.id} key={c.id}>
                  {categoryLabels[c.category]} · {c.title}
                </option>
              ))}
            </select>
          </label>
          <p className="lab-task">{test.prompt}</p>
          <button
            className="primary"
            onClick={async () => {
              const text = createBenchmarkPrompt(test);
              try {
                await navigator.clipboard.writeText(text);
                setNotice(
                  "Skopiowano pełny kontrakt, polecenie i ewentualny projekt do modyfikacji. Wklej je do wybranego modelu AI.",
                );
                setFallback("");
              } catch {
                setFallback(text);
                setNotice(
                  "Kopiowanie jest niedostępne — zaznacz i skopiuj tekst poniżej.",
                );
              }
            }}
          >
            Kopiuj polecenie dla modelu
          </button>
          {fallback && (
            <textarea
              aria-label="Polecenie do skopiowania"
              readOnly
              value={fallback}
              onFocus={(e) => e.currentTarget.select()}
            />
          )}
          <details>
            <summary>Oczekiwane parametry i geometria</summary>
            <pre>
              {test.expectation.kind === "project"
                ? JSON.stringify(
                    {
                      objects: test.expectation.project.objects,
                      geometry: test.expectation.checks,
                    },
                    null,
                    2,
                  )
                : JSON.stringify(
                    {
                      kind: test.expectation.kind,
                      ...(test.expectation.kind === "unsupported"
                        ? { features: test.expectation.features }
                        : {}),
                    },
                    null,
                    2,
                  )}
            </pre>
          </details>
          {test.initialProject && (
            <p className="muted">
              Test modyfikuje projekt referencyjny dołączony do polecenia. Nie
              zmienia projektu otwartego w pracowni.
            </p>
          )}
        </div>
        <div className="lab-response">
          <div className="lab-metadata">
            <label>
              Dostawca
              <input
                aria-label="Dostawca modelu"
                value={provider}
                maxLength={100}
                onChange={(e) => setProvider(e.target.value)}
              />
            </label>
            <label>
              Model
              <input
                aria-label="Nazwa modelu"
                value={model}
                maxLength={100}
                onChange={(e) => setModel(e.target.value)}
              />
            </label>
            <label>
              Wersja modelu
              <input
                aria-label="Wersja modelu"
                value={version}
                maxLength={100}
                onChange={(e) => setVersion(e.target.value)}
              />
            </label>
            <label>
              Seria
              <input
                aria-label="Seria benchmarku"
                value={runId}
                maxLength={100}
                onChange={(e) => setRunId(e.target.value)}
              />
            </label>
            <label>
              Źródło odpowiedzi
              <select
                aria-label="Źródło odpowiedzi"
                value={source}
                onChange={(e) =>
                  setSource(e.target.value as ResponseRecord["source"])
                }
              >
                <option value="external">Zewnętrzny model (ręcznie)</option>
                <option value="synthetic">Syntetyczna próba narzędzia</option>
              </select>
            </label>
          </div>
          <label>
            Odpowiedź modelu
            <textarea
              aria-label="Odpowiedź modelu"
              value={raw}
              onChange={(e) => {
                setRaw(e.target.value);
                setEvaluation(null);
              }}
              placeholder="Wklej niezmienioną odpowiedź ChatGPT lub innego modelu…"
              spellCheck={false}
            />
          </label>
          <button
            className="primary"
            disabled={
              !raw.trim() ||
              !provider.trim() ||
              !model.trim() ||
              !version.trim() ||
              !runId.trim()
            }
            onClick={() => {
              try {
                const record = createResponseRecord(
                  test,
                  benchmarkSuite,
                  raw,
                  {
                    provider: provider.trim(),
                    name: model.trim(),
                    version: version.trim(),
                  },
                  source,
                  runId.trim(),
                );
                const result = evaluateResponse(record, benchmarkSuite);
                const next = mergeResponses(records, [record]);
                persist(next);
                setEvaluation(result);
              } catch {
                setNotice(
                  "Nie udało się zapisać próby. Sprawdź metadane, limit odpowiedzi 2 MiB, archiwum 20 MiB i 1000 prób.",
                );
              }
            }}
          >
            Oceń i zapisz próbę
          </button>
          {evaluation && (
            <div
              className={`lab-result ${evaluation.passed ? "success" : "failure"}`}
              role="status"
            >
              <strong>{labels[evaluation.status]}</strong>
              {evaluation.findings.map((f, i) => (
                <p key={i}>
                  {f.path}: {f.message}
                </p>
              ))}
              {evaluation.passed && test.expectation.kind === "project" && (
                <button
                  className="outline"
                  onClick={() => {
                    const result = api.importText(raw);
                    setNotice(
                      result.ok
                        ? "Projekt otwarto w pracowni; operację można cofnąć."
                        : "Nie udało się otworzyć projektu.",
                    );
                  }}
                >
                  Otwórz oceniony JSON w pracowni
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="lab-report">
        <h3>Wyniki zapisanych prób</h3>
        <div className="lab-actions">
          <button
            className="outline"
            disabled={!records.length}
            onClick={() =>
              saveFile(
                JSON.stringify(
                  { formatVersion: 1, responses: records },
                  null,
                  2,
                ),
                "gptmeble-ai-responses.json",
              )
            }
          >
            Pobierz odpowiedzi JSON
          </button>
          <button
            className="outline"
            onClick={() =>
              saveFile(
                JSON.stringify(report, null, 2),
                "gptmeble-ai-report.json",
              )
            }
          >
            Pobierz raport JSON
          </button>
          <button
            className="outline"
            onClick={() =>
              saveFile(
                reportMarkdown(report),
                "gptmeble-ai-report.md",
                "text/markdown;charset=utf-8",
              )
            }
          >
            Pobierz raport Markdown
          </button>
          <button
            className="outline"
            onClick={() => fileInput.current?.click()}
          >
            Wczytaj odpowiedzi modeli
          </button>
        </div>
        <input
          hidden
          ref={fileInput}
          aria-label="Import odpowiedzi benchmarku"
          type="file"
          accept=".json,application/json"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            if (file.size > MAX_RESPONSE_FILE_BYTES) {
              setNotice("Plik przekracza 20 MiB.");
              return;
            }
            try {
              const incoming = parseResponseFile(await file.text());
              const next = mergeResponses(records, incoming.responses);
              persist(next);
            } catch {
              setNotice(
                "Niepoprawny plik odpowiedzi lub konflikt ID. Dotychczasowe próby pozostają bez zmian.",
              );
            }
          }}
        />
        <label className="lab-replay">
          <input
            type="checkbox"
            checked={replay}
            onChange={(e) => setReplay(e.target.checked)}
          />
          Przelicz archiwum według bieżącego kontraktu (diagnostyka, poza
          rankingiem)
        </label>
        <p className="muted">
          Każda próba jest liczona. Procent oceniaj razem z pokryciem zestawu.
          Reference/synthetic nie są wynikami modelu AI; nieaktualne kontrakty i
          błędy infrastruktury nie są błędami AI.
        </p>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {[
                  "Model / wersja",
                  "Seria",
                  "Źródło",
                  "Pokrycie",
                  "Próby",
                  "Poprawne",
                  "Błędy AI",
                  "Silnik / schemat",
                  "Nieaktualne",
                  "Skuteczność",
                  "Ranking",
                ].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.groups.map((g) => (
                <tr key={g.key}>
                  <td>{g.model}</td>
                  <td>{g.runId}</td>
                  <td>{g.source}</td>
                  <td>
                    {g.answeredCases}/{report.totalCases}
                  </td>
                  <td>{g.attempts}</td>
                  <td>
                    {g.correct} (ograniczenia: {g.counts.unsupported})
                  </td>
                  <td>{g.counts.ai_error}</td>
                  <td>
                    {g.counts.engine_error} / {g.counts.schema_error}
                  </td>
                  <td>{g.counts.stale}</td>
                  <td>
                    {g.successRate ?? "—"}
                    {g.successRate === null ? "" : "%"}
                  </td>
                  <td>{g.rankingEligible ? "tak" : "nie"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {records.length === 0 && (
          <p className="empty">
            Brak zapisanych odpowiedzi. Skopiuj polecenie, zapytaj model i wklej
            odpowiedź powyżej.
          </p>
        )}
        <details>
          <summary>
            Diagnostyka wszystkich prób ({report.results.length})
          </summary>
          <ul>
            {report.results.map((r) => (
              <li key={r.recordId}>
                <strong>
                  {r.caseId}: {labels[r.status]}
                </strong>
                {r.findings.map((f, i) => (
                  <p key={i}>
                    {f.path}: {f.message}
                  </p>
                ))}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}
