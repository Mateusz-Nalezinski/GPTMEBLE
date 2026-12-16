import { useState } from "react";
import type { SectionFront } from "../../domain/section-fronts";
import type { SectionDoorResult } from "../../engine/cabinet/section-doors";
import { frontReferences } from "../../hardware/authoring/front-references";
import { basicLiftReferences, isBasicLift } from "../../hardware/authoring/basic-lifts";
import { basicHingeReferences, basicHingeKind } from "../../hardware/authoring/basic-hinges";
import {
  localFrontSystems,
  acceptFrontSystem,
  compileFrontSystem,
} from "../../hardware/authoring/front-system";
import { productIdentity } from "../../hardware/authoring/compiler";
import { translate as t } from "../i18n";
export function FrontHardwareControls({
  front,
  result,
  onUpdate,
}: {
  front: SectionFront;
  result?: SectionDoorResult;
  onUpdate: (p: Partial<Omit<SectionFront, "id" | "target">>) => boolean;
}) {
  const [error, setError] = useState(""),
    [library, setLibrary] = useState(() => {
      try {
        return localFrontSystems(localStorage);
      } catch {
        return [];
      }
    }),
    [json, setJson] = useState("");
  const current = front.hardwareSystem,
    definitions = [...frontReferences(), ...basicHingeReferences(), ...basicLiftReferences(), ...library],
    selection = result?.frontHardware.find(
      (h) => h.frontId === front.id,
    )?.selection;
  const options = new Map(
    definitions.map((d) => [productIdentity(d.product), d]),
  );
  if (current?.definition)
    options.set(
      productIdentity(current.definition.product),
      current.definition,
    );
  const importJson = (text: string) => {
    try {
      const d = compileFrontSystem(text).definition;
      acceptFrontSystem(d, localStorage);
      if (
        onUpdate({
          frontVersion: 3,
          hardwareSystem: { mode: "manual", definition: d },
        })
      ) {
        setLibrary(localFrontSystems(localStorage));
        setError("");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  return (
    <details className="studio-more" data-ui-group="opening">
      <summary>{t("front.hardware")}</summary>
      <label className="studio-module-policy">
        {t("front.selection")}
        <select
          aria-label={t("front.selection")}
          value={
            current?.mode === "manual" && current.definition
              ? productIdentity(current.definition.product)
              : (current?.mode ?? "legacy")
          }
          onChange={(e) => {
            const definition = options.get(e.target.value);
            const hingeKind = basicHingeKind(definition);
            onUpdate({
              frontVersion: 3,
              ...(definition && isBasicLift(definition) ? {mechanism:definition.compatibility.mechanisms[0],kind:"single",hand:"auto",hinges:{mode:"auto"}} as const : {}),
              ...(hingeKind ? {mechanism:"swing",fit:hingeKind==="inset"?"inset":"overlay",hand:front.hand==="left"||front.hand==="right"?front.hand:"auto",hinges:{mode:"auto"}} as const : {}),
              hardwareSystem:
                e.target.value === "legacy"
                  ? undefined
                  : definition
                    ? { mode: "manual", definition }
                    : { mode: e.target.value as "auto" | "generic" | "none" },
            });
          }}
        >
          <option value="legacy">{t("front.keepLegacy")}</option>
          <option value="auto">{t("front.auto")}</option>
          <option value="generic">{t("front.generic")}</option>
          <option value="none">{t("front.none")}</option>
          {[...options].map(([key, d]) => (
            <option key={key} value={key}>
              {d.product.label}
            </option>
          ))}
        </select>
      </label>
      {selection && (
        <>
          <p>
            {t("front.selectionStatus")}: {selection.status} ·{" "}
            {selection.policy}
          </p>
          {selection.selected && (
            <p>{selection.selected.definition.product.label}</p>
          )}
          <ul>
            {selection.candidates.map((c) => (
              <li key={c.key}>
                {c.definition.product.label}:{" "}
                {c.compatible ? t("front.partial") : t("front.incompatible")}
                <p>{[...c.reasons, ...c.missing].join(", ")}</p>
              </li>
            ))}
          </ul>
          {selection.selected?.planning && (
            <div className="studio-format-note">
              <strong>{t("front.aventosPlanning")}</strong>
              <p>KH {selection.selected.planning.kh.toFixed(1)} mm · KB {selection.selected.planning.kb.toFixed(1)} mm · LT {selection.selected.planning.lt.toFixed(1)} mm</p>
              <p>LF {selection.selected.planning.lf?.toFixed(0)??"?"} · FG {selection.selected.planning.fg?.toFixed(2)??"?"} kg</p>
              <p>{t("front.aventosCandidate")}: {selection.selected.planning.liftSku??"?"} {selection.selected.planning.armSku??""}</p>
              <p>{t("front.aventosDrillCount")}: {selection.selected.planning.operations.length}</p>
              <p>{[...selection.selected.planning.blockers,...selection.selected.planning.warnings].join(", ")}</p>
            </div>
          )}
          {selection.selected && (
            <ul>
              {selection.selected.components.map((c) => (
                <li key={c.id}>
                  {c.quantity ?? "?"} × {c.product && !c.label.includes(c.product.sku) ? `${c.product.sku} · ` : ""}{c.label}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <details>
        <summary>{t("front.importSystem")}</summary>
        <label>
          {t("front.json")}
          <textarea
            aria-label={t("front.json")}
            value={json}
            onChange={(e) => setJson(e.target.value)}
            rows={6}
          />
        </label>
        <button onClick={() => importJson(json)}>
          {t("front.validateApply")}
        </button>
        <input
          type="file"
          accept="application/json,.json"
          aria-label={t("front.importSystem")}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              if (file.size > 256000) {
                setError(t("front.fileTooLarge"));
                return;
              }
              void file.text().then(importJson);
            }
            e.target.value = "";
          }}
        />
        <a
          href={`${import.meta.env.BASE_URL}fronts/HARDWARE_AI_CONTRACT.md`}
          download="GPTMEBLE_HARDWARE_FRONT_SYSTEM.md"
        >
          {t("front.hardwareContract")}
        </a>
      </details>
      {error && <p role="alert">{error}</p>}
    </details>
  );
}
