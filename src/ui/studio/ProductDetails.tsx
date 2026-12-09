import { frontVariants, type FrontVariant } from "./context-registry";
import { generateParts } from "../../engine";
import { technicalText } from "../i18n/technology";
import { translate as ui } from "../i18n";
import { useState } from "react";
import type { CabinetLayout, ResolvedCabinetLayout } from "../../domain/layout";
import type { FurnitureObject, Material, Project } from "../../domain/schema";
import type { Part } from "../../engine/parts";
import { registry } from "../../library";
import { loadPresets } from "../../api/storage";
import { NumberField } from "./NumberField";
import { TileGraphic } from "./TileGraphic";
import type { InteriorSelection } from "./InteriorOverlay";
import { useI18n, formatLength } from "../i18n";
export function CoveragePicker({
  workspace,
  selection,
  onSelect,
  onAdd,
  onAddVariant,
}: {
  workspace?: ResolvedCabinetLayout;
  selection: InteriorSelection;
  onSelect: (s: InteriorSelection) => void;
  onAdd: (target: string | string[], kind: "single" | "double") => void;
  onAddVariant: (target: string | string[], variant: FrontVariant) => void;
}) {
  const { t, formatNumber } = useI18n();
  const [picked, setPicked] = useState<string[]>([]);
  const ids = picked.filter((id) => workspace?.spaces.some((s) => s.id === id));
  const target = ids.length
    ? ids
    : selection?.kind === "space"
      ? [selection.id]
      : [];
  return (
    <div className="product-front-variants">
      <div className="product-tile-grid">
        {(["single", "double"] as const).map((kind) => (
          <button
            key={kind}
            className="product-tile"
            disabled={!target.length}
            data-action={`door-${kind}`}
            data-front-variant={kind === "single" ? "left" : "double"}
            aria-label={
              kind === "single"
                ? ui("copy.7a1aa0e87b84")
                : ui("copy.87db3284e310")
            }
            onClick={() => onAdd(target, kind)}
          >
            <TileGraphic kind="door" />
            <span>
              {kind === "single"
                ? ui("copy.ea101b2fbc49")
                : ui("copy.9775db2c8f8c")}
            </span>
          </button>
        ))}
      </div>
      <div className="product-tile-grid">
        {frontVariants
          .filter((v) => v !== "left" && v !== "double")
          .map((variant) => (
            <button
              key={variant}
              className="product-tile"
              data-front-variant={variant}
              disabled={!target.length}
              onClick={() => onAddVariant(target, variant)}
            >
              <svg viewBox="0 0 64 64" aria-hidden="true">
                <rect
                  x="12"
                  y="8"
                  width="40"
                  height="48"
                  rx="2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                {variant === "fold-up" ? (
                  <>
                    <path
                      d="M12 32H52M24 24L32 16L40 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </>
                ) : (
                  <path
                    d={
                      variant === "right"
                        ? "M52 8L12 32L52 56"
                        : variant === "fixed"
                          ? "M20 20L44 44M44 20L20 44"
                          : "M24 24L32 16L40 24M32 16V46"
                    }
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                )}
              </svg>
              <span>{t(`front.variant.${variant}`)}</span>
            </button>
          ))}
      </div>
      <label className="studio-space-picker">
        {ui("copy.e6eb63228bc2")}
        <select
          aria-label={ui("copy.c2214f4ae46c")}
          value={selection?.kind === "space" ? selection.id : ""}
          onChange={(e) => onSelect({ kind: "space", id: e.target.value })}
        >
          <option value="" disabled>
            {ui("copy.17c34595d5d0")}
          </option>
          {workspace?.spaces.map((s, i) => (
            <option key={s.id} value={s.id}>
              {t("panel.space", { number: i + 1 })} · {formatNumber(s.width)} ×{" "}
              {formatNumber(s.height)} mm
            </option>
          ))}
        </select>
      </label>
      <details className="studio-more studio-front-coverage">
        <summary>
          {t("panel.coverage")} ({ids.length})
        </summary>
        {workspace?.spaces.map((s, i) => (
          <label key={s.id}>
            <input
              type="checkbox"
              aria-label={ui("copy.59c228af45fd", { p0: i + 1 })}
              checked={ids.includes(s.id)}
              onChange={(e) =>
                setPicked(
                  e.target.checked
                    ? [...ids, s.id]
                    : ids.filter((id) => id !== s.id),
                )
              }
            />
            {t("panel.space", { number: i + 1 })} · {formatNumber(s.width)} ×{" "}
            {formatNumber(s.height)} mm
          </label>
        ))}
        <button onClick={() => setPicked([])}>{ui("copy.d3d45014414e")}</button>
      </details>
      <button
        disabled={Boolean(workspace?.fronts.length)}
        onClick={() => onAdd("root", "double")}
      >
        {ui("copy.6428a1269785")}
      </button>
    </div>
  );
}
export function SelectionPicker({
  project,
  workspace,
  onChoose,
}: {
  project: Project;
  workspace?: ResolvedCabinetLayout;
  onChoose: (v: string) => void;
}) {
  const { t } = useI18n();
  return (
    <label className="product-selection-picker">
      {t("panel.selection")}
      <select
        aria-label={t("panel.selection")}
        value=""
        onChange={(e) => onChoose(e.target.value)}
      >
        <option value="" disabled>
          {t("panel.selection")}
        </option>
        <option value="project:">{t("panel.background")}</option>
        {project.objects.map((o, i) => (
          <option key={o.id} value={`object:${o.id}`}>
            {t("panel.element", { number: i + 1 })}
          </option>
        ))}
        {workspace &&
          generateParts(project)
            .filter(
              (p) =>
                p.objectId === workspace.layout.cabinetId &&
                !workspace.modules.some((m) => m.partId === p.id) &&
                !workspace.fronts.some((f) =>
                  f.panels.some((panel) => panel.id === p.id),
                ),
            )
            .map((p) => (
              <option key={p.id} value={`part:${p.id}`}>
                {technicalText(p.name)}
              </option>
            ))}
        {workspace?.spaces.map((s, i) => (
          <option key={s.id} value={`space:${s.id}`}>
            {t("panel.space", { number: i + 1 })}
          </option>
        ))}
        {workspace?.modules.map((m, i) => (
          <option key={m.partId} value={`module:${m.definition.id}`}>
            {t(`context.${m.definition.kind}`)} {i + 1}
          </option>
        ))}
        {workspace?.fronts.map((f, i) => (
          <option key={f.definition.id} value={`front:${f.definition.id}`}>
            {t("context.front")} {i + 1}
          </option>
        ))}
      </select>
    </label>
  );
}
export function PresetPicker({
  onAdd,
}: {
  onAdd: (p: Record<string, unknown>) => void;
}) {
  const { t } = useI18n();
  const [presets] = useState(() => {
    try {
      return loadPresets(localStorage).filter(
        (p) => p.type === "cabinet.basic",
      );
    } catch {
      return [];
    }
  });
  return (
    <div>
      <p>{t("panel.readyPresets")}</p>
      <div className="product-tile-grid">
        <button
          className="product-tile"
          onClick={() =>
            onAdd(structuredClone(registry["cabinet.basic"].defaults))
          }
        >
          <TileGraphic kind="cabinet" />
          <span>{t("panel.basicPreset")}</span>
        </button>
        {presets.map((p) => (
          <button
            key={p.id}
            className="product-tile"
            onClick={() => onAdd(p.params)}
          >
            <TileGraphic kind="cabinet" />
            <span>{p.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
export function PartProperties({
  part,
  object,
  materials,
  page,
  onUpdate,
}: {
  part?: Part;
  object: FurnitureObject | null;
  materials: Material[];
  page: string | null;
  onUpdate: (key: string, value: number | string) => boolean;
}) {
  const { t, formatNumber } = useI18n();
  if (!object) return null;
  if (page === "material") {
    const key =
      object.type === "panel.rect"
        ? "materialId"
        : part?.role === "back"
          ? "backMaterialId"
          : "materialId";
    return (
      <>
        <p>{t("panel.ownerMaterial")}</p>
        <label>
          {t("action.material")}
          <select
            aria-label={t("action.material")}
            value={object.params[key as keyof typeof object.params]}
            onChange={(e) => onUpdate(key, e.target.value)}
          >
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
      </>
    );
  }
  if (object.type === "panel.rect")
    return (
      <div className="studio-field-grid">
        {(["width", "height", "thickness"] as const).map((key) => (
          <NumberField
            key={`${object.id}-${key}-${object.params[key]}`}
            label={
              key === "width"
                ? ui("copy.8e15e9e06eb7")
                : key === "height"
                  ? ui("copy.a90645be2af3")
                  : ui("copy.6c2c0af259a5")
            }
            value={object.params[key]}
            onCommit={(v) => onUpdate(key, v)}
          />
        ))}
      </div>
    );
  return (
    <>
      <p>{t("panel.derived")}</p>
      <dl className="studio-module-dimensions">
        {part && (
          <>
            <div>
              <dt>{t("action.dimensions")}</dt>
              <dd>
                {formatNumber(part.width)} × {formatNumber(part.height)} ×{" "}
                {formatLength(part.thickness)}
              </dd>
            </div>
            <div>
              <dt>{t("action.material")}</dt>
              <dd>{materials.find((m) => m.id === part.materialId)?.name}</dd>
            </div>
          </>
        )}
      </dl>
    </>
  );
}
export type MountedLayout = Exclude<
  CabinetLayout,
  {
    layoutVersion: 1;
  }
>;
