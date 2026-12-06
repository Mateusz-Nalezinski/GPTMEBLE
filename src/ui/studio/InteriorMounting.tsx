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
import { renderSheetSvg } from "../../hardware/technology/drawing";
import { coreEquipmentCatalogue } from "../../engine/cabinet/equipment";
import { productKey } from "../../hardware/catalogue/library";
import type { EquipmentChoice } from "../../domain/equipment";
import { limits } from "../../hardware/technology/schema";

const labels: Record<JointSystem, string> = {
  auto: "Automatycznie",
  confirmat: "Konfirmaty",
  dowel: "Kołki drewniane",
  "confirmat-dowel": "Konfirmaty + kołki",
  none: "Bez mocowań",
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
  confirmatClearance: "Przelot konfirmatu Ø",
  confirmatPilotDiameter: "Pilot konfirmatu Ø",
  confirmatPilotDepth: "Głębokość pilota",
  headSeatDepth: "Głębokość osadzenia łba",
  headSeatAngle: "Kąt pogłębienia łba (°)",
  dowelDiameter: "Otwór kołka Ø",
  dowelHostDepth: "Głębokość otworu kołka w podporze",
  dowelHostInsertion: "Osadzenie kołka w podporze",
  dowelEdgeDepth: "Głębokość otworu kołka w krawędzi",
  tolerance: "Tolerancja",
  minimumEdge: "Minimalny odstęp od krawędzi",
  minimumRemaining: "Minimalny pozostały materiał",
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
        placeholder="nieustalone"
        value={text}
        onChange={(e) => {
          cancelled.current = false;
          setText(e.target.value);
        }}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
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
    if (layout.layoutVersion !== 2) return;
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
            error:
              e instanceof Error ? e.message : "Nie można obliczyć mocowań.",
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
    drawing && showDrawing && !drawingTooLarge ? renderSheetSvg(drawing) : "";
  if (layout.layoutVersion !== 2)
    return (
      <section className="studio-mounting" aria-label="Mocowania modułów">
        <h2>Mocowania</h2>
        <p>
          Ten zapis zachowuje wcześniejszy układ bez automatycznych połączeń.
        </p>
        <button
          onClick={() =>
            onCommand(setInteriorMounting(project, layout.cabinetId, {}))
          }
        >
          Włącz automatyczne mocowania
        </button>
        <small>
          Jawnie zapisze układ v2. Wymiary i ID płyt pozostaną bez zmian.
        </small>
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
        error: e instanceof Error ? e.message : "Nieprawidłowe parametry.",
      });
      return false;
    }
  };
  const choose = (kind: "confirmat" | "dowel", choice: EquipmentChoice) =>
    set({ [kind]: choice });
  return (
    <section
      className="studio-mounting"
      aria-label="Mocowania modułów"
      data-mount-ready={Boolean(result)}
    >
      <h2>Mocowania</h2>
      {state?.project === project && state.error && (
        <p role="alert">
          Nieprawidłowe parametry wiercenia. Poprzednie ustawienia zachowano.
        </p>
      )}
      {module && (
        <label>
          Połączenie tego modułu
          <select
            aria-label="Połączenie modułu"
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
            <option value="inherit">Jak w korpusie</option>
            {jointSystems.map((s) => (
              <option key={s} value={s}>
                {labels[s]}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        Domyślne połączenie w korpusie
        <select
          aria-label="Domyślne połączenie"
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
            : "Przeliczanie mocowań…"}
        </p>
      )}
      {result && (
        <>
          <p className="studio-mount-summary" role="status">
            {relevant.length} łączników ·{" "}
            {
              result.operations.filter((o) =>
                relevant.some((m) => m.id === o.hardwareId),
              ).length
            }{" "}
            operacji{moduleId ? " tego modułu" : " w korpusie"}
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
              ? "Pozycje nominalne wyznaczone."
              : "Mocowania wymagają poprawy — sprawdź komunikaty."}{" "}
            {result.machiningReady
              ? "Parametry procesu warsztatowego są kompletne."
              : "Dane montażu lub wiercenia wymagają uzupełnienia."}{" "}
            Brak kwalifikacji produkcyjnej.
          </p>
          <label className="studio-mount-xray">
            <input
              type="checkbox"
              checked={xray}
              onChange={(e) => onXray(e.target.checked)}
            />
            Pokaż mocowania przez płyty w 3D
          </label>
          <details
            className="studio-more"
            open={showDiagnostics}
            onToggle={(e) => setShowDiagnostics(e.currentTarget.open)}
          >
            <summary>Dobór i konflikty</summary>
            <ul>
              {[...new Set(relevant.map((m) => m.reason))].map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
            {relevant.some((m) => m.shifted) && (
              <p>
                Przesunięto stacje w głębokości, aby ominąć inne łączniki
                (reguła warsztatowa32 mm).
              </p>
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
                  <li key={d.id + i}>{d.message}</li>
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
            <summary>Rysunki wierceń</summary>
            <label>
              Formatka
              <select
                aria-label="Formatka do wierceń"
                value={drawing?.partId ?? ""}
                onChange={(e) => setPartId(e.target.value)}
              >
                {drawings.map((d) => (
                  <option key={d.partId} value={d.partId}>
                    {d.name} · {d.partId}
                  </option>
                ))}
              </select>
            </label>
            {drawing && (
              <>
                <p>
                  A/B i krawędzie, lokalne UVN w mm. „?” oznacza brak danych.
                  Wydruk nie jest szablonem1:1.
                </p>
                {drawingTooLarge && (
                  <p role="status">
                    Podgląd SVG obsługuje do500 operacji na formatkę. Pobierz
                    pełne dane formatki JSON; żadnej operacji nie pominięto.
                  </p>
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
                  Powiększ rysunek
                </button>
                <dialog
                  className="studio-drawing-modal"
                  aria-label="Rysunek wierceń formatki"
                  ref={drawingDialog}
                >
                  <header>
                    <strong>{drawing.name} — wiercenia</strong>
                    <button onClick={() => drawingDialog.current?.close()}>
                      Zamknij rysunek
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
                  Pobierz rysunek SVG
                </button>
                <button
                  onClick={() =>
                    download(
                      JSON.stringify(drawing, null, 2),
                      "formatka-wiercenia.json",
                    )
                  }
                >
                  Pobierz dane formatki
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
            Pobierz zestawienie mocowań
          </button>
        </>
      )}
      <details className="studio-more">
        <summary>Zaawansowane ustawienia mocowań</summary>
        <p>
          Reguła fixed-joints@1, katalog2.1.0. Odsunięcia50 mm, a w zestawie
          mieszanym kołki82 mm, są regułą układu warsztatowego.
        </p>
        {(["confirmat", "dowel"] as const).map((kind) => {
          const choice = settings[kind],
            entries = coreEquipmentCatalogue().search({
              family:
                kind === "confirmat" ? "fastener.confirmat" : "joint.dowel",
            });
          return (
            <label key={kind}>
              {kind === "confirmat" ? "Produkt — konfirmat" : "Produkt — kołek"}
              <select
                aria-label={
                  kind === "confirmat" ? "Produkt konfirmatu" : "Produkt kołka"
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
                <option value="auto">Automatycznie</option>
                <option value="generic">Koncepcyjnie — bez wierceń</option>
                <option value="none">Brak produktu</option>
                {choice.mode === "manual" &&
                  !entries.some(
                    (p) => productKey(p) === productKey(choice.product),
                  ) && (
                    <option value={productKey(choice.product)}>
                      {choice.product.sku} — nie znaleziono, wybór zachowany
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
          <summary>Własne parametry wiercenia</summary>
          <p>
            Wpisuj wyłącznie dane potwierdzone dla Twojego materiału i narzędzi.
            Są zapisywane jako dane warsztatowe użytkownika, nie producenta.
            Puste pole pozostawia unknown; jednostka mm, poza kątem w stopniach.
          </p>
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
