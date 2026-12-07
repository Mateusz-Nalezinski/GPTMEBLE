import { translate as ui } from "../i18n";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { ProjectApi } from "../../api";
import type { Project } from "../../domain/schema";
import type { Command } from "../../api/commands";
import {
  cabinetRect,
  fitFront,
  frontEditable,
  frontProjection,
  snapCoordinate,
  transformCarcass,
  zoomAt,
  type Cabinet,
  type Handle,
  type View,
} from "../../interaction/carcass";
import { studioPl as t, formatMm, isTextEntry } from "./labels";
import { NumberField } from "./NumberField";
import { InteriorOverlay, type InteriorSelection } from "./InteriorOverlay";
import type { ResolvedCabinetLayout } from "../../domain/layout";
import {
  updateSectionDoors,
  customFrontSize,
} from "../../interaction/section-doors";
import type { ResolvedSectionFront } from "../../domain/section-fronts";
import { updateInteriorModule } from "../../interaction/interior";
interface Gesture {
  pointer: number;
  action: Handle | "move" | "pan" | "module" | "front";
  start: {
    x: number;
    y: number;
  };
  view: View;
  object?: Cabinet;
  revision: number;
  command?: Command;
  valid: boolean;
  moved: boolean;
  front?: {
    resolved: ResolvedSectionFront;
    handle: Handle | "move";
  };
  module?: {
    id: string;
    kind: "shelf" | "partition";
    offset: number;
    span: number;
  };
}
const handlePoints: Array<[Handle, number, number]> = [
  ["nw", 0, 0],
  ["n", 0.5, 0],
  ["ne", 1, 0],
  ["e", 1, 0.5],
  ["se", 1, 1],
  ["s", 0.5, 1],
  ["sw", 0, 1],
  ["w", 0, 0.5],
];
export function FrontCanvas({
  api,
  project,
  selected,
  onSelect,
  onPreview,
  onMessage,
  fitVersion = 0,
  onOpen,
  workspace,
  frontLayer = false,
  interiorSelection = null,
  onInteriorSelect,
  onInteriorKey,
  dropRegion,
  onRemove,
}: {
  onRemove?: (id: string) => void;
  dropRegion?: import("../../domain/layout").InteriorSpace;
  api: ProjectApi;
  project: Project;
  selected: string | null;
  onSelect: (id: string | null) => void;
  onPreview: (project: Project | null) => void;
  onMessage: (message: string) => void;
  fitVersion?: number;
  onOpen?: (id: string) => void;
  workspace?: ResolvedCabinetLayout;
  frontLayer?: boolean;
  interiorSelection?: InteriorSelection;
  onInteriorSelect?: (selection: InteriorSelection) => void;
  onInteriorKey?: (key: string, shift: boolean) => void;
}) {
  const svg = useRef<SVGSVGElement>(null),
    host = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [fittedKey, setFittedKey] = useState("");
  const [view, setView] = useState<View>({ x: 200, y: 600, scale: 0.3 });
  const [snap, setSnap] = useState(true),
    [hand, setHand] = useState(false);
  const [guides, setGuides] = useState<{
    x?: number;
    y?: number;
  }>({});
  const [invalid, setInvalid] = useState(false),
    [moving, setMoving] = useState(false);
  const [dimension, setDimension] = useState<"width" | "height" | null>(null);
  const gesture = useRef<Gesture | null>(null),
    frame = useRef(0),
    space = useRef(false);
  const projection = useMemo(() => frontProjection(project), [project]);
  const selectedPlate =
    interiorSelection?.kind === "part"
      ? projection.parts.find((p) => p.id === interiorSelection.id)
      : undefined;
  const frontRef = useRef(projection);
  useEffect(() => {
    frontRef.current = projection;
  }, [projection]);
  const identity =
    project.id + project.objects.map((o) => o.id).join("|") + fitVersion;
  const fitKey = `${identity}:${size.width}:${size.height}`;
  const viewReady = fittedKey === fitKey;
  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) setSize({ width, height });
    });
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, []);
  const cancel = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    const g = gesture.current;
    gesture.current = null;
    if (g && svg.current?.hasPointerCapture(g.pointer))
      svg.current.releasePointerCapture(g.pointer);
    onPreview(null);
    setGuides({});
    setInvalid(false);
    setMoving(false);
  };
  const cancelRef = useRef(cancel);
  useEffect(() => {
    cancelRef.current = cancel;
  });
  useEffect(() => {
    if (!size.width || !size.height) return;
    const raf = requestAnimationFrame(() => {
      cancelRef.current();
      setView(
        fitFront(
          frontRef.current.bounds,
          size,
          size.height < 500
            ? { horizontal: 140, vertical: 140, bottom: 40 }
            : undefined,
        ),
      );
      setFittedKey(fitKey);
    });
    return () => cancelAnimationFrame(raf);
  }, [fitKey, size]);
  useEffect(() => {
    const keyboard = (e: KeyboardEvent) => {
      if (e.key === "Escape" && gesture.current) {
        e.preventDefault();
        cancelRef.current();
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "z" &&
        gesture.current &&
        !isTextEntry(e.target)
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        cancelRef.current();
      }
      if (
        e.key === " " &&
        !isTextEntry(e.target) &&
        document.activeElement?.closest(".studio-canvas")
      ) {
        space.current = e.type === "keydown";
        e.preventDefault();
      }
    };
    const blur = () => {
      space.current = false;
      cancelRef.current();
    };
    window.addEventListener("keydown", keyboard);
    window.addEventListener("keyup", keyboard);
    window.addEventListener("blur", blur);
    const element = svg.current!;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      if (gesture.current) return;
      const rect = element.getBoundingClientRect();
      setView((v) =>
        zoomAt(
          v,
          { x: e.clientX - rect.left, y: e.clientY - rect.top },
          Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.0015),
        ),
      );
    };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => {
      cancelAnimationFrame(frame.current);
      window.removeEventListener("keydown", keyboard);
      window.removeEventListener("keyup", keyboard);
      window.removeEventListener("blur", blur);
      element.removeEventListener("wheel", wheel);
    };
  }, []);
  const point = (e: { clientX: number; clientY: number }) => {
    const rect = svg.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const begin = (
    e: ReactPointerEvent,
    object?: Cabinet,
    action: Gesture["action"] = "move",
    module?: Gesture["module"],
    front?: Gesture["front"],
  ) => {
    if (!viewReady) return;
    if (e.button !== 0 && e.button !== 1 && e.button !== 2) return;
    e.stopPropagation();
    e.preventDefault();
    const pan = hand || space.current || e.button !== 0;
    if (!object && !pan) {
      onSelect(null);
      return;
    }
    if (object && !pan) onSelect(object.id);
    if (object && !pan && !module && !front) onInteriorSelect?.(null);
    svg.current!.focus();
    svg.current!.setPointerCapture(e.pointerId);
    gesture.current = {
      pointer: e.pointerId,
      action: pan ? "pan" : action,
      start: point(e),
      view: { ...view },
      object,
      revision: api.getSnapshot().revision,
      valid: true,
      moved: false,
      module,
      front,
    };
    setDimension(null);
    onMessage("");
  };
  const update = (e: { clientX: number; clientY: number; altKey: boolean }) => {
    const g = gesture.current;
    if (!g) return;
    const p = point(e),
      dxScreen = p.x - g.start.x,
      dyScreen = p.y - g.start.y;
    if (!g.moved && Math.hypot(dxScreen, dyScreen) < 2) return;
    g.moved = true;
    setMoving(true);
    if (g.action === "pan") {
      setView({ ...g.view, x: g.view.x + dxScreen, y: g.view.y + dyScreen });
      return;
    }
    if (api.getSnapshot().revision !== g.revision) {
      cancel();
      onMessage(t.stale);
      return;
    }
    const object = g.object!,
      r = cabinetRect(object);
    let dx = dxScreen / g.view.scale,
      dy = -dyScreen / g.view.scale;
    if (g.action === "front") {
      if (!g.front) return;
      dx = snapCoordinate(dx, [], g.view.scale, snap && !e.altKey).value;
      dy = snapCoordinate(dy, [], g.view.scale, snap && !e.altKey).value;
      try {
        g.command = updateSectionDoors(
          api.getSnapshot().project,
          object.id,
          g.front.resolved.definition.id,
          { size: customFrontSize(g.front.resolved, g.front.handle, dx, dy) },
        );
        const preview = api.preview(g.command);
        g.valid = preview.ok;
        setInvalid(!preview.ok);
        if (preview.ok) {
          onPreview(preview.data);
          onMessage("");
        } else onMessage(preview.errors[0]?.message ?? t.invalid);
      } catch (error) {
        g.valid = false;
        setInvalid(true);
        onMessage(error instanceof Error ? error.message : t.invalid);
      }
      return;
    }
    if (g.action === "module") {
      if (!g.module) return;
      const offset = snapCoordinate(
        g.module.offset + (g.module.kind === "shelf" ? dy : dx),
        [(g.module.span - object.params.thickness) / 2],
        g.view.scale,
        snap && !e.altKey,
      );
      g.command = updateInteriorModule(
        api.getSnapshot().project,
        object.id,
        g.module.id,
        { position: { mode: "offset", value: offset.value } },
      );
      const preview = api.preview(g.command);
      g.valid = preview.ok;
      setInvalid(!preview.ok);
      if (preview.ok) {
        onPreview(preview.data);
        onMessage("");
      } else onMessage(preview.errors[0]?.message ?? t.invalid);
      return;
    }
    const others = api
      .getSnapshot()
      .project.objects.filter((o) => o.id !== object.id && frontEditable(o))
      .map(cabinetRect);
    const xs = [
      0,
      ...others.flatMap((o) => [o.x, o.x + o.width / 2, o.x + o.width]),
    ];
    const ys = [
      0,
      ...others.flatMap((o) => [o.y, o.y + o.height / 2, o.y + o.height]),
    ];
    const enabled = snap && !e.altKey;
    const nextGuides: {
      x?: number;
      y?: number;
    } = {};
    if (g.action === "move" || /[ew]/.test(g.action)) {
      const edge =
        g.action.includes("e") && g.action !== "move" ? r.x + r.width : r.x;
      const s = snapCoordinate(edge + dx, xs, g.view.scale, enabled);
      dx = s.value - edge;
      nextGuides.x = s.guide;
    }
    if (g.action === "move" || /[ns]/.test(g.action)) {
      const edge = g.action.includes("n") ? r.y + r.height : r.y;
      const s = snapCoordinate(edge + dy, ys, g.view.scale, enabled);
      dy = s.value - edge;
      nextGuides.y = s.guide;
    }
    g.command = transformCarcass(object, g.action, dx, dy);
    const preview = api.preview(g.command);
    g.valid = preview.ok;
    setGuides(nextGuides);
    setInvalid(!preview.ok);
    if (preview.ok) {
      onPreview(preview.data);
      onMessage("");
    } else
      onMessage(
        preview.errors.find((e) => /[ąćęłńóśźż]/i.test(e.message))?.message ??
          t.invalid,
      );
  };
  const finish = (e: ReactPointerEvent) => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    update(e);
    const g = gesture.current;
    if (!g) return;
    if (g.action !== "pan" && g.moved && g.command && g.valid) {
      const final = api.preview(g.command);
      if (
        final.ok &&
        JSON.stringify(final.data) !== JSON.stringify(api.getSnapshot().project)
      ) {
        const result = api.execute(g.command, { expectedRevision: g.revision });
        if (!result.ok) onMessage(t.stale);
      }
    }
    cancel();
    if (g.action === "move" && !g.moved && g.object) onOpen?.(g.object.id);
  };
  const object = project.objects.find(
    (o) => o.id === (selected ?? workspace?.layout.cabinetId),
  );
  const selectedFront =
    frontLayer && interiorSelection?.kind === "front"
      ? workspace?.fronts.find((f) => f.definition.id === interiorSelection.id)
      : undefined;
  const rect = object
    ? selectedFront
      ? {
          ...selectedFront.bounds,
          x: selectedFront.bounds.x + object.position[0],
          y: selectedFront.bounds.y + object.position[1],
        }
      : cabinetRect(object)
    : null;
  const screenRect = rect
    ? {
        x: view.x + rect.x * view.scale,
        y: view.y - (rect.y + rect.height) * view.scale,
        width: rect.width * view.scale,
        height: rect.height * view.scale,
      }
    : null;
  const editDimension = (field: "width" | "height", value: number) => {
    if (!object) return false;
    let command: Command;
    try {
      command = selectedFront
        ? updateSectionDoors(
            api.getSnapshot().project,
            object.id,
            selectedFront.definition.id,
            {
              size: {
                ...customFrontSize(selectedFront, "move", 0, 0),
                [field]: value,
              },
            },
          )
        : {
            op: "update_params",
            payload: { id: object.id, params: { [field]: value } },
          };
    } catch (error) {
      onMessage(error instanceof Error ? error.message : t.invalid);
      return false;
    }
    const result = api.execute(command);
    if (!result.ok)
      onMessage(
        result.errors.find((e) => /[ąćęłńóśźż]/i.test(e.message))?.message ??
          t.invalid,
      );
    return result.ok;
  };
  const grid = Math.max(12, 100 * view.scale);
  return (
    <div
      className={`studio-canvas ${hand ? "is-hand" : ""} ${moving ? "is-dragging" : ""}`}
      ref={host}
    >
      <div className="studio-canvas-title">
        <span className="studio-view-indicator" />
        {t.front}
        <span className="studio-view-tag">2D</span>
      </div>
      <svg
        ref={svg}
        role="group"
        tabIndex={0}
        aria-label={t.canvas}
        data-view-scale={view.scale}
        data-view-x={view.x}
        data-view-y={view.y}
        data-view-ready={viewReady}
        viewBox={`0 0 ${Math.max(1, size.width)} ${Math.max(1, size.height)}`}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => begin(e)}
        onPointerMove={(e) => {
          if (!gesture.current || e.pointerId !== gesture.current.pointer)
            return;
          const event = {
            clientX: e.clientX,
            clientY: e.clientY,
            altKey: e.altKey,
          };
          cancelAnimationFrame(frame.current);
          frame.current = requestAnimationFrame(() => {
            frame.current = 0;
            update(event);
          });
        }}
        onPointerUp={finish}
        onPointerCancel={cancel}
        onLostPointerCapture={() => {
          if (gesture.current) cancel();
        }}
        onKeyDown={(e) => {
          if (isTextEntry(e.target) || !object || !frontEditable(object))
            return;
          if (gesture.current) return;
          if (selectedFront) {
            if (e.key === "Delete" || e.key === "Backspace") {
              e.preventDefault();
              onInteriorKey?.(e.key, e.shiftKey);
            } else if (e.key.startsWith("Arrow")) {
              e.preventDefault();
              const step = e.shiftKey ? 10 : 1;
              const handle = (e.target as Element)
                .closest("[data-front-handle]")
                ?.getAttribute("data-front-handle") as Handle | null;
              try {
                const result = api.execute(
                  updateSectionDoors(
                    api.getSnapshot().project,
                    object.id,
                    selectedFront.definition.id,
                    {
                      size: customFrontSize(
                        selectedFront,
                        handle ?? "move",
                        e.key === "ArrowLeft"
                          ? -step
                          : e.key === "ArrowRight"
                            ? step
                            : 0,
                        e.key === "ArrowUp"
                          ? step
                          : e.key === "ArrowDown"
                            ? -step
                            : 0,
                      ),
                    },
                  ),
                );
                if (!result.ok)
                  onMessage(result.errors[0]?.message ?? t.invalid);
              } catch (error) {
                onMessage(error instanceof Error ? error.message : t.invalid);
              }
            }
            return;
          }
          if (workspace && !(e.target as Element).closest("[data-handle]")) {
            if (
              e.key.startsWith("Arrow") ||
              e.key === "Delete" ||
              e.key === "Backspace"
            ) {
              e.preventDefault();
              if (interiorSelection?.kind === "module")
                onInteriorKey?.(e.key, e.shiftKey);
            }
            return;
          }
          if (e.key === "Delete" || e.key === "Backspace") {
            e.preventDefault();
            onRemove?.(object.id);
            return;
          }
          if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            const step = e.shiftKey ? 10 : 1;
            const handle = (e.target as Element)
              .closest("[data-handle]")
              ?.getAttribute("data-handle") as Handle | null;
            const result = api.execute(
              transformCarcass(
                object,
                handle ?? "move",
                e.key === "ArrowLeft"
                  ? -step
                  : e.key === "ArrowRight"
                    ? step
                    : 0,
                e.key === "ArrowUp" ? step : e.key === "ArrowDown" ? -step : 0,
              ),
            );
            if (!result.ok) onMessage(t.invalid);
          }
        }}
      >
        <defs>
          <pattern
            id="studio-grid"
            width={grid}
            height={grid}
            patternUnits="userSpaceOnUse"
            x={view.x % grid}
            y={view.y % grid}
          >
            <path
              d={`M ${grid} 0 L 0 0 0 ${grid}`}
              fill="none"
              stroke="#d8e0e8"
              strokeWidth=".6"
            />
          </pattern>
        </defs>
        <rect
          width={size.width}
          height={size.height}
          fill="url(#studio-grid)"
        />
        {project.objects.map((o, index) => (
          <g
            key={o.id}
            role="button"
            tabIndex={0}
            aria-label={
              o.type === "panel.rect"
                ? ui("panel.part", { number: index + 1 })
                : ui("copy.608aa1a2053e", { p0: index + 1 })
            }
            aria-pressed={selected === o.id}
            data-cabinet-id={o.id}
            onFocus={() => onSelect(o.id)}
            onPointerDown={(e) => {
              if (frontEditable(o)) begin(e, o);
              else {
                e.stopPropagation();
                onSelect(o.id);
              }
            }}
            onClick={() => {
              onSelect(o.id);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
                onOpen?.(o.id);
              }
            }}
          >
            {frontEditable(o) && (
              <rect
                className="studio-object-hit"
                x={view.x + o.position[0] * view.scale}
                y={view.y - (o.position[1] + o.params.height) * view.scale}
                width={o.params.width * view.scale}
                height={o.params.height * view.scale}
                fill="#fff"
              />
            )}
            {projection.parts
              .filter(
                (p) => p.objectId === o.id && (!workspace || p.role !== "door"),
              )
              .map((p) => (
                <rect
                  key={p.id}
                  data-part-id={p.id}
                  x={view.x + p.rect.x * view.scale}
                  y={view.y - (p.rect.y + p.rect.height) * view.scale}
                  width={p.rect.width * view.scale}
                  height={p.rect.height * view.scale}
                  fill={
                    project.materials.find((m) => m.id === p.materialId)
                      ?.color ?? "#fff"
                  }
                  stroke="#64748b"
                  strokeWidth="1"
                  pointerEvents={workspace ? "auto" : "none"}
                  onPointerDown={(e) => {
                    if (workspace) {
                      e.stopPropagation();
                      e.preventDefault();
                      onSelect(o.id);
                      onInteriorSelect?.({ kind: "part", id: p.id });
                    }
                  }}
                />
              ))}
          </g>
        ))}
        {workspace && object && frontEditable(object) && onInteriorSelect && (
          <InteriorOverlay
            workspace={workspace}
            frontLayer={frontLayer}
            materials={project.materials}
            origin={object.position}
            view={view}
            selection={interiorSelection}
            onSelect={onInteriorSelect}
            onModuleDown={(e, m) => {
              onInteriorSelect({ kind: "module", id: m.definition.id });
              begin(e, object, "module", {
                id: m.definition.id,
                kind: m.definition.kind,
                offset: m.offset,
                span:
                  m.definition.kind === "shelf"
                    ? m.space.height
                    : m.space.width,
              });
            }}
            onFrontDown={(e, front) => {
              if (hand || space.current || e.button !== 0) {
                begin(e);
                return;
              }
              onInteriorSelect({ kind: "front", id: front.definition.id });
              begin(e, object, "front", undefined, {
                resolved: front,
                handle: "move",
              });
            }}
            onSpaceDown={(e, id) => {
              if (hand || space.current || e.button !== 0) {
                begin(e);
                return;
              }
              e.stopPropagation();
              e.preventDefault();
              onInteriorSelect({ kind: "space", id });
            }}
          />
        )}
        {selectedPlate && (
          <rect
            className="product-selected-part"
            pointerEvents="none"
            x={view.x + selectedPlate.rect.x * view.scale}
            y={
              view.y -
              (selectedPlate.rect.y + selectedPlate.rect.height) * view.scale
            }
            width={selectedPlate.rect.width * view.scale}
            height={selectedPlate.rect.height * view.scale}
          />
        )}
        {dropRegion && object && (
          <rect
            className="product-drop-region"
            pointerEvents="none"
            x={view.x + (object.position[0] + dropRegion.x) * view.scale}
            y={
              view.y -
              (object.position[1] + dropRegion.y + dropRegion.height) *
                view.scale
            }
            width={dropRegion.width * view.scale}
            height={dropRegion.height * view.scale}
          />
        )}
        {guides.x !== undefined && (
          <line
            className="studio-guide"
            x1={view.x + guides.x * view.scale}
            x2={view.x + guides.x * view.scale}
            y1={0}
            y2={size.height}
          />
        )}
        {guides.y !== undefined && (
          <line
            className="studio-guide"
            y1={view.y - guides.y * view.scale}
            y2={view.y - guides.y * view.scale}
            x1={0}
            x2={size.width}
          />
        )}
        {viewReady && object && frontEditable(object) && screenRect && (
          <g
            className={
              invalid ? "studio-selection invalid" : "studio-selection"
            }
          >
            <rect
              className="studio-selection-outline"
              x={screenRect.x}
              y={screenRect.y}
              width={screenRect.width}
              height={screenRect.height}
              pointerEvents="none"
            />
            <g className="studio-dimension-lines" pointerEvents="none">
              <path
                d={`M${screenRect.x},${screenRect.y - 12}v-35 M${screenRect.x + screenRect.width},${screenRect.y - 12}v-35 M${screenRect.x},${screenRect.y - 33}h${screenRect.width}`}
              />
              <path
                d={`M${screenRect.x + screenRect.width + 12},${screenRect.y}h35 M${screenRect.x + screenRect.width + 12},${screenRect.y + screenRect.height}h35 M${screenRect.x + screenRect.width + 33},${screenRect.y}v${screenRect.height}`}
              />
            </g>
            {(["width", "height"] as const).map((field) => {
              const x =
                field === "width"
                  ? screenRect.x + screenRect.width / 2 - 54
                  : screenRect.x + screenRect.width + 5;
              const y =
                field === "width"
                  ? screenRect.y - 50
                  : screenRect.y + screenRect.height / 2 - 18;
              return (
                <foreignObject
                  key={field}
                  x={x}
                  y={y}
                  width={dimension === field ? 150 : 108}
                  height={dimension === field ? 100 : 36}
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  {dimension === field ? (
                    <NumberField
                      key={`${object.id}-${selectedFront?.definition.id ?? "body"}-${field}`}
                      label={
                        field === "width"
                          ? selectedFront
                            ? ui("copy.4ebbaa309508")
                            : ui("copy.12754ea4f809")
                          : selectedFront
                            ? ui("copy.385f27301888")
                            : ui("copy.2f56f9917343")
                      }
                      value={
                        selectedFront
                          ? selectedFront.bounds[field]
                          : object.params[field]
                      }
                      autoFocus
                      onCommit={(n) => editDimension(field, n)}
                      onClose={() => setDimension(null)}
                    />
                  ) : (
                    <button
                      className="studio-dimension"
                      aria-label={ui(
                        selectedFront
                          ? field === "width"
                            ? "product.frontWidthEdit"
                            : "product.frontHeightEdit"
                          : field === "width"
                            ? "product.widthEdit"
                            : "product.heightEdit",
                      )}
                      onClick={() => setDimension(field)}
                    >
                      {formatMm(
                        selectedFront
                          ? selectedFront.bounds[field]
                          : object.params[field],
                      )}
                      <span>mm</span>
                      <span className="studio-edit-mark">✎</span>
                    </button>
                  )}
                </foreignObject>
              );
            })}
            {handlePoints.map(([handle, x, y]) => (
              <g
                key={handle}
                role="button"
                tabIndex={0}
                aria-label={
                  selectedFront
                    ? ui("copy.c96d8a69fbcf", { p0: t.handles[handle] })
                    : t.handles[handle]
                }
                data-front-handle={selectedFront ? handle : undefined}
                data-handle={handle}
                style={{ cursor: `${handle}-resize` }}
                onPointerDown={(e) =>
                  selectedFront
                    ? begin(e, object, "front", undefined, {
                        resolved: selectedFront,
                        handle,
                      })
                    : begin(e, object, handle)
                }
              >
                <rect
                  className="studio-handle-hit"
                  x={screenRect.x + x * screenRect.width - 15}
                  y={screenRect.y + y * screenRect.height - 15}
                  width="30"
                  height="30"
                  fill="transparent"
                />
                <rect
                  className="studio-handle"
                  x={screenRect.x + x * screenRect.width - 5}
                  y={screenRect.y + y * screenRect.height - 5}
                  width="10"
                  height="10"
                  rx="2"
                  pointerEvents="none"
                />
              </g>
            ))}
          </g>
        )}
      </svg>
      {!project.objects.length && (
        <div className="studio-empty">
          <strong>{t.empty}</strong>
          <p>{t.emptyHint}</p>
        </div>
      )}
      <div className="studio-canvas-tools" aria-label={ui("copy.f5eac70cc07f")}>
        <button
          aria-label={t.select}
          aria-pressed={!hand}
          onClick={() => setHand(false)}
        >
          ↖
        </button>
        <button
          aria-label={t.pan}
          aria-pressed={hand}
          onClick={() => setHand(true)}
        >
          ✥
        </button>
        <span />
        <button
          aria-label={t.zoomOut}
          onClick={() =>
            setView((v) =>
              zoomAt(v, { x: size.width / 2, y: size.height / 2 }, 1 / 1.2),
            )
          }
        >
          −
        </button>
        <output aria-label={ui("copy.9618af238c00")}>
          {Math.round(view.scale * 100)}%
        </output>
        <button
          aria-label={t.zoomIn}
          onClick={() =>
            setView((v) =>
              zoomAt(v, { x: size.width / 2, y: size.height / 2 }, 1.2),
            )
          }
        >
          +
        </button>
        <span />
        <button
          aria-label={t.fit}
          onClick={() =>
            setView(
              fitFront(
                projection.bounds,
                size,
                size.height < 500
                  ? { horizontal: 140, vertical: 140, bottom: 40 }
                  : undefined,
              ),
            )
          }
        >
          ⛶<span className="studio-tool-name">{ui("copy.10c79152695e")}</span>
        </button>
      </div>
      <label className="studio-snap">
        <input
          type="checkbox"
          checked={snap}
          onChange={(e) => setSnap(e.target.checked)}
        />
        {t.snap}
        <span>{ui("copy.92b755863f91")}</span>
      </label>
      <div className="studio-canvas-help">
        {moving ? ui("copy.3b8e8782a682") : ui("copy.02caf2e179ac")}
      </div>
    </div>
  );
}
