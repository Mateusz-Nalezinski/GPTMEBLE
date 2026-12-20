import { translate as ui } from "../i18n";
import type { PointerEvent } from "react";
import type {
  ResolvedCabinetLayout,
  ResolvedInteriorModule,
} from "../../domain/layout";
import type { View } from "../../interaction/carcass";
import { formatMm } from "./labels";
export type InteriorSelection = {
  kind: "space" | "module" | "front" | "drawer" | "part";
  id: string;
} | null;
export function InteriorOverlay({
  workspace,
  view,
  selection,
  onSelect,
  onModuleDown,
  onSpaceDown,
  origin,
  frontLayer = false,
  materials,
  onFrontDown,
}: {
  workspace: ResolvedCabinetLayout;
  frontLayer?: boolean;
  materials?: {
    id: string;
    color: string;
  }[];
  view: View;
  origin: readonly [number, number, number];
  selection: InteriorSelection;
  onSelect: (selection: InteriorSelection) => void;
  onModuleDown: (event: PointerEvent, module: ResolvedInteriorModule) => void;
  onFrontDown?: (
    event: PointerEvent,
    front: ResolvedCabinetLayout["fronts"][number],
  ) => void;
  onSpaceDown: (event: PointerEvent, id: string) => void;
}) {
  return (
    <g className="studio-interior">
      {workspace.spaces.map((s, i) => {
        const selected = selection?.kind === "space" && selection.id === s.id;
        const x = view.x + (origin[0] + s.x) * view.scale,
          y = view.y - (origin[1] + s.y + s.height) * view.scale;
        const w = s.width * view.scale,
          h = s.height * view.scale;
        return (
          <g
            key={s.id}
            role="button"
            tabIndex={0}
            data-space-id={s.id}
            aria-label={ui("copy.5cc284d69d48", {
              p0: i + 1,
              p1: formatMm(s.width),
              p2: formatMm(s.height),
            })}
            aria-pressed={selected}
            onFocus={() => onSelect({ kind: "space", id: s.id })}
            onPointerDown={(e) => onSpaceDown(e, s.id)}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                onSelect({ kind: "space", id: s.id });
              }
            }}
          >
            <rect
              x={x + 2}
              y={y + 2}
              width={Math.max(0, w - 4)}
              height={Math.max(0, h - 4)}
              rx={2}
              className={selected ? "studio-space is-selected" : "studio-space"}
            />
            {w > 100 && h > 70 && !frontLayer && (
              <g pointerEvents="none" className="studio-space-label">
                <text x={x + w / 2} y={y + h / 2 - 5} textAnchor="middle">
                  {selected ? ui("copy.e8ce09563688") : ui("copy.c2214f4ae46c")}
                </text>
                <text x={x + w / 2} y={y + h / 2 + 16} textAnchor="middle">
                  {formatMm(s.width)} × {formatMm(s.height)} mm
                </text>
              </g>
            )}
          </g>
        );
      })}
      {!frontLayer &&
        workspace.modules.map((m, i) => {
          const selected =
            selection?.kind === "module" && selection.id === m.definition.id;
          const shelf = m.definition.kind === "shelf";
          const x = view.x + (origin[0] + m.x) * view.scale,
            y = view.y - (origin[1] + m.y + m.height) * view.scale;
          const w = m.width * view.scale,
            h = m.height * view.scale;
          return (
            <g
              key={m.definition.id}
              role="button"
              tabIndex={0}
              data-interior-module={m.definition.id}
              aria-label={`${shelf ? ui("copy.a56929973cab") : ui("copy.19d20e12b29a")} ${i + 1}`}
              aria-pressed={selected}
              style={{ cursor: shelf ? "ns-resize" : "ew-resize" }}
              onFocus={() => onSelect({ kind: "module", id: m.definition.id })}
              onPointerDown={(e) => onModuleDown(e, m)}
              onClick={(e) => e.stopPropagation()}
            >
              <rect
                x={shelf ? x : x + w / 2 - 14}
                y={shelf ? y + h / 2 - 14 : y}
                width={shelf ? w : 28}
                height={shelf ? 28 : h}
                fill="transparent"
              />
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                className={
                  selected
                    ? "studio-module-outline is-selected"
                    : "studio-module-outline"
                }
                pointerEvents="none"
              />
            </g>
          );
        })}
      {!frontLayer && workspace.drawers.map((drawer, i) => {
        const selected = selection?.kind === "drawer" && selection.id === drawer.definition.id;
        const x = view.x + (origin[0] + drawer.x) * view.scale,
          y = view.y - (origin[1] + drawer.y + drawer.height) * view.scale,
          w = drawer.width * view.scale,
          h = drawer.height * view.scale;
        return (
          <g
            key={drawer.definition.id}
            role="button"
            tabIndex={0}
            data-drawer-id={drawer.definition.id}
            aria-label={`${ui("drawer.title")} ${i + 1}`}
            aria-pressed={selected}
            onFocus={() => onSelect({ kind: "drawer", id: drawer.definition.id })}
            onPointerDown={(event) => {
              event.stopPropagation();
              event.preventDefault();
              onSelect({ kind: "drawer", id: drawer.definition.id });
            }}
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                event.stopPropagation();
                onSelect({ kind: "drawer", id: drawer.definition.id });
              }
            }}
          >
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              fill={materials?.find((material) => material.id === drawer.materialId)?.color ?? "#e5d9c4"}
              stroke={selected ? "#1d4ed8" : "#64748b"}
              strokeWidth={selected ? 2.5 : 1}
            />
            {w > 65 && h > 45 && (
              <g pointerEvents="none" className="studio-front-label">
                <rect x={x + w * 0.4} y={y + h * 0.45} width={w * 0.2} height={3} rx={1.5} fill="#697c91" stroke="none" />
                <text x={x + w / 2} y={y + h - 10} textAnchor="middle">{ui("drawer.title")} {i + 1}</text>
              </g>
            )}
          </g>
        );
      })}
      {frontLayer &&
        workspace.fronts.flatMap((f, index) =>
          f.panels.map((p) => {
            const x = view.x + (origin[0] + p.x) * view.scale;
            const y = view.y - (origin[1] + p.y + p.height) * view.scale;
            const w = p.width * view.scale,
              h = p.height * view.scale;
            const selected =
              selection?.kind === "front" && selection.id === f.definition.id;
            const select = () =>
              onSelect({ kind: "front", id: f.definition.id });
            return (
              <g
                key={p.id}
                data-front-id={f.definition.id}
                data-front-part={p.id}
                role="button"
                tabIndex={0}
                aria-label={ui("copy.1b0f819664ce", {
                  p0: index + 1,
                  p1:
                    p.hand === "up"
                      ? ui("copy.f6fd5c36057d")
                      : p.hand === "down"
                        ? ui("copy.8376dbd39ade")
                        : p.hand === "left"
                          ? ui("copy.94ca71c985bf")
                          : ui("copy.b7a7323b2795"),
                })}
                aria-pressed={selected}
                onFocus={select}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  if (onFrontDown) onFrontDown(e, f);
                  else select();
                }}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.stopPropagation();
                    select();
                  }
                }}
              >
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  fill={
                    materials?.find((m) => m.id === p.materialId)?.color ??
                    "#e5d9c4"
                  }
                  stroke={selected ? "#1d4ed8" : "#64748b"}
                  strokeWidth={selected ? 2.5 : 1}
                />
                {w > 65 && h > 65 && (
                  <g pointerEvents="none" className="studio-front-label">
                    <path
                      d={
                        p.hand === "up"
                          ? `M${x},${y} L${x + w / 2},${y + h} L${x + w},${y}`
                          : p.hand === "down"
                            ? `M${x},${y + h} L${x + w / 2},${y} L${x + w},${y + h}`
                            : p.hand === "left"
                              ? `M${x},${y} L${x + w},${y + h / 2} L${x},${y + h}`
                              : `M${x + w},${y} L${x},${y + h / 2} L${x + w},${y + h}`
                      }
                      fill="none"
                      stroke="#64748b"
                      strokeDasharray="5 5"
                    />
                    <text x={x + w / 2} y={y + h / 2 - 12} textAnchor="middle">
                      {formatMm(p.width)} × {formatMm(p.height)}
                    </text>
                  </g>
                )}
              </g>
            );
          }),
        )}
    </g>
  );
}
