import { useState } from "react";
import {
  fittingBoxLengths,
  boxOpening,
  boxVariants,
  type BoxConstruction,
} from "../../engine/cabinet/modules/system-drawers";
import type { DrawerAssembly, DrawerAssemblyV5 } from "../../domain/layout";
import {
  buildDrawerSheetDrawing,
  tandem560fDrawingSource,
} from "../../engine/cabinet/modules/drawer-drawings";
import type { ResolvedDrawer } from "../../engine/cabinet/modules/drawers";
import { drawerSlideOptions, isBlumTandemTipOn } from "../../engine/cabinet/modules/drawers";
import type { Part } from "../../engine/parts";
import { renderSheetSvg } from "../../hardware/technology/drawing";
import { useI18n } from "../i18n";
import { NumberField } from "./NumberField";
import { formatMm } from "./labels";

type SlideOption = ReturnType<typeof drawerSlideOptions>[number];

export function DrawerProperties({
  quick = false,
  definition,
  bodyDepth,
  openingWidth,
  siblings,
  resolved,
  parts,
  opening,
  onUpdate,
  onOpening,
  onRemove,
}: {
  quick?: boolean;
  bodyDepth: number;
  openingWidth: number;
  siblings: readonly ResolvedDrawer[];
  definition: DrawerAssembly;
  resolved: ResolvedDrawer;
  parts: Part[];
  opening: number;
  onUpdate: (patch: Partial<Omit<DrawerAssemblyV5, "id">>) => boolean;
  onOpening: (progress: number) => void;
  onRemove: () => void;
}) {
  const { t } = useI18n();
  const family = "construction" in definition ? definition.construction : "wooden-box@1";
  const system = resolved.system;
  const isSystemBox = !!system;
  const box = family === "wooden-box@1" ? undefined : family;
  const lengths = (kind: BoxConstruction, type: string) =>
    fittingBoxLengths(kind, type, openingWidth, bodyDepth);
  const automatic = "autoLength" in definition && definition.autoLength === true;
  const selectBox = (
    kind: BoxConstruction,
    type: string,
    requested: number,
    push = false,
    autoLength = (quick && kind !== box) || automatic,
  ) => {
    const available = lengths(kind, type);
    const nominalLength = autoLength
      ? available.at(-1)
      : available.includes(requested)
        ? requested
        : (available.at(-1) ??
          (kind === "gtv-modern-box@1" && bodyDepth >= requested + 5 ? requested : undefined));
    if (!nominalLength) return;
    const field = (
      {
        "gtv-modern-box@1": "modernBox",
        "gtv-axis-pro@1": "axisPro",
        "blum-legrabox@1": "legrabox",
        "blum-tandembox@1": "tandembox",
      } as const
    )[kind];
    const frontHeight = Math.max(definition.frontHeight, Math.ceil(boxOpening(kind, type, push)));
    onUpdate({
      construction: kind,
      autoLength,
      [field]: { type, nominalLength },
      frontHeight,
      pushToOpen: push,
      frontSetback: 0,
    });
  };
  const labels = {
    "gtv-modern-box@1": t("drawer.systemHeight"),
    "gtv-axis-pro@1": t("drawer.axisProVariant"),
    "blum-legrabox@1": t("drawer.legraboxVariant"),
    "blum-tandembox@1": t("drawer.tandemboxVariant"),
  };
  const families = [
    ["gtv-modern-box@1", "GTV MODERN BOX", "A", 450],
    ["gtv-axis-pro@1", "GTV AXIS PRO", "A", 600],
    ["blum-legrabox@1", "Blum LEGRABOX", "M", 450],
    ["blum-tandembox@1", "Blum TANDEMBOX", "M", 450],
  ] as const;
  const options = drawerSlideOptions(),
    selectedValue =
      definition.slide.mode === "auto"
        ? "auto"
        : `${definition.slide.manufacturer}/${definition.slide.sku}@${definition.slide.version}`;
  const cabinetSide = resolved.x - resolved.fit.clearance;
  const cabinetWidth = openingWidth + 2 * cabinetSide;
  const softLengths = options.filter(
    (p) =>
      p.sku.startsWith("PB-2IN1-") &&
      p.length + 5 <= bodyDepth &&
      cabinetSide > 16 &&
      cabinetSide <= 19 &&
      cabinetWidth >= 520 &&
      cabinetWidth <= 1000,
  );
  const selectSoftMove = () =>
    onUpdate({
      construction: "wooden-box@1",
      woodenProfile: "open-rear@1",
      runnerFamily: "gtv-soft-move@1",
      pushToOpen: false,
      wall: Math.max(16, Math.min(19, definition.wall)),
      frontSetback: 0,
      slide: { mode: "auto" },
    });
  const setSlide = (value: string) => {
    if (value === "auto") {
      onUpdate({ slide: { mode: "auto" }, pushToOpen: false });
      return;
    }
    const [identity, versionText] = value.split("@"),
      [manufacturer, ...skuParts] = identity.split("/");
    const option = options.find((item) => `${item.manufacturer}/${item.sku}@${item.version}` === value);
    const wall =
      option?.wallRange && (definition.wall < option.wallRange.min || definition.wall > option.wallRange.max)
        ? Math.min(option.wallRange.max, Math.max(option.wallRange.min, 18))
        : undefined;
    onUpdate({
      construction: "wooden-box@1",
      woodenProfile: "open-rear@1",
      pushToOpen: false,
      frontSetback: 0,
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
  const hasPush = isBlumTandemTipOn(resolved.product) || system?.push || !!resolved.softMove;
  const tandemDrawing = tandem560fDrawingSource(resolved.product);
  const [previewId, setPreviewId] = useState("");
  const [zoom, setZoom] = useState(false);
  const labelFor = (p: Part) => {
    switch (p.role) {
      case "drawer-side-left":
        return t("drawer.leftPanel");
      case "drawer-side-right":
        return t("drawer.rightPanel");
      case "drawer-box-front":
        return t("drawer.innerPanel");
      case "drawer-back":
        return t("drawer.rearPanel");
      case "drawer-bottom":
        return t("drawer.basePanel");
      default:
        return p.name;
    }
  };
  const preview = parts.find((p) => p.id === previewId);
  const renderPart = (part: Part) =>
    renderSheetSvg(
      { ...buildDrawerSheetDrawing(resolved, part, siblings), name: labelFor(part) },
      { callouts: true },
    );
  const downloadDrawing = (part: Part) => {
    const svg = renderPart(part);
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = part.id.replaceAll("/", "-") + ".svg";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const familySelect = (
    <label className="studio-module-policy">
      {t("drawer.construction")}
      <select
        value={resolved.softMove ? "gtv-soft-move" : family}
        onChange={(event) => {
          const choice = families.find((row) => row[0] === event.target.value);
          const soft = softLengths.at(-1);
          if (event.target.value === "gtv-soft-move" && soft) selectSoftMove();
          else if (choice) selectBox(choice[0], choice[2], choice[3]);
          else
            onUpdate({ construction: "wooden-box@1", woodenProfile: "open-rear@1", slide: { mode: "auto" } });
        }}
      >
        <option value="wooden-box@1">{t("drawer.woodenBox")}</option>
        <option value="gtv-soft-move" disabled={!softLengths.length}>
          GTV Soft Move 2-in-1{softLengths.length ? "" : " · " + t("drawer.noFit")}
        </option>
        {families.map(([kind, name, type]) => {
          const fits = lengths(kind, type).length > 0;
          return (
            <option
              key={kind}
              value={kind}
              disabled={!fits && (quick || !(kind === "gtv-modern-box@1" && bodyDepth >= 455))}
            >
              {name}
              {fits ? "" : " · " + t("drawer.noFit")}
            </option>
          );
        })}
      </select>
    </label>
  );
  const variantSelect =
    box && system ? (
      <label className="studio-module-policy">
        {labels[box]}
        <select
          value={system.type}
          onChange={(event) => selectBox(box, event.target.value, system.nominalLength, system.push)}
        >
          {boxVariants[box].map((type) => (
            <option
              key={type}
              value={type}
              disabled={
                (!automatic && !lengths(box, type).includes(system.nominalLength)) ||
                !lengths(box, type).length ||
                (system.push && box === "gtv-modern-box@1" && type === "B")
              }
            >
              {type} · {formatMm(boxOpening(box, type, system.push))} mm
            </option>
          ))}
        </select>
      </label>
    ) : null;
  const systemOpening =
    box && system && !(box === "gtv-modern-box@1" && system.type === "B") ? (
      <label className="studio-module-policy">
        {t("drawer.opening")}
        <select
          value={system.push ? "push" : "soft"}
          onChange={(e) => selectBox(box, system.type, system.nominalLength, e.target.value === "push")}
        >
          <option value="soft">{t("drawer.soft")}</option>
          <option value="push">{t("drawer.push")}</option>
        </select>
      </label>
    ) : null;
  const woodAuto = !system && !resolved.softMove && definition.slide.mode === "auto";
  const length = "nominalLength" in resolved.fit ? resolved.fit.nominalLength : resolved.fit.railLength;
  const woodOpening = woodAuto && (
    <label className="studio-module-policy">
      {t("drawer.opening")}
      <select
        value={hasPush ? "push" : "standard"}
        onChange={(event) =>
          onUpdate({
            woodenProfile: "open-rear@1",
            pushToOpen: event.target.value === "push",
            slide: { mode: "auto" },
          })
        }
      >
        <option value="standard">{t("drawer.pull")}</option>
        <option value="push">{t("drawer.push")}</option>
      </select>
    </label>
  );
  const weightControl = system && system.weight !== null && (
    <NumberField
      key={system.weight}
      unit="kg"
      label={t("drawer.mass")}
      value={system.weight}
      onCommit={(loadedWeight) => onUpdate({ loadedWeight })}
    />
  );
  if (quick)
    return (
      <section className="studio-quick-fit" aria-label={t("drawer.quick")}>
        {familySelect}
        {variantSelect}
        {systemOpening}
        {woodOpening}
        {weightControl}
        {resolved.fitIssue ? (
          <p className="studio-compatibility" role="alert">
            {resolved.fitIssue}
          </p>
        ) : (
          <div className="studio-quick-result" data-quick-runner={resolved.product.sku}>
            <strong>
              {t("drawer.quickPair")} · {formatMm(length)} mm
            </strong>
            <span>
              {system
                ? system.family + " " + system.type
                : (resolved.softMove?.family ?? product?.label ?? resolved.product.sku)}
            </span>
            <span>
              {t("drawer.frontHeight")} · {formatMm(definition.frontHeight)} mm
            </span>
            {!system && !resolved.mounting && <span>{t("drawer.mountingUnknown")}</span>}
          </div>
        )}
        {box && system && !automatic && (
          <button
            type="button"
            onClick={() => selectBox(box, system.type, system.nominalLength, system.push, true)}
          >
            {t("drawer.auto")}
          </button>
        )}
        {!system && !resolved.softMove && !woodAuto && (
          <button type="button" onClick={() => setSlide("auto")}>
            {t("drawer.auto")}
          </button>
        )}
        <small>{t("drawer.quickHint")}</small>
      </section>
    );
  return (
    <div
      className="studio-module-properties"
      role="region"
      aria-label={t("drawer.title")}
      data-drawer-id={definition.id}
    >
      <div className="studio-section-heading">
        <span className="studio-eyebrow">{t("drawer.title")}</span>
        <h1>
          {system
            ? system.family + " " + system.type
            : (resolved.softMove?.family ?? product?.label ?? resolved.product.sku)}
        </h1>
        <p>{product?.label ?? resolved.product.manufacturer}</p>
      </div>
      <NumberField
        key={`${definition.id}-floor-${definition.floorY}`}
        label={t("drawer.floorY")}
        value={definition.floorY}
        onCommit={(value) => onUpdate({ floorY: value })}
      />
      {familySelect}
      {box && system ? (
        <>
          <div className="studio-field-grid">
            {variantSelect}
            <label className="studio-module-policy">
              {t("drawer.nominalLength")}
              <select
                value={automatic ? "auto" : system.nominalLength}
                onChange={(event) =>
                  selectBox(
                    box,
                    system.type,
                    Number(event.target.value),
                    system.push,
                    event.target.value === "auto",
                  )
                }
              >
                <option value="auto">{t("drawer.auto")}</option>
                {Array.from(new Set([...lengths(box, system.type), system.nominalLength])).map((n) => (
                  <option key={n} value={n}>
                    {n} mm
                  </option>
                ))}
              </select>
            </label>
          </div>
          {systemOpening}
          {weightControl}
        </>
      ) : (
        <>
          <NumberField
            key={`${definition.id}-wall-${definition.wall}`}
            label={t("drawer.wall")}
            value={definition.wall}
            onCommit={(value) => onUpdate({ wall: value })}
          />
          {product?.wallRange && (
            <p className="studio-format-note">
              {t("drawer.wallRange")} {product.wallRange.min}–{product.wallRange.max} mm.
            </p>
          )}
        </>
      )}
      <div className="studio-field-grid">
        {!isSystemBox && (
          <NumberField
            key={`${definition.id}-height-${definition.height}`}
            label={t("drawer.height")}
            value={definition.height}
            onCommit={(value) => onUpdate({ height: value })}
          />
        )}
        <NumberField
          key={`${definition.id}-face-${definition.frontHeight}`}
          label={t("drawer.frontHeight")}
          value={definition.frontHeight}
          onCommit={(value) => onUpdate({ frontHeight: value })}
        />
      </div>
      {resolved.softMove && (
        <label className="studio-module-policy">
          {t("drawer.slideLength")}
          <select
            value={selectedValue}
            onChange={(event) =>
              event.target.value === "auto" ? selectSoftMove() : setSlide(event.target.value)
            }
          >
            <option value="auto">{t("drawer.auto")}</option>
            {softLengths.map((p) => (
              <option key={p.sku} value={"GTV/" + p.sku + "@1"}>
                {p.length} mm
              </option>
            ))}
          </select>
        </label>
      )}
      {woodOpening}
      {!isSystemBox && !resolved.softMove && (
        <label className="studio-module-policy">
          {t("drawer.slide")}
          <select value={selectedValue} onChange={(event) => setSlide(event.target.value)}>
            <option value="auto">{t("drawer.auto")}</option>
            {options
              .filter((item) => !item.sku.startsWith("PB-2IN1-"))
              .map((item) => (
                <option
                  key={`${item.manufacturer}/${item.sku}@${item.version}`}
                  value={`${item.manufacturer}/${item.sku}@${item.version}`}
                >
                  {item.label} · {item.length} mm
                </option>
              ))}
          </select>
        </label>
      )}
      <dl className="studio-module-dimensions">
        <div>
          <dt>{t("drawer.outerWidth")}</dt>
          <dd>{formatMm(resolved.fit.outerWidth)} mm</dd>
        </div>
        <div>
          <dt>{t("drawer.innerWidth")}</dt>
          <dd>{formatMm(resolved.fit.innerWidth)} mm</dd>
        </div>
        <div>
          <dt>{t("drawer.slideLength")}</dt>
          <dd>{formatMm(length)} mm</dd>
        </div>
      </dl>
      {resolved.system && "minimumDepth" in resolved.fit && (
        <p className="studio-format-note">
          {t("drawer.systemFit")} {formatMm(resolved.fit.minimumDepth)} ×{" "}
          {formatMm(resolved.fit.minimumOpening)} mm.
        </p>
      )}
      {resolved.frontClearance > 0 && (
        <p className="studio-format-note">
          {t("drawer.clearance")} {formatMm(resolved.frontClearance)} mm
        </p>
      )}
      {!resolved.fitIssue && (
        <dl className="studio-module-dimensions" aria-label={t("drawer.cut")}>
          {parts
            .filter((part) => part.role.startsWith("drawer-"))
            .map((part) => (
              <div key={part.id}>
                <dt>{part.role === "drawer-front" ? t("drawer.facePanel") : labelFor(part)}</dt>
                <dd>{[part.width, part.height, part.thickness].map(formatMm).join(" × ")} mm</dd>
              </div>
            ))}
        </dl>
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
        {hasPush && (
          <button
            type="button"
            className="studio-tipon-action"
            onClick={() => onOpening(opening >= 0.5 ? 0 : 1)}
          >
            {opening >= 0.5 ? t("drawer.tipOnClose") : t("drawer.tipOnAction")}
          </button>
        )}
      </fieldset>
      <section
        className="studio-drawer-bom"
        aria-label={t("drawer.bom")}
        data-mounting-mark-count={resolved.mounting?.marks.length ?? 0}
        data-front-mark-count={resolved.system?.frontMarks.length ?? 0}
      >
        <h2>{t("drawer.bom")}</h2>
        {resolved.fitIssue ? (
          <p role="alert" className="studio-compatibility">
            {resolved.fitIssue}
          </p>
        ) : resolved.system ? (
          <>
            {system?.family.startsWith("Blum") ? (
              <>
                <p>
                  <strong>
                    {system.family} {system.type} · {system.nominalLength} mm · {system.capacityKg} kg
                  </strong>
                </p>
                <p>
                  {system.kitSku} · {t("drawer.pair")}
                </p>
              </>
            ) : (
              <p>
                <strong>
                  1 × GTV {resolved.system.kitSku} · {t("drawer.complete")}
                </strong>
              </p>
            )}
            {resolved.system.components.map((item) => (
              <p key={item.sku}>
                {item.quantity} × {item.sku}
                {item.cutLength ? " · " + formatMm(item.cutLength) + " mm" : ""}
              </p>
            ))}
            {resolved.system.includedFastenersA && (
              <p>
                {resolved.system.includedFastenersA} × {t("drawer.screw")} A +{" "}
                {resolved.system.includedFastenersB} × {t("drawer.screw")} B · {t("drawer.kitScrewLimit")}
              </p>
            )}
            {resolved.system.frontFastener && (
              <p>
                {resolved.system.frontMarks.length} × {resolved.system.frontFastener}
              </p>
            )}
            <p>
              {t("drawer.fixPositions")}{" "}
              {resolved.system.frontMarks.length + resolved.system.galleryMarks.length} /{" "}
              {resolved.system.backMarks.length || "?"}
            </p>
          </>
        ) : (
          <>
            <p>
              <strong>
                {product?.packageQuantity === 1
                  ? `1 × ${resolved.product.manufacturer} ${resolved.product.sku} (para L/P)`
                  : `2 strony L/P · ${resolved.product.manufacturer} ${resolved.product.sku}`}
              </strong>
            </p>
            {resolved.linkage && (
              <p>
                1 × {resolved.linkage.sku} · {formatMm(resolved.linkage.cutLength)} mm
              </p>
            )}
            {resolved.softMove?.bom.slice(1).map((item) => (
              <p key={item.sku}>
                {item.quantity} × {item.sku}
              </p>
            ))}
            {product?.packageQuantity !== 1 && <p>{t("drawer.packageUnknown")}</p>}
            <p>{t("drawer.pair")}</p>
          </>
        )}
        {resolved.mounting ? (
          <>
            {resolved.mounting.accessories.map((item) => (
              <p key={`${item.manufacturer}/${item.sku ?? item.label}`}>
                <strong>
                  {item.quantity} × {item.manufacturer} {item.sku ?? item.label} (L/P)
                </strong>{" "}
                · {t(item.included ? "drawer.accessoryIncluded" : "drawer.accessorySeparate")}
              </p>
            ))}
            <p>
              <strong>
                {resolved.mounting.marks.length} ×{" "}
                {resolved.mounting.fastener.manufacturer && resolved.mounting.fastener.sku
                  ? `${resolved.mounting.fastener.manufacturer} ${resolved.mounting.fastener.sku} · `
                  : ""}
                {t("drawer.woodScrew")} Ø{resolved.mounting.fastener.diameterMm} ×{" "}
                {resolved.mounting.fastener.lengthMm} mm
              </strong>
            </p>
            <p>
              {resolved.mounting.marks.length / 2} {t("drawer.mountingMarksPerSide")}
            </p>
            <p className="studio-compatibility">
              {t(
                system || resolved.openBase
                  ? "drawer.systemMarks"
                  : resolved.mounting.fastener.sku
                    ? "drawer.mountingMarksWorkshop"
                    : "drawer.mountingMarkLimit",
              )}
            </p>
          </>
        ) : (
          !resolved.fitIssue && <p className="studio-compatibility">{t("drawer.mountingUnknown")}</p>
        )}
      </section>
      {!resolved.fitIssue && (
        <details className="studio-drawer-drawings">
          <summary>
            {t("drawer.drawings")} · {parts.length}
          </summary>
          <p>{resolved.mounting ? t("drawer.drawingWithMountingMarks") : t("drawer.drawingNoMounting")}</p>
          {tandemDrawing && (
            <p className="studio-compatibility">
              {t(resolved.openBase ? "drawer.hookDatum" : "drawer.tandemMachining")}{" "}
              <a href={tandemDrawing.url} target="_blank" rel="noreferrer">
                {t("drawer.blumCatalogue")} ({tandemDrawing.page})
              </a>
            </p>
          )}
          <label className="studio-module-policy">
            {t("drawer.preview")}
            <select
              value={preview?.id ?? ""}
              onChange={(event) => {
                setPreviewId(event.target.value);
                setZoom(false);
              }}
            >
              <option value="">{t("drawer.show")}</option>
              {parts.map((part) => (
                <option key={part.id} value={part.id}>
                  {labelFor(part)}
                </option>
              ))}
            </select>
          </label>
          {preview && (
            <div style={{ overflow: "auto", maxHeight: "60vh" }}>
              <button
                type="button"
                aria-label={t("drawer.zoom")}
                aria-pressed={zoom}
                onClick={() => setZoom(!zoom)}
                style={{
                  display: "block",
                  padding: 0,
                  width: zoom ? 1100 : "100%",
                  maxWidth: "none",
                  cursor: zoom ? "zoom-out" : "zoom-in",
                  background: "white",
                }}
              >
                <img
                  alt={labelFor(preview)}
                  style={{ display: "block", width: "100%" }}
                  src={"data:image/svg+xml;charset=utf-8," + encodeURIComponent(renderPart(preview))}
                />
              </button>
            </div>
          )}
          {parts.map((part) =>
            (() => {
              const hasMounting =
                (resolved.openBase && part.role === "drawer-back") ||
                (resolved.system?.family === "Blum LEGRABOX" && part.role === "drawer-bottom") ||
                resolved.mounting?.marks.some((mark) => mark.partId === part.id) ||
                resolved.system?.frontMarks.some((mark) => mark.partId === part.id) ||
                resolved.system?.backMarks.some((mark) => mark.partId === part.id);
              return (
                <button
                  key={part.id}
                  type="button"
                  className="studio-drawer-drawing"
                  data-drawing-part={part.id}
                  onClick={() => downloadDrawing(part)}
                >
                  {t(hasMounting ? "drawer.downloadMountingDrawing" : "drawer.downloadDrawing")}:{" "}
                  {labelFor(part)}
                </button>
              );
            })(),
          )}
        </details>
      )}
      <details className="studio-more">
        <summary>{t("drawer.limitations")}</summary>
        <p>{t("drawer.visualApproximation")}</p>
        {!resolved.mounting && <p>{t("drawer.noMounting")}</p>}
        <p>{t("drawer.notProduction")}</p>
        {resolved.limitations.map((limitation) => (
          <p key={limitation}>{limitation}</p>
        ))}
      </details>
      <button className="studio-delete" onClick={onRemove}>
        {t("action.remove")}
      </button>
    </div>
  );
}
