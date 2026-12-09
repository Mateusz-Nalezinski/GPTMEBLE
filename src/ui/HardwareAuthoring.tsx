import { FrontSystemLab } from "./FrontSystemLab";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ProjectApi } from "../api";
import { saveLocalProject } from "../api/storage";
import { generateParts } from "../engine";
import {
  compileDefinition,
  fingerprint,
  productIdentity,
} from "../hardware/authoring/compiler";
import {
  hingeDefinition,
  syntheticDefinition,
  authoringExample,
} from "../hardware/authoring/examples";
import { hardwareAiContract } from "../hardware/authoring/contract";
import {
  AuthoringError,
  type HardwareBundle,
  type AuthoringIssue,
  type HardwareDefinition,
} from "../hardware/authoring/schema";
import {
  getHardwareBundle,
  acceptDefinition,
  localDefinitions,
  withHardware,
} from "../hardware/authoring/document";
import {
  resolveAuthoredProject,
  visualDraft,
  authoredLibrary,
} from "../hardware/authoring/resolve";
import { resolveHardware } from "../hardware/assembly";
import { inspectMotionRange } from "../hardware/motion";
import { createHardwareViewport } from "../render/hardware";
import { buildSheetDrawing } from "../hardware/technology/drawing";
import { localizedDrawing, TechnicalMessage } from "./i18n/technology";
import { I18nProvider, useI18n, localeDefinitions } from "./i18n";
function download(name: string, value: string, type = "application/json") {
  const u = URL.createObjectURL(new Blob([value], { type })),
    a = document.createElement("a");
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
const json = (v: unknown) => JSON.stringify(v, null, 2);
export default function HardwareAuthoring({ api }: { api: ProjectApi }) {
  return (
    <I18nProvider>
      <Authoring api={api} />
    </I18nProvider>
  );
}
function Authoring({ api }: { api: ProjectApi }) {
  const { t, locale, setLocale } = useI18n(),
    snapshot = useSyncExternalStore(api.subscribe, api.getSnapshot),
    project = snapshot.project;
  const [definition, setDefinition] = useState(hingeDefinition),
    [input, setInput] = useState(() => json(hingeDefinition())),
    [issues, setIssues] = useState<AuthoringIssue[]>([]),
    [message, setMessage] = useState("");
  const [library, setLibrary] = useState<HardwareDefinition[]>(() => {
      try {
        return localDefinitions(localStorage);
      } catch {
        return [];
      }
    }),
    [progress, setProgress] = useState(0),
    [hand, setHand] = useState<"left" | "right">("left"),
    [before, setBefore] = useState(false),
    [range, setRange] = useState("");
  const [isolated, setIsolated] = useState(false),
    [transparent, setTransparent] = useState(true),
    [exploded, setExploded] = useState(false),
    [axes, setAxes] = useState(false);
  const [cabinetId, setCabinetId] = useState(
      project.objects.find((o) => o.type === "cabinet.basic")?.id ?? "",
    ),
    [partId, setPartId] = useState(""),
    [sideId, setSideId] = useState("");
  const [preview, setPreview] = useState<{
    bundle: HardwareBundle;
    revision: number;
    solids: number;
    operations: number;
    fasteners: number;
  }>();
  const compiled = useMemo(() => compileDefinition(definition), [definition]);
  const result = useMemo(() => {
    try {
      if (!compiled.readiness.placement) return visualDraft(compiled);
      const ex = authoringExample(definition, hand);
      return before
        ? {
            ...ex,
            scene: resolveHardware(
              ex.cabinet,
              ex.plan,
              authoredLibrary([compiled]),
            ),
          }
        : ex;
    } catch (e) {
      const draft = visualDraft(compiled);
      draft.scene.diagnostics.push({
        id: "draft",
        code: "MOUNT_PREVIEW_ERROR",
        message: e instanceof Error ? e.message : String(e),
        severity: "unknown",
      });
      return draft;
    }
  }, [compiled, definition, hand, before]);
  const host = useRef<HTMLDivElement>(null),
    view = useRef<ReturnType<typeof createHardwareViewport> | null>(null);
  useEffect(() => {
    try {
      view.current = createHardwareViewport(host.current!, result.scene);
    } catch (e) {
      host.current!.textContent = String(e);
    }
    return () => {
      view.current?.dispose();
      view.current = null;
    };
  }, [result]);
  useEffect(() => {
    view.current?.update(progress);
  }, [progress, result]);
  useEffect(() => {
    view.current?.setOptions({ isolated, transparent, exploded, axes });
  }, [isolated, transparent, exploded, axes, result]);
  const parts = useMemo(
      () => generateParts(project).filter((p) => p.objectId === cabinetId),
      [project, cabinetId],
    ),
    fronts = parts.filter((p) => p.role === "door"),
    sides = parts.filter((p) => p.plane === "yz");
  const chosenPart = parts.find((p) => p.id === partId) ?? fronts[0],
    chosenSide =
      parts.find((p) => p.id === sideId) ??
      sides.find(
        (p) => p.role === (hand === "left" ? "side-left" : "side-right"),
      );
  const [drawingId, setDrawingId] = useState("");
  const drawingParts = result.scene.parts.filter((p) =>
    result.operations.some((o) => o.partId === p.id),
  );
  const drawingPart =
    drawingParts.find((p) => p.id === drawingId) ?? drawingParts[0];
  const drawing = drawingPart
    ? buildSheetDrawing(drawingPart, result.operations, result.scene.world)
    : undefined;
  const error = (e: unknown) =>
    setIssues(
      e instanceof AuthoringError
        ? e.issues
        : [
            {
              path: "",
              code: "IMPORT",
              expected: e instanceof Error ? e.message : String(e),
            },
          ],
    );
  function importInput(value = input) {
    try {
      const c = compileDefinition(value);
      setDefinition(c.definition);
      setInput(json(c.definition));
      setProgress(0);
      setPreview(undefined);
      setIssues([]);
      setMessage(t("hw.valid", { sku: c.product.sku }));
    } catch (e) {
      error(e);
    }
  }
  function fixture(d: HardwareDefinition) {
    importInput(json(d));
  }
  function candidate(remove = false): HardwareBundle {
    const old = getHardwareBundle(project) ?? {
      bundleVersion: 1 as const,
      definitions: [],
      bindings: [],
    };
    const refs = {
      manufacturer: definition.product.manufacturer,
      sku: definition.product.sku,
      version: definition.product.version,
    };
    const kind =
      definition.template.id === "hinge.cup"
        ? "hinge"
        : definition.template.id === "handle.bar"
          ? "handle"
          : "slide";
    const previous = old.bindings.find(
      (x) =>
        x.cabinetId === cabinetId &&
        x.kind === kind &&
        x.partId === chosenPart?.id,
    );
    let next = 1;
    while (
      old.bindings.some(
        (x) =>
          x.cabinetId === cabinetId && x.id === `authoring-${kind}-${next}`,
      )
    )
      next++;
    const b = {
      cabinetId,
      id: previous?.id ?? `authoring-${kind}-${next}`,
      product: refs,
      kind,
      partId: chosenPart?.id,
      sideId: chosenSide?.id,
      hand,
    } as HardwareBundle["bindings"][number];
    const definitions = [...old.definitions],
      existing = definitions.find(
        (d) => productIdentity(d.product) === productIdentity(refs),
      );
    if (existing && json(existing) !== json(definition))
      throw new Error("Conflicting embedded definition; use a new version");
    if (!existing) definitions.push(definition);
    const bindings = old.bindings.filter(
      (x) =>
        !(
          x.cabinetId === cabinetId &&
          x.kind === kind &&
          x.partId === b.partId
        ),
    );
    if (!remove) bindings.push(b);
    return { bundleVersion: 1, definitions, bindings };
  }
  function previewProject() {
    try {
      const bundle = candidate();
      const check = withHardware(project, bundle);
      if (!check.ok)
        throw new AuthoringError(
          check.errors.map((e) => ({
            path: e.path,
            code: e.code,
            expected: e.message,
          })),
        );
      const resolved = resolveAuthoredProject(project, bundle).find(
        (r) => r.cabinetId === cabinetId,
      )!;
      setPreview({
        bundle,
        revision: snapshot.revision,
        solids: resolved.technology.scene.visual.length,
        operations: resolved.technology.operations.length,
        fasteners: resolved.technology.fastenings.length,
      });
      setIssues([]);
    } catch (e) {
      setPreview(undefined);
      error(e);
    }
  }
  function apply(bundle: HardwareBundle, revision: number) {
    const r = api.applyHardware(bundle, revision);
    if (!r.ok) {
      error(
        new AuthoringError(
          r.errors.map((e) => ({
            path: e.path,
            code: e.code,
            expected: e.message,
          })),
        ),
      );
      return;
    }
    const saveError = saveLocalProject(api.getSnapshot().project, localStorage);
    setMessage(t(saveError ? "hw.savedError" : "hw.applied"));
    setPreview(undefined);
  }
  return (
    <section className="hardware-authoring" data-testid="hardware-authoring">
      <header>
        <div>
          <h1>{t("hw.title")}</h1>
          <p>{t("hw.subtitle")}</p>
        </div>
        <label>
          {t("hw.language")}
          <select
            aria-label={t("hw.language")}
            value={locale}
            onChange={(e) => setLocale(e.target.value as typeof locale)}
          >
            {localeDefinitions.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </label>
        <a href="?hardwareLab=1">{t("hw.legacy")}</a>
        <a href="./">{t("hw.return")}</a>
      </header>
      <FrontSystemLab api={api} />
      <p className="hardware-warning" role="status">
        {t("hw.notice")}
      </p>
      <nav>
        <button onClick={() => fixture(hingeDefinition())}>
          {t("hw.reference")}
        </button>
        <button onClick={() => fixture(syntheticDefinition("slide.ball"))}>
          {t("hw.slide")}
        </button>
        <button onClick={() => fixture(syntheticDefinition("handle.bar"))}>
          {t("hw.handle")}
        </button>
        <button
          onClick={() =>
            download(
              "HARDWARE_AI_CONTRACT.md",
              hardwareAiContract(),
              "text/markdown",
            )
          }
        >
          {t("hw.contract")}
        </button>
        <button
          onClick={() => {
            void navigator.clipboard.writeText(hardwareAiContract()).then(
              () => setMessage(t("hw.copied")),
              () => setMessage(t("hw.copyError")),
            );
          }}
        >
          {t("hw.copy")}
        </button>
      </nav>
      <div className="hardware-grid">
        <section>
          <div
            className="hardware-canvas authoring-canvas"
            ref={host}
            aria-label={t("hw.viewport")}
          />
          <label>
            {t("hw.progress")} <output>{Math.round(progress * 100)}%</output>
            <input
              aria-label={t("hw.progress")}
              type="range"
              min="0"
              max="100"
              value={progress * 100}
              onChange={(e) => setProgress(Number(e.target.value) / 100)}
            />
          </label>
          <div className="authoring-controls">
            {[
              ["hw.isolated", isolated, setIsolated],
              ["hw.transparent", transparent, setTransparent],
              ["hw.exploded", exploded, setExploded],
              ["hw.axes", axes, setAxes],
              ["hw.before", before, setBefore],
            ].map(([label, value, set]) => (
              <label key={String(label)}>
                <input
                  type="checkbox"
                  checked={Boolean(value)}
                  onChange={(e) =>
                    (set as typeof setIsolated)(e.target.checked)
                  }
                />
                {t(label as "hw.axes")}
              </label>
            ))}
          </div>
          <nav>
            <button onClick={() => view.current?.fit()}>{t("hw.fit")}</button>
            <button onClick={() => view.current?.fit(true)}>
              {t("hw.detail")}
            </button>
            {["iso", "front", "side", "top"].map((v) => (
              <button key={v} onClick={() => view.current?.view(v)}>
                {v === "iso" ? "3D" : t(("hw." + v) as "hw.front")}
              </button>
            ))}
            <button
              onClick={() => {
                const ranges = result.scene.motions.map((m) =>
                  inspectMotionRange(result.scene, m.id, [], 12),
                );
                setRange(
                  t("hw.range", {
                    count: ranges.reduce((n, r) => n + r.samples.length, 0),
                  }),
                );
              }}
            >
              {t("hw.checkRange")}
            </button>
          </nav>
          <p role="status">{range}</p>
          <h2>{t("hw.ready")}</h2>
          <pre data-testid="authoring-readiness">{json(result.readiness)}</pre>
          {!result.readiness.placement && <p>{t("hw.partial")}</p>}
          <h2>{t("hw.bom")}</h2>
          <div className="authoring-scroll">
            <table>
              <tbody>
                {result.scene.plan.intents.map((i) => (
                  <tr key={i.id}>
                    <td>{productIdentity(i.product)}</td>
                    <td>
                      {i.kind === "hinge"
                        ? i.mounts.length
                        : i.kind === "slide"
                          ? 2
                          : 1}
                    </td>
                    <td>{i.kind}</td>
                  </tr>
                ))}
                {result.fastenings.map((f) => (
                  <tr key={f.id}>
                    <td>{f.id}</td>
                    <td>1</td>
                    <td>
                      {f.product ? productIdentity(f.product) : t("hw.none")}
                    </td>
                    <td>
                      {f.status === "partial"
                        ? t("hw.proxy")
                        : t("hw.specified")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section>
          <label>
            {t("hw.file")}
            <input
              type="file"
              accept=".json,application/json"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  if (f.size > 256000) {
                    error(
                      new AuthoringError([
                        { path: "", code: "SIZE", expected: "<=256000 bytes" },
                      ]),
                    );
                    return;
                  }
                  void f.text().then((value) => {
                    setInput(value);
                    importInput(value);
                  });
                }
              }}
            />
          </label>
          <label htmlFor="authoring-input">{t("hw.input")}</label>
          <textarea
            id="authoring-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
          <nav>
            <button onClick={() => importInput()}>{t("hw.import")}</button>
            <button onClick={() => download("hardware.json", json(definition))}>
              {t("hw.export")}
            </button>
            <button
              onClick={() =>
                download(
                  "hardware-errors.json",
                  json({ reportVersion: 1, issues }),
                )
              }
            >
              {t("hw.report")}
            </button>
            <button
              onClick={() => {
                try {
                  acceptDefinition(definition, localStorage);
                  setLibrary(localDefinitions(localStorage));
                  setMessage(t("hw.accepted"));
                  setIssues([]);
                } catch (e) {
                  error(e);
                }
              }}
            >
              {t("hw.accept")}
            </button>
          </nav>
          {message && <p role="status">{message}</p>}
          {issues.length > 0 && (
            <div role="alert">
              <pre>{json(issues)}</pre>
            </div>
          )}
          <label>
            {t("hw.library")}
            <select
              value=""
              onChange={(e) => {
                const d = library.find(
                  (d) => productIdentity(d.product) === e.target.value,
                );
                if (d) fixture(d);
              }}
            >
              <option value="">—</option>
              {library.map((d) => (
                <option key={productIdentity(d.product)}>
                  {productIdentity(d.product)}
                </option>
              ))}
            </select>
          </label>
          <p>
            {productIdentity(definition.product)} · {fingerprint(definition)}
          </p>
          <h2>{t("hw.project")}</h2>
          {definition.template.id === "slide.ball" && <p>{t("hw.noDrawer")}</p>}
          <label>
            {t("hw.cabinet")}
            <select
              value={cabinetId}
              onChange={(e) => {
                setCabinetId(e.target.value);
                setPreview(undefined);
              }}
            >
              {project.objects
                .filter((o) => o.type === "cabinet.basic")
                .map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id}
                  </option>
                ))}
            </select>
          </label>
          <label>
            {t("hw.part")}
            <select
              value={chosenPart?.id ?? ""}
              onChange={(e) => {
                setPartId(e.target.value);
                setPreview(undefined);
              }}
            >
              {fronts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {p.id}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("hw.hand")}
            <select
              value={hand}
              onChange={(e) => {
                setHand(e.target.value as typeof hand);
                setSideId("");
                setPreview(undefined);
              }}
            >
              <option value="left">{t("hw.left")}</option>
              <option value="right">{t("hw.right")}</option>
            </select>
          </label>
          <label>
            {t("hw.sidePart")}
            <select
              value={chosenSide?.id ?? ""}
              onChange={(e) => {
                setSideId(e.target.value);
                setPreview(undefined);
              }}
            >
              {sides.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          {!chosenPart && definition.template.id !== "slide.ball" && (
            <p>{t("hw.empty")}</p>
          )}
          <button
            onClick={previewProject}
            disabled={
              definition.template.id === "slide.ball" ||
              !result.readiness.placement ||
              !chosenPart
            }
          >
            {t("hw.preview")}
          </button>
          {preview && (
            <div>
              <p>
                {t("hw.previewSummary", {
                  solids: preview.solids,
                  operations: preview.operations,
                  fasteners: preview.fasteners,
                })}
              </p>
              <button
                disabled={snapshot.revision !== preview.revision}
                onClick={() => apply(preview.bundle, preview.revision)}
              >
                {t("hw.apply")}
              </button>
            </div>
          )}
          <button
            onClick={() => {
              try {
                apply(candidate(true), snapshot.revision);
              } catch (e) {
                error(e);
              }
            }}
          >
            {t("hw.remove")}
          </button>
          <h2>{t("hw.missing")}</h2>
          <ul className="hardware-diagnostics">
            {compiled.missing.map((k) => (
              <li key={k}>
                {k}: {t("hw.none")}
              </li>
            ))}
            {result.scene.diagnostics.map((d, i) => (
              <li key={i}>
                <strong>{t("hw.issue", { code: d.code })}</strong>
                <details>
                  <summary>JSON</summary>
                  <TechnicalMessage diagnostic={d} />
                </details>
              </li>
            ))}
          </ul>
          <details>
            <summary>{t("hw.sources")}</summary>
            <pre>
              {json({
                sources: definition.sources,
                parameters: definition.parameters,
                motion: definition.motion,
              })}
            </pre>
          </details>
        </section>
      </div>
      <section className="authoring-drawings">
        <h2>{t("hw.drawings")}</h2>
        <label>
          {t("hw.part")}
          <select
            value={drawingPart?.id ?? ""}
            onChange={(e) => setDrawingId(e.target.value)}
          >
            {drawingParts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        {drawing && (
          <>
            <nav>
              <button
                onClick={() =>
                  download(
                    "drawing.svg",
                    localizedDrawing(drawing),
                    "image/svg+xml",
                  )
                }
              >
                {t("hw.downloadSvg")}
              </button>
              <button onClick={() => download("drawing.json", json(drawing))}>
                {t("hw.downloadDrawing")}
              </button>
            </nav>
            <div
              data-testid="authoring-drawing"
              dangerouslySetInnerHTML={{ __html: localizedDrawing(drawing) }}
            />
          </>
        )}
      </section>
    </section>
  );
}
