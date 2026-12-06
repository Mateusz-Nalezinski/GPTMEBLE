import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  lazy,
  Suspense,
  type ReactNode,
} from "react";
import { ProjectApi, validationMessages, type ApiResult } from "../api";
import { createGptInstructions } from "../api/prompt";
import { saveLocalProject, savePresets } from "../api/storage";
import {
  MAX_IMPORT_BYTES,
  parseSupportedProject,
  presetSchema,
  type Edges,
  type FurnitureObject,
  type Project,
  type Preset,
} from "../domain/schema";
import { generateCutlist, generateParts } from "../engine";
import { exportCsv } from "../export/csv";
import {
  builtInMaterials,
  makeObject,
  registry,
  type TypeId,
} from "../library";
import { Viewport } from "./Viewport";
import { pl } from "./i18n";
const AiLab = lazy(() => import("./AiLab"));
const CabinetEquipment = lazy(() => import("./CabinetEquipment"));

const uid = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;
function download(
  content: Blob | string,
  name: string,
  type = "application/json",
) {
  const url = URL.createObjectURL(
    typeof content === "string" ? new Blob([content], { type }) : content,
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Icon({
  name,
}: {
  name:
    "cabinet" | "panel" | "plus" | "undo" | "redo" | "copy" | "trash" | "spark";
}) {
  const paths = {
    cabinet: "M5 3h14v18H5zM12 3v18M9 10v3m6-3v3",
    panel: "M5 5h14v14H5zM5 5l-2 2v14h14l2-2",
    plus: "M12 5v14M5 12h14",
    undo: "M8 5L3 10l5 5M3 10h10a7 7 0 017 7",
    redo: "M16 5l5 5-5 5m5-5H11a7 7 0 00-7 7",
    copy: "M8 8h12v13H8zM16 8V3H3v13h5",
    trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
    spark: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
  };
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
function NumberField({
  label,
  value,
  onCommit,
  min,
  max,
  step = 1,
  unit,
}: {
  label: string;
  value: number;
  onCommit: (n: number) => boolean;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}) {
  const [edit, setEdit] = useState<{ base: number; draft: string } | null>(
    null,
  );
  const draft = edit?.base === value ? edit.draft : String(value);
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-unit">
        <input
          aria-label={label}
          type="number"
          value={draft}
          min={min}
          max={max}
          step={step}
          onChange={(event) =>
            setEdit({ base: value, draft: event.target.value })
          }
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          onBlur={() => {
            const n = Number(draft);
            if (draft.trim() && Number.isFinite(n) && n !== value) onCommit(n);
            setEdit(null);
          }}
        />
        {unit && <small>{unit}</small>}
      </div>
    </label>
  );
}
function TextField({
  label,
  value,
  onCommit,
}: {
  label: string;
  value: string;
  onCommit: (value: string) => boolean;
}) {
  const [edit, setEdit] = useState<{ base: string; draft: string } | null>(
    null,
  );
  const draft = edit?.base === value ? edit.draft : value;
  return (
    <label className="field">
      <span>{label}</span>
      <input
        aria-label={label}
        value={draft}
        maxLength={100}
        onChange={(e) => setEdit({ base: value, draft: e.target.value })}
        onBlur={() => {
          if (value !== draft) onCommit(draft);
          setEdit(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
    </label>
  );
}
function Modal({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className={wide ? "modal wide" : "modal"}
      aria-label={title}
      onCancel={onClose}
    >
      <header>
        <h2>{title}</h2>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Zamknij okno"
        >
          ×
        </button>
      </header>
      {children}
    </dialog>
  );
}

export function App({
  api,
  initialNotice = "",
  initialPresets = [],
}: {
  api: ProjectApi;
  initialNotice?: string;
  initialPresets?: Preset[];
}) {
  const state = useSyncExternalStore(api.subscribe, api.getSnapshot);
  const { project } = state;
  const [selected, setSelected] = useState<string | null>(
    project.objects[0]?.id ?? null,
  );
  const [selectedPart, setSelectedPart] = useState("");
  const [equipmentOpen, setEquipmentOpen] = useState(
    project.schemaVersion !== 1,
  );
  const [notice, setNotice] = useState(initialNotice);
  const [equipmentMotion, setEquipmentMotion] = useState<{
    project: Project;
    cabinetIds: string[];
  } | null>(null);
  const [isError, setIsError] = useState(Boolean(initialNotice));
  const [modal, setModal] = useState<"import" | "cutlist" | "prompt" | null>(
    null,
  );
  const [importText, setImportText] = useState("");
  const [promptText, setPromptText] = useState("");
  const [exportOpen, setExportOpen] = useState(false);
  const [labOpen, setLabOpen] = useState(false);
  const [labEnabled] = useState(
    () => new URLSearchParams(location.search).get("aiLab") === "1",
  );
  const [presets, setPresets] = useState<Preset[]>(initialPresets);
  const [storageLabel, setStorageLabel] = useState("Projekt lokalny");
  const firstSave = useRef(true);
  const presetFile = useRef<HTMLInputElement>(null);
  const object =
    project.objects.find((o) => o.id === selected) ?? project.objects[0];
  const movementBlocked =
    project.schemaVersion !== 1 &&
    project.equipment.some((e) => e.cabinetId === object?.id) &&
    (equipmentMotion?.project !== project ||
      !equipmentMotion.cabinetIds.includes(object?.id ?? ""));
  const parts = generateParts(project),
    cutlist = generateCutlist(project);
  const imported = importText.trim() ? parseSupportedProject(importText) : null;

  function report(message: string, error = false) {
    setNotice(message);
    setIsError(error);
  }
  async function currentInstructions() {
    if (project.schemaVersion === 1) return createGptInstructions();
    const { createEquipmentInstructions } =
      await import("../ai/equipment-contract");
    return createEquipmentInstructions();
  }
  function run(command: unknown): boolean {
    const result = api.execute(command);
    if (!result.ok) {
      report(validationMessages(result), true);
      return false;
    }
    setNotice("");
    setIsError(false);
    return true;
  }
  useEffect(() => {
    if (firstSave.current) {
      firstSave.current = false;
      return;
    }
    const timer = setTimeout(() => {
      try {
        const error = saveLocalProject(project, localStorage);
        setStorageLabel(
          error ? "Błąd zapisu lokalnego" : "Zapisano na tym urządzeniu",
        );
        if (error) {
          setNotice(error);
          setIsError(true);
        }
      } catch {
        setStorageLabel("Zapis lokalny niedostępny");
        setNotice(
          "Zapis lokalny jest zablokowany. Wyeksportuj projekt do JSON.",
        );
        setIsError(true);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [project]);
  const update = (params: Record<string, unknown>) =>
    object
      ? run({ op: "update_params", payload: { id: object.id, params } })
      : false;
  function add(type: TypeId, preset?: Preset) {
    const fresh = makeObject(
      type,
      uid(type === "cabinet.basic" ? "cabinet" : "panel"),
      project.materials.map((m) => m.id),
    );
    fresh.position[0] =
      project.objects.reduce(
        (max, o) => Math.max(max, o.position[0] + o.params.width),
        -100,
      ) + 100;
    if (preset) fresh.params = structuredClone(preset.params);
    if (run({ op: "add_object", payload: fresh })) {
      setSelected(fresh.id);
      setSelectedPart("");
    }
  }
  function persistPresets(next: Preset[]) {
    try {
      savePresets(next, localStorage);
      setPresets(next);
      report("Zapisano bibliotekę presetów.");
    } catch {
      report(
        "Nie udało się zapisać presetów. Sprawdź limit 100 presetów, ich ID i dostęp do pamięci lokalnej.",
        true,
      );
    }
  }
  async function handleExport(format: "json" | "csv" | "glb" | "obj") {
    setExportOpen(false);
    if (format === "json")
      download(api.serializeProject(), "gptmeble-project.json");
    else if (format === "csv")
      download(
        exportCsv(project),
        "gptmeble-formatki.csv",
        "text/csv;charset=utf-8",
      );
    else {
      report("Przygotowywanie modelu…");
      const result = await api.query({
        op: "export_model",
        payload: { format },
      });
      if (result.ok) {
        download(result.data, `gptmeble-model.${format}`);
        report("Model wyeksportowany z zamkniętymi frontami.");
      } else report(validationMessages(result), true);
    }
  }
  async function readProjectFile(file?: File) {
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      report("Plik przekracza limit 2 MiB.", true);
      return;
    }
    try {
      setImportText(await file.text());
    } catch {
      report("Nie udało się odczytać pliku.", true);
    }
  }
  const transform = (
    patch: Partial<Pick<FurnitureObject, "position" | "rotationYDeg">>,
  ) =>
    object
      ? run({
          op: "set_transform",
          payload: {
            id: object.id,
            position: object.position,
            rotationYDeg: object.rotationYDeg,
            ...patch,
          },
        })
      : false;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark">
            <Icon name="cabinet" />
          </div>
          <div>
            <h1>
              {pl.app}
              <span>ALPHA</span>
            </h1>
            <p>{pl.tagline}</p>
          </div>
        </div>
        <div className="project-heading">
          <strong>{project.name}</strong>
          <span>
            <i className="status-dot" />
            {storageLabel}
          </span>
        </div>
        <div className="ai-tools">
          <button
            className="gpt-button"
            onClick={async () => {
              const instructions = await currentInstructions();
              try {
                await navigator.clipboard.writeText(instructions);
                report(
                  "Skopiowano instrukcję dla ChatGPT ze schematem i przykładem.",
                );
              } catch {
                setPromptText(instructions);
                setModal("prompt");
              }
            }}
          >
            <Icon name="spark" />
            {pl.copyGpt}
            <span>↗</span>
          </button>
          <button
            className="ai-download"
            aria-label="Pobierz dokumentację AI"
            title="Pobierz pełny kontrakt AI jako Markdown"
            onClick={async () =>
              download(
                await currentInstructions(),
                "GPTMEBLE-AI.md",
                "text/markdown;charset=utf-8",
              )
            }
          >
            ↓ MD
          </button>
          <a className="outline" href="?hardwareLab=1">
            Okucia i technologia
          </a>
          {labEnabled && (
            <button className="outline" onClick={() => setLabOpen(!labOpen)}>
              AI Lab
            </button>
          )}
        </div>
      </header>
      <nav className="toolbar" aria-label="Operacje projektu">
        <div className="tool-group">
          <button
            onClick={() => {
              if (
                window.confirm(
                  "Utworzyć pusty projekt? Bieżący projekt możesz wcześniej wyeksportować. Operację można cofnąć.",
                )
              ) {
                if (
                  run({
                    op: "create_project",
                    payload: { id: uid("project"), name: "Nowy projekt" },
                  })
                )
                  setSelected(null);
              }
            }}
          >
            {pl.newProject}
          </button>
          <button
            onClick={() => {
              try {
                const error = saveLocalProject(project, localStorage);
                setStorageLabel(
                  error ? "Błąd zapisu" : "Zapisano na tym urządzeniu",
                );
                report(
                  error ?? "Projekt zapisany lokalnie w tej przeglądarce.",
                  Boolean(error),
                );
              } catch {
                report(
                  "Zapis lokalny jest zablokowany. Wyeksportuj JSON.",
                  true,
                );
              }
            }}
          >
            {pl.save}
          </button>
          <span className="divider" />
          <button
            className="icon-button"
            aria-label={pl.undo}
            title="Cofnij ostatnią operację"
            disabled={!state.canUndo}
            onClick={() => run({ op: "undo", payload: {} })}
          >
            <Icon name="undo" />
          </button>
          <button
            className="icon-button"
            aria-label={pl.redo}
            disabled={!state.canRedo}
            onClick={() => run({ op: "redo", payload: {} })}
          >
            <Icon name="redo" />
          </button>
        </div>
        <div className="tool-group">
          <button onClick={() => setModal("cutlist")}>
            {pl.cutlist}
            <span className="count">{parts.length}</span>
          </button>
          <button
            onClick={() => {
              setImportText("");
              setModal("import");
            }}
          >
            {pl.import}
          </button>
          <div className="dropdown">
            <button
              className="primary"
              aria-label={pl.export}
              aria-expanded={exportOpen}
              onClick={() => setExportOpen(!exportOpen)}
            >
              {pl.export} <span>⌄</span>
            </button>
            {exportOpen && (
              <div className="export-menu">
                {(["json", "csv", "glb", "obj"] as const).map((format) => (
                  <button
                    key={format}
                    onClick={() => void handleExport(format)}
                  >
                    {
                      {
                        json: "Projekt JSON · edytowalny",
                        csv: "Formatki CSV · mm",
                        glb: "Model GLB · metry",
                        obj: "Model OBJ · mm",
                      }[format]
                    }
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </nav>
      {notice && (
        <div
          className={`notice ${isError ? "error" : ""}`}
          role={isError ? "alert" : "status"}
        >
          <span>{notice}</span>
          <button aria-label="Ukryj komunikat" onClick={() => setNotice("")}>
            ×
          </button>
        </div>
      )}
      {labOpen ? (
        <Suspense fallback={<p role="status">Ładowanie AI Lab…</p>}>
          <AiLab api={api} onClose={() => setLabOpen(false)} />
        </Suspense>
      ) : (
        <main className="workspace">
          <aside className="library sidebar">
            <div className="section-title">
              <h2>{pl.library}</h2>
              <span>02 TYPY</span>
            </div>
            <p className="muted intro">
              Dodaj obiekt. Dostosuj go do swojego pomysłu.
            </p>
            <div className="type-cards">
              {Object.values(registry).map((def) => (
                <button
                  className="type-card"
                  key={def.typeId}
                  onClick={() => add(def.typeId)}
                  aria-label={`Dodaj ${def.typeId === "cabinet.basic" ? "szafkę" : "panel"}`}
                >
                  <div className={`type-art ${def.preview}`}>
                    <Icon name={def.preview} />
                  </div>
                  <div>
                    <strong>
                      {def.typeId === "cabinet.basic" ? "Szafka" : "Płyta"}
                    </strong>
                    <span>{def.category}</span>
                  </div>
                  <Icon name="plus" />
                </button>
              ))}
            </div>
            <div className="section-title spaced">
              <h2>{pl.objects}</h2>
              <span>{project.objects.length.toString().padStart(2, "0")}</span>
            </div>
            <div className="object-tree">
              {project.objects.length === 0 && (
                <p className="empty">Dodaj pierwszy obiekt z biblioteki.</p>
              )}
              {project.objects.map((o, index) => (
                <button
                  key={o.id}
                  className={`object-row ${selected === o.id ? "selected" : ""}`}
                  onClick={() => {
                    setSelected(o.id);
                    setSelectedPart("");
                  }}
                >
                  <Icon
                    name={o.type === "cabinet.basic" ? "cabinet" : "panel"}
                  />
                  <span>
                    <strong>
                      {o.type === "cabinet.basic" ? "Szafka" : "Płyta"}{" "}
                      {index + 1}
                    </strong>
                    <small>
                      {o.params.width} × {o.params.height}
                      {o.type === "cabinet.basic"
                        ? ` × ${o.params.depth}`
                        : ""}{" "}
                      mm
                    </small>
                  </span>
                  <i />
                </button>
              ))}
            </div>
            <div className="section-title spaced">
              <h2>Moje presety</h2>
              <button
                className="text-button"
                onClick={() => presetFile.current?.click()}
              >
                Importuj
              </button>
            </div>
            <input
              hidden
              ref={presetFile}
              type="file"
              accept=".json,application/json"
              aria-label="Import presetu"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                if (file.size > MAX_IMPORT_BYTES) {
                  report("Preset przekracza 2 MiB.", true);
                  return;
                }
                try {
                  const preset = presetSchema.parse(
                    JSON.parse(await file.text()),
                  );
                  persistPresets([
                    ...presets.filter((p) => p.id !== preset.id),
                    preset,
                  ]);
                } catch {
                  report(
                    "Niepoprawny plik presetu. Oczekiwany pojedynczy preset JSON v1.",
                    true,
                  );
                }
              }}
            />
            {presets.length === 0 && (
              <p className="muted preset-hint">
                Zapisz ustawienia wybranego obiektu, aby użyć ich ponownie.
              </p>
            )}
            {presets.map((preset) => (
              <div className="preset-row" key={preset.id}>
                <button
                  onClick={() => add(preset.type, preset)}
                  title="Dodaj do projektu"
                >
                  + {preset.label}
                </button>
                <button
                  aria-label={`Eksportuj preset ${preset.label}`}
                  onClick={() =>
                    download(
                      JSON.stringify(preset, null, 2),
                      `${preset.id}.json`,
                    )
                  }
                >
                  ↓
                </button>
                <button
                  aria-label={`Usuń preset ${preset.label}`}
                  onClick={() =>
                    persistPresets(presets.filter((p) => p.id !== preset.id))
                  }
                >
                  ×
                </button>
              </div>
            ))}
            <div className="local-card">
              <span className="status-dot" />
              <strong>Twoja lokalna pracownia</strong>
              <p>
                Bez konta. Bez klucza API.
                <br />
                Dane projektu zostają u Ciebie.
              </p>
            </div>
          </aside>
          <div className="center-column">
            <Viewport
              project={project}
              selected={object?.id ?? null}
              angles={state.doorAngles}
              onEquipmentReady={(project, cabinetIds) =>
                setEquipmentMotion({ project, cabinetIds })
              }
              onPick={(id, part) => {
                setSelected(id);
                setSelectedPart(part);
              }}
            />
            <div className="model-summary">
              <div>
                <span className="eyebrow">TWÓJ PROJEKT</span>
                <strong>
                  {object
                    ? registry[object.type].label
                    : "Przestrzeń na Twój pomysł"}
                </strong>
                <span>
                  {object
                    ? `${object.params.width} × ${object.params.height}${object.type === "cabinet.basic" ? ` × ${object.params.depth}` : ""} mm`
                    : "Wybierz obiekt lub dodaj nowy"}
                </span>
              </div>
              <div className="summary-stat">
                <strong data-testid="part-count">{parts.length}</strong>
                <span>formatek</span>
              </div>
              <button className="outline" onClick={() => setModal("cutlist")}>
                Zobacz formatki <span>↗</span>
              </button>
            </div>
            {project.assumptions.length > 0 && (
              <details className="assumptions">
                <summary>
                  Założenia projektu ({project.assumptions.length})
                </summary>
                <ul>
                  {project.assumptions.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </details>
            )}
          </div>
          <aside className="inspector sidebar">
            <div className="section-title">
              <h2>{pl.inspector}</h2>
              <span className="live-badge">PARAMETRYCZNY</span>
            </div>
            {object ? (
              <>
                <div className="selected-heading">
                  <div className="mini-icon">
                    <Icon
                      name={
                        object.type === "cabinet.basic" ? "cabinet" : "panel"
                      }
                    />
                  </div>
                  <div>
                    <strong>{registry[object.type].label}</strong>
                    <small title={object.id}>{object.id}</small>
                  </div>
                </div>
                <div className="object-actions">
                  <button
                    onClick={() => {
                      const newId = uid(
                        object.type === "cabinet.basic" ? "cabinet" : "panel",
                      );
                      if (
                        run({
                          op: "duplicate_object",
                          payload: { id: object.id, newId },
                        })
                      )
                        setSelected(newId);
                    }}
                  >
                    <Icon name="copy" />
                    Duplikuj
                  </button>
                  <button
                    onClick={() => {
                      if (
                        run({ op: "remove_object", payload: { id: object.id } })
                      )
                        setSelected(
                          project.objects.find((o) => o.id !== object.id)?.id ??
                            null,
                        );
                    }}
                  >
                    <Icon name="trash" />
                    Usuń
                  </button>
                </div>
                <h3>
                  Wymiary i konstrukcja <span>mm</span>
                </h3>
                <div className="parameter-fields" key={object.id}>
                  {registry[object.type].fields
                    .filter((f) => f.kind === "number")
                    .map((field) => (
                      <NumberField
                        key={field.key}
                        label={field.label}
                        value={Number(
                          (object.params as unknown as Record<string, unknown>)[
                            field.key
                          ],
                        )}
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        unit={field.key.endsWith("Count") ? undefined : "mm"}
                        onCommit={(n) => update({ [field.key]: n })}
                      />
                    ))}
                </div>
                {object.type === "cabinet.basic" && (
                  <div className="doors-control">
                    <div>
                      <strong>Podgląd wnętrza</strong>
                      <span>
                        {movementBlocked
                          ? "Sprawdź wymagania zawiasów w wyposażeniu"
                          : "Przybliżony podgląd ruchu frontów"}
                      </span>
                    </div>
                    <button
                      disabled={
                        object.params.doorCount === 0 || movementBlocked
                      }
                      className={
                        (state.doorAngles[object.id] ?? 0) > 0
                          ? "primary"
                          : "outline"
                      }
                      onClick={() =>
                        run({
                          op: "set_door_angle",
                          payload: {
                            id: object.id,
                            angle:
                              (state.doorAngles[object.id] ?? 0) > 0 ? 0 : 100,
                          },
                        })
                      }
                    >
                      {(state.doorAngles[object.id] ?? 0) > 0
                        ? "Zamknij fronty"
                        : "Otwórz fronty"}
                    </button>
                    <input
                      aria-label="Kąt otwarcia frontów"
                      type="range"
                      min="0"
                      max="110"
                      value={state.doorAngles[object.id] ?? 0}
                      disabled={
                        object.params.doorCount === 0 || movementBlocked
                      }
                      onChange={(e) =>
                        run({
                          op: "set_door_angle",
                          payload: {
                            id: object.id,
                            angle: Number(e.target.value),
                          },
                        })
                      }
                    />
                  </div>
                )}
                <h3>Materiały</h3>
                {registry[object.type].fields
                  .filter((f) => f.kind === "material")
                  .map((field) => (
                    <label className="field material-field" key={field.key}>
                      <span>{field.label}</span>
                      <div>
                        <i
                          style={{
                            background: project.materials.find(
                              (m) =>
                                m.id ===
                                (
                                  object.params as unknown as Record<
                                    string,
                                    unknown
                                  >
                                )[field.key],
                            )?.color,
                          }}
                        />
                        <select
                          aria-label={field.label}
                          value={String(
                            (
                              object.params as unknown as Record<
                                string,
                                unknown
                              >
                            )[field.key],
                          )}
                          onChange={(e) =>
                            update({ [field.key]: e.target.value })
                          }
                        >
                          {project.materials.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </label>
                  ))}
                <details className="material-editor">
                  <summary>Edytuj paletę materiałów</summary>
                  {project.materials.map((m) => (
                    <div className="material-edit-row" key={m.id}>
                      <input
                        type="color"
                        aria-label={`Kolor: ${m.name}`}
                        value={m.color}
                        onChange={(e) =>
                          run({
                            op: "set_material",
                            payload: { ...m, color: e.target.value },
                          })
                        }
                      />
                      <TextField
                        label={`Nazwa: ${m.name}`}
                        value={m.name}
                        onCommit={(name) =>
                          run({ op: "set_material", payload: { ...m, name } })
                        }
                      />
                    </div>
                  ))}
                  <button
                    className="outline"
                    onClick={() =>
                      run({
                        op: "set_material",
                        payload: {
                          id: uid("material"),
                          name: "Własny materiał",
                          color: "#b88a55",
                        },
                      })
                    }
                  >
                    + Własny materiał
                  </button>
                  {!project.materials.some((m) => m.id === "oak") && (
                    <button
                      className="text-button"
                      onClick={() =>
                        run({
                          op: "set_material",
                          payload: builtInMaterials.find((m) => m.id === "oak"),
                        })
                      }
                    >
                      + Dąb przykładowy
                    </button>
                  )}
                </details>
                {object.type === "panel.rect" && (
                  <>
                    <label className="field">
                      <span>Kierunek słojów</span>
                      <select
                        aria-label="Kierunek słojów"
                        value={object.params.grainAxis}
                        onChange={(e) => update({ grainAxis: e.target.value })}
                      >
                        <option value="height">Wzdłuż wysokości</option>
                        <option value="width">Wzdłuż szerokości</option>
                        <option value="none">Brak</option>
                      </select>
                    </label>
                    <details>
                      <summary>Okleiny czterech krawędzi</summary>
                      {(["top", "bottom", "left", "right"] as const).map(
                        (edge, index) => (
                          <TextField
                            key={edge}
                            label={
                              [
                                "Okleina górna",
                                "Okleina dolna",
                                "Okleina lewa",
                                "Okleina prawa",
                              ][index]
                            }
                            value={object.params.edges[edge] ?? ""}
                            onCommit={(value) =>
                              update({
                                edges: {
                                  ...(object.params as { edges: Edges }).edges,
                                  [edge]: value,
                                },
                              })
                            }
                          />
                        ),
                      )}
                    </details>
                  </>
                )}
                <details className="transform-fields">
                  <summary>Położenie i obrót</summary>
                  {(["X", "Y", "Z"] as const).map((axis, i) => (
                    <NumberField
                      key={axis}
                      label={`Pozycja ${axis}`}
                      value={object.position[i]}
                      unit="mm"
                      min={-100000}
                      max={100000}
                      onCommit={(n) => {
                        const position = [...object.position] as [
                          number,
                          number,
                          number,
                        ];
                        position[i] = n;
                        return transform({ position });
                      }}
                    />
                  ))}
                  <NumberField
                    label="Obrót Y"
                    value={object.rotationYDeg}
                    unit="°"
                    min={-360}
                    max={360}
                    onCommit={(rotationYDeg) => transform({ rotationYDeg })}
                  />
                </details>
                <button
                  className="preset-save outline"
                  onClick={() => {
                    const label = window.prompt(
                      "Nazwa własnego presetu:",
                      registry[object.type].label,
                    );
                    if (label?.trim())
                      persistPresets([
                        ...presets,
                        {
                          id: uid("preset"),
                          label: label.trim(),
                          type: object.type,
                          typeVersion: 1,
                          params: structuredClone(object.params),
                        } as Preset,
                      ]);
                  }}
                >
                  + Zapisz jako preset
                </button>
                {selectedPart && (
                  <p className="selected-part">
                    Wybrana część: <code>{selectedPart}</code>
                  </p>
                )}
                {object.type === "cabinet.basic" && (
                  <>
                    <button
                      className="outline"
                      onClick={() => setEquipmentOpen((v) => !v)}
                    >
                      {equipmentOpen
                        ? "Zwiń wyposażenie"
                        : "Wyposażenie i wiercenia"}
                    </button>
                    {equipmentOpen && (
                      <Suspense fallback={<p>Wczytywanie wyposażenia…</p>}>
                        <CabinetEquipment
                          key={object.id}
                          api={api}
                          cabinetId={object.id}
                          selectedPart={selectedPart}
                          onSelect={setSelectedPart}
                        />
                      </Suspense>
                    )}
                  </>
                )}
              </>
            ) : (
              <p className="empty">{pl.noSelection}</p>
            )}
          </aside>
        </main>
      )}
      <footer className="app-footer">
        <span>
          <i className="status-dot" />
          v0.1.0-alpha · Projekt v{project.schemaVersion}
        </span>
        <span>Projektuj swobodnie. Weryfikuj przed produkcją.</span>
        <span>100% w przeglądarce</span>
      </footer>
      {modal === "import" && (
        <Modal
          title="Import projektu z JSON"
          onClose={() => setModal(null)}
          wide
        >
          <p className="muted">
            Wklej odpowiedź ChatGPT lub wybierz plik. Przed zatwierdzeniem
            sprawdzimy cały projekt.
          </p>
          <label className="file-button">
            Wybierz plik JSON
            <input
              type="file"
              accept=".json,application/json"
              onChange={(e) => void readProjectFile(e.target.files?.[0])}
            />
          </label>
          <textarea
            aria-label="JSON projektu"
            placeholder={'{ "schemaVersion": 1, "units": "mm", … }'}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            spellCheck={false}
          />
          {imported &&
            (imported.ok ? (
              <div className="import-preview">
                <strong>Poprawny projekt: {imported.data.name}</strong>
                <p>
                  {imported.data.objects.length} obiektów ·{" "}
                  {generateParts(imported.data).length} formatek
                </p>
                {imported.data.assumptions.length > 0 && (
                  <>
                    <strong>Założenia do sprawdzenia:</strong>
                    <ul>
                      {imported.data.assumptions.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </>
                )}
                {imported.warnings.map((w) => (
                  <p key={w}>{w}</p>
                ))}
              </div>
            ) : (
              <pre className="validation-error" role="alert">
                {validationMessages(imported)}
              </pre>
            ))}
          <div className="modal-actions">
            <button onClick={() => setModal(null)}>Anuluj</button>
            <button
              className="primary"
              disabled={!imported?.ok}
              onClick={() => {
                const result = api.importText(importText);
                if (result.ok) {
                  setSelected(api.getSnapshot().project.objects[0]?.id ?? null);
                  setSelectedPart("");
                  setModal(null);
                  report("Projekt zaimportowany.");
                } else report(validationMessages(result), true);
              }}
            >
              Zastąp projekt
            </button>
          </div>
        </Modal>
      )}
      {modal === "cutlist" && (
        <Modal
          title={`Lista formatek · ${cutlist.length} szt.`}
          onClose={() => setModal(null)}
          wide
        >
          <p className="production-note">
            {pl.nominal} Długość = lokalna wysokość formatki; szerokość =
            lokalna szerokość. Kierunki krawędzi są opisane w dokumentacji API.
          </p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Część / ID",
                    "Ilość",
                    "Długość",
                    "Szerokość",
                    "Grubość",
                    "Materiał",
                    "Słoje",
                    "Okleiny G/D/L/P",
                  ].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cutlist.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <strong>{row.name}</strong>
                      <small>{row.id}</small>
                    </td>
                    <td>{row.quantity}</td>
                    <td>{row.height}</td>
                    <td>{row.width}</td>
                    <td>{row.thickness}</td>
                    <td>{row.materialName}</td>
                    <td>
                      {
                        {
                          width: "szerokość",
                          height: "wysokość",
                          none: "brak",
                        }[row.grainAxis]
                      }
                    </td>
                    <td>
                      {(["top", "bottom", "left", "right"] as const)
                        .map((k) => row.edges[k] || "—")
                        .join(" / ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="modal-actions">
            <span>Jednostki: mm</span>
            <button
              className="primary"
              onClick={() => void handleExport("csv")}
            >
              Pobierz CSV
            </button>
          </div>
        </Modal>
      )}
      {modal === "prompt" && (
        <Modal
          title="Instrukcja dla ChatGPT"
          onClose={() => setModal(null)}
          wide
        >
          <p>
            Automatyczne kopiowanie jest niedostępne. Zaznacz i skopiuj poniższy
            tekst.
          </p>
          <textarea
            aria-label="Instrukcja dla ChatGPT"
            readOnly
            value={promptText}
            onFocus={(e) => e.currentTarget.select()}
          />
        </Modal>
      )}
    </div>
  );
}

export type BrowserApi = ProjectApi;
export type BrowserResult = ApiResult<unknown>;
