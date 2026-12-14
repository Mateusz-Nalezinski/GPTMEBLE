import type { DrawerAssembly } from "../../domain/layout";
import type { ResolvedDrawer } from "../../engine/cabinet/modules/drawers";
import { drawerSlideOptions } from "../../engine/cabinet/modules/drawers";
import type { Part } from "../../engine/parts";
import { identityFrame } from "../../hardware/math";
import { buildSheetDrawing, renderSheetSvg, type SheetMountingMark } from "../../hardware/technology/drawing";
import { useI18n } from "../i18n";
import { NumberField } from "./NumberField";
import { formatMm } from "./labels";

type SlideOption = ReturnType<typeof drawerSlideOptions>[number];

export function DrawerProperties({
  definition,
  resolved,
  parts,
  opening,
  onUpdate,
  onOpening,
  onRemove,
}: {
  definition: DrawerAssembly;
  resolved: ResolvedDrawer;
  parts: Part[];
  opening: number;
  onUpdate: (patch: Partial<Pick<DrawerAssembly, "height" | "frontHeight" | "floorY" | "wall" | "bottom" | "slide">>) => boolean;
  onOpening: (progress: number) => void;
  onRemove: () => void;
}) {
  const { t } = useI18n(),
    options = drawerSlideOptions(),
    selectedValue = definition.slide.mode === "auto"
      ? "auto"
      : `${definition.slide.manufacturer}/${definition.slide.sku}@${definition.slide.version}`;
  const setSlide = (value: string) => {
    if (value === "auto") {
      onUpdate({ slide: { mode: "auto" } });
      return;
    }
    const [identity, versionText] = value.split("@"),
      [manufacturer, ...skuParts] = identity.split("/");
    const option = options.find((item) => `${item.manufacturer}/${item.sku}@${item.version}` === value);
    const wall = option?.wallRange && (definition.wall < option.wallRange.min || definition.wall > option.wallRange.max)
      ? Math.min(option.wallRange.max, Math.max(option.wallRange.min, 18))
      : undefined;
    onUpdate({
      slide: {
        mode: "manual",
        manufacturer,
        sku: skuParts.join("/"),
        version: Number(versionText),
      },
      ...(wall === undefined ? {} : { wall }),
    });
  };
  const product = options.find((item: SlideOption) => item.sku === resolved.product.sku);
  const isBlumTipOn = resolved.product.manufacturer === "Blum" && resolved.product.sku.startsWith("560F") && resolved.product.sku.endsWith("T");
  const downloadDrawing = (part: Part) => {
    const marks: SheetMountingMark[] = resolved.mounting?.marks
      .filter((mark) => mark.partId === part.id)
      .map(({ id, hardwareId, face, uv, distanceFromFrontMm, fastenerLabel, sourceId }) => ({
        id,
        hardwareId,
        face,
        uv: [...uv] as [number, number],
        distanceFromFrontMm,
        fastenerLabel,
        sourceId,
      })) ?? [];
    const svg = renderSheetSvg(buildSheetDrawing(part, [], identityFrame, marks));
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${part.id.split("/").at(-1) ?? "drawer-part"}.svg`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="studio-module-properties" role="region" aria-label={t("drawer.title")} data-drawer-id={definition.id}>
      <div className="studio-section-heading">
        <span className="studio-eyebrow">{t("drawer.title")}</span>
        <h1>{resolved.product.sku}</h1>
        <p>{product?.label ?? resolved.product.manufacturer}</p>
      </div>
      <NumberField
        key={`${definition.id}-floor-${definition.floorY}`}
        label={t("drawer.floorY")}
        value={definition.floorY}
        onCommit={(value) => onUpdate({ floorY: value })}
      />
      <NumberField
        key={`${definition.id}-wall-${definition.wall}`}
        label={t("drawer.wall")}
        value={definition.wall}
        onCommit={(value) => onUpdate({ wall: value })}
      />
      {product?.wallRange && (
        <p className="studio-format-note">{t("drawer.wallRange")} {product.wallRange.min}–{product.wallRange.max} mm.</p>
      )}
      <div className="studio-field-grid">
        <NumberField
          key={`${definition.id}-height-${definition.height}`}
          label={t("drawer.height")}
          value={definition.height}
          onCommit={(value) => onUpdate({ height: value })}
        />
        <NumberField
          key={`${definition.id}-face-${definition.frontHeight}`}
          label={t("drawer.frontHeight")}
          value={definition.frontHeight}
          onCommit={(value) => onUpdate({ frontHeight: value })}
        />
      </div>
      <label className="studio-module-policy">
        {t("drawer.slide")}
        <select value={selectedValue} onChange={(event) => setSlide(event.target.value)}>
          <option value="auto">{t("drawer.auto")}</option>
          {options.map((item) => (
            <option key={`${item.manufacturer}/${item.sku}@${item.version}`} value={`${item.manufacturer}/${item.sku}@${item.version}`}>
              {item.label} · {item.length} mm
            </option>
          ))}
        </select>
      </label>
      <dl className="studio-module-dimensions">
        <div><dt>{t("drawer.outerWidth")}</dt><dd>{formatMm(resolved.fit.outerWidth)} mm</dd></div>
        <div><dt>{t("drawer.innerWidth")}</dt><dd>{formatMm(resolved.fit.innerWidth)} mm</dd></div>
        <div><dt>{t("drawer.slideLength")}</dt><dd>{formatMm(resolved.fit.railLength)} mm</dd></div>
      </dl>
      <fieldset className="studio-motion-control">
        <legend>{t("drawer.travel")}</legend>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          aria-label={t("drawer.travel")}
          value={opening}
          onChange={(event) => onOpening(Number(event.target.value))}
        />
        {isBlumTipOn && (
          <button type="button" className="studio-tipon-action" onClick={() => onOpening(opening >= 0.5 ? 0 : 1)}>
            {opening >= 0.5 ? t("drawer.tipOnClose") : t("drawer.tipOnAction")}
          </button>
        )}
      </fieldset>
      <section className="studio-drawer-bom" aria-label={t("drawer.bom")} data-mounting-mark-count={resolved.mounting?.marks.length ?? 0}>
        <h2>{t("drawer.bom")}</h2>
        <p><strong>{product?.packageQuantity === 1 ? `1 × ${resolved.product.manufacturer} ${resolved.product.sku} (para L/P)` : `2 strony L/P · ${resolved.product.manufacturer} ${resolved.product.sku}`}</strong></p>
        {product?.packageQuantity !== 1 && <p>{t("drawer.packageUnknown")}</p>}
        <p>{t("drawer.pair")}</p>
        {resolved.mounting ? (
          <>
            {resolved.mounting.accessories.map((item) => (
              <p key={`${item.manufacturer}/${item.sku ?? item.label}`}><strong>{item.quantity} × {item.manufacturer} {item.sku ?? item.label} (L/P)</strong> · {t(item.included ? "drawer.accessoryIncluded" : "drawer.accessorySeparate")}</p>
            ))}
            <p><strong>{resolved.mounting.marks.length} × {resolved.mounting.fastener.manufacturer && resolved.mounting.fastener.sku ? `${resolved.mounting.fastener.manufacturer} ${resolved.mounting.fastener.sku} · ` : ""}{resolved.mounting.fastener.kind === "chipboard-screw" ? "wkręt do płyty" : "wkręt"} Ø{resolved.mounting.fastener.diameterMm} × {resolved.mounting.fastener.lengthMm} mm</strong></p>
            <p>{resolved.mounting.marks.length / 2} {t("drawer.mountingMarksPerSide")}</p>
            <p className="studio-compatibility">{t(resolved.mounting.fastener.sku ? "drawer.mountingMarksWorkshop" : "drawer.mountingMarkLimit")}</p>
          </>
        ) : <p className="studio-compatibility">{t("drawer.mountingUnknown")}</p>}
      </section>
      <details className="studio-drawer-drawings">
        <summary>{t("drawer.drawings")} · {parts.length}</summary>
        <p>{resolved.mounting ? t("drawer.drawingWithMountingMarks") : t("drawer.drawingNoMounting")}</p>
        {parts.map((part) => (
          <button key={part.id} type="button" className="studio-drawer-drawing" data-drawing-part={part.id} onClick={() => downloadDrawing(part)}>
            {t(resolved.mounting?.marks.some((mark) => mark.partId === part.id) ? "drawer.downloadMountingDrawing" : "drawer.downloadDrawing")}: {part.name}
          </button>
        ))}
      </details>
      <details className="studio-more">
        <summary>{t("drawer.limitations")}</summary>
        <p>{t("drawer.visualApproximation")}</p>
        {!resolved.mounting && <p>{t("drawer.noMounting")}</p>}
        <p>{t("drawer.notProduction")}</p>
        {resolved.limitations.map((limitation) => <p key={limitation}>{limitation}</p>)}
      </details>
      <button className="studio-delete" onClick={onRemove}>{t("action.remove")}</button>
    </div>
  );
}
