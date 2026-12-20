import type { PointerEvent, ReactNode } from "react";
import { useI18n } from "../i18n";
import {
  actionsFor,
  type ContextAction,
  type ContextKind,
} from "./context-registry";
import { TileGraphic } from "./TileGraphic";

export function ContextPanel({
  kind,
  detail,
  name,
  unavailable,
  onAction,
  onBack,
  onTileDown,
  quick,
  blocked = {},
  children,
}: {
  kind: ContextKind;
  detail: string | null;
  name?: string;
  unavailable: string;
  onAction: (id: string, nonPointer?: boolean) => void;
  onBack: () => void;
  onTileDown: (
    e: PointerEvent<HTMLButtonElement>,
    action: ContextAction,
  ) => void;
  quick?: ReactNode;
  children: ReactNode;
  blocked?: Readonly<Record<string, string>>;
}) {
  const { t } = useI18n();
  const action = actionsFor(kind).find((a) => a.id === detail);
  return (
    <div
      className="product-context"
      data-context={kind}
      data-context-page={detail ?? "tiles"}
    >
      <div className="product-context-heading">
        {detail && (
          <button className="product-back" onClick={onBack}>
            ‹ {t("action.back")}
          </button>
        )}
        <span className="studio-eyebrow">
          {t("app.project")}
          {name ? ` · ${name}` : ""}
        </span>
        <h1>
          {detail
            ? action
              ? t(action.titleKey)
              : detail === "settings"
                ? t("panel.settings")
                : detail === "doors"
                  ? t("panel.frontVariants")
                  : t("panel.advanced")
            : t(`context.${kind}`)}
        </h1>
        <p>
          {t(
            kind === "space"
              ? "context.spaceHint"
              : kind === "project"
                ? "context.hint"
                : "context.elementHint",
          )}
        </p>
      </div>
      {!detail && (
        <>
          <div className="product-tile-grid" aria-label={t("action.edit")}>
            {actionsFor(kind).map((a) => (
              <button
                key={a.id}
                className="product-tile"
                data-action={a.id}
                aria-label={
                  a.id === "shelf"
                    ? t("product.addShelf")
                    : a.id === "partition"
                      ? t("product.addPartition")
                      : undefined
                }
                disabled={Boolean(
                  blocked[a.id] || (a.requiresInterior && unavailable),
                )}
                title={
                  blocked[a.id]
                    ? blocked[a.id]
                    : a.requiresInterior && unavailable
                      ? unavailable
                      : t(a.descriptionKey)
                }
                onPointerDown={(e) => onTileDown(e, a)}
                onClick={(event) => onAction(a.id, event.detail === 0)}
              >
                <TileGraphic kind={a.graphic} />
                <span>{t(a.titleKey)}</span>
              </button>
            ))}
          </div>
          {quick}
          {!quick && (
            <p className="product-context-hint">
              {t(kind === "space" ? "context.dragHint" : "context.hint")}
            </p>
          )}
        </>
      )}
      {unavailable && (
        <p className="studio-compatibility" role="status">
          {unavailable}
        </p>
      )}
      {Object.values(blocked)
        .filter((v, i, a) => a.indexOf(v) === i)
        .map((reason) => (
          <p key={reason} className="studio-compatibility">
            {reason}
          </p>
        ))}
      {["front", "shelf", "partition"].includes(kind) && (
        <p className="studio-format-note">{t("copy.f49d68fd9634")}</p>
      )}
      {detail && (
        <div
          className="product-context-content"
          key={`${kind}/${name}/${detail}`}
        >
          {children}
        </div>
      )}
    </div>
  );
}
