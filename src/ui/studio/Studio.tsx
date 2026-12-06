import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ProjectApi, ApiResult } from "../../api";
import { saveLocalProject } from "../../api/storage";
import {
  MAX_IMPORT_BYTES,
  parseSupportedProject,
  type Project,
} from "../../domain/schema";
import {
  frontEditable,
  newCarcass,
  studioProject,
} from "../../interaction/carcass";
import { FrontCanvas } from "./FrontCanvas";
import { NumberField } from "./NumberField";
import { studioPl as t, formatMm, isTextEntry } from "./labels";
import "./studio.css";
import type { Command } from "../../api/commands";
import {
  addInteriorModule,
  interiorUnavailable,
  isolateCabinet,
  removeInteriorModule,
  updateInteriorModule,
  workspaceForCabinet,
} from "../../interaction/interior";
import { CabinetModules, ModuleProperties } from "./CabinetModules";
import type { InteriorSelection } from "./InteriorOverlay";
import { resolveCabinetLayout } from "../../domain/layout";
import {
  addSectionDoors,
  updateSectionDoors,
  removeSectionDoors,
} from "../../interaction/section-doors";

const LiveViewport = lazy(() =>
  import("../Viewport").then((m) => ({ default: m.Viewport })),
);
const MountingPanel = lazy(() =>
  import("./InteriorMounting").then((m) => ({ default: m.InteriorMounting })),
);
const DoorsPanel = lazy(() =>
  import("./SectionDoors").then((m) => ({ default: m.SectionDoors })),
);
const errorText = (r: ApiResult<unknown>) =>
  r.ok
    ? ""
    : (r.errors.find((e) => /[ąćęłńóśźż]/i.test(e.message))?.message ??
      t.invalid);
function saveFile(contents: string, name: string) {
  const url = URL.createObjectURL(
    new Blob([contents], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function ProjectName({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [text, setText] = useState(value);
  const cancelled = useRef(false);
  return (
    <input
      className="studio-project-name"
      aria-label="Nazwa projektu"
      value={text}
      maxLength={150}
      onChange={(e) => {
        cancelled.current = false;
        setText(e.target.value);
      }}
      onBlur={() => {
        if (!cancelled.current && text.trim() && text !== value)
          onChange(text.trim());
        else setText(value);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") {
          cancelled.current = true;
          setText(value);
          e.currentTarget.blur();
        }
      }}
    />
  );
}
export function Studio({
  api,
  initialNotice,
}: {
  api: ProjectApi;
  initialNotice: string;
}) {
  const snapshot = useSyncExternalStore(api.subscribe, api.getSnapshot),
    { project, revision } = snapshot;
  const [preview, setPreview] = useState<Project | null>(null);
  const [openedCabinet, setOpenedCabinet] = useState<string | null>(null);
  const [interiorSelection, setInteriorSelection] =
    useState<InteriorSelection>(null);
  const [selection, setSelection] = useState<string | null>(
    project.objects[0]?.id ?? null,
  );
  const [message, setMessage] = useState(initialNotice),
    [saved, setSaved] = useState<Project | null>(null),
    [saveError, setSaveError] = useState("");
  const [modal, setModal] = useState<"new" | "open" | null>(null),
    [imported, setImported] = useState<Project | null>(null);
  const [mountXray, setMountXray] = useState(false);
  const [frontLayer, setFrontLayer] = useState(false);
  const [expanded, setExpanded] = useState(false),
    [mobileView, setMobileView] = useState("2d"),
    [fitVersion, setFitVersion] = useState(0);
  const firstSave = useRef(true),
    file = useRef<HTMLInputElement>(null),
    firstDialogButton = useRef<HTMLButtonElement>(null);
  const active = preview ?? project;
  const opened =
    active.objects.find(
      (o) => o.id === openedCabinet && o.type === "cabinet.basic",
    )?.id ?? null;
  const visibleProject = useMemo(
    () => (opened ? isolateCabinet(active, opened) : active),
    [active, opened],
  );
  const unavailable = opened ? interiorUnavailable(active, opened) : "";
  const workspace = useMemo(() => {
    if (!opened) return undefined;
    if (!unavailable) return workspaceForCabinet(active, opened);
    const owner = active.objects.find((o) => o.id === opened)!;
    if (owner.type !== "cabinet.basic") return undefined;
    return resolveCabinetLayout(owner.params, {
      layoutVersion: 1,
      cabinetId: opened,
      nextId: 1,
      modules: [],
    });
  }, [active, opened, unavailable]);
  const selected =
    active.objects.find((o) => o.id === (opened ?? selection)) ?? null;
  const selectedModule =
    interiorSelection?.kind === "module"
      ? workspace?.modules.find((m) => m.definition.id === interiorSelection.id)
      : undefined;
  const selectedFront =
    interiorSelection?.kind === "front"
      ? workspace?.fronts.find((f) => f.definition.id === interiorSelection.id)
      : undefined;
  const openCabinet = (id: string) => {
    if (
      opened === id ||
      !active.objects.some((o) => o.id === id && o.type === "cabinet.basic")
    )
      return;
    const next = interiorUnavailable(active, id)
      ? undefined
      : workspaceForCabinet(active, id);
    setPreview(null);
    setSelection(id);
    setOpenedCabinet(id);
    setInteriorSelection(
      next?.spaces[0] ? { kind: "space", id: next.spaces[0].id } : null,
    );
    setFitVersion((n) => n + 1);
  };
  const backToProject = () => {
    setOpenedCabinet(null);
    setInteriorSelection(null);
    setPreview(null);
    setFitVersion((n) => n + 1);
  };
  const run = (command: unknown) => {
    setPreview(null);
    const result = api.execute(command);
    setMessage(errorText(result));
    return result.ok;
  };
  const runRef = useRef(run);
  const runInterior = (build: () => Command) => {
    try {
      return run(build());
    } catch (e) {
      setMessage(e instanceof Error ? e.message : t.invalid);
      return false;
    }
  };
  const removeModule = () => {
    if (!opened || !selectedModule) return;
    if (
      runInterior(() =>
        removeInteriorModule(
          api.getSnapshot().project,
          opened,
          selectedModule.definition.id,
        ),
      )
    )
      setInteriorSelection({
        kind: "space",
        id: selectedModule.definition.target,
      });
  };
  useEffect(() => {
    runRef.current = run;
  });
  useEffect(() => {
    if (firstSave.current) {
      firstSave.current = false;
      return;
    }
    const timer = setTimeout(() => {
      const error = saveLocalProject(project, localStorage);
      setSaveError(error ?? "");
      if (!error) setSaved(project);
    }, 350);
    return () => clearTimeout(timer);
  }, [project]);
  useEffect(() => {
    const flush = () => {
      if (api.getSnapshot().revision > 0)
        saveLocalProject(api.getSnapshot().project, localStorage);
    };
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, [api]);
  useEffect(() => {
    const keyboard = (e: KeyboardEvent) => {
      if (e.defaultPrevented || isTextEntry(e.target)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        runRef.current({ op: e.shiftKey ? "redo" : "undo", payload: {} });
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveFile(api.serializeProject(), "moj-projekt.gptmeble.json");
      }
    };
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [api]);
  useEffect(() => {
    if (modal) firstDialogButton.current?.focus();
  }, [modal]);
  const add = () => {
    let n = 1;
    while (project.objects.some((o) => o.id === `corpus-${n}`)) n++;
    const object = newCarcass(
      `corpus-${n}`,
      project.materials.map((m) => m.id),
    );
    if (project.objects.length)
      object.position[0] =
        Math.max(
          ...project.objects.map((o) => o.position[0] + o.params.width),
        ) + 200;
    if (run({ op: "add_object", payload: object })) setSelection(object.id);
  };
  const update = (key: string, value: number | string) =>
    selected
      ? run({
          op: "update_params",
          payload: { id: selected.id, params: { [key]: value } },
        })
      : false;
  const setPosition = (axis: 0 | 1, value: number) => {
    if (!selected) return false;
    const position = [...selected.position];
    position[axis] = value;
    return run({
      op: "set_transform",
      payload: {
        id: selected.id,
        position,
        rotationYDeg: selected.rotationYDeg,
      },
    });
  };
  const acceptProject = () => {
    const next = modal === "new" ? studioProject() : imported;
    if (next && run({ op: "import_project", payload: next })) {
      setSelection(next.objects[0]?.id ?? null);
      setOpenedCabinet(null);
      setInteriorSelection(null);
      setFitVersion((n) => n + 1);
      setModal(null);
      setImported(null);
    }
  };
  const hiddenFeatures =
    project.objects.some(
      (o) =>
        o.type !== "cabinet.basic" ||
        (o.type === "cabinet.basic" &&
          (o.params.doorCount > 0 || o.rotationYDeg !== 0)),
    ) ||
    (project.schemaVersion !== 1 && project.equipment.length > 0);
  return (
    <div
      className={`studio-shell mobile-${mobileView}${expanded ? " has-expanded-preview" : ""}`}
    >
      <header className="studio-header">
        <a
          className="studio-brand"
          href="#"
          aria-label="GPTMEBLE — konfigurator korpusu"
          onClick={(e) => e.preventDefault()}
        >
          <span className="studio-logo">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M5 3h14v18H5zM9 3v18M15 3v18"
                stroke="currentColor"
                strokeWidth="1.7"
              />
            </svg>
          </span>
          <strong>
            GPTMEBLE<span>STUDIO</span>
          </strong>
        </a>
        <div className="studio-header-project">
          <ProjectName
            key={project.name}
            value={project.name}
            onChange={(name) =>
              run({ op: "import_project", payload: { ...project, name } })
            }
          />
          <span
            className={`studio-save-state${saveError ? " error" : ""}`}
            role="status"
          >
            {saveError ||
              (saved === project
                ? t.saved
                : revision > 0
                  ? t.saving
                  : t.initial)}
          </span>
        </div>
        <div className="studio-header-actions">
          <div className="studio-history">
            <button
              title="Cofnij · Ctrl+Z"
              aria-label={t.undo}
              disabled={!snapshot.canUndo}
              onClick={() => run({ op: "undo", payload: {} })}
            >
              ↶
            </button>
            <button
              title="Ponów · Ctrl+Shift+Z"
              aria-label={t.redo}
              disabled={!snapshot.canRedo}
              onClick={() => run({ op: "redo", payload: {} })}
            >
              ↷
            </button>
          </div>
          <button
            className="studio-open-button"
            onClick={() => file.current?.click()}
          >
            {t.open}
          </button>
          <button
            className="studio-primary"
            onClick={() => {
              const error = saveLocalProject(project, localStorage);
              setSaveError(error ?? "");
              if (!error) setSaved(project);
              saveFile(api.serializeProject(), "moj-projekt.gptmeble.json");
            }}
          >
            <svg viewBox="0 0 20 20" fill="none" width="17" height="17">
              <path
                d="M10 2v10m-4-4 4 4 4-4M3 13v4h14v-4"
                stroke="currentColor"
                strokeWidth="1.7"
              />
            </svg>
            {t.save}
          </button>
        </div>
      </header>
      <div className="studio-mobile-tabs">
        <button
          aria-pressed={mobileView === "2d"}
          onClick={() => setMobileView("2d")}
        >
          Rysunek 2D
        </button>
        <button
          aria-pressed={mobileView === "3d"}
          onClick={() => setMobileView("3d")}
        >
          {t.preview}
        </button>
      </div>
      <div className="studio-workspace">
        <aside className="studio-library" aria-label={t.library}>
          {opened && workspace ? (
            <CabinetModules
              workspace={workspace}
              selection={interiorSelection}
              unavailable={unavailable}
              needsMigration={
                project.schemaVersion !== 3 ||
                !project.layouts.some((l) => l.cabinetId === opened)
              }
              onBack={backToProject}
              frontLayer={frontLayer}
              onLayer={(front) => {
                setFrontLayer(front);
                if (
                  (front && interiorSelection?.kind === "module") ||
                  (!front && interiorSelection?.kind === "front")
                )
                  setInteriorSelection(null);
              }}
              onAddFront={(target, kind) => {
                try {
                  const added = addSectionDoors(
                    api.getSnapshot().project,
                    opened,
                    target,
                    kind,
                  );
                  if (run(added.command))
                    setInteriorSelection({ kind: "front", id: added.frontId });
                } catch (e) {
                  setMessage(e instanceof Error ? e.message : t.invalid);
                }
              }}
              onSelect={(s) => {
                setInteriorSelection(s);
                if (s?.kind === "module") setFrontLayer(false);
              }}
              onAdd={(kind) => {
                if (interiorSelection?.kind !== "space") return;
                try {
                  const added = addInteriorModule(
                    api.getSnapshot().project,
                    opened,
                    interiorSelection.id,
                    kind,
                  );
                  if (run(added.command))
                    setInteriorSelection({
                      kind: "module",
                      id: added.moduleId,
                    });
                } catch (e) {
                  setMessage(e instanceof Error ? e.message : t.invalid);
                }
              }}
            />
          ) : (
            <>
              <div className="studio-library-top">
                <span className="studio-eyebrow">PROJEKTUJ PO SWOJEMU</span>
                <h2>{t.library}</h2>
                <p>
                  Zacznij od prostej bryły.
                  <br />
                  Wymiary dopasujesz za chwilę.
                </p>
              </div>
              <button
                className="studio-library-item"
                onClick={add}
                aria-label={t.add}
              >
                <span className="studio-carcass-icon">
                  <svg viewBox="0 0 64 64" fill="none">
                    <path
                      d="M15 13h31v39H15zM20 18h21v29H20zM46 13l7-5v39l-7 5M15 13l7-5h31M46 13l7-5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                  </svg>
                </span>
                <span>
                  <strong>Korpus</strong>
                  <small>Twój punkt wyjścia</small>
                </span>
                <span className="studio-plus">+</span>
              </button>
              <div className="studio-object-list">
                <h3>
                  {t.objects}
                  <span>{project.objects.length}</span>
                </h3>
                {active.objects.map((o, i) => (
                  <button
                    key={o.id}
                    aria-pressed={selection === o.id}
                    onClick={() => {
                      setSelection(o.id);
                      openCabinet(o.id);
                    }}
                  >
                    <span className="studio-list-icon">▯</span>
                    <span>
                      <strong>
                        {o.type === "cabinet.basic" ? "Korpus" : "Element"}{" "}
                        {i + 1}
                      </strong>
                      <small>
                        {formatMm(o.params.width)} × {formatMm(o.params.height)}{" "}
                        mm
                      </small>
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="studio-library-bottom">
            <button onClick={() => setModal("new")}>+ {t.new}</button>
            <a
              href="?legacy=1"
              onClick={(e) => {
                const error = saveLocalProject(project, localStorage);
                if (error) {
                  e.preventDefault();
                  setSaveError(error);
                }
              }}
            >
              {t.legacy} ↗
            </a>
            <p>
              Bez konta. Bez instalacji.
              <br />
              Twój projekt zostaje u Ciebie.
            </p>
          </div>
        </aside>
        <main className="studio-design-area">
          <nav className="studio-breadcrumb" aria-label="Miejsce edycji">
            {opened ? (
              <>
                <button onClick={backToProject}>← Cały projekt</button>
                <span> / </span>
                <strong>
                  Korpus {project.objects.findIndex((o) => o.id === opened) + 1}
                </strong>
                <span className="studio-focus-badge">Edytujesz wnętrze</span>
              </>
            ) : (
              <span>
                Cały projekt{" "}
                <small>Kliknij korpus, aby dodać moduły do środka.</small>
              </span>
            )}
          </nav>
          <FrontCanvas
            api={api}
            project={visibleProject}
            selected={selected?.id ?? null}
            onSelect={setSelection}
            onPreview={setPreview}
            onMessage={setMessage}
            fitVersion={fitVersion}
            onOpen={openCabinet}
            workspace={!unavailable ? workspace : undefined}
            frontLayer={frontLayer}
            interiorSelection={interiorSelection}
            onInteriorSelect={setInteriorSelection}
            onInteriorKey={(key, shift) => {
              if (
                opened &&
                selectedFront &&
                (key === "Delete" || key === "Backspace")
              ) {
                if (
                  runInterior(() =>
                    removeSectionDoors(
                      api.getSnapshot().project,
                      opened,
                      selectedFront.definition.id,
                    ),
                  )
                )
                  setInteriorSelection(null);
                return;
              }
              if (!opened || !selectedModule) return;
              if (key === "Delete" || key === "Backspace") {
                removeModule();
                return;
              }
              const shelf = selectedModule.definition.kind === "shelf";
              const sign = shelf
                ? key === "ArrowUp"
                  ? 1
                  : key === "ArrowDown"
                    ? -1
                    : 0
                : key === "ArrowRight"
                  ? 1
                  : key === "ArrowLeft"
                    ? -1
                    : 0;
              if (sign)
                runInterior(() =>
                  updateInteriorModule(
                    api.getSnapshot().project,
                    opened,
                    selectedModule.definition.id,
                    {
                      position: {
                        mode: "offset",
                        value: selectedModule.offset + sign * (shift ? 10 : 1),
                      },
                    },
                  ),
                );
            }}
          />
          <div className="studio-design-note">
            <span>↖</span>
            <p>
              {opened
                ? frontLayer
                  ? "Wybierz przestrzeń i dodaj drzwi. Kreskowane linie wskazują stronę zawiasów."
                  : "Kliknij przestrzeń i dodaj półkę lub przegrodę. Przeciągnij moduł, aby zmienić jego położenie."
                : t.hint}
            </p>
            <span className="studio-mm-badge">mm</span>
          </div>
        </main>
        <aside className="studio-right" aria-label="Podgląd i właściwości">
          <section
            className={`studio-preview${expanded ? " is-expanded" : ""}`}
          >
            <div className="studio-preview-heading">
              <h2>{t.preview}</h2>
              <span className="studio-live">
                <i />
                {t.live}
              </span>
              <button
                aria-label={
                  expanded ? "Zmniejsz podgląd 3D" : "Powiększ podgląd 3D"
                }
                onClick={() => setExpanded(!expanded)}
              >
                ⛶
              </button>
            </div>
            <div className="studio-live-host">
              <Suspense
                fallback={
                  <div className="studio-loading">Wczytywanie podglądu…</div>
                }
              >
                <LiveViewport
                  project={visibleProject}
                  mountXray={Boolean(opened) && mountXray}
                  selected={selected?.id ?? null}
                  angles={snapshot.doorAngles}
                  onPick={(id, partId) => {
                    if (opened && workspace) {
                      const front = workspace.fronts.find((f) =>
                        f.panels.some((p) => p.id === partId),
                      );
                      const module = workspace.modules.find(
                        (m) => m.partId === partId,
                      );
                      setInteriorSelection(
                        front
                          ? { kind: "front", id: front.definition.id }
                          : module
                            ? { kind: "module", id: module.definition.id }
                            : null,
                      );
                      if (front) setFrontLayer(true);
                    } else openCabinet(id);
                    setSelection(id);
                  }}
                  compact
                />
              </Suspense>
            </div>
            <p>{t.previewHint}</p>
          </section>
          <section className="studio-properties" aria-label={t.properties}>
            {selectedFront && opened ? (
              <Suspense fallback={<p>Wczytywanie drzwi…</p>}>
                <DoorsPanel
                  key={`${opened}/${selectedFront.definition.id}`}
                  project={active}
                  cabinetId={opened}
                  front={selectedFront}
                  angle={snapshot.doorAngles[opened] ?? 0}
                  onAngle={(angle) =>
                    run({
                      op: "set_door_angle",
                      payload: { id: opened, angle },
                    })
                  }
                  onUpdate={(patch) =>
                    runInterior(() =>
                      updateSectionDoors(
                        api.getSnapshot().project,
                        opened,
                        selectedFront.definition.id,
                        patch,
                      ),
                    )
                  }
                  onRemove={() => {
                    if (
                      runInterior(() =>
                        removeSectionDoors(
                          api.getSnapshot().project,
                          opened,
                          selectedFront.definition.id,
                        ),
                      )
                    )
                      setInteriorSelection(null);
                  }}
                />
              </Suspense>
            ) : selectedModule && workspace ? (
              <ModuleProperties
                module={selectedModule}
                workspace={workspace}
                materials={project.materials}
                unavailable={unavailable}
                onUpdate={(patch) =>
                  runInterior(() =>
                    updateInteriorModule(
                      api.getSnapshot().project,
                      opened!,
                      selectedModule.definition.id,
                      patch,
                    ),
                  )
                }
                onRemove={removeModule}
              />
            ) : (
              <>
                <div className="studio-section-heading">
                  <span className="studio-eyebrow">{t.stage}</span>
                  <h1>
                    {selected
                      ? `${t.step} ${project.objects.findIndex((o) => o.id === selected.id) + 1}`
                      : "Twój korpus"}
                  </h1>
                  <p>Dopasuj do swojego miejsca.</p>
                </div>
                {selected && selected.type === "cabinet.basic" ? (
                  <>
                    {!opened && (
                      <button
                        className="studio-enter-cabinet"
                        onClick={() => openCabinet(selected.id)}
                      >
                        Otwórz korpus →
                      </button>
                    )}
                    <div className="studio-field-grid">
                      {(["width", "height", "depth", "thickness"] as const).map(
                        (key) => (
                          <NumberField
                            key={`${selected.id}-${key}-${selected.params[key]}`}
                            label={t[key]}
                            value={selected.params[key]}
                            onCommit={(n) => update(key, n)}
                          />
                        ),
                      )}
                    </div>
                    <fieldset className="studio-materials">
                      <legend>{t.material}</legend>
                      <div className="studio-material-options">
                        {project.materials.map((m) => (
                          <button
                            key={m.id}
                            aria-label={`Materiał: ${m.name}`}
                            aria-pressed={selected.params.materialId === m.id}
                            title={m.name}
                            onClick={() => update("materialId", m.id)}
                          >
                            <span style={{ backgroundColor: m.color }} />
                            {selected.params.materialId === m.id && <i>✓</i>}
                          </button>
                        ))}
                      </div>
                      <span className="studio-material-name">
                        {
                          project.materials.find(
                            (m) => m.id === selected.params.materialId,
                          )?.name
                        }
                      </span>
                    </fieldset>
                    <details className="studio-more">
                      <summary>{t.position}</summary>
                      <div className="studio-field-grid">
                        <NumberField
                          key={`${selected.id}-x-${selected.position[0]}`}
                          label={t.left}
                          value={selected.position[0]}
                          onCommit={(n) => setPosition(0, n)}
                        />
                        <NumberField
                          key={`${selected.id}-y-${selected.position[1]}`}
                          label={t.bottom}
                          value={selected.position[1]}
                          onCommit={(n) => setPosition(1, n)}
                        />
                      </div>
                    </details>
                    {!frontEditable(selected) && (
                      <p className="studio-compatibility">
                        Obrócony element zachowuje położenie. Zmień jego wymiary
                        w polach; obrót ustawisz w edytorze klasycznym.
                      </p>
                    )}
                    <button
                      className="studio-delete"
                      onClick={() => {
                        if (
                          run({
                            op: "remove_object",
                            payload: { id: selected.id },
                          })
                        )
                          setSelection(null);
                      }}
                    >
                      {t.remove}
                    </button>
                  </>
                ) : (
                  <div className="studio-no-selection">
                    <p>{t.noSelection}</p>
                    <button onClick={add}>{t.add} +</button>
                  </div>
                )}
              </>
            )}
            {opened && workspace && !unavailable && (
              <Suspense fallback={<p>Wczytywanie mocowań…</p>}>
                <MountingPanel
                  project={active}
                  layout={workspace.layout}
                  moduleId={selectedModule?.definition.id}
                  onCommand={(command) => runInterior(() => command)}
                  xray={mountXray}
                  onXray={setMountXray}
                />
              </Suspense>
            )}
            {message && (
              <div className="studio-message" role="alert">
                {message}
              </div>
            )}
            {hiddenFeatures && (
              <p className="studio-compatibility">
                Wcześniejsze elementy projektu pozostają zachowane. Ich
                ustawienia są w edytorze klasycznym.
              </p>
            )}
          </section>
          <div className="studio-right-footer">
            <span className="studio-safe-icon">✓</span> Zmieniaj bez obaw.
            Zawsze możesz cofnąć.
          </div>
        </aside>
      </div>
      <footer className="studio-footer">
        <span>
          GPTMEBLE <span className="studio-alpha">ALPHA</span>
        </span>
        <span>Projektuj swobodnie. Zweryfikuj przed wykonaniem.</span>
        <span>100% w przeglądarce</span>
      </footer>
      <input
        className="studio-file"
        ref={file}
        type="file"
        aria-label="Plik projektu"
        accept=".json,application/json"
        onChange={(e) => {
          const input = e.currentTarget,
            chosen = input.files?.[0];
          input.value = "";
          if (!chosen) return;
          if (chosen.size > MAX_IMPORT_BYTES) {
            setMessage("Plik przekracza dozwolone 2 MiB.");
            return;
          }
          void chosen
            .text()
            .then((text) => {
              const result = parseSupportedProject(text);
              if (!result.ok) {
                setMessage(
                  "Nie udało się otworzyć projektu. Plik jest niepoprawny; bieżący projekt pozostaje bez zmian.",
                );
                return;
              }
              setImported(result.data);
              setModal("open");
            })
            .catch(() => setMessage("Nie udało się odczytać pliku."));
        }}
      />
      {modal && (
        <div
          className="studio-modal-backdrop"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              setModal(null);
            }
            if (e.key === "Tab") {
              const buttons =
                e.currentTarget.querySelectorAll<HTMLButtonElement>("button");
              const first = buttons[0],
                last = buttons[buttons.length - 1];
              if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
              } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
              }
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={modal === "new" ? t.new : t.open}
            className="studio-modal"
          >
            <span className="studio-eyebrow">TWÓJ PROJEKT</span>
            <h2>
              {modal === "new"
                ? "Zacząć od nowa?"
                : `Otworzyć „${imported?.name}”?`}
            </h2>
            <p>
              {modal === "new"
                ? "Otrzymasz prosty korpus 800 × 1800 × 550 mm."
                : `Plik zawiera ${imported?.objects.length ?? 0} elementów.`}{" "}
              Bieżący projekt zostanie zastąpiony. Możesz go wcześniej pobrać
              lub cofnąć tę zmianę.
            </p>
            <div>
              <button ref={firstDialogButton} onClick={() => setModal(null)}>
                {t.cancel}
              </button>
              <button className="studio-primary" onClick={acceptProject}>
                {modal === "new" ? "Utwórz nowy projekt" : "Otwórz ten projekt"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
