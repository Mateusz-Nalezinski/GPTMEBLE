import { FrontAssemblyControls } from "./FrontAssemblyControls";
import {
  TechnicalMessage,
  technicalText,
  localizedDrawing,
} from "../i18n/technology";
import { quantity, translate as ui } from "../i18n";
import { useEffect, useRef, useState } from "react";
import type { Project } from "../../domain/schema";
import type {
  ResolvedSectionFront,
  SectionFront,
} from "../../domain/section-fronts";
import {
  resolveProjectSectionDoors,
  inspectSectionDoorMotion,
  type SectionDoorResult,
} from "../../engine/cabinet/section-doors";
import { coreEquipmentCatalogue } from "../../engine/cabinet/equipment";
import { productKey } from "../../hardware/catalogue/library";
import type { EquipmentChoice } from "../../domain/equipment";
import { customFrontSize } from "../../interaction/section-doors";
import { NumberField } from "./NumberField";
import { formatMm } from "./labels";
const text = (e: unknown) =>
  e instanceof Error ? e.message : ui("copy.4cd57a46e5fe");
function download(contents: string, name: string, mime = "application/json") {
  const url = URL.createObjectURL(new Blob([contents], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Choice({
  label,
  family,
  value,
  onChange,
}: {
  label: string;
  family: "hinge.cup" | "handle.bar";
  value: EquipmentChoice;
  onChange: (c: EquipmentChoice) => void;
}) {
  const products = coreEquipmentCatalogue().data.products.filter(
    (p) => p.family === family,
  );
  const selected =
    value.mode === "manual" ? productKey(value.product) : value.mode;
  return (
    <label className="studio-module-policy">
      {label}
      <select
        aria-label={label}
        value={selected}
        onChange={(e) => {
          const p = products.find((p) => productKey(p) === e.target.value);
          onChange(
            p
              ? {
                  mode: "manual",
                  product: {
                    manufacturer: p.manufacturer,
                    sku: p.sku,
                    version: p.version,
                  },
                }
              : { mode: e.target.value as "auto" | "generic" | "none" },
          );
        }}
      >
        <option value="auto">{ui("copy.41da6eea7c0c")}</option>
        <option value="generic">{ui("copy.0321254e65f5")}</option>
        <option value="none">{ui("copy.11853ff860a7")}</option>
        {value.mode === "manual" &&
          !products.some((p) => productKey(p) === selected) && (
            <option value={selected}>
              {ui("copy.cd6132203ecf")}
              {selected}
              {ui("copy.8320e6e046fa")}
            </option>
          )}
        {products.map((p) => (
          <option key={productKey(p)} value={productKey(p)}>
            {p.manufacturer} {p.sku}@{p.version}
          </option>
        ))}
      </select>
    </label>
  );
}
export function SectionDoors({
  quick = false,
  project,
  cabinetId,
  front,
  angle,
  angles = {},
  onPanelOpening = () => {},
  onAngle,
  onUpdate,
  onRemove,
}: {
  quick?: boolean;
  project: Project;
  cabinetId: string;
  front?: ResolvedSectionFront;
  angle: number;
  angles?: Record<string, number>;
  onPanelOpening?: (id: string, progress: number) => void;
  onAngle: (n: number) => void;
  onUpdate: (p: Partial<Omit<SectionFront, "id" | "target">>) => boolean;
  onRemove: () => void;
}) {
  const [state, setState] = useState<{
    project: Project;
    result?: SectionDoorResult;
    error?: string;
  }>();
  const [partId, setPartId] = useState("");
  const [showDrawing, setShowDrawing] = useState(false);
  const [motion, setMotion] = useState<{
    project: Project;
    text: string;
  }>();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() =>
        resolveProjectSectionDoors(project).find(
          (r) => r.cabinetId === cabinetId,
        ),
      )
      .then((result) => {
        if (active) setState({ project, result });
      })
      .catch((e) => {
        if (active) setState({ project, error: text(e) });
      });
    return () => {
      active = false;
    };
  }, [project, cabinetId]);
  const result = state?.project === project ? state.result : undefined;
  const definition = front?.definition;
  const drawing =
    result?.drawings.find((d) => d.partId === partId) ??
    result?.drawings.find((d) =>
      front?.panels.some((p) => p.id === d.partId),
    ) ??
    result?.drawings[0];
  const angleLimit = Math.max(
    ...(front?.panels.map(
      (p) =>
        result?.technology.scene.motions.find((m) => m.partIds.includes(p.id))
          ?.max ?? 90,
    ) ?? [90]),
  );
  const svg =
    showDrawing && drawing && drawing.operations.length <= 500
      ? localizedDrawing(drawing)
      : "";
  const fitControl = definition && (
    <label className="studio-module-policy" data-ui-group="opening">
      {ui("copy.c7f50a7b784d")}
      <select
        aria-label={ui("copy.c7f50a7b784d")}
        value={definition.fit ?? "overlay"}
        onChange={(e) =>
          onUpdate({
            fit: e.target.value as "overlay" | "inset",
            size: undefined,
          })
        }
      >
        <option value="overlay">{ui("copy.1e977df24ad8")}</option>
        <option value="inset">{ui("copy.40fc533aea60")}</option>
      </select>
    </label>
  );
  const handControl = definition && (
    <label className="studio-module-policy" data-ui-group="opening">
      {ui("copy.a2e3011e9566")}
      <select
        aria-label={ui("copy.a2e3011e9566")}
        value={definition.hand}
        onChange={(e) =>
          onUpdate({ hand: e.target.value as SectionFront["hand"] })
        }
      >
        <option value="auto">{ui("copy.41da6eea7c0c")}</option>
        <option value="left">{ui("copy.181e70173010")}</option>
        <option value="right">{ui("copy.22fd6577b031")}</option>
        {!quick && (
          <>
            <option value="up">{ui("copy.369c98f92ae6")}</option>
            <option value="down">{ui("copy.28e1b006ed3e")}</option>
          </>
        )}
      </select>
    </label>
  );
  const active = result?.frontHardware.find(
    (h) => h.frontId === definition?.id,
  );
  const chosen = active?.selection.selected;
  if (quick && front?.mechanism === "fixed") return null;
  if (quick && definition && front) {
    const mode = definition.hardwareSystem?.mode;
    const swing = front.mechanism === "swing";
    const plan = chosen?.planning;
    const sku = plan ? (plan.blockers.length ? undefined : plan.liftSku ?? undefined) : chosen?.definition.product.sku;
    const product = chosen?.definition.product;
    return (
      <section className="studio-quick-fit" aria-label={ui("front.quick")}>
        {swing && definition.kind === "single" && handControl}
        {swing && fitControl}
        {((swing && chosen?.estimateByMass) ||
          (!swing && !["drop-down", "fixed"].includes(front.mechanism))) && (
          <NumberField
            key={definition.id + "-mass-" + definition.massKg}
            unit="kg"
            label={ui("front.massHint")}
            value={definition.massKg}
            onCommit={(n) => onUpdate({ massKg: n || undefined })}
          />
        )}
        {front.mechanism === "lift-up" && (
          <NumberField
            key={definition.id + "-handle-" + definition.handleMassKg}
            unit="kg"
            label={ui("front.handleMass")}
            value={definition.handleMassKg}
            onCommit={(n) => onUpdate({ handleMassKg: n })}
          />
        )}
        {state?.project === project && (
          <>
            {chosen && product ? (
              <div className="studio-quick-result" data-quick-hardware={sku}>
                <strong>
                  {plan ? "Blum AVENTOS " + plan.family : product.manufacturer} {sku}
                </strong>
                {chosen.definition.hinge && (
                  <span>
                    {ui("front.hingeTotal")} ·{" "}
                    {(chosen.hingeEstimate ?? definition.hingeCount) *
                      front.panels.length}
                  </span>
                )}
                {chosen.planning &&
                  (!chosen.planning.liftSku ||
                    chosen.planning.blockers.length > 0) && (
                    <span>{ui("front.liftPending")}</span>
                  )}
              </div>
            ) : (
              <p className="studio-compatibility" role="status">
                {ui(
                  mode === "auto" || mode === "manual"
                    ? "front.checkFit"
                    : "front.previous",
                )}
              </p>
            )}
            {mode !== "auto" && (
              <button
                type="button"
                onClick={() =>
                  onUpdate({
                    frontVersion: 3,
                    hardwareSystem: { mode: "auto" },
                    hinges: { mode: "auto" },
                    hingePolicy: "gtv-cup@1",
                  })
                }
              >
                {ui("drawer.auto")}
              </button>
            )}
            {chosen?.definition.hinge && (
              <small>
                {ui(
                  chosen.hingeEstimate ? "front.estimate" : "front.massCheck",
                )}
              </small>
            )}
          </>
        )}
      </section>
    );
  }
  return (
    <section
      className="studio-door-properties"
      aria-label={ui("copy.343da2f7252e")}
      data-door-ready={Boolean(result)}
    >
      {definition && (
        <>
          <div className="studio-section-heading">
            <span className="studio-eyebrow">{ui("copy.9621cdba7e34")}</span>
            <h1>{ui("copy.777b5f019386")}</h1>
            <p>{ui("copy.7baec9d582b9")}</p>
          </div>
          <FrontAssemblyControls
            front={front}
            project={project}
            result={result}
            angles={angles}
            onOpening={onPanelOpening}
            onUpdate={onUpdate}
          />
          <label className="studio-module-policy" data-ui-group="opening">
            {ui("copy.e905f9f322b4")}
            <select
              aria-label={ui("copy.e905f9f322b4")}
              value={definition.kind}
              onChange={(e) =>
                onUpdate({
                  kind: e.target.value as SectionFront["kind"],
                  ...(e.target.value === "double"
                    ? {
                        hand: "auto" as const,
                        ...(definition.frontVersion === 3
                          ? { mechanism: "swing" as const }
                          : {}),
                      }
                    : {}),
                })
              }
            >
              <option value="single">{ui("copy.ca80b2e3afc5")}</option>
              <option value="double">{ui("copy.adb159a5edc2")}</option>
            </select>
          </label>
          {definition.kind === "single" && handControl}
          {fitControl}
          <p className="studio-module-hint">{ui("copy.9024bcd2bb48")}</p>
          {!chosen &&
            (definition.fit === "inset" ||
              ["up", "down"].includes(definition.hand)) && (
              <p className="studio-format-note" role="status">
                {ui("copy.99bdd0f13b5b")}
              </p>
            )}
          <div className="studio-field-grid" data-ui-group="dimensions">
            {(["width", "height"] as const).map((field) => (
              <NumberField
                key={`${definition.id}-${field}-${front.bounds[field]}`}
                label={
                  field === "width"
                    ? ui("copy.6197fd59feaa")
                    : ui("copy.fd8fa0742a1c")
                }
                value={+front.bounds[field].toFixed(3)}
                onCommit={(value) =>
                  onUpdate({
                    size: {
                      ...customFrontSize(front, "move", 0, 0),
                      [field]: value,
                    },
                  })
                }
              />
            ))}
          </div>
          <details className="studio-more" data-ui-group="dimensions">
            <summary>{ui("copy.943c5f1b89d8")}</summary>
            {(["offsetX", "offsetY"] as const).map((field) => (
              <NumberField
                key={`${definition.id}-${field}-${definition.size?.[field] ?? 0}`}
                label={
                  field === "offsetX"
                    ? ui("copy.639e092f3492")
                    : ui("copy.64a0b477ef5f")
                }
                value={definition.size?.[field] ?? 0}
                onCommit={(value) =>
                  onUpdate({
                    size: {
                      ...customFrontSize(front, "move", 0, 0),
                      [field]: value,
                    },
                  })
                }
              />
            ))}
            <button
              disabled={!definition.size}
              onClick={() => onUpdate({ size: undefined })}
            >
              {ui("copy.c041a02cc2db")}
            </button>
            <p>{ui("copy.1fa15aa4353e")}</p>
          </details>
          <label className="studio-module-policy" data-ui-group="opening">
            {ui("copy.c0be8432f738")}
            <select
              aria-label={ui("copy.ea1a75900c6d")}
              value={definition.opening}
              onChange={(e) =>
                onUpdate({ opening: e.target.value as SectionFront["opening"] })
              }
            >
              <option value="handle">{ui("copy.2ac61976a0f8")}</option>
              <option value="edge">{ui("copy.515dff70c47b")}</option>
              <option value="push">{ui("front.push")}</option>
            </select>
          </label>
          {definition.opening === "push" && (
            <p role="status">{ui("front.pushUnknown")}</p>
          )}
          {definition.opening === "edge" && (
            <p className="studio-module-hint">{ui("copy.b4d223e91e34")}</p>
          )}
          <label className="studio-module-policy" data-ui-group="material">
            {ui("copy.92266c27d0fb")}
            <select
              aria-label={ui("copy.92266c27d0fb")}
              value={definition.materialId ?? ""}
              onChange={(e) =>
                onUpdate({ materialId: e.target.value || undefined })
              }
            >
              <option value="">{ui("copy.4332706a51f1")}</option>
              {project.materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
          <NumberField
            key={`${definition.id}-${definition.gap}`}
            label={ui("copy.f6b5129d2f8b")}
            group="dimensions"
            value={definition.gap}
            onCommit={(gap) => onUpdate({ gap })}
          />
          <p className="studio-module-hint">{ui("copy.167c2f172e8e")}</p>
          <dl className="studio-module-dimensions" data-ui-group="dimensions">
            {front.panels.map((p) => (
              <div key={p.id}>
                <dt>
                  {ui("copy.a61759020289")}{" "}
                  {p.hand === "up"
                    ? ui("copy.f6fd5c36057d")
                    : p.hand === "down"
                      ? ui("copy.8376dbd39ade")
                      : p.hand === "left"
                        ? ui("copy.1f7c0df95664")
                        : ui("copy.617d68c5cd2b")}
                </dt>
                <dd>
                  {formatMm(p.width)} × {formatMm(p.height)} mm
                </dd>
              </div>
            ))}
          </dl>
          <details className="studio-more" data-ui-group="technology">
            <summary>{ui("copy.64a816436092")}</summary>
            <Choice
              label={ui("copy.3f563bf6d513")}
              family="hinge.cup"
              value={definition.hinges}
              onChange={(hinges) => onUpdate({ hinges })}
            />
            {definition.opening === "handle" && (
              <Choice
                label={ui("copy.7d3db8d120cc")}
                family="handle.bar"
                value={definition.handle}
                onChange={(handle) => onUpdate({ handle })}
              />
            )}
            <label className="studio-module-policy">
              {ui("copy.311dd9cf2e8b")}
              <select
                aria-label={ui("copy.311dd9cf2e8b")}
                value={
                  definition.hingePolicy &&
                  definition.hardwareSystem?.mode === "auto"
                    ? "auto"
                    : definition.hingeCount
                }
                onChange={(e) =>
                  onUpdate(
                    e.target.value === "auto"
                      ? { hingePolicy: "gtv-cup@1" }
                      : { hingeCount: Number(e.target.value) },
                  )
                }
              >
                {definition.hardwareSystem?.mode === "auto" && (
                  <option value="auto">
                    {ui("copy.41da6eea7c0c")} ·{" "}
                    {chosen?.hingeEstimate ?? definition.hingeCount}
                  </option>
                )}
                {[2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}
                    {ui("copy.a9604b769cda")}
                  </option>
                ))}
              </select>
            </label>
            <p>{ui("copy.1b8fd0c402c7")}</p>
          </details>
          <button
            className="studio-delete"
            data-ui-group="technology"
            onClick={onRemove}
          >
            {ui("copy.8c151465d8e5")}
          </button>
        </>
      )}
      {front?.mechanism !== "fixed" && (
        <label className="studio-door-angle" data-ui-group="opening">
          {ui("copy.5d04945baa55")}
          <output>
            {definition?.frontVersion === 3
              ? `${Math.round((angle / 90) * 100)}%`
              : `${Math.min(angle, angleLimit)}°`}
          </output>
          <input
            aria-label={ui("copy.c0ada8e69aed")}
            type="range"
            min="0"
            max={definition?.frontVersion === 3 ? 100 : angleLimit}
            step="1"
            value={
              definition?.frontVersion === 3
                ? (angle / 90) * 100
                : Math.min(angle, angleLimit)
            }
            onChange={(e) =>
              onAngle(
                Number(e.target.value) *
                  (definition?.frontVersion === 3 ? 0.9 : 1),
              )
            }
          />
        </label>
      )}
      <p className="studio-module-hint">{ui("copy.213b19c0903d")}</p>
      {state?.project === project && state.error && (
        <p role="alert">{state.error}</p>
      )}
      {result && (
        <>
          <p role="status">
            {ui("front.summary", {
              fronts: quantity(
                "front",
                result.parts.filter((p) => p.role === "door").length,
              ),
              operations: quantity(
                "operation",
                result.technology.operations.length,
              ),
            })}
          </p>
          <details className="studio-more" data-ui-group="technology">
            <summary>{ui("copy.4088b787da41")}</summary>
            {result.requirements.map((r) => (
              <p
                key={r.id}
                className={
                  r.status === "incompatible"
                    ? "studio-message"
                    : "studio-module-hint"
                }
              >
                <TechnicalMessage diagnostic={r} />
              </p>
            ))}
            <p>{ui("copy.3d8157b4af5d")}</p>
            <ul>
              {result.billOfMaterials.hardware.map((r) => (
                <li key={r.intentIds.join("|")}>
                  {r.product.sku}@{r.product.version} ×{r.instances}
                </li>
              ))}
              {result.billOfMaterials.frontSystems.flatMap((system) =>
                system.components.map((item) => (
                  <li key={system.frontId + "/" + item.id}>
                    {item.product
                      ? item.product.manufacturer + " " + item.product.sku
                      : item.label}
                    {" ×"}
                    {item.quantity ?? "?"}
                  </li>
                )),
              )}
              {result.mounting.billOfMaterials.map((r) => (
                <li key={productKey(r.product)}>
                  {r.product.sku}@{r.product.version} ×{r.quantity}
                </li>
              ))}
            </ul>
            <button
              onClick={() =>
                download(
                  JSON.stringify(result, null, 2),
                  "drzwi-technologia.json",
                )
              }
            >
              {ui("copy.fa04f8457f6d")}
            </button>
          </details>
          <details
            className="studio-more"
            data-ui-group="technology"
            open={showDrawing}
            onToggle={(e) => setShowDrawing(e.currentTarget.open)}
          >
            <summary>{ui("copy.7aa0eccf0de7")}</summary>
            <label className="studio-module-policy">
              {ui("copy.07d3e0f1723c")}
              <select
                aria-label={ui("copy.863aaed8e6bf")}
                value={drawing?.partId ?? ""}
                onChange={(e) => setPartId(e.target.value)}
              >
                {result.drawings.map((d) => (
                  <option key={d.partId} value={d.partId}>
                    {technicalText(d.name)} ·{" "}
                    {quantity("operation", d.operations.length)}
                  </option>
                ))}
              </select>
            </label>
            {svg ? (
              <>
                <div
                  className="studio-joint-svg"
                  dangerouslySetInnerHTML={{ __html: svg }}
                />
                <button onClick={() => dialog.current?.showModal()}>
                  {ui("copy.8cc3e75ce9e8")}
                </button>
                <button
                  onClick={() =>
                    download(svg, "drzwi-formatka.svg", "image/svg+xml")
                  }
                >
                  {ui("copy.f3bb0cc82f5e")}
                </button>
              </>
            ) : (
              <p>{ui("copy.5610d852db82")}</p>
            )}
            {drawing && (
              <button
                onClick={() =>
                  download(
                    JSON.stringify(drawing, null, 2),
                    "drzwi-formatka.json",
                  )
                }
              >
                {ui("copy.cec8fe139b6b")}
              </button>
            )}
          </details>
          <details className="studio-more">
            <summary>{ui("copy.6fbb8190f59f")}</summary>
            <p>{ui("copy.065993264546")}</p>
            <button
              disabled={!front}
              onClick={() => {
                try {
                  const ranges = front!.panels.map((p) =>
                    inspectSectionDoorMotion(result, p.id, angles),
                  );
                  const conflicts = ranges.flatMap((r) =>
                    r.samples.flatMap((s) =>
                      s.collisions.filter((c) => c.status !== "intended"),
                    ),
                  );
                  const candidates = ranges.flatMap((r) =>
                    r.swept.flatMap((s) => s.candidates),
                  );
                  setMotion({
                    project,
                    text: ui("copy.8e4755028985", {
                      p0: ranges.length,
                      p1: conflicts.length,
                      p2: new Set(candidates).size,
                    }),
                  });
                  download(
                    JSON.stringify(ranges, null, 2),
                    "drzwi-ruch-kolizje.json",
                  );
                } catch (e) {
                  setMotion({ project, text: text(e) });
                }
              }}
            >
              {ui("copy.83f87ea2ee97")}
            </button>
            {motion?.project === project && <p role="status">{motion.text}</p>}
            <p>
              {ui("copy.1db8d9e8e73a")}{" "}
              {
                result.process.collision.collisions.filter(
                  (c) => c.status !== "intended",
                ).length
              }
              {ui("copy.ee6240885672")}
              {result.process.unresolved.length}.
            </p>
            {result.proximity.map((d) => (
              <p key={d.id} className="studio-message">
                <TechnicalMessage diagnostic={d} />
              </p>
            ))}
            {result.process.check.diagnostics
              .filter((d) => d.severity === "error")
              .map((d) => (
                <p key={d.id + d.code} className="studio-message">
                  <TechnicalMessage diagnostic={d} />
                </p>
              ))}
          </details>
        </>
      )}
      <dialog
        ref={dialog}
        className="studio-drawing-modal"
        aria-label={ui("copy.be207d0f0321")}
      >
        <header>
          <strong>
            {drawing ? technicalText(drawing.name) : ""}
            {ui("copy.0a360a2599d7")}
          </strong>
          <button onClick={() => dialog.current?.close()}>
            {ui("copy.29540b000b9c")}
          </button>
        </header>
        {svg && (
          <div
            className="studio-drawing-sheet"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        )}
      </dialog>
    </section>
  );
}
