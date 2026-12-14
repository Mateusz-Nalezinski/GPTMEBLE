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
  onUpdate: (patch: Partial<Pick<DrawerAssembly, "height" | "frontHeight" | "floorY" | "wall" | "bottom" | "slide">> & {
    construction?: "wooden-box@1" | "gtv-modern-box@1" | "gtv-axis-pro@1";
    modernBox?: { type: "A" | "B" | "C"; nominalLength: 250 | 300 | 350 | 400 | 450 | 500 | 550 };
    axisPro?: { type: "A" | "B" | "C" | "D"; nominalLength: 250 | 300 | 350 | 400 | 450 | 500 | 550 | 600 };
  }) => boolean;
  onOpening: (progress: number) => void;
  onRemove: () => void;
}) {
  const { t } = useI18n(),
    options = drawerSlideOptions(),
    isModernBox = "construction" in definition && definition.construction === "gtv-modern-box@1",
    isAxisPro = "construction" in definition && definition.construction === "gtv-axis-pro@1",
    isSystemBox = isModernBox || isAxisPro,
    modernBox = "modernBox" in definition && definition.modernBox
      ? definition.modernBox
      : { type: "A" as const, nominalLength: 450 as const },
    axisPro = "axisPro" in definition && definition.axisPro
      ? definition.axisPro
      : { type: "A" as const, nominalLength: 600 as const },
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
    const carcassMarks: SheetMountingMark[] = resolved.mounting?.marks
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
    const frontMarks: SheetMountingMark[] = resolved.system?.frontMarks
      .filter((mark) => mark.partId === part.id)
      .map(({ id, hardwareId, face, uv, sourceId, diameterMm, depthMm }) => ({
        id,
        hardwareId,
        face,
        uv: [...uv] as [number, number],
        fastenerLabel: `Otwór zaczepu frontu Ø${diameterMm} × ${depthMm} mm; pozioma pozycja warsztatowa`,
        sourceId,
      })) ?? [];
    const marks = [...carcassMarks, ...frontMarks];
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
      <label className="studio-module-policy">
        {t("drawer.construction")}
        <select
          value={isModernBox ? "gtv-modern-box@1" : isAxisPro ? "gtv-axis-pro@1" : "wooden-box@1"}
          onChange={(event) => onUpdate(event.target.value === "gtv-modern-box@1"
            ? { construction: "gtv-modern-box@1", modernBox: { type: "A", nominalLength: 450 } }
            : event.target.value === "gtv-axis-pro@1"
              ? { construction: "gtv-axis-pro@1", axisPro: { type: "A", nominalLength: 600 } }
              : { construction: "wooden-box@1" })}
        >
          <option value="wooden-box@1">{t("drawer.woodenBox")}</option>
          <option value="gtv-modern-box@1">GTV MODERN BOX</option>
          <option value="gtv-axis-pro@1">GTV AXIS PRO</option>
        </select>
      </label>
      {isSystemBox ? (
        <div className="studio-field-grid">
          <label className="studio-module-policy">
            {isAxisPro ? t("drawer.axisProVariant") : t("drawer.systemHeight")}
            <select
              value={isAxisPro ? axisPro.type : modernBox.type}
    onChange={(event) => {
                if (isAxisPro) {
                  const type = event.target.value as "A" | "B" | "C" | "D";
                  const frontHeight = (type === "C" || type === "D") && definition.frontHeight < 191
                    ? 192
                    : definition.frontHeight;
                  onUpdate({
                    axisPro: { type, nominalLength: axisPro.nominalLength as 250 | 300 | 350 | 400 | 450 | 500 | 550 | 600 },
                    ...(frontHeight === definition.frontHeight ? {} : { frontHeight }),
                  });
                } else {
                  const type = event.target.value as "A" | "B" | "C";
                  const nominalLength = (type === "B" && modernBox.nominalLength < 300 ? 300 : modernBox.nominalLength) as 250 | 300 | 350 | 400 | 450 | 500 | 550;
                  onUpdate({ modernBox: { type, nominalLength } });
                }
              }}
            >
              {isAxisPro ? (
                <>
                  <option value="A">A · 86 mm</option>
                  <option value="B">B · 120 mm</option>
                  <option value="C">C · 168 mm</option>
                  <option value="D">D · 200 mm</option>
                </>
              ) : (
                <>
                  <option value="A">A · 83 mm</option>
                  <option value="B">B · 146 mm</option>
                  <option value="C">C · 210 mm</option>
                </>
              )}
            </select>
          </label>
          <label className="studio-module-policy">
            {t("drawer.nominalLength")}
            <select
              value={isAxisPro ? axisPro.nominalLength : modernBox.nominalLength}
              onChange={(event) => isAxisPro
                ? onUpdate({ axisPro: { ...axisPro, nominalLength: Number(event.target.value) as 250 | 300 | 350 | 400 | 450 | 500 | 550 | 600 } })
                : onUpdate({ modernBox: { ...modernBox, nominalLength: Number(event.target.value) as 250 | 300 | 350 | 400 | 450 | 500 | 550 } })}
            >
              {(isAxisPro ? [250, 300, 350, 400, 450, 500, 550, 600] : [250, 300, 350, 400, 450, 500, 550])
                .filter((length) => isAxisPro || modernBox.type !== "B" || length >= 300)
                .map((length) => <option key={length} value={length}>{length} mm</option>)}
            </select>
          </label>
        </div>
      ) : (
        <>
          <NumberField
            key={`${definition.id}-wall-${definition.wall}`}
            label={t("drawer.wall")}
            value={definition.wall}
            onCommit={(value) => onUpdate({ wall: value })}
          />
          {product?.wallRange && (
            <p className="studio-format-note">{t("drawer.wallRange")} {product.wallRange.min}–{product.wallRange.max} mm.</p>
          )}
        </>
      )}
      <div className="studio-field-grid">
        {!isSystemBox && <NumberField
            key={`${definition.id}-height-${definition.height}`}
            label={t("drawer.height")}
            value={definition.height}
            onCommit={(value) => onUpdate({ height: value })}
          />}
        <NumberField
          key={`${definition.id}-face-${definition.frontHeight}`}
          label={t("drawer.frontHeight")}
          value={definition.frontHeight}
          onCommit={(value) => onUpdate({ frontHeight: value })}
        />
      </div>
      {!isSystemBox && <label className="studio-module-policy">
        {t("drawer.slide")}
        <select value={selectedValue} onChange={(event) => setSlide(event.target.value)}>
          <option value="auto">{t("drawer.auto")}</option>
          {options.map((item) => (
            <option key={`${item.manufacturer}/${item.sku}@${item.version}`} value={`${item.manufacturer}/${item.sku}@${item.version}`}>
              {item.label} · {item.length} mm
            </option>
          ))}
        </select>
      </label>}
      <dl className="studio-module-dimensions">
        <div><dt>{t("drawer.outerWidth")}</dt><dd>{formatMm(resolved.fit.outerWidth)} mm</dd></div>
        <div><dt>{t("drawer.innerWidth")}</dt><dd>{formatMm(resolved.fit.innerWidth)} mm</dd></div>
        <div><dt>{t("drawer.slideLength")}</dt><dd>{formatMm(resolved.system?.nominalLength ?? resolved.fit.railLength)} mm</dd></div>
      </dl>
      {resolved.system && "minimumDepth" in resolved.fit && (
        <p className="studio-format-note">{t("drawer.systemFit")} {formatMm(resolved.fit.minimumDepth)} × {formatMm(resolved.fit.minimumOpening)} mm.</p>
      )}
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
      <section className="studio-drawer-bom" aria-label={t("drawer.bom")} data-mounting-mark-count={resolved.mounting?.marks.length ?? 0} data-front-mark-count={resolved.system?.frontMarks.length ?? 0}>
        <h2>{t("drawer.bom")}</h2>
        {resolved.system ? (
          <>
            <p><strong>1 × GTV {resolved.system.kitSku} · kompletny zestaw L/P</strong></p>
            {resolved.system.family === "GTV AXIS PRO" && (
              <p>{resolved.system.includedFastenersA} × wkręt A + {resolved.system.includedFastenersB} × wkręt B · {t("drawer.kitScrewLimit")}</p>
            )}
            <p>{resolved.mounting?.marks.length ?? 0} × MATRIX GP3516SBO Ø3,5 × 16 mm · {t("drawer.workshopChoice")}</p>
            <p>{resolved.system.frontMarks.length} × Ø2 × 12 mm · {t("drawer.systemFrontMarks")}</p>
          </>
        ) : (
          <>
            <p><strong>{product?.packageQuantity === 1 ? `1 × ${resolved.product.manufacturer} ${resolved.product.sku} (para L/P)` : `2 strony L/P · ${resolved.product.manufacturer} ${resolved.product.sku}`}</strong></p>
            {product?.packageQuantity !== 1 && <p>{t("drawer.packageUnknown")}</p>}
            <p>{t("drawer.pair")}</p>
          </>
        )}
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
          (() => {
            const hasMounting = resolved.mounting?.marks.some((mark) => mark.partId === part.id) ||
              resolved.system?.frontMarks.some((mark) => mark.partId === part.id);
            return <button key={part.id} type="button" className="studio-drawer-drawing" data-drawing-part={part.id} onClick={() => downloadDrawing(part)}>
              {t(hasMounting ? "drawer.downloadMountingDrawing" : "drawer.downloadDrawing")}: {part.name}
            </button>;
          })()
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
