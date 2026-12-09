import { useI18n } from "./i18n";
import { useEffect, useMemo, useRef, useState, lazy, Suspense } from "react";
import { hardwareExample } from "../hardware/examples";
import { resolveHardware } from "../hardware/assembly";
import { inspectMotionRange, poseAssembly } from "../hardware/motion";
import { createHardwareViewport } from "../render/hardware";
import { gtvLibrary } from "../hardware/gtv";
import "./hardware-lab.css";
import type { ProjectApi } from "../api";
const HardwareAuthoring = lazy(() => import("./HardwareAuthoring"));
const TechnologyPanel = lazy(() => import("./TechnologyPanel"));
const text = {
  title: "Laboratorium okuć",
  subtitle: "Wewnętrzny kontrakt hardware v1 • mm • GTV",
  front: "Zawias i uchwyt",
  drawer: "Prowadnica i szuflada",
  movement: "Postęp ruchu",
  import: "Sprawdź plan okuć",
  download: "Pobierz wynik JSON",
  range: "Sprawdź cały zakres ruchu",
  notice:
    "Podgląd i dane nominalne. Nie zatwierdzono do produkcji: brakujące dane techniczne pozostają unknown.",
  plan: "Plan montażu JSON",
  unknown: "Diagnostyka",
  sources: "Źródła i produkty",
  guide: "Dokumentacja AI (Markdown)",
  back: "Wróć do projektu",
};
function save(value: unknown) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "hardware-result.v1.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export default function HardwareLab({ api }: { api?: ProjectApi }) {
  const { t } = useI18n();
  const [authoring, setAuthoring] = useState(
    new URLSearchParams(location.search).get("authoring") === "1",
  );
  if (authoring && api)
    return (
      <Suspense fallback={<p>…</p>}>
        <HardwareAuthoring api={api} />
      </Suspense>
    );
  return (
    <LegacyHardwareLab
      api={api}
      onAuthoring={() => setAuthoring(true)}
      label={t("hw.open")}
    />
  );
}
function LegacyHardwareLab({
  api,
  onAuthoring,
  label,
}: {
  api?: ProjectApi;
  onAuthoring: () => void;
  label: string;
}) {
  const [mode, setMode] = useState<"front" | "drawer">("front"),
    [progress, setProgress] = useState(0),
    [custom, setCustom] = useState<unknown>(null),
    [input, setInput] = useState<string | null>(null),
    [error, setError] = useState(""),
    [range, setRange] = useState(""),
    [technology, setTechnology] = useState(false);
  const example = useMemo(() => hardwareExample(mode), [mode]);
  const assembly = useMemo(
    () =>
      custom ? resolveHardware(example.cabinet, custom) : example.assembly,
    [custom, example],
  );
  const host = useRef<HTMLDivElement>(null),
    view = useRef<ReturnType<typeof createHardwareViewport> | null>(null);
  useEffect(() => {
    if (!host.current) return;
    try {
      view.current = createHardwareViewport(host.current, assembly);
    } catch {
      if (host.current)
        host.current.textContent =
          "Podgląd WebGL niedostępny. Obliczenia i eksport nadal działają.";
    }
    return () => {
      view.current?.dispose();
      view.current = null;
    };
  }, [assembly]);
  useEffect(() => {
    view.current?.update(progress);
  }, [progress, assembly]);
  const pose = useMemo(
    () =>
      poseAssembly(
        assembly,
        Object.fromEntries(assembly.motions.map((m) => [m.id, progress])),
      ),
    [assembly, progress],
  );
  function apply() {
    try {
      const content = input ?? JSON.stringify(assembly.plan, null, 2);
      if (content.length > 256000)
        throw new Error("Plan przekracza limit 256 kB.");
      const parsed: unknown = JSON.parse(content);
      resolveHardware(example.cabinet, parsed);
      setCustom(parsed);
      setProgress(0);
      setRange("");
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Nieprawidłowy plan.");
    }
  }
  return (
    <main className="hardware-lab">
      <header>
        <div>
          <h1>{text.title}</h1>
          <p>{text.subtitle}</p>
        </div>
        <a href="./">{text.back}</a>
      </header>
      <p className="hardware-warning" role="status">
        {text.notice}
      </p>
      <nav>
        {api && <button onClick={onAuthoring}>{label}</button>}
        <button
          onClick={() => {
            setMode("front");
            setCustom(null);
            setInput(null);
            setProgress(0);
            setError("");
            setRange("");
          }}
        >
          {text.front}
        </button>
        <button
          onClick={() => {
            setMode("drawer");
            setCustom(null);
            setInput(null);
            setProgress(0);
            setError("");
            setRange("");
          }}
        >
          {text.drawer}
        </button>
        <a href="hardware/AI_GUIDE.md" download>
          {text.guide}
        </a>
      </nav>
      <div className="hardware-grid">
        <section>
          <div
            className="hardware-canvas"
            ref={host}
            aria-label="Podgląd 3D okuć"
          />
          <label>
            {text.movement}: <output>{Math.round(progress * 100)}%</output>
            <input
              aria-label={text.movement}
              type="range"
              min="0"
              max="100"
              value={progress * 100}
              onChange={(e) => setProgress(Number(e.target.value) / 100)}
            />
          </label>
          <p data-testid="hardware-pose">
            Bryły: {pose.colliders.length} • Operacje:{" "}
            {assembly.operations.length} • Wykryte kontakty:{" "}
            {pose.collision.collisions.length}
          </p>
          {assembly.drawers.map((d) => (
            <p key={d.id} data-testid="drawer-fit">
              Szuflada nominalnie: {d.outerWidth.toFixed(1)} × {d.height} ×{" "}
              {d.length} mm; wnętrze {d.innerWidth.toFixed(1)} mm.
            </p>
          ))}
          <button
            onClick={() => {
              const results = assembly.motions.map((m) =>
                inspectMotionRange(assembly, m.id),
              );
              setRange(
                `Próbek: ${results.reduce((n, r) => n + r.samples.length, 0)}. Kontrola przybliżona; brak certyfikacji braku kolizji.`,
              );
            }}
          >
            {text.range}
          </button>
          <p role="status">{range}</p>
        </section>
        <section>
          <label htmlFor="hardware-plan">{text.plan}</label>
          <textarea
            id="hardware-plan"
            value={input ?? JSON.stringify(assembly.plan, null, 2)}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
          <button onClick={apply}>{text.import}</button>
          <button onClick={() => save(assembly)}>{text.download}</button>
          {error && <p role="alert">{error}</p>}
          <h2>{text.unknown}</h2>
          <ul className="hardware-diagnostics">
            {assembly.diagnostics.map((d, i) => (
              <li key={`${d.id}-${i}`}>
                <strong>{d.code}</strong>: {d.message}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <button onClick={() => setTechnology((v) => !v)}>
        Technologia i katalog (v2)
      </button>
      {technology && (
        <Suspense fallback={<p>Wczytywanie katalogu…</p>}>
          <TechnologyPanel
            cabinet={example.cabinet}
            plan={assembly.plan}
            api={api}
          />
        </Suspense>
      )}
      <details>
        <summary>{text.sources}</summary>
        {gtvLibrary.products.map((p) => (
          <p key={p.sku}>
            {p.sku} @ {p.version} — {p.label}
          </p>
        ))}
        {gtvLibrary.sources.map((s) => (
          <p key={s.id}>
            <a href={s.url} target="_blank" rel="noreferrer">
              {s.title}
            </a>
            {s.pdfPage
              ? ` — PDF ${s.pdfPage}, druk ${s.printedPage ?? s.pdfPage}`
              : ""}
          </p>
        ))}
      </details>
    </main>
  );
}
