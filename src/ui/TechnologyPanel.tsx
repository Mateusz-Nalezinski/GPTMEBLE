import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { resolveCabinetV1, type ResolvedCabinet } from "../engine/cabinet";
import type { ProjectApi } from "../api";
import type { HardwarePlan } from "../hardware/schema";
import { loadCatalogue } from "../hardware/catalogue/library";
import { selectedHardwareCatalogueInput } from "../hardware/catalogue/gtv";
import type { CatalogueProduct } from "../hardware/catalogue/schema";
import {
  createTechnologySession,
  createTechnologySessionFromResolved,
} from "../hardware/technology/session";
import {
  technologyCases,
  technologyExample,
  type TechnologyCaseId,
} from "../hardware/technology/examples";
import { migratePlanV1 } from "../hardware/technology/plan";
import {
  buildSheetDrawing,
  renderSheetSvg,
} from "../hardware/technology/drawing";
import { createHardwareViewport } from "../render/hardware";
import { inspectMotionRange } from "../hardware/motion";
const catalogue = loadCatalogue(selectedHardwareCatalogueInput());
const families = [...new Set(catalogue.search().map((p) => p.family))].sort();
const readinessLabels: Record<string, string> = {
  visual: "Wizualizacja",
  placement: "Rozmieszczenie",
  coordinates: "Współrzędne",
  drilling: "Wiercenia",
  fastenings: "Mocowania",
  mechanics: "Mechanika",
};
const noSubscribe = () => () => {},
  noSnapshot = () => null;
function download(content: string, type: string, name: string) {
  const url = URL.createObjectURL(new Blob([content], { type })),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function fromCurrent(cabinet: ResolvedCabinet, plan: HardwarePlan) {
  return createTechnologySessionFromResolved(
    cabinet,
    migratePlanV1(plan),
    catalogue,
  );
}
export default function TechnologyPanel({
  cabinet,
  plan,
  api,
}: {
  cabinet: ResolvedCabinet;
  plan: HardwarePlan;
  api?: ProjectApi;
}) {
  const project = useSyncExternalStore(
    api?.subscribe ?? noSubscribe,
    api?.getSnapshot ?? noSnapshot,
  )?.project;
  const projectCabinets =
    project?.objects.filter((o) => o.type === "cabinet.basic") ?? [];
  const [projectId, setProjectId] = useState("");
  const [session, setSession] = useState(() => fromCurrent(cabinet, plan));
  const [result, setResult] = useState(session.result),
    [selected, setSelected] = useState(""),
    [key, setKey] = useState("current"),
    [input, setInput] = useState(""),
    [error, setError] = useState(""),
    [width, setWidth] = useState(450),
    [progress, setProgress] = useState(0),
    [family, setFamily] = useState(""),
    [sku, setSku] = useState(""),
    [board, setBoard] = useState(""),
    [length, setLength] = useState(""),
    [pitch, setPitch] = useState(""),
    [angle, setAngle] = useState(""),
    [feature, setFeature] = useState(""),
    [complete, setComplete] = useState(false),
    [chosen, setChosen] = useState(""),
    [motion, setMotion] = useState("");
  const part =
    result.scene.parts.find((p) => p.id === selected) ??
    result.scene.parts.find((p) => p.role === "door") ??
    result.scene.parts[0];
  const drawing = useMemo(
    () => buildSheetDrawing(part, result.operations, result.scene.world),
    [part, result],
  );
  const preview = useMemo(() => {
    try {
      return { svg: renderSheetSvg(drawing), error: "" };
    } catch (e) {
      return { svg: "", error: e instanceof Error ? e.message : String(e) };
    }
  }, [drawing]);
  const svg = preview.svg;
  const src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  const host = useRef<HTMLDivElement>(null),
    view = useRef<ReturnType<typeof createHardwareViewport> | null>(null);
  useEffect(() => {
    if (!host.current) return;
    try {
      view.current = createHardwareViewport(host.current, result.scene);
    } catch {
      host.current.textContent = "WebGL niedostępny; rysunek i dane działają.";
    }
    return () => {
      view.current?.dispose();
      view.current = null;
    };
  }, [result]);
  useEffect(() => {
    view.current?.update(progress);
  }, [progress, result]);
  const products = catalogue.search({
    family: family ? (family as CatalogueProduct["family"]) : undefined,
    sku,
    boardThickness: board ? Number(board) : undefined,
    length: length ? Number(length) : undefined,
    pitch: pitch ? Number(pitch) : undefined,
    angle: angle ? Number(angle) : undefined,
    feature: feature || undefined,
    complete: complete ? "coordinates" : undefined,
  });
  const update = (r: typeof result) => {
    setResult(r);
    setInput(JSON.stringify(r.plan, null, 2));
    setError("");
    setMotion("");
    setProgress(0);
  };
  function chooseCase(value: string) {
    try {
      const e =
        value === "current"
          ? null
          : technologyExample(value as TechnologyCaseId);
      const next = e
        ? createTechnologySession(e.cabinet, e.plan, catalogue)
        : fromCurrent(cabinet, plan);
      setSession(next);
      setKey(value);
      setSelected("");
      setWidth(next.cabinet.instance?.modules?.dimensions?.width ?? 450);
      update(next.result);
    } catch (e) {
      setError(String(e));
    }
  }
  function command(raw: unknown) {
    try {
      update(session.execute(raw));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }
  function addProduct() {
    try {
      const index = products.find((p) => p.sku === chosen) ?? products[0];
      if (!index) return;
      const entry = catalogue.get(index),
        next = structuredClone(result.plan),
        id = "user-mount-" + next.mounts.length;
      const role = entry.templates[0]?.targetRole ?? "host";
      next.mounts.push({
        id,
        kind: "attach",
        product: {
          manufacturer: index.manufacturer,
          sku: index.sku,
          version: index.version,
        },
        bindings: { [role]: part.id },
        face:
          index.family === "push" && part.plane === "yz"
            ? "U1"
            : part.role === "door"
              ? "B"
              : part.role === "bottom"
                ? "A"
                : "B",
        anchor: [0.5, 0.5],
        offset: [0, 0],
        angle: 0,
      });
      command({ type: "replace-plan", plan: next });
    } catch (e) {
      setError(String(e));
    }
  }
  async function currentInstructions(copy: boolean) {
    try {
      if (!family) throw new Error("Wybierz rodzinę okucia.");
      const response = await fetch("hardware/ai/" + family + ".md");
      if (!response.ok)
        throw new Error("Nie udało się odczytać instrukcji rodziny.");
      const prompt =
        (await response.text()) +
        "\n\n## Bieżąca szafka — użyj tych ID zamiast identyfikatorów przykładu\n\n" +
        JSON.stringify(
          {
            cabinetId: result.plan.cabinetId,
            parts: result.scene.parts.map((p) => ({
              id: p.id,
              role: p.role,
              width: p.width,
              length: p.height,
              thickness: p.thickness,
              plane: p.plane,
            })),
            currentPlan: result.plan,
          },
          null,
          2,
        ) +
        "\n";
      if (copy) await navigator.clipboard.writeText(prompt);
      else
        download(
          prompt,
          "text/markdown;charset=utf-8",
          "GPTMEBLE-" + family + "-current.md",
        );
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }
  return (
    <section className="technology-panel" aria-label="Technologia montażu v2">
      <h2>Technologia montażu i katalog GTV</h2>
      <p>
        Osobny plan hardware v2. Projekt v1 pozostaje zgodny. Rysunki są
        podglądem; unknown blokuje wykonanie.
      </p>
      {projectCabinets.length > 0 && (
        <div>
          <label>
            Szafka z projektu{" "}
            <select
              aria-label="Szafka z projektu"
              value={projectId || projectCabinets[0].id}
              onChange={(e) => setProjectId(e.target.value)}
            >
              {projectCabinets.map((o) => (
                <option key={o.id} value={o.id}>
                  Szafka — {o.id}
                </option>
              ))}
            </select>
          </label>
          <button
            onClick={() => {
              try {
                const object =
                    projectCabinets.find((o) => o.id === projectId) ??
                    projectCabinets[0],
                  resolved = resolveCabinetV1(object);
                const next = createTechnologySessionFromResolved(
                  resolved,
                  {
                    hardwareSchemaVersion: 2,
                    cabinetId: resolved.id,
                    legacyIntents: [],
                    mounts: [],
                    workshopOperations: [],
                  },
                  catalogue,
                );
                setSession(next);
                setKey("project");
                setSelected("");
                setWidth(object.params.width);
                update(next.result);
              } catch (e) {
                setError(String(e));
              }
            }}
          >
            Wczytaj szafkę z projektu
          </button>
          <p>
            Technologia pracuje na kopii parametrów i zachowuje ID v1. Pobierz
            ją osobno; projekt źródłowy pozostaje zapisany w swoim formacie.
          </p>
        </div>
      )}
      <button onClick={() => chooseCase("current")}>
        Użyj bieżącego planu v1
      </button>
      <label>
        Przykład montażu{" "}
        <select
          aria-label="Przykład montażu"
          value={key}
          onChange={(e) => chooseCase(e.target.value)}
        >
          <option value="current">Bieżąca szafka i plan v1</option>
          {key === "project" && (
            <option value="project">Szafka wczytana z projektu</option>
          )}
          {technologyCases.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Szerokość szafki [mm]{" "}
        <input
          aria-label="Szerokość technologii"
          type="number"
          value={width}
          onChange={(e) => setWidth(Number(e.target.value))}
        />
      </label>
      <button onClick={() => command({ type: "resize", width })}>
        Przelicz montaż
      </button>
      <button onClick={() => update(session.undo())}>Cofnij montaż</button>
      <button onClick={() => update(session.redo())}>Ponów montaż</button>
      <div className="hardware-grid">
        <section>
          <div
            className="hardware-canvas"
            ref={host}
            aria-label="Podgląd 3D technologii"
          />
          <label>
            Ruch montażu{" "}
            <input
              aria-label="Ruch montażu"
              type="range"
              min="0"
              max="100"
              value={progress * 100}
              onChange={(e) => setProgress(Number(e.target.value) / 100)}
            />
          </label>
          <button
            onClick={() => {
              const ranges = result.scene.motions.map((m) =>
                inspectMotionRange(result.scene, m.id),
              );
              setMotion(
                "Próbek: " +
                  ranges.reduce((n, r) => n + r.samples.length, 0) +
                  ". Ruch przybliżony; brak certyfikacji.",
              );
            }}
          >
            Kontrola ruchu montażu
          </button>
          <p>{motion}</p>
          <label>
            Formatka{" "}
            <select
              aria-label="Formatka technologiczna"
              value={part.id}
              onChange={(e) => setSelected(e.target.value)}
            >
              {result.scene.parts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.id}
                </option>
              ))}
            </select>
          </label>
          <p data-testid="technology-summary">
            Operacje: {result.operations.length} • Na formatce:{" "}
            {drawing.operations.length} • Gotowość produkcyjna:{" "}
            {result.productionReady ? "tak" : "nie"}
          </p>
          {preview.error && (
            <p role="alert">{preview.error} Pełne dane są dostępne w JSON.</p>
          )}
          {svg && (
            <img
              className="technology-drawing"
              src={src}
              alt={"Rysunek technologiczny: " + part.name}
            />
          )}
          <button
            disabled={!svg}
            onClick={() => download(svg, "image/svg+xml", part.role + ".svg")}
          >
            Pobierz SVG
          </button>
          <button
            onClick={() =>
              download(
                JSON.stringify(drawing, null, 2),
                "application/json",
                part.role + ".drawing.v1.json",
              )
            }
          >
            Pobierz dane rysunku
          </button>
          <button
            onClick={() =>
              download(
                JSON.stringify(
                  {
                    technologyVersion: 2,
                    cabinet: session.cabinet,
                    identityMode: session.identityMode,
                    plan: result.plan,
                    operations: result.operations,
                    requirements: result.requirements,
                    fastenings: result.fastenings,
                    drawers: result.drawers,
                    diagnostics: result.diagnostics,
                    readiness: result.readiness,
                    productionReady: result.productionReady,
                  },
                  null,
                  2,
                ),
                "application/json",
                "technology.v2.json",
              )
            }
          >
            Pobierz technologię
          </button>
        </section>
        <section>
          <details>
            <summary>
              Katalog i dobór produktu ({catalogue.search().length})
            </summary>
            <label>
              Rodzina{" "}
              <select
                aria-label="Rodzina okucia"
                value={family}
                onChange={(e) => setFamily(e.target.value)}
              >
                <option value="">Wszystkie</option>
                {families.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </label>
            <label>
              Szukaj SKU{" "}
              <input
                aria-label="Szukaj SKU"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
              />
            </label>
            <label>
              Grubość płyty{" "}
              <select value={board} onChange={(e) => setBoard(e.target.value)}>
                <option value="">Dowolna / unknown</option>
                {[16, 18, 19, 22, 25].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label>
              Długość{" "}
              <input
                type="number"
                value={length}
                onChange={(e) => setLength(e.target.value)}
              />
            </label>
            <label>
              Rozstaw{" "}
              <input
                type="number"
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
              />
            </label>
            <label>
              Minimalny kąt{" "}
              <input
                type="number"
                value={angle}
                onChange={(e) => setAngle(e.target.value)}
              />
            </label>
            <label>
              Funkcja{" "}
              <select
                value={feature}
                onChange={(e) => setFeature(e.target.value)}
              >
                <option value="">Wszystkie</option>
                {[
                  "soft-close",
                  "push-to-open",
                  "full-extension",
                  "adjustable",
                  "wood",
                ].map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                checked={complete}
                onChange={(e) => setComplete(e.target.checked)}
              />{" "}
              Potwierdzony wzór otworów
            </label>
            <p data-testid="catalogue-count">
              Wyniki: {products.length}. Unknown nie oznacza zgodności.
            </p>
            <select
              aria-label="Produkt GTV"
              value={
                products.some((p) => p.sku === chosen)
                  ? chosen
                  : (products[0]?.sku ?? "")
              }
              onChange={(e) => setChosen(e.target.value)}
            >
              {products.map((p) => (
                <option key={p.sku} value={p.sku}>
                  {p.sku} — {p.label} (braki: {p.missingCount})
                </option>
              ))}
            </select>
            <button disabled={!products.length} onClick={addProduct}>
              Dodaj do wybranej formatki
            </button>
            {family && (
              <a href={"hardware/ai/" + family + ".md"} download>
                Instrukcja AI dla rodziny
              </a>
            )}{" "}
            <a href="hardware/index.v2.json" download>
              Mały indeks JSON
            </a>
            {family && (
              <>
                <button onClick={() => void currentInstructions(true)}>
                  Kopiuj instrukcję z bieżącymi ID
                </button>
                <button onClick={() => void currentInstructions(false)}>
                  Pobierz instrukcję bieżącej szafki
                </button>
              </>
            )}
          </details>
          <details>
            <summary>Plan JSON i import AI</summary>
            <textarea
              aria-label="Plan technologii JSON"
              value={input || JSON.stringify(result.plan, null, 2)}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
            />
            <button
              onClick={() => {
                try {
                  if (input.length > 500000)
                    throw new Error("Limit planu 500 kB.");
                  command({
                    type: "replace-plan",
                    plan: JSON.parse(input || JSON.stringify(result.plan)),
                  });
                } catch (e) {
                  setError(String(e));
                }
              }}
            >
              Sprawdź plan technologii
            </button>
          </details>
          {error && <p role="alert">{error}</p>}
          <h3>Kompletność konkretnego montażu</h3>
          <p data-testid="technology-readiness">
            {Object.entries(result.readiness)
              .map(
                ([k, v]) => readinessLabels[k] + ": " + (v ? "tak" : "braki"),
              )
              .join(" • ")}
          </p>
          {result.drawers.map((d) => (
            <p key={d.id}>
              Modern Slide: wnętrze {d.innerWidth}, zewnętrzna {d.outerWidth},
              długość {d.length} mm.
            </p>
          ))}
          <p>
            Wymagania bez płyty: {result.requirements.length}; potencjalne
            kolizje otworów: {result.collision.collisions.length}.
          </p>
          <ul className="hardware-diagnostics">
            {result.diagnostics.map((d, i) => (
              <li key={i}>
                <strong>{d.code}</strong>: {d.message}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
