import {
  TechnicalMessage,
  technicalText,
  localizedDrawing,
} from "../i18n/technology";
import { quantity, translate as ui } from "../i18n";
import { useEffect, useState, useRef } from "react";
import type { Project } from "../../domain/schema";
import type { CabinetLayout } from "../../domain/layout";
import {
  jointSystems,
  type JointSystem,
  type WorkshopDrilling,
} from "../../domain/interior-mounting";
import type { Command } from "../../api/commands";
import {
  setInteriorMounting,
  setModuleJointSystem,
} from "../../interaction/interior";
import {
  resolveProjectInteriorMounts,
  type InteriorMountResult,
} from "../../engine/cabinet/interior-mounts";
import { coreEquipmentCatalogue } from "../../engine/cabinet/equipment";
import { productKey } from "../../hardware/catalogue/library";
import type { EquipmentChoice } from "../../domain/equipment";
import { limits } from "../../hardware/technology/schema";
const labels: Record<JointSystem, string> = {
  get auto() {
    return ui("copy.41da6eea7c0c");
  },
  get confirmat() {
    return ui("copy.83b969a2b049");
  },
  get dowel() {
    return ui("copy.654e2fa69303");
  },
  get "confirmat-dowel"() {
    return ui("copy.08eed8301a17");
  },
  get none() {
    return ui("copy.38a9aac67f3b");
  },
};
function download(text: string, name: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type })),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const drillLabels: Record<keyof WorkshopDrilling, string> = {
  get confirmatClearance() {
    return ui("copy.dca81eaa81f8");
  },
  get confirmatPilotDiameter() {
    return ui("copy.cf59edd55853");
  },
  get confirmatPilotDepth() {
    return ui("copy.1ef4191dedec");
  },
  get headSeatDepth() {
    return ui("copy.41bd39be71cc");
  },
  get headSeatAngle() {
    return ui("copy.d277683fa8f3");
  },
  get dowelDiameter() {
    return ui("copy.6963916f3fba");
  },
  get dowelHostDepth() {
    return ui("copy.bcd380dbcbab");
  },
  get dowelHostInsertion() {
    return ui("copy.0e3e867b3aae");
  },
  get dowelEdgeDepth() {
    return ui("copy.22e833bb79fd");
  },
  get tolerance() {
    return ui("copy.8d95a5c4a8f6");
  },
  get minimumEdge() {
    return ui("copy.c5ec4faba09a");
  },
  get minimumRemaining() {
    return ui("copy.bac108c7edb4");
  },
};
function DrillField({
  name,
  value,
  onChange,
}: {
  name: keyof WorkshopDrilling;
  value?: number;
  onChange: (n: number | undefined) => boolean;
}) {
  const [text, setText] = useState(value === undefined ? "" : String(value));
  const cancelled = useRef(false);
  const commit = () => {
    if (cancelled.current) return;
    const n = text.trim() === "" ? undefined : Number(text.replace(",", "."));
    if (n !== undefined && !Number.isFinite(n)) {
      setText(value === undefined ? "" : String(value));
      return;
    }
    if (!onChange(n)) setText(value === undefined ? "" : String(value));
  };
  return (
    <label className="studio-drill-field">
      {drillLabels[name]}
      <input
        aria-label={drillLabels[name]}
        inputMode="decimal"
        placeholder={ui("copy.fd4f2dd6ed61")}
        value={text}
        onChange={(e) => {
          cancelled.current = false;
          setText(e.target.value);
        }}
        onBlur={() => setText(value === undefined ? "" : String(value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            commit();
            e.currentTarget.blur();
          }
          if (e.key === "Escape") {
            cancelled.current = true;
            setText(value === undefined ? "" : String(value));
            e.currentTarget.blur();
          }
        }}
      />
    </label>
  );
}
export function InteriorMounting({
  project,
  layout,
  moduleId,
  onCommand,
  xray,
  onXray,
}: {
  project: Project;
  layout: CabinetLayout;
  moduleId?: string;
  onCommand: (c: Command) => boolean;
  xray: boolean;
  onXray: (b: boolean) => void;
}) {
  const [state, setState] = useState<{
    project: Project;
    result?: InteriorMountResult;
    error?: string;
  }>();
  const [partId, setPartId] = useState("");
  const drawingDialog = useRef<HTMLDialogElement>(null);
  const [showDrawing, setShowDrawing] = useState(false);
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  useEffect(() => {
    let active = true;
    if (layout.layoutVersion === 1) return;
    Promise.resolve()
      .then(() =>
        resolveProjectInteriorMounts(project).find(
          (r) => r.cabinetId === layout.cabinetId,
        ),
      )
      .then((result) => {
        if (active) setState({ project, result });
      })
      .catch((e) => {
        if (active)
          setState({
            project,
            error: e instanceof Error ? e.message : ui("copy.9edef58ae819"),
          });
      });
    return () => {
      active = false;
    };
  }, [project, layout]);
  const result = state?.project === project ? state.result : undefined;
  const relevant =
    result?.mounts.filter((m) => !moduleId || m.moduleId === moduleId) ?? [];
  const partIds = new Set(relevant.flatMap((m) => [m.hostId, m.edgeId]));
  const drawings =
    result?.drawings.filter((d) => !moduleId || partIds.has(d.partId)) ?? [];
  const drawing =
    drawings.find((d) => d.partId === partId) ??
    drawings.find(
      (d) =>
        d.partId ===
        result?.mounts.find((m) => m.moduleId === moduleId)?.edgeId,
    ) ??
    drawings[0];
  const drawingTooLarge = Boolean(
    drawing && drawing.operations.length > limits.svgOperations,
  );
  const svg =
    drawing && showDrawing && !drawingTooLarge ? localizedDrawing(drawing) : "";
  if (layout.layoutVersion === 1)
    return (
      <section className="studio-mounting" aria-label={ui("copy.abbdce72e5f2")}>
        <h2>{ui("copy.b80118cb7826")}</h2>
        <p>{ui("copy.071890f131f6")}</p>
        <button
          onClick={() =>
            onCommand(setInteriorMounting(project, layout.cabinetId, {}))
          }
        >
          {ui("copy.9b28c36052ab")}
        </button>
        <small>{ui("copy.4e4f513b4ad3")}</small>
      </section>
    );
  const settings = layout.mounting;
  const module = layout.modules.find((m) => m.id === moduleId);
  const set = (patch: Parameters<typeof setInteriorMounting>[2]) => {
    try {
      return onCommand(setInteriorMounting(project, layout.cabinetId, patch));
    } catch (e) {
      setState({
        project,
        result,
        error: e instanceof Error ? e.message : ui("copy.98ac089b4952"),
      });
      return false;
    }
  };
  const choose = (kind: "confirmat" | "dowel", choice: EquipmentChoice) =>
    set({ [kind]: choice });
  return (
    <section
      className="studio-mounting"
      aria-label={ui("copy.abbdce72e5f2")}
      data-mount-ready={Boolean(result)}
    >
      <h2>{ui("copy.b80118cb7826")}</h2>
      {state?.project === project && state.error && (
        <p role="alert">{ui("copy.d3e0bb302b12")}</p>
      )}
      {module && (
        <label>
          {ui("copy.df127ff78532")}
          <select
            aria-label={ui("copy.79ccdbc6b5cd")}
            value={module.mounting?.system ?? "inherit"}
            onChange={(e) =>
              onCommand(
                setModuleJointSystem(
                  project,
                  layout.cabinetId,
                  module.id,
                  e.target.value === "inherit"
                    ? undefined
                    : (e.target.value as JointSystem),
                ),
              )
            }
          >
            <option value="inherit">{ui("copy.14fa0cd5d2ef")}</option>
            {jointSystems.map((s) => (
              <option key={s} value={s}>
                {labels[s]}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        {ui("copy.14f5a13dcb88")}
        <select
          aria-label={ui("copy.74377ce1349c")}
          value={settings.system}
          onChange={(e) => set({ system: e.target.value as JointSystem })}
        >
          {jointSystems.map((s) => (
            <option key={s} value={s}>
              {labels[s]}
            </option>
          ))}
        </select>
      </label>
      {!result && (
        <p role="status">
          {state?.project === project && state.error
            ? state.error
            : ui("copy.eb66c9cb2f0e")}
        </p>
      )}
      {result && (
        <>
          <p className="studio-mount-summary" role="status">
            {ui("mount.summary", {
              fasteners: quantity("fastener", relevant.length),
              operations: quantity(
                "operation",
                result.operations.filter((o) =>
                  relevant.some((m) => m.id === o.hardwareId),
                ).length,
              ),
              scope: ui(moduleId ? "mount.scopeModule" : "mount.scopeCabinet"),
            })}
          </p>
          <ul className="studio-mount-bom">
            {[...new Set(relevant.map((m) => m.product.sku))].map((sku) => (
              <li key={sku}>
                <strong>
                  {relevant.filter((m) => m.product.sku === sku).length} ×
                </strong>{" "}
                {sku}
              </li>
            ))}
          </ul>
          <p
            className="studio-mount-status"
            data-placement-ready={result.placementReady}
          >
            {result.placementReady
              ? ui("copy.147199d3e83c")
              : ui("copy.daa2b781262d")}{" "}
            {result.machiningReady
              ? ui("copy.0c2554181169")
              : ui("copy.d08372f2a59d")}{" "}
            {ui("copy.f49d68fd9634")}
          </p>
          <label className="studio-mount-xray">
            <input
              type="checkbox"
              checked={xray}
              onChange={(e) => onXray(e.target.checked)}
            />
            {ui("copy.c5f2c5f1b1eb")}
          </label>
          <details
            className="studio-more"
            open={showDiagnostics}
            onToggle={(e) => setShowDiagnostics(e.currentTarget.open)}
          >
            <summary>{ui("copy.b33ee48fcb30")}</summary>
            <ul>
              {[...new Set(relevant.map((m) => m.reason))].map((reason) => (
                <li key={reason}>
                  <TechnicalMessage diagnostic={{ message: reason }} />
                </li>
              ))}
            </ul>
            {relevant.some((m) => m.shifted) && (
              <p>{ui("copy.ce502d41cfce")}</p>
            )}
            <ul>
              {result.diagnostics
                .filter(
                  (d) =>
                    d.severity === "error" ||
                    d.code.startsWith("JOINT_") ||
                    d.code.startsWith("DOWEL_"),
                )
                .slice(0, 20)
                .map((d, i) => (
                  <li key={d.id + i}>
                    <TechnicalMessage diagnostic={d} />
                  </li>
                ))}
            </ul>
            {result.unknowns.map((s) => (
              <p key={s}>{s}</p>
            ))}
          </details>
          <details
            className="studio-more studio-joint-drawings"
            open={showDrawing}
            onToggle={(e) => setShowDrawing(e.currentTarget.open)}
          >
            <summary>{ui("copy.cd1fa8054961")}</summary>
            <label>
              {ui("copy.07d3e0f1723c")}
              <select
                aria-label={ui("copy.88aa6af4d64c")}
                value={drawing?.partId ?? ""}
                onChange={(e) => setPartId(e.target.value)}
              >
                {drawings.map((d) => (
                  <option key={d.partId} value={d.partId}>
                    {technicalText(d.name)} · {d.partId}
                  </option>
                ))}
              </select>
            </label>
            {drawing && (
              <>
                <p>{ui("copy.6ec38f6e37ff")}</p>
                {drawingTooLarge && (
                  <p role="status">{ui("copy.2374e96aeb4f")}</p>
                )}
                <div
                  className="studio-joint-svg"
                  data-drawing-part={drawing.partId}
                  dangerouslySetInnerHTML={{ __html: svg }}
                />
                <button
                  disabled={drawingTooLarge}
                  onClick={() => drawingDialog.current?.showModal()}
                >
                  {ui("copy.a59a890c58f0")}
                </button>
                <dialog
                  className="studio-drawing-modal"
                  aria-label={ui("copy.842d0cbbd9da")}
                  ref={drawingDialog}
                >
                  <header>
                    <strong>
                      {technicalText(drawing.name)}
                      {ui("copy.0a360a2599d7")}
                    </strong>
                    <button onClick={() => drawingDialog.current?.close()}>
                      {ui("copy.741c9ba2495a")}
                    </button>
                  </header>
                  <div
                    className="studio-drawing-sheet"
                    dangerouslySetInnerHTML={{ __html: svg }}
                  />
                </dialog>
                <button
                  disabled={drawingTooLarge}
                  onClick={() =>
                    download(
                      svg,
                      "wiercenia-" +
                        drawing.partId.replaceAll("/", "-") +
                        ".svg",
                      "image/svg+xml",
                    )
                  }
                >
                  {ui("copy.cbd18f503635")}
                </button>
                <button
                  onClick={() =>
                    download(
                      JSON.stringify(drawing, null, 2),
                      "formatka-wiercenia.json",
                    )
                  }
                >
                  {ui("copy.deaedbc10ce9")}
                </button>
              </>
            )}
          </details>
          <button
            onClick={() =>
              download(
                JSON.stringify(result, null, 2),
                "mocowania-korpusu.json",
              )
            }
          >
            {ui("copy.ca6549bd55f8")}
          </button>
        </>
      )}
      <details className="studio-more">
        <summary>{ui("copy.9524f7542072")}</summary>
        <p>{ui("copy.8b3bd35186ed")}</p>
        {(["confirmat", "dowel"] as const).map((kind) => {
          const choice = settings[kind],
            entries = coreEquipmentCatalogue().search({
              family:
                kind === "confirmat" ? "fastener.confirmat" : "joint.dowel",
            });
          return (
            <label key={kind}>
              {kind === "confirmat"
                ? "Produkt — konfirmat"
                : ui("copy.a19c877f5499")}
              <select
                aria-label={
                  kind === "confirmat"
                    ? ui("copy.498ca55bff2f")
                    : ui("copy.9baf4e0525ec")
                }
                value={
                  choice.mode === "manual"
                    ? productKey(choice.product)
                    : choice.mode
                }
                onChange={(e) => {
                  const entry = entries.find(
                    (p) => productKey(p) === e.target.value,
                  );
                  choose(
                    kind,
                    entry
                      ? {
                          mode: "manual",
                          product: {
                            manufacturer: entry.manufacturer,
                            sku: entry.sku,
                            version: entry.version,
                          },
                        }
                      : { mode: e.target.value as "auto" | "generic" | "none" },
                  );
                }}
              >
                <option value="auto">{ui("copy.41da6eea7c0c")}</option>
                <option value="generic">{ui("copy.398cf0856863")}</option>
                <option value="none">{ui("copy.91fb4c674e8f")}</option>
                {choice.mode === "manual" &&
                  !entries.some(
                    (p) => productKey(p) === productKey(choice.product),
                  ) && (
                    <option value={productKey(choice.product)}>
                      {choice.product.sku}
                      {ui("copy.2dd0d8a12efd")}
                    </option>
                  )}
                {entries.map((p) => (
                  <option key={p.sku + p.version} value={productKey(p)}>
                    {p.sku}@{p.version}
                  </option>
                ))}
              </select>
            </label>
          );
        })}
        <details>
          <summary>{ui("copy.d7999afdfacc")}</summary>
          <p>{ui("copy.441bad8aa1c6")}</p>
          {(Object.keys(drillLabels) as (keyof WorkshopDrilling)[]).map(
            (name) => (
              <DrillField
                key={name + String(settings.drilling[name])}
                name={name}
                value={settings.drilling[name]}
                onChange={(n) =>
                  set({ drilling: { ...settings.drilling, [name]: n } })
                }
              />
            ),
          )}
        </details>
      </details>
    </section>
  );
}
