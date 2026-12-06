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
import { renderSheetSvg } from "../../hardware/technology/drawing";
import { customFrontSize } from "../../interaction/section-doors";
import { NumberField } from "./NumberField";
import { formatMm } from "./labels";

const text = (e: unknown) =>
  e instanceof Error ? e.message : "Nie można obliczyć wyposażenia drzwi.";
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
        <option value="auto">Automatycznie</option>
        <option value="generic">Ogólny — bez wierceń</option>
        <option value="none">Brak — świadoma decyzja</option>
        {value.mode === "manual" &&
          !products.some((p) => productKey(p) === selected) && (
            <option value={selected}>
              Zachowany wybór: {selected} (brak w katalogu)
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
  project,
  cabinetId,
  front,
  angle,
  onAngle,
  onUpdate,
  onRemove,
}: {
  project: Project;
  cabinetId: string;
  front?: ResolvedSectionFront;
  angle: number;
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
  const [motion, setMotion] = useState<{ project: Project; text: string }>();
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
      ? renderSheetSvg(drawing, { callouts: true })
      : "";
  return (
    <section
      className="studio-door-properties"
      aria-label="Drzwi i ich mocowania"
      data-door-ready={Boolean(result)}
    >
      {definition && (
        <>
          <div className="studio-section-heading">
            <span className="studio-eyebrow">FRONT PRZESTRZENI</span>
            <h1>Drzwi</h1>
            <p>
              Przeciągnij krawędź lub narożnik frontu. Wymiary możesz też wpisać
              poniżej.
            </p>
          </div>
          <label className="studio-module-policy">
            Rodzaj drzwi
            <select
              aria-label="Rodzaj drzwi"
              value={definition.kind}
              onChange={(e) =>
                onUpdate({
                  kind: e.target.value as SectionFront["kind"],
                  ...(e.target.value === "double"
                    ? { hand: "auto" as const }
                    : {}),
                })
              }
            >
              <option value="single">Pojedyncze</option>
              <option value="double">Podwójne</option>
            </select>
          </label>
          {definition.kind === "single" && (
            <label className="studio-module-policy">
              Kierunek otwierania
              <select
                aria-label="Kierunek otwierania"
                value={definition.hand}
                onChange={(e) =>
                  onUpdate({ hand: e.target.value as SectionFront["hand"] })
                }
              >
                <option value="auto">Automatycznie</option>
                <option value="left">Lewej</option>
                <option value="right">Prawej</option>
                <option value="up">Do góry — klapa</option>
                <option value="down">W dół — klapa</option>
              </select>
            </label>
          )}
          <label className="studio-module-policy">
            Osadzenie frontu
            <select
              aria-label="Osadzenie frontu"
              value={definition.fit ?? "overlay"}
              onChange={(e) =>
                onUpdate({
                  fit: e.target.value as "overlay" | "inset",
                  size: undefined,
                })
              }
            >
              <option value="overlay">Nakładany</option>
              <option value="inset">Wpuszczany</option>
            </select>
          </label>
          <p className="studio-module-hint">
            Zmiana osadzenia przywraca wymiary z przestrzeni. Wpust cofa wnętrze
            o grubość frontu; całkowita głębokość korpusu pozostaje stała.
          </p>
          {(definition.fit === "inset" ||
            ["up", "down"].includes(definition.hand)) && (
            <p className="studio-format-note" role="status">
              Ruch koncepcyjny. Brak zweryfikowanego zestawu okuć dla wpustu lub
              klapy; silnik nie generuje niepotwierdzonych wierceń zawiasów.
            </p>
          )}
          <div className="studio-field-grid">
            {(["width", "height"] as const).map((field) => (
              <NumberField
                key={`${definition.id}-${field}-${front.bounds[field]}`}
                label={
                  field === "width"
                    ? "Szerokość zestawu frontów"
                    : "Wysokość zestawu frontów"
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
          <details className="studio-more">
            <summary>Przesunięcie i dopasowanie frontu</summary>
            {(["offsetX", "offsetY"] as const).map((field) => (
              <NumberField
                key={`${definition.id}-${field}-${definition.size?.[field] ?? 0}`}
                label={
                  field === "offsetX"
                    ? "Przesunięcie frontu X"
                    : "Przesunięcie frontu Y"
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
              Dopasuj front do przestrzeni
            </button>
            <p>
              Własny rozmiar pozostaje w mm po zmianie korpusu, a przesunięcie
              jest względem automatycznego narożnika. Dla dwóch skrzydeł
              zmieniasz rozmiar całego zestawu. Przeciąganie środka przesuwa
              front.
            </p>
          </details>
          <label className="studio-module-policy">
            Sposób otwierania
            <select
              aria-label="Sposób otwierania drzwi"
              value={definition.opening}
              onChange={(e) =>
                onUpdate({ opening: e.target.value as SectionFront["opening"] })
              }
            >
              <option value="handle">Uchwyt</option>
              <option value="edge">Za krawędź — koncepcja</option>
            </select>
          </label>
          {definition.opening === "edge" && (
            <p className="studio-module-hint">
              Dostęp palców i chwyt wymagają sprawdzenia. Nie dodano mechanizmu
              push-to-open.
            </p>
          )}
          <label className="studio-module-policy">
            Materiał frontów
            <select
              aria-label="Materiał frontów"
              value={definition.materialId ?? ""}
              onChange={(e) =>
                onUpdate({ materialId: e.target.value || undefined })
              }
            >
              <option value="">Dziedzicz materiał frontów korpusu</option>
              {project.materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
          <NumberField
            key={`${definition.id}-${definition.gap}`}
            label="Szczelina frontów"
            value={definition.gap}
            onCommit={(gap) => onUpdate({ gap })}
          />
          <p className="studio-module-hint">
            Na wspólnej płycie każdy front kończy się po swojej stronie osi;
            dwie jednakowe szczeliny dają podany odstęp. Zmiana szczeliny może
            wykluczyć zawias.
          </p>
          <dl className="studio-module-dimensions">
            {front.panels.map((p) => (
              <div key={p.id}>
                <dt>
                  Front{" "}
                  {p.hand === "up"
                    ? "do góry"
                    : p.hand === "down"
                      ? "w dół"
                      : p.hand === "left"
                        ? "lewy"
                        : "prawy"}
                </dt>
                <dd>
                  {formatMm(p.width)} × {formatMm(p.height)} mm
                </dd>
              </div>
            ))}
          </dl>
          <details className="studio-more">
            <summary>Zaawansowane wyposażenie drzwi</summary>
            <Choice
              label="Dobór zawiasów"
              family="hinge.cup"
              value={definition.hinges}
              onChange={(hinges) => onUpdate({ hinges })}
            />
            {definition.opening === "handle" && (
              <Choice
                label="Dobór uchwytu"
                family="handle.bar"
                value={definition.handle}
                onChange={(handle) => onUpdate({ handle })}
              />
            )}
            <label className="studio-module-policy">
              Liczba zawiasów na front
              <select
                aria-label="Liczba zawiasów na front"
                value={definition.hingeCount}
                onChange={(e) =>
                  onUpdate({ hingeCount: Number(e.target.value) })
                }
              >
                {[2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} szt.
                  </option>
                ))}
              </select>
            </label>
            <p>
              Rozmieszczenie warsztatowe: 2–6 zawiasów, skrajne min(100 mm, ¼
              wysokości). Liczba nie stanowi doboru nośności. Ręczny wybór
              pozostaje po konflikcie.
            </p>
          </details>
          <button className="studio-delete" onClick={onRemove}>
            Usuń drzwi
          </button>
        </>
      )}
      <label className="studio-door-angle">
        Otwórz drzwi w 3D <output>{Math.min(angle, angleLimit)}°</output>
        <input
          aria-label="Otwarcie drzwi"
          type="range"
          min="0"
          max={angleLimit}
          step="1"
          value={Math.min(angle, angleLimit)}
          onChange={(e) => onAngle(Number(e.target.value))}
        />
      </label>
      <p className="studio-module-hint">
        Wszystkie drzwi tego korpusu. Ruch przybliżony; model bez dopasowanego
        zawiasu obraca się koncepcyjnie do90°. Dodanie frontów zachowuje
        głębokość całkowitą. Nakładane skracają korpus, wpuszczane cofają
        wnętrze; przy obu rodzajach wnętrze jest cofnięte dodatkowo o grubość
        frontu.
      </p>
      {state?.project === project && state.error && (
        <p role="alert">{state.error}</p>
      )}
      {result && (
        <>
          <p role="status">
            {result.parts.filter((p) => p.role === "door").length} frontów ·{" "}
            {result.technology.operations.length} operacji z mocowaniami wnętrza
          </p>
          <details className="studio-more">
            <summary>Zawiasy, uchwyty i braki</summary>
            {result.requirements.map((r) => (
              <p
                key={r.id}
                className={
                  r.status === "incompatible"
                    ? "studio-message"
                    : "studio-module-hint"
                }
              >
                {r.message}
              </p>
            ))}
            <p>
              Dokładne wkręty, głębokości pilotów, nośność i rzeczywista
              kinematyka pozostają niepotwierdzone. Nie przypisujemy wkrętu16 mm
              na podstawie samego podglądu.
            </p>
            <ul>
              {result.billOfMaterials.hardware.map((r) => (
                <li key={r.intentIds.join("|")}>
                  {r.product.sku}@{r.product.version} ×{r.instances}
                </li>
              ))}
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
              Pobierz wyposażenie i wiercenia
            </button>
          </details>
          <details
            className="studio-more"
            open={showDrawing}
            onToggle={(e) => setShowDrawing(e.currentTarget.open)}
          >
            <summary>Rysunki drzwi i mocowań</summary>
            <label className="studio-module-policy">
              Formatka
              <select
                aria-label="Formatka drzwi i korpusu"
                value={drawing?.partId ?? ""}
                onChange={(e) => setPartId(e.target.value)}
              >
                {result.drawings.map((d) => (
                  <option key={d.partId} value={d.partId}>
                    {d.name} · {d.operations.length} operacji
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
                  Powiększ rysunek drzwi
                </button>
                <button
                  onClick={() =>
                    download(svg, "drzwi-formatka.svg", "image/svg+xml")
                  }
                >
                  Pobierz SVG drzwi
                </button>
              </>
            ) : (
              <p>Podgląd do500 operacji; pełne dane są dostępne w JSON.</p>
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
                Pobierz dane formatki drzwi
              </button>
            )}
          </details>
          <details className="studio-more">
            <summary>Sprawdź ruch i kolizje</summary>
            <p>
              Sprawdzany front porusza się przy pozostałych zamkniętych. Analiza
              dotyczy przybliżonych brył i uwzględnia pozostałe korpusy; nie
              certyfikuje ruchu rzeczywistego.
            </p>
            <button
              disabled={!front}
              onClick={() => {
                try {
                  const ranges = front!.panels.map((p) =>
                    inspectSectionDoorMotion(result, p.id),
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
                    text: `Sprawdzono ${ranges.length} frontów, po25 pozycji. Kontakty do przeglądu: ${conflicts.length}; kandydaci obwiedni ruchu: ${new Set(candidates).size}. Bez potwierdzenia fizycznej bezkolizyjności.`,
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
              Sprawdź zakres ruchu drzwi
            </button>
            {motion?.project === project && <p role="status">{motion.text}</p>}
            <p>
              Przecięcia operacji:{" "}
              {
                result.process.collision.collisions.filter(
                  (c) => c.status !== "intended",
                ).length
              }
              . Niekompletne operacje: {result.process.unresolved.length}.
            </p>
            {result.proximity.map((d) => (
              <p key={d.id} className="studio-message">
                {d.message}
              </p>
            ))}
            {result.process.check.diagnostics
              .filter((d) => d.severity === "error")
              .map((d) => (
                <p key={d.id + d.code} className="studio-message">
                  {d.message}
                </p>
              ))}
          </details>
        </>
      )}
      <dialog
        ref={dialog}
        className="studio-drawing-modal"
        aria-label="Rysunek drzwi i mocowań"
      >
        <header>
          <strong>{drawing?.name} — wiercenia</strong>
          <button onClick={() => dialog.current?.close()}>
            Zamknij rysunek drzwi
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
