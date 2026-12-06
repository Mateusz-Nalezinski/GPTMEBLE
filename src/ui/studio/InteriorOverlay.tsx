import type { PointerEvent } from "react";
import type {
  ResolvedCabinetLayout,
  ResolvedInteriorModule,
} from "../../domain/layout";
import type { View } from "../../interaction/carcass";
import { formatMm } from "./labels";

export type InteriorSelection = { kind: "space" | "module"; id: string } | null;
export function InteriorOverlay({
  workspace,
  view,
  selection,
  onSelect,
  onModuleDown,
  onSpaceDown,
  origin,
}: {
  workspace: ResolvedCabinetLayout;
  view: View;
  origin: readonly [number, number, number];
  selection: InteriorSelection;
  onSelect: (selection: InteriorSelection) => void;
  onModuleDown: (event: PointerEvent, module: ResolvedInteriorModule) => void;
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
            aria-label={`Przestrzeń ${i + 1}: ${formatMm(s.width)} na ${formatMm(s.height)} mm`}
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
            {w > 100 && h > 70 && (
              <g pointerEvents="none" className="studio-space-label">
                <text x={x + w / 2} y={y + h / 2 - 5} textAnchor="middle">
                  {selected ? "Wybrana przestrzeń" : "Wybierz przestrzeń"}
                </text>
                <text x={x + w / 2} y={y + h / 2 + 16} textAnchor="middle">
                  {formatMm(s.width)} × {formatMm(s.height)} mm
                </text>
              </g>
            )}
          </g>
        );
      })}
      {workspace.modules.map((m, i) => {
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
            aria-label={`${shelf ? "Półka" : "Przegroda"} ${i + 1}`}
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
    </g>
  );
}
