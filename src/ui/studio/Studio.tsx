import { documentValue, hardwareView } from "../../hardware/authoring/document";
import { parseDocument as parseSupportedProject } from "../../hardware/authoring/document";
import { validationMessage } from "../i18n/validation";
import { TechnicalMessage, technicalText } from "../i18n/technology";
import { translate as ui } from "../i18n";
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
import { MAX_IMPORT_BYTES, type Project } from "../../domain/schema";
import {
  frontEditable,
  newCarcass,
  studioProject,
} from "../../interaction/carcass";
import { FrontCanvas } from "./FrontCanvas";
import { NumberField } from "./NumberField";
import { studioPl as t, isTextEntry } from "./labels";
import "./studio.css";
import type { Command } from "../../api/commands";
import {
  interiorUnavailable,
  isolateCabinet,
  removeInteriorModule,
  updateInteriorModule,
  workspaceForCabinet,
} from "../../interaction/interior";
import { removeDrawer, updateDrawer } from "../../interaction/drawers";
import { ModuleProperties } from "./CabinetModules";
import { DrawerProperties } from "./DrawerProperties";
import type { InteriorSelection } from "./InteriorOverlay";
import { generateParts, resolveProjectDrawers } from "../../engine";
import { makeObject } from "../../library";
import { ContextPanel } from "./ContextPanel";
import { makeContextAddition, type ContextKind } from "./context-registry";
import { useTileDrag } from "./useTileDrag";
import {
  CoveragePicker,
  PresetPicker,
  PartProperties,
  SelectionPicker,
} from "./ProductDetails";
import { I18nProvider, useI18n, localeDefinitions } from "../i18n";
import { resolveCabinetLayout } from "../../domain/layout";
import {
  addSectionDoors,
  addFrontAssembly,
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
  r.ok ? "" : r.errors.map(validationMessage).join(" ");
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
      aria-label={ui("copy.0e0cb80b98f5")}
      value={text}
      maxLength={150}
      onChange={(e) => {
        cancelled.current = false;
        setText(e.target.value);
      }}
      onBlur={() => {
        setText(value);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          if (text.trim() && text !== value) onChange(text.trim());
          e.currentTarget.blur();
        }
        if (e.key === "Escape") {
          cancelled.current = true;
          setText(value);
          e.currentTarget.blur();
        }
      }}
    />
  );
}
type StudioPreviewSelection = { kind: "front" | "drawer"; id: string };

function StudioContent({
  api,
  initialNotice,
  initialSelection,
}: {
  api: ProjectApi;
  initialNotice: string;
  initialSelection?: StudioPreviewSelection;
}) {
  const { t: tr, locale, setLocale } = useI18n();
  const snapshot = useSyncExternalStore(api.subscribe, api.getSnapshot),
    { project, revision } = snapshot;
  const [preview, setPreview] = useState<Project | null>(null);
  const [openedCabinet, setOpenedCabinet] = useState<string | null>(initialSelection ? "corpus-1" : null);
  const [interiorSelection, setInteriorSelection] =
    useState<InteriorSelection>(initialSelection ?? null);
  const [selection, setSelection] = useState<string | null>(
    project.objects[0]?.id ?? null,
  );
  const [rawDiagnostics, setRawDiagnostics] = useState<unknown[]>([]);
  const [message, setMessage] = useState(initialNotice),
    [saved, setSaved] = useState<Project | null>(null),
    [saveError, setSaveError] = useState("");
  const [modal, setModal] = useState<"new" | "open" | "remove" | null>(null),
    [imported, setImported] = useState<Project | null>(null);
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [previewCollapsed, setPreviewCollapsed] = useState(false);
  const [panelWidth, setPanelWidth] = useState(320);
  const [pendingRemoval, setPendingRemoval] = useState<{
    command: Command;
    revision: number;
    kind: "cabinet" | "module" | "front" | "drawer" | "panel";
    removedParts: number;
  }>();
  const [mountXray, setMountXray] = useState(false);
  const [frontLayer, setFrontLayer] = useState(initialSelection?.kind === "front");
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
  const resolvedDrawers = useMemo(
    () => (opened ? resolveProjectDrawers(active, opened) : []),
    [active, opened],
  );
  const selectedDrawer =
    interiorSelection?.kind === "drawer"
      ? workspace?.drawers.find((drawer) => drawer.definition.id === interiorSelection.id)
      : undefined;
  const selectedDrawerId = selectedDrawer?.definition.id;
  const selectedResolvedDrawer = selectedDrawer
    ? resolvedDrawers.find((drawer) => drawer.key === selectedDrawer.definition.id)
    : undefined;
  const selectedDrawerParts = useMemo(
    () => selectedDrawerId
      ? generateParts(active).filter((part) =>
          part.objectId === opened && (part.id.includes(`/drawer/${selectedDrawerId}/`) ||
          (selectedResolvedDrawer?.mounting !== null &&
            selectedResolvedDrawer?.mounting !== undefined &&
            (part.role === "side-left" || part.role === "side-right"))),
        )
      : [],
    [active, opened, selectedDrawerId, selectedResolvedDrawer],
  );
  const selectedPart =
    interiorSelection?.kind === "part"
      ? generateParts(active).find((p) => p.id === interiorSelection.id)
      : undefined;
  const selectedFront =
    interiorSelection?.kind === "front"
      ? workspace?.fronts.find((f) => f.definition.id === interiorSelection.id)
      : undefined;
  const contextKind: ContextKind = selectedPart
    ? "part"
    : selectedFront
      ? "front"
      : selectedDrawer
        ? "drawer"
        : selectedModule
        ? selectedModule.definition.kind
        : interiorSelection?.kind === "space" &&
            workspace?.spaces.some((s) => s.id === interiorSelection.id)
          ? "space"
          : selection && selected
            ? selected.type === "panel.rect"
              ? "part"
              : "cabinet"
            : "project";
  const contextKey = `${opened ?? "project"}/${selection}/${interiorSelection?.kind}/${interiorSelection?.id}/${contextKind}`;
  const [pageState, setPageState] = useState<{key: string; page: string | null}>(
    { key: contextKey, page: initialSelection ? "dimensions" : null },
  );
  const [lastPanelContext, setLastPanelContext] = useState(contextKey);
  if (lastPanelContext !== contextKey) {
    setLastPanelContext(contextKey);
    if (pageState.page !== null) setPageState({ key: contextKey, page: null });
  }
  const page = pageState.key === contextKey ? pageState.page : null;
  const setPage = (next: string | null) =>
    setPageState({ key: contextKey, page: next });
  const chooseInterior = (next: InteriorSelection) => {
    setPreview(null);
    setInteriorSelection(next);
    if (opened) setSelection(opened);
    if (next?.kind === "front") setFrontLayer(true);
    if (next?.kind === "module" || next?.kind === "drawer") setFrontLayer(false);
    setMessage("");
  };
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
  const run = (command: unknown, expectedRevision?: number) => {
    setPreview(null);
    const result = api.execute(
      command,
      expectedRevision === undefined ? undefined : { expectedRevision },
    );
    setRawDiagnostics(result.ok ? [] : result.errors);
    setMessage(errorText(result));
    return result.ok;
  };
  const runRef = useRef(run);
  const runInterior = (build: () => Command, expectedRevision?: number) => {
    try {
      return run(build(), expectedRevision);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : t.invalid);
      return false;
    }
  };
  const askRemoval = (
    command: Command,
    kind: "cabinet" | "module" | "front" | "drawer" | "panel",
  ) => {
    const result = api.preview(command);
    if (!result.ok) {
      setMessage(errorText(result));
      return;
    }
    const remainingPartIds = new Set(
      generateParts(result.data).map((p) => p.id),
    );
    setPendingRemoval({
      command,
      kind,
      revision: result.revision,
      removedParts: generateParts(project).filter(
        (p) => !remainingPartIds.has(p.id),
      ).length,
    });
    setModal("remove");
  };
  const removeModule = () => {
    if (!opened || !selectedModule) return;
    try {
      askRemoval(
        removeInteriorModule(
          api.getSnapshot().project,
          opened,
          selectedModule.definition.id,
        ),
        "module",
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.invalid);
    }
  };
  const removeSelectedDrawer = () => {
    if (!opened || !selectedDrawer) return;
    try {
      askRemoval(
        removeDrawer(api.getSnapshot().project, opened, selectedDrawer.definition.id),
        "drawer",
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.invalid);
    }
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
  useEffect(() => {
    if (!expanded) return;
    const panel = document.querySelector<HTMLElement>(
      ".studio-preview.is-expanded",
    );
    const focusables = () => [
      ...(panel?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ??
        []),
    ];
    focusables()[0]?.focus();
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setExpanded(false);
      }
      if (event.key === "Tab") {
        const controls = focusables(),
          first = controls[0],
          last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [expanded]);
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
    if (modal === "remove" && pendingRemoval) {
      const result = api.execute(pendingRemoval.command, {
        expectedRevision: pendingRemoval.revision,
      });
      setRawDiagnostics(result.ok ? [] : result.errors);
      setMessage(errorText(result));
      setModal(null);
      if (result.ok) {
        setPreview(null);
        setInteriorSelection(null);
        if (
          pendingRemoval.kind === "cabinet" ||
          pendingRemoval.kind === "panel"
        ) {
          setOpenedCabinet(null);
          setSelection(null);
        }
      }
      return;
    }
    const next = modal === "new" ? studioProject() : imported;
    if (next && api.importText(JSON.stringify(documentValue(next))).ok) {
      setSelection(next.objects[0]?.id ?? null);
      setOpenedCabinet(null);
      setInteriorSelection(null);
      setFitVersion((n) => n + 1);
      setModal(null);
      setImported(null);
    }
  };
  const addObject = (
    type: "cabinet.basic" | "panel.rect",
    params?: Record<string, unknown>,
  ) => {
    let index = 1;
    while (
      project.objects.some(
        (o) =>
          o.id === `${type === "panel.rect" ? "panel" : "corpus"}-${index}`,
      )
    )
      index++;
    const object = makeObject(
      type,
      `${type === "panel.rect" ? "panel" : "corpus"}-${index}`,
    );
    if (params) Object.assign(object.params, params);
    if (project.objects.length)
      object.position[0] =
        Math.max(
          ...project.objects.map((o) => o.position[0] + o.params.width),
        ) + 200;
    if (run({ op: "add_object", payload: object })) {
      backToProject();
      setSelection(object.id);
    }
  };
  const addFront = (target: string | string[], kind: "single" | "double") => {
    if (!opened) return;
    try {
      const added = addSectionDoors(
        api.getSnapshot().project,
        opened,
        target,
        kind,
      );
      if (run(added.command)) {
        setFrontLayer(true);
        chooseInterior({ kind: "front", id: added.frontId });
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.invalid);
    }
  };
  const chooseFromList = (value: string) => {
    const [kind, ...id] = value.split(":");
    const key = id.join(":");
    if (kind === "object") {
      setSelection(key);
      if (active.objects.find((o) => o.id === key)?.type === "cabinet.basic") {
        if (opened === key) chooseInterior(null);
        else openCabinet(key);
      } else backToProject();
    } else if (kind === "project") {
      setSelection(null);
      setInteriorSelection(null);
    } else
      chooseInterior({
        kind: kind as NonNullable<InteriorSelection>["kind"],
        id: key,
      });
  };
  const selectedModuleId = selectedModule?.definition.id;
  const selectedSpaceId =
    interiorSelection?.kind === "space" && contextKind === "space"
      ? interiorSelection.id
      : undefined;
  const blockedActions = useMemo(() => {
    const blockedActions: Record<string, string> = {};
    if (opened && selectedModuleId) {
      try {
        const check = api.preview(
          removeInteriorModule(project, opened, selectedModuleId),
        );
        if (!check.ok)
          blockedActions.remove = technicalText(errorText(check), locale);
      } catch (error) {
        blockedActions.remove = technicalText(
          error instanceof Error ? error.message : t.invalid,
          locale,
        );
      }
    }
    if (opened && selectedDrawer) {
      try {
        const check = api.preview(
          removeDrawer(project, opened, selectedDrawer.definition.id),
        );
        if (!check.ok) blockedActions.remove = technicalText(errorText(check), locale);
      } catch (error) {
        blockedActions.remove = technicalText(error instanceof Error ? error.message : t.invalid, locale);
      }
    }
    if (opened && selectedSpaceId && !unavailable) {
      for (const kind of ["shelf", "partition", "door", "drawer"] as const) {
        try {
          const check = api.preview(
            makeContextAddition(project, opened, selectedSpaceId, kind).command,
          );
          if (!check.ok)
            blockedActions[kind === "door" ? "doors" : kind] = technicalText(
              errorText(check),
            );
        } catch (error) {
          blockedActions[kind === "door" ? "doors" : kind] = technicalText(
            error instanceof Error ? error.message : t.invalid,
            locale,
          );
        }
      }
    }
    if (selectedFront?.mechanism === "fixed")
      blockedActions.toggle = tr("front.fixedNote");
    return blockedActions;
  }, [
    api,
    project,
    opened,
    selectedModuleId,
    selectedDrawer,
    selectedSpaceId,
    selectedFront?.mechanism,
    tr,
    unavailable,
    locale,
  ]);
  const tileDrag = useTileDrag({
    api,
    cabinetId: opened,
    onPreview: setPreview,
    onAdded: chooseInterior,
    onMessage: setMessage,
  });
  const contextAction = (id: string, nonPointer = false) => {
    if (!nonPointer && !tileDrag.clickAllowed()) return;
    if (id === "add-cabinet") {
      backToProject();
      add();
      return;
    }
    if (id === "add-panel") {
      addObject("panel.rect");
      return;
    }
    if (id === "interior" && selected) {
      openCabinet(selected.id);
      if (opened && workspace?.spaces[0])
        chooseInterior({ kind: "space", id: workspace.spaces[0].id });
      return;
    }
    if (
      (id === "shelf" || id === "partition" || id === "drawer") &&
      opened &&
      interiorSelection?.kind === "space"
    ) {
      try {
        const a = makeContextAddition(
          api.getSnapshot().project,
          opened,
          interiorSelection.id,
          id,
        );
        if (run(a.command)) chooseInterior(a.selection);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : t.invalid);
      }
      return;
    }
    if (id === "toggle" && opened && selectedDrawer && selectedResolvedDrawer) {
      const key = `${opened}/drawers/${selectedDrawer.definition.id}`;
      const result = api.setFrontOpening(key, (snapshot.doorAngles[key] ?? 0) > 0 ? 0 : 1);
      if (!result.ok) setMessage(result.errors.map((e) => e.message).join(" "));
      return;
    }
    if (id === "center" && opened && selectedModule) {
      runInterior(() =>
        updateInteriorModule(
          api.getSnapshot().project,
          opened,
          selectedModule.definition.id,
          { position: { mode: "ratio", value: 0.5 } },
        ),
      );
      return;
    }
    if (id === "remove") {
      if (selectedDrawer) removeSelectedDrawer();
      else removeModule();
      return;
    }
    if (
      id === "toggle" &&
      opened &&
      selectedFront?.definition.frontVersion === 3
    ) {
      const key = `${opened}/fronts/${selectedFront.definition.id}`,
        value =
          snapshot.doorAngles[key] ??
          snapshot.doorAngles[selectedFront.panels[0].id] ??
          snapshot.doorAngles[opened] ??
          0;
      const result = api.setFrontOpening(key, value > 0 ? 0 : 1);
      if (!result.ok) setMessage(result.errors.map((e) => e.message).join(" "));
      return;
    }
    if (id === "toggle" && opened) {
      run({
        op: "set_door_angle",
        payload: {
          id: opened,
          angle: (snapshot.doorAngles[opened] ?? 0) > 0 ? 0 : 90,
        },
      });
      return;
    }
    setPage(id);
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
      className={`studio-shell product-shell mobile-${mobileView}${expanded ? " has-expanded-preview" : ""}${previewCollapsed ? " is-3d-collapsed" : ""}`}
    >
      <header className="studio-header">
        <a
          className="studio-brand"
          href="#"
          aria-label={ui("copy.1b2eea707c37")}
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
              api.importText(
                JSON.stringify(documentValue(project, { ...project, name })),
              )
            }
          />
          <span
            className={`studio-save-state${saveError ? " error" : ""}`}
            role="status"
          >
            {(saveError ? technicalText(saveError) : "") ||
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
              title={ui("copy.af1121615590")}
              aria-label={t.undo}
              disabled={!snapshot.canUndo}
              onClick={() => run({ op: "undo", payload: {} })}
            >
              ↶
            </button>
            <button
              title={ui("copy.776191184099")}
              aria-label={t.redo}
              disabled={!snapshot.canRedo}
              onClick={() => run({ op: "redo", payload: {} })}
            >
              ↷
            </button>
          </div>
          <button
            className="product-new-button"
            onClick={() => setModal("new")}
          >
            {t.new}
          </button>
          <button
            className="studio-open-button"
            onClick={() => file.current?.click()}
          >
            {t.open}
          </button>
          <button
            className="studio-primary"
            aria-label={t.save}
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
            <span className="product-save-full">{t.save}</span>
            <span className="product-save-short">{tr("action.saveShort")}</span>
          </button>
          <button
            className="product-settings-button"
            aria-label={tr("panel.settings")}
            title={tr("panel.settings")}
            onClick={() => {
              setPanelCollapsed(false);
              setPage("settings");
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
              <circle cx="9" cy="6" r="2" fill="white" />
              <circle cx="16" cy="12" r="2" fill="white" />
              <circle cx="10" cy="18" r="2" fill="white" />
            </svg>
          </button>
          <label className="product-language">
            <span>{tr("panel.language")}</span>
            <select
              aria-label={tr("panel.language")}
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
        </div>
      </header>
      <div className="studio-mobile-tabs">
        <button
          aria-pressed={mobileView === "2d"}
          onClick={() => setMobileView("2d")}
        >
          {ui("copy.9f43955bd3a2")}
        </button>
        <button
          aria-pressed={mobileView === "3d"}
          onClick={() => setMobileView("3d")}
        >
          {t.preview}
        </button>
      </div>
      <div className="studio-workspace">
        <aside
          key={`${contextKey}/${page}`}
          className={`studio-library product-library${panelCollapsed ? " is-collapsed" : ""}`}
          aria-label={t.library}
          style={{ width: panelCollapsed ? 48 : panelWidth }}
        >
          <button
            className="product-panel-toggle"
            aria-label={tr(panelCollapsed ? "panel.show" : "panel.hide")}
            onClick={() => setPanelCollapsed(!panelCollapsed)}
          >
            {panelCollapsed ? "›" : "‹"}
          </button>
          {!panelCollapsed && (
            <>
              <ContextPanel
                kind={contextKind}
                blocked={blockedActions}
                detail={page}
                name={
                  selected
                    ? String(
                        project.objects.findIndex((o) => o.id === selected.id) +
                          1,
                      )
                    : undefined
                }
                unavailable={technicalText(unavailable)}
                onAction={contextAction}
                onBack={() => setPage(null)}
                onTileDown={tileDrag.begin}
              >
                {page === "settings" ? (
                  <div className="product-settings">
                    <h2>{tr("panel.file")}</h2>
                    <button onClick={() => setModal("new")}>{t.new}</button>
                    <button onClick={() => file.current?.click()}>
                      {t.open}
                    </button>
                    <label>
                      {tr("panel.resize")}
                      <input
                        type="range"
                        aria-label={tr("panel.resize")}
                        min="280"
                        max="400"
                        step="8"
                        value={panelWidth}
                        onChange={(e) => setPanelWidth(Number(e.target.value))}
                      />
                    </label>
                    <button
                      onClick={() => setPreviewCollapsed(!previewCollapsed)}
                    >
                      {tr(previewCollapsed ? "panel.3dShow" : "panel.3dHide")}
                    </button>
                  </div>
                ) : page === "doors" ? (
                  <CoveragePicker
                    workspace={workspace}
                    onAdd={addFront}
                    onAddVariant={(target, variant) => {
                      if (!opened) return;
                      try {
                        const a = addFrontAssembly(
                          api.getSnapshot().project,
                          opened,
                          target,
                          variant,
                        );
                        if (run(a.command)) {
                          setFrontLayer(true);
                          chooseInterior({ kind: "front", id: a.frontId });
                        }
                      } catch (e) {
                        setMessage(String(e));
                      }
                    }}
                    selection={interiorSelection}
                    onSelect={chooseInterior}
                  />
                ) : page === "presets" ? (
                  <PresetPicker
                    onAdd={(params) => addObject("cabinet.basic", params)}
                  />
                ) : (
                  <div data-property-page={page}>
                    {page === "more" && (
                      <div className="product-extra-actions">
                        {contextKind === "cabinet" && selected && (
                          <button
                            onClick={() => {
                              let index = 1;
                              while (
                                project.objects.some(
                                  (o) => o.id === `copy-${index}`,
                                )
                              )
                                index++;
                              run({
                                op: "duplicate_object",
                                payload: {
                                  id: selected.id,
                                  newId: `copy-${index}`,
                                },
                              });
                            }}
                          >
                            {tr("action.duplicate")}
                          </button>
                        )}
                        <SelectionPicker
                          project={active}
                          workspace={workspace}
                          onChoose={chooseFromList}
                        />
                      </div>
                    )}
                    {selectedPart || selected?.type === "panel.rect" ? (
                      <PartProperties
                        part={selectedPart}
                        object={selected}
                        page={page}
                        materials={project.materials}
                        onUpdate={update}
                      />
                    ) : null}
                    {page === "more" && selected?.type === "panel.rect" && (
                      <button
                        className="studio-delete"
                        onClick={() =>
                          askRemoval(
                            {
                              op: "remove_object",
                              payload: { id: selected.id },
                            },
                            "panel",
                          )
                        }
                      >
                        {tr("action.remove")}
                      </button>
                    )}
                    {!selectedPart && selected?.type !== "panel.rect" && (
                      <section
                        className="studio-properties"
                        aria-label={t.properties}
                      >
                        {selectedFront && opened ? (
                          <Suspense fallback={<p>{ui("copy.d268e0c37dd0")}</p>}>
                            <DoorsPanel
                              key={`${opened}/${selectedFront.definition.id}`}
                              project={active}
                              cabinetId={opened}
                              front={selectedFront}
                              angles={snapshot.doorAngles}
                              onPanelOpening={(id, progress) => {
                                const result = api.setFrontOpening(
                                  id,
                                  progress,
                                );
                                if (!result.ok)
                                  setMessage(
                                    result.errors
                                      .map((e) => e.message)
                                      .join(" "),
                                  );
                              }}
                              angle={
                                snapshot.doorAngles[
                                  `${opened}/fronts/${selectedFront.definition.id}`
                                ] ??
                                snapshot.doorAngles[
                                  selectedFront.panels[0].id
                                ] ??
                                snapshot.doorAngles[opened] ??
                                0
                              }
                              onAngle={(angle) => {
                                if (
                                  selectedFront.definition.frontVersion === 3
                                ) {
                                  const result = api.setFrontOpening(
                                    `${opened}/fronts/${selectedFront.definition.id}`,
                                    angle / 90,
                                  );
                                  if (!result.ok)
                                    setMessage(
                                      result.errors
                                        .map((e) => e.message)
                                        .join(" "),
                                    );
                                } else
                                  run({
                                    op: "set_door_angle",
                                    payload: { id: opened, angle },
                                  });
                              }}
                              onUpdate={(patch) =>
                                runInterior(
                                  () =>
                                    updateSectionDoors(
                                      api.getSnapshot().project,
                                      opened,
                                      selectedFront.definition.id,
                                      patch,
                                    ),
                                  snapshot.revision,
                                )
                              }
                              onRemove={() =>
                                askRemoval(
                                  removeSectionDoors(
                                    api.getSnapshot().project,
                                    opened,
                                    selectedFront.definition.id,
                                  ),
                                  "front",
                                )
                              }
                            />
                          </Suspense>
                        ) : selectedDrawer && selectedResolvedDrawer && opened ? (
                          <DrawerProperties
                            key={`${opened}/${selectedDrawer.definition.id}`}
                            definition={selectedDrawer.definition}
                            resolved={selectedResolvedDrawer}
                            siblings={resolvedDrawers}
                            bodyDepth={selectedResolvedDrawer.bodyDepth}
                            openingWidth={selectedResolvedDrawer.fit.outerWidth + 2 * selectedResolvedDrawer.fit.clearance}
                            parts={selectedDrawerParts}
                            opening={(snapshot.doorAngles[`${opened}/drawers/${selectedDrawer.definition.id}`] ?? 0) / 90}
                            onUpdate={(patch) => runInterior(() => updateDrawer(
                              api.getSnapshot().project,
                              opened,
                              selectedDrawer.definition.id,
                              patch,
                            ), snapshot.revision)}
                            onOpening={(progress) => {
                              const result = api.setFrontOpening(
                                `${opened}/drawers/${selectedDrawer.definition.id}`,
                                progress,
                              );
                              if (!result.ok) setMessage(result.errors.map((e) => e.message).join(" "));
                            }}
                            onRemove={removeSelectedDrawer}
                          />
                        ) : selectedModule && workspace ? (
                          <ModuleProperties
                            module={selectedModule}
                            workspace={workspace}
                            materials={project.materials}
                            unavailable={technicalText(unavailable)}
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
                                  : ui("copy.6ff11be2f981")}
                              </h1>
                              <p>{ui("copy.1fcdb6f2d065")}</p>
                            </div>
                            {selected && selected.type === "cabinet.basic" ? (
                              <>
                                {!opened && (
                                  <button
                                    className="studio-enter-cabinet"
                                    onClick={() => openCabinet(selected.id)}
                                  >
                                    {ui("copy.df2b47711d9e")}
                                  </button>
                                )}
                                <div className="studio-field-grid">
                                  {(
                                    [
                                      "width",
                                      "height",
                                      "depth",
                                      "thickness",
                                    ] as const
                                  ).map((key) => (
                                    <NumberField
                                      key={`${selected.id}-${key}-${selected.params[key]}`}
                                      label={t[key]}
                                      value={selected.params[key]}
                                      onCommit={(n) => update(key, n)}
                                    />
                                  ))}
                                </div>
                                {page === "back" && (
                                  <div className="product-back-fields">
                                    <NumberField
                                      key={`${selected.id}-${selected.params.backThickness}`}
                                      label={tr("panel.backThickness")}
                                      value={selected.params.backThickness}
                                      onCommit={(value) =>
                                        update("backThickness", value)
                                      }
                                    />
                                    <label>
                                      {tr("panel.backMaterial")}
                                      <select
                                        aria-label={tr("panel.backMaterial")}
                                        value={selected.params.backMaterialId}
                                        onChange={(e) =>
                                          update(
                                            "backMaterialId",
                                            e.target.value,
                                          )
                                        }
                                      >
                                        {project.materials.map((m) => (
                                          <option key={m.id} value={m.id}>
                                            {m.name}
                                          </option>
                                        ))}
                                      </select>
                                    </label>
                                  </div>
                                )}
                                <fieldset className="studio-materials">
                                  <legend>{t.material}</legend>
                                  <div className="studio-material-options">
                                    {project.materials.map((m) => (
                                      <button
                                        key={m.id}
                                        aria-label={ui("copy.91c9bb0c551e", {
                                          p0: m.name,
                                        })}
                                        aria-pressed={
                                          selected.params.materialId === m.id
                                        }
                                        title={m.name}
                                        onClick={() =>
                                          update("materialId", m.id)
                                        }
                                      >
                                        <span
                                          style={{ backgroundColor: m.color }}
                                        />
                                        {selected.params.materialId ===
                                          m.id && <i>✓</i>}
                                      </button>
                                    ))}
                                  </div>
                                  <span className="studio-material-name">
                                    {
                                      project.materials.find(
                                        (m) =>
                                          m.id === selected.params.materialId,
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
                                    {ui("copy.05e717d33a39")}
                                  </p>
                                )}
                                <button
                                  className="studio-delete"
                                  onClick={() =>
                                    askRemoval(
                                      {
                                        op: "remove_object",
                                        payload: { id: selected.id },
                                      },
                                      "cabinet",
                                    )
                                  }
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
                        {opened &&
                          workspace &&
                          !unavailable &&
                          (page === "mounting" || page === "more") && (
                            <Suspense
                              fallback={<p>{ui("copy.28c4ed821e13")}</p>}
                            >
                              <MountingPanel
                                project={active}
                                layout={workspace.layout}
                                moduleId={selectedModule?.definition.id}
                                onCommand={(command) =>
                                  runInterior(() => command)
                                }
                                xray={mountXray}
                                onXray={setMountXray}
                              />
                            </Suspense>
                          )}
                        {hiddenFeatures && (
                          <p className="studio-compatibility">
                            {ui("copy.8b6b68dea0ab")}
                          </p>
                        )}
                      </section>
                    )}
                  </div>
                )}
              </ContextPanel>
              {!page && (
                <details className="product-selection-alternative">
                  <summary>{tr("panel.alternative")}</summary>
                  <SelectionPicker
                    project={active}
                    workspace={workspace}
                    onChoose={chooseFromList}
                  />
                </details>
              )}
              {message && (
                <div className="studio-message" role="alert">
                  <TechnicalMessage diagnostic={{ message }} />
                  {rawDiagnostics.length > 0 && (
                    <details>
                      <summary>{tr("error.raw")}</summary>
                      <pre>{JSON.stringify(rawDiagnostics, null, 2)}</pre>
                    </details>
                  )}
                </div>
              )}
              <div className="studio-library-bottom">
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
                  {t.legacy}
                </a>
              </div>
            </>
          )}
          {!panelCollapsed && (
            <div
              className="product-panel-resize"
              role="separator"
              tabIndex={0}
              aria-label={tr("panel.resize")}
              aria-orientation="vertical"
              aria-valuemin={280}
              aria-valuemax={400}
              aria-valuenow={panelWidth}
              onKeyDown={(e) => {
                if (
                  ["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)
                ) {
                  e.preventDefault();
                  setPanelWidth(
                    e.key === "Home"
                      ? 280
                      : e.key === "End"
                        ? 400
                        : Math.min(
                            400,
                            Math.max(
                              280,
                              panelWidth + (e.key === "ArrowLeft" ? -8 : 8),
                            ),
                          ),
                  );
                }
              }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId))
                  setPanelWidth(Math.min(400, Math.max(280, e.clientX)));
              }}
              onPointerUp={(e) =>
                e.currentTarget.releasePointerCapture(e.pointerId)
              }
            />
          )}
        </aside>
        <main className="studio-design-area">
          <nav
            className="studio-breadcrumb"
            aria-label={ui("copy.a470c94aaa37")}
          >
            {opened ? (
              <>
                <button onClick={backToProject}>
                  {ui("copy.c43c2d1c3dc6")}
                </button>
                <span> / </span>
                <strong>
                  {ui("copy.608aa1a2053e", {
                    p0: project.objects.findIndex((o) => o.id === opened) + 1,
                  })}
                </strong>
                <span className="studio-focus-badge">
                  {ui("copy.cdbb3e135792")}
                </span>
              </>
            ) : (
              <span>
                {ui("copy.4ba5e1dc6527")}{" "}
                <small>{ui("copy.d29571303ac7")}</small>
              </span>
            )}
          </nav>
          {opened && (
            <div className="product-layers" aria-label={tr("action.edit")}>
              <button
                aria-pressed={!frontLayer && contextKind !== "cabinet"}
                onClick={() => {
                  setFrontLayer(false);
                  chooseInterior(
                    workspace?.spaces[0]
                      ? { kind: "space", id: workspace.spaces[0].id }
                      : null,
                  );
                }}
              >
                {tr("panel.interior")}
              </button>
              <button
                aria-pressed={frontLayer}
                onClick={() => {
                  setFrontLayer(true);
                  chooseInterior(
                    workspace?.spaces[0]
                      ? { kind: "space", id: workspace.spaces[0].id }
                      : null,
                  );
                }}
              >
                {tr("panel.fronts")}
              </button>
              <button
                aria-pressed={contextKind === "cabinet"}
                onClick={() => {
                  chooseInterior(null);
                  setFrontLayer(false);
                }}
              >
                {tr("action.cabinet")}
              </button>
            </div>
          )}
          <FrontCanvas
            api={api}
            project={hardwareView(project, visibleProject)}
            selected={selection}
            onSelect={(id) => {
              setSelection(id);
              if (!id) {
                setInteriorSelection(null);
                setPreview(null);
              }
            }}
            onPreview={setPreview}
            onMessage={setMessage}
            fitVersion={fitVersion}
            onOpen={openCabinet}
            workspace={!unavailable ? workspace : undefined}
            frontLayer={frontLayer}
            interiorSelection={interiorSelection}
            onInteriorSelect={chooseInterior}
            dropRegion={tileDrag.dropRegion}
            onRemove={(id) =>
              askRemoval({ op: "remove_object", payload: { id } }, "cabinet")
            }
            onInteriorKey={(key, shift) => {
              if (
                opened &&
                selectedFront &&
                (key === "Delete" || key === "Backspace")
              ) {
                askRemoval(
                  removeSectionDoors(
                    api.getSnapshot().project,
                    opened,
                    selectedFront.definition.id,
                  ),
                  "front",
                );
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
                  ? ui("copy.a61f630482c5")
                  : ui("copy.a1d2d364a5ba")
                : t.hint}
            </p>
            <span className="studio-mm-badge">mm</span>
          </div>
        </main>
        <aside className="studio-right" aria-label={t.preview}>
          <button
            className="product-3d-toggle"
            aria-label={tr(previewCollapsed ? "panel.3dShow" : "panel.3dHide")}
            onClick={() => setPreviewCollapsed(!previewCollapsed)}
          >
            {previewCollapsed ? "‹" : "›"}
          </button>
          <section
            className={`studio-preview${expanded ? " is-expanded" : ""}`}
            role={expanded ? "dialog" : undefined}
            aria-modal={expanded ? true : undefined}
            aria-label={expanded ? t.preview : undefined}
          >
            <div className="studio-preview-heading">
              <h2>{t.preview}</h2>
              <span className="studio-live">
                <i />
                {t.live}
              </span>
              <button
                aria-label={
                  expanded ? ui("copy.682dac6a6a03") : ui("copy.bfedf2823ad2")
                }
                onClick={() => setExpanded(!expanded)}
              >
                ⛶
              </button>
            </div>
            <div className="studio-live-host">
              <Suspense
                fallback={
                  <div className="studio-loading">
                    {ui("copy.c291773e7561")}
                  </div>
                }
              >
                <LiveViewport
                  project={hardwareView(project, visibleProject)}
                  mountXray={Boolean(opened) && mountXray}
                  selected={selection}
                  selectedPart={
                    selectedPart?.id ?? selectedModule?.partId ??
                    (selectedDrawer ? `${opened}/root/drawer/${selectedDrawer.definition.id}/front` : null)
                  }
                  angles={snapshot.doorAngles}
                  onPick={(id, partId) => {
                    if (opened && workspace) {
                      const front = workspace.fronts.find((f) =>
                        f.panels.some((p) => p.id === partId),
                      );
                      const module = workspace.modules.find(
                        (m) => m.partId === partId,
                      );
                      const drawer = workspace.drawers.find((item) =>
                        partId.startsWith(`${opened}/root/drawer/${item.definition.id}/`),
                      );
                      setInteriorSelection(
                        front
                          ? { kind: "front", id: front.definition.id }
                          : module
                            ? { kind: "module", id: module.definition.id }
                            : drawer
                              ? { kind: "drawer", id: drawer.definition.id }
                              : { kind: "part", id: partId },
                      );
                      if (front) setFrontLayer(true);
                      if (drawer) setFrontLayer(false);
                    } else openCabinet(id);
                    setSelection(id);
                  }}
                  compact
                />
              </Suspense>
            </div>
            <p>{t.previewHint}</p>
          </section>
          <div className="studio-right-footer">
            <span className="studio-safe-icon">✓</span>
            {ui("copy.fc0dd11b2cb9")}
          </div>
        </aside>
      </div>
      <div className="product-drop-status" role="status">
        {tileDrag.announcement}
      </div>
      <footer className="studio-footer">
        <span>
          GPTMEBLE <span className="studio-alpha">ALPHA</span>
        </span>
        <span>{ui("copy.84de7842390c")}</span>
        <span>{ui("copy.982cd6c07920")}</span>
      </footer>
      <input
        className="studio-file"
        ref={file}
        type="file"
        aria-label={ui("copy.aad2bb9bd664")}
        accept=".json,application/json"
        onChange={(e) => {
          const input = e.currentTarget,
            chosen = input.files?.[0];
          input.value = "";
          if (!chosen) return;
          if (chosen.size > MAX_IMPORT_BYTES) {
            setMessage(ui("copy.7aaab275467d"));
            return;
          }
          void chosen
            .text()
            .then((text) => {
              const result = parseSupportedProject(text);
              if (!result.ok) {
                setMessage(ui("copy.f5126cdf7612"));
                return;
              }
              setImported(result.data);
              setModal("open");
            })
            .catch(() => setMessage(ui("copy.cc261d6b5077")));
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
            aria-label={
              modal === "remove"
                ? tr("delete.title")
                : modal === "new"
                  ? t.new
                  : t.open
            }
            className="studio-modal"
          >
            <span className="studio-eyebrow">{ui("copy.cd8d674a771a")}</span>
            <h2>
              {modal === "remove"
                ? tr("delete.title")
                : modal === "new"
                  ? ui("copy.62a1316b5a1b")
                  : ui("copy.1f8aa84b6b67", { p0: imported?.name ?? "" })}
            </h2>
            <p>
              {modal === "remove" ? (
                <>
                  {tr(`delete.${pendingRemoval?.kind ?? "module"}`)}{" "}
                  <strong>
                    {tr("delete.parts", {
                      count: pendingRemoval?.removedParts ?? 0,
                    })}
                  </strong>
                </>
              ) : (
                <>
                  {modal === "new"
                    ? ui("copy.f9251290df68")
                    : ui("copy.75e3b1ed8bd4", {
                        p0: imported?.objects.length ?? 0,
                      })}{" "}
                  {ui("copy.cd65aff7a96c")}
                </>
              )}
            </p>
            <div>
              <button ref={firstDialogButton} onClick={() => setModal(null)}>
                {t.cancel}
              </button>
              <button className="studio-primary" onClick={acceptProject}>
                {modal === "remove"
                  ? tr("action.confirm")
                  : modal === "new"
                    ? ui("copy.9695892e1484")
                    : ui("copy.1973cae10c36")}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
export function Studio(props: { api: ProjectApi; initialNotice: string; initialSelection?: StudioPreviewSelection }) {
  return (
    <I18nProvider>
      <StudioContent {...props} />
    </I18nProvider>
  );
}
