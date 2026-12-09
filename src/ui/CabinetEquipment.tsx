import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ProjectApi, validationMessages } from "../api";
import {
  cabinetEquipmentSchema,
  type CabinetEquipment,
  type EquipmentChoice,
} from "../domain/equipment";
import {
  componentForPart,
  equipmentCatalogue,
  resolveProjectEquipment,
  coreEquipmentCatalogue,
} from "../engine/cabinet/equipment";
import {
  buildSheetDrawing,
  renderSheetSvg,
} from "../hardware/technology/drawing";
import { inspectMotionRange } from "../hardware/motion";
import { createEquipmentInstructions } from "../ai/equipment-contract";
import { createQuickStart } from "../ai/equipment-contract";

function download(text: string, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Choice({
  label,
  value,
  family,
  onChange,
  inherited = false,
  core = false,
}: {
  label: string;
  value?: EquipmentChoice;
  family:
    | "hinge.cup"
    | "handle.bar"
    | "support.shelf"
    | "fastener.confirmat"
    | "joint.dowel"
    | "joint.cam";
  onChange: (choice?: EquipmentChoice) => void;
  inherited?: boolean;
  core?: boolean;
}) {
  const candidates = (
    core ? coreEquipmentCatalogue() : equipmentCatalogue()
  ).search({ family });
  return (
    <label className="field">
      <span>{label}</span>
      <select
        aria-label={label}
        value={value?.mode ?? "inherit"}
        onChange={(e) => {
          const mode = e.target.value;
          onChange(
            mode === "inherit"
              ? undefined
              : mode === "manual"
                ? {
                    mode,
                    product: {
                      manufacturer: candidates[0].manufacturer,
                      sku: candidates[0].sku,
                      version: candidates[0].version,
                    },
                  }
                : { mode: mode as "auto" | "generic" | "none" },
          );
        }}
      >
        {inherited && (
          <option value="inherit">Dziedzicz ustawienia szafki</option>
        )}
        <option value="auto">Dobierz automatycznie</option>
        <option value="manual">Wybierz produkt</option>
        <option value="generic">Ogólny — bez potwierdzonego SKU</option>
        <option value="none">Brak — wyłącz jawnie</option>
      </select>
      {value?.mode === "manual" && (
        <select
          aria-label={`${label} — produkt`}
          value={`${value.product.manufacturer}/${value.product.sku}@${value.product.version}`}
          onChange={(e) => {
            const c = candidates.find(
              (p) =>
                `${p.manufacturer}/${p.sku}@${p.version}` === e.target.value,
            )!;
            onChange({
              mode: "manual",
              product: {
                manufacturer: c.manufacturer,
                sku: c.sku,
                version: c.version,
              },
            });
          }}
        >
          {!candidates.some(
            (c) =>
              c.sku === value.product.sku &&
              c.manufacturer === value.product.manufacturer &&
              c.version === value.product.version,
          ) && (
            <option
              value={`${value.product.manufacturer}/${value.product.sku}@${value.product.version}`}
            >
              {value.product.sku} — nieznany profil
            </option>
          )}
          {candidates.map((c) => (
            <option
              key={`${c.manufacturer}/${c.sku}@${c.version}`}
              value={`${c.manufacturer}/${c.sku}@${c.version}`}
            >
              {c.sku}@{c.version}
            </option>
          ))}
        </select>
      )}
    </label>
  );
}

/** Main editor adapter: every persistent change uses ProjectApi, including migration. */
export default function CabinetEquipment({
  api,
  cabinetId,
  selectedPart,
  onSelect,
}: {
  api: ProjectApi;
  cabinetId: string;
  selectedPart: string;
  onSelect: (id: string) => void;
}) {
  const { project, revision } = useSyncExternalStore(
    api.subscribe,
    api.getSnapshot,
  );
  const [notice, setNotice] = useState("");
  const [motion, setMotion] = useState("");
  const [preview, setPreview] =
    useState<Awaited<ReturnType<ProjectApi["previewEquipment"]>>>();
  const [busy, setBusy] = useState(false);
  const previewRequest = useRef(0);
  const run = (command: unknown) => {
    const r = api.execute(command);
    setNotice(validationMessages(r));
    setMotion("");
  };
  const propose = async (next: unknown) => {
    const request = ++previewRequest.current;
    setPreview(undefined);
    setBusy(true);
    const result = await api.previewEquipment(next);
    if (request !== previewRequest.current) return;
    setPreview(result);
    setBusy(false);
  };
  const previewPanel = preview && (
    <section aria-label="Podgląd konsekwencji" className="equipment-preview">
      <h4>Podgląd konsekwencji</h4>
      {preview.ok ? (
        <>
          <p>
            Formatki ze zmianą wymiarów: {preview.data.changedParts.length}.
            Operacje: {preview.data.operationsBefore} →{" "}
            {preview.data.operationsAfter}.
          </p>
          <p>
            Poprzednie wyposażenie:{" "}
            {preview.data.before
              .map((h) => `${h.instances} × ${h.product.sku}`)
              .join(", ") || "brak"}
            .
          </p>
          <p>
            Nowe wyposażenie:{" "}
            {preview.data.after
              .map((h) => `${h.instances} × ${h.product.sku}`)
              .join(", ") || "brak"}
            .
          </p>
          <ul>
            {preview.data.requirements.map((r) => (
              <li key={r.id}>{r.message}</li>
            ))}
          </ul>
          {preview.revision !== revision && (
            <p role="alert">Projekt zmienił się. Przygotuj podgląd ponownie.</p>
          )}
          <button
            disabled={preview.revision !== revision}
            onClick={() => {
              run({
                op: "batch",
                payload: [
                  { op: "upgrade_project_v2", payload: {} },
                  {
                    op: "set_cabinet_equipment",
                    payload: preview.data.equipment,
                  },
                ],
              });
              setPreview(undefined);
            }}
          >
            Zastosuj wyposażenie
          </button>
        </>
      ) : (
        <p role="alert">{validationMessages(preview)}</p>
      )}
      <button
        className="outline"
        onClick={() => {
          previewRequest.current++;
          setPreview(undefined);
          setBusy(false);
        }}
      >
        Anuluj zmianę wyposażenia
      </button>
    </section>
  );
  const equipment =
    project.schemaVersion !== 1
      ? project.equipment.find((e) => e.cabinetId === cabinetId)
      : undefined;
  const resolved = useMemo(() => {
    try {
      return {
        result: resolveProjectEquipment(project).find(
          (r) => r.cabinetId === cabinetId,
        ),
      };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Błąd resolvera." };
    }
  }, [project, cabinetId]);
  if (!equipment)
    return (
      <section className="cabinet-equipment">
        <h3>Wyposażenie i wiercenia</h3>
        <p>
          Włącz dobór okuć i zapisz go razem z projektem. Formatki, materiały i
          identyfikatory płyt pozostaną takie same.
        </p>
        <p>
          Projekt będzie zapisany jako v2. Wyposażenia nie można zapisać
          bezstratnie w v1.
        </p>
        <p>
          Włączasz również poglądowy układ cabinet-core@1: 2 zawiasy na drzwi,
          bez obliczenia nośności. Liczbę można zmienić; mocowania i piloty
          wymagają weryfikacji.
        </p>
        <details>
          <summary>Podgląd przejścia na v2</summary>
          <p>
            {api.previewUpgradeV2().partIdMapping.length} identyfikatorów płyt
            zostaje zachowanych. Brak zmiany geometrii.
          </p>
        </details>
        <button
          className="outline"
          disabled={busy}
          onClick={() =>
            void propose({
              cabinetId,
              policy: "cabinet-core@1",
              catalogueVersion: "2.1.0",
              shelves: { kind: "fixed" },
              carcass: { system: "confirmat" },
            })
          }
        >
          Włącz wyposażenie (projekt v2)
        </button>
        {previewPanel}
        {notice && <p role="alert">{notice}</p>}
      </section>
    );
  const result = resolved.result;
  if (!result)
    return <p role="alert">{resolved.error ?? "Brak wyniku resolvera."}</p>;
  const part =
    result.parts.find((p) => p.id === selectedPart) ??
    result.parts.find((p) => p.role === "door") ??
    result.parts[0];
  const component = componentForPart(result, part);
  const drawing = buildSheetDrawing(
    part,
    result.technology.operations,
    result.technology.scene.world,
  );
  const svg = renderSheetSvg(drawing);
  const update = (next: CabinetEquipment) => void propose(next);
  const core = equipment.policy === "cabinet-core@1";
  const override = equipment.doorOverrides.find((d) => d.partId === part.id);
  const updateDoor = (key: "hinges" | "handle", value?: EquipmentChoice) => {
    const next = structuredClone(equipment);
    let d = next.doorOverrides.find((o) => o.partId === part.id);
    if (!d) {
      d = { partId: part.id };
      next.doorOverrides.push(d);
    }
    if (value) d[key] = value;
    else delete d[key];
    next.doorOverrides = next.doorOverrides.filter(
      (d) => Object.keys(d).length > 1,
    );
    update(next);
  };
  return (
    <section className="cabinet-equipment" aria-label="Wyposażenie szafki">
      <h3>
        Wyposażenie i wiercenia <span>v2</span>
      </h3>
      {previewPanel}
      {busy && <p role="status">Obliczanie konsekwencji…</p>}
      {!core && (
        <button
          className="outline"
          onClick={() =>
            void propose({
              ...equipment,
              policy: "cabinet-core@1",
              catalogueVersion: "2.1.0",
              shelves: { kind: "fixed" },
              carcass: { system: "confirmat" },
            })
          }
        >
          Podgląd nowych reguł korpusu
        </button>
      )}
      <button
        className="outline"
        onClick={() =>
          download(
            createQuickStart(),
            "GPTMEBLE-Quick-Start.md",
            "text/markdown",
          )
        }
      >
        Quick Start dla ChatGPT
      </button>
      <button
        className="outline"
        onClick={() => {
          void navigator.clipboard
            .writeText(createEquipmentInstructions())
            .then(
              () => setNotice("Skopiowano instrukcję projektu v2 dla ChatGPT."),
              () =>
                download(
                  createEquipmentInstructions(),
                  "GPTMEBLE-AI-v2.md",
                  "text/markdown",
                ),
            );
        }}
      >
        Kopiuj instrukcję wyposażenia dla ChatGPT
      </button>
      <button
        className="outline"
        onClick={() =>
          download(
            createEquipmentInstructions(),
            "GPTMEBLE-AI-v2.md",
            "text/markdown",
          )
        }
      >
        Pobierz instrukcję AI v2
      </button>
      <nav aria-label="Podobiekty szafki" className="component-list">
        {result.components.map((c, i) => (
          <button
            key={c.id}
            className={component?.id === c.id ? "active" : "outline"}
            onClick={() => onSelect(c.partIds[0])}
          >
            {c.kind === "door"
              ? `Drzwi ${result.components.filter((x) => x.kind === "door").indexOf(c) + 1}`
              : c.kind === "shelf"
                ? `Półka ${i - result.components.filter((x) => x.kind === "door").length + 1}`
                : "Korpus"}
          </button>
        ))}
      </nav>
      <label className="field">
        <span>Wybrana płyta — rysunek</span>
        <select
          aria-label="Wybrana płyta — rysunek"
          value={part.id}
          onChange={(e) => onSelect(e.target.value)}
        >
          {result.parts.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} · {p.id}
            </option>
          ))}
        </select>
      </label>
      {component?.kind === "door" && (
        <>
          <Choice
            label="Zawiasy tych drzwi"
            core={core}
            family="hinge.cup"
            value={override?.hinges}
            inherited
            onChange={(v) => updateDoor("hinges", v)}
          />
          <Choice
            label="Uchwyt tych drzwi"
            core={core}
            family="handle.bar"
            value={override?.handle}
            inherited
            onChange={(v) => updateDoor("handle", v)}
          />
        </>
      )}
      {core && (
        <>
          <label className="field">
            <span>Rodzaj półek</span>
            <select
              aria-label="Rodzaj półek"
              value={equipment.shelves?.kind ?? "fixed"}
              onChange={(e) =>
                update({
                  ...equipment,
                  shelves: {
                    kind: e.target.value as "fixed" | "adjustable",
                    clearance: equipment.shelves?.clearance ?? 1,
                    gridPitch: equipment.shelves?.gridPitch ?? 32,
                    support: equipment.shelves?.support,
                  },
                })
              }
            >
              <option value="fixed">Stałe — łączone z bokami</option>
              <option value="adjustable">
                Regulowane — dobierz podpórki i otwory
              </option>
            </select>
          </label>
          <label className="field">
            <span>System łączenia korpusu</span>
            <select
              aria-label="System łączenia korpusu"
              value={equipment.carcass?.system ?? "none"}
              onChange={(e) =>
                update({
                  ...equipment,
                  carcass: {
                    ...equipment.carcass,
                    system: e.target.value as
                      "confirmat" | "dowel" | "cam" | "none",
                  },
                })
              }
            >
              <option value="none">Brak — wymaga decyzji</option>
              <option value="confirmat">Konfirmaty</option>
              <option value="dowel">Kołki</option>
              <option value="cam">Mimośrody — niepełne dane zestawu</option>
            </select>
          </label>
          <details>
            <summary>Zaawansowane podparcie i połączenia</summary>
            {equipment.shelves?.kind === "adjustable" && (
              <Choice
                label="Podpórki półek"
                core
                family="support.shelf"
                value={equipment.shelves.support ?? { mode: "auto" }}
                onChange={(support) =>
                  update({
                    ...equipment,
                    shelves: { ...equipment.shelves!, support },
                  })
                }
              />
            )}
            {equipment.carcass && equipment.carcass.system !== "none" && (
              <Choice
                label="Łączniki korpusu"
                core
                family={
                  equipment.carcass.system === "confirmat"
                    ? "fastener.confirmat"
                    : equipment.carcass.system === "dowel"
                      ? "joint.dowel"
                      : "joint.cam"
                }
                value={equipment.carcass.connector ?? { mode: "auto" }}
                onChange={(connector) =>
                  update({
                    ...equipment,
                    carcass: { ...equipment.carcass!, connector },
                  })
                }
              />
            )}
          </details>
        </>
      )}
      <ul className="equipment-requirements">
        {result.requirements
          .filter((r) => r.componentId === component?.id)
          .map((r) => (
            <li key={r.id} data-status={r.status}>
              <strong>
                {
                  {
                    hinges: "Zawiasy",
                    handle: "Uchwyt",
                    fastenings: "Mocowania",
                    "shelf-support": "Podparcie półki",
                    "carcass-joints": "Połączenia korpusu",
                  }[r.role]
                }
              </strong>
              : {r.message}
            </li>
          ))}
      </ul>
      <details>
        <summary>Ustawienia wszystkich drzwi</summary>
        <Choice
          label="Domyślne zawiasy"
          core={core}
          family="hinge.cup"
          value={equipment.doors.hinges ?? { mode: "auto" }}
          onChange={(v) =>
            update({ ...equipment, doors: { ...equipment.doors, hinges: v } })
          }
        />
        <Choice
          label="Domyślny uchwyt"
          core={core}
          family="handle.bar"
          value={equipment.doors.handle ?? { mode: "auto" }}
          onChange={(v) =>
            update({ ...equipment, doors: { ...equipment.doors, handle: v } })
          }
        />
        <label className="field">
          <span>Liczba zawiasów na drzwi — układ poglądowy</span>
          <select
            aria-label="Liczba zawiasów na drzwi"
            value={equipment.doors.hingeCount ?? 2}
            onChange={(e) =>
              update({
                ...equipment,
                doors: {
                  ...equipment.doors,
                  hingeCount: Number(e.target.value),
                },
              })
            }
          >
            {[2, 3, 4, 5, 6].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <p>
          Pozycje wynikają z reguły układu basic-door@1. Nośność, mocowania i
          rzeczywista kinematyka pozostają niepotwierdzone.
        </p>
      </details>
      <details>
        <summary>
          Rysunek i operacje wybranej płyty ({drawing.operations.length})
        </summary>
        <img
          className="sheet-preview"
          alt={`Rysunek wierceń: ${part.name}`}
          src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`}
        />
        <button
          onClick={() =>
            download(
              svg,
              `${part.id.replaceAll("/", "-")}.svg`,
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
              "drawing.json",
              "application/json",
            )
          }
        >
          Pobierz dane rysunku
        </button>
        <p>
          Współrzędne UVN w mm. Unknown pozostaje widoczne w rysunku; brak
          zatwierdzenia produkcyjnego.
        </p>
      </details>
      <details>
        <summary>Kontrola i ograniczenia</summary>
        <details>
          <summary>Dlaczego wybrano te okucia?</summary>
          <pre>{JSON.stringify(result.selections, null, 2)}</pre>
        </details>
        <p>
          {result.technology.operations.length} operacji;{" "}
          {
            result.technology.staticCollision.collisions.filter(
              (c) => c.status !== "intended",
            ).length
          }{" "}
          kontaktów wymagających oceny. Kontrola dotyczy tej szafki.
        </p>
        <button
          onClick={() => {
            const reports = result.technology.scene.motions.map((m) =>
              inspectMotionRange(result.technology.scene, m.id, [], 12),
            );
            setMotion(
              reports.length
                ? `${reports.length} zakresów ruchu, ${reports.reduce((n, r) => n + r.samples.filter((s) => s.collisions.some((c) => c.status !== "intended")).length, 0)} próbek z kontaktem wymagającym oceny. Ruch przybliżony; nie stanowi certyfikacji prześwitu.`
                : "Brak rozwiązanej mechaniki — najpierw sprawdź kompatybilność zawiasów.",
            );
          }}
        >
          Sprawdź zakres ruchu
        </button>
        {motion && <p role="status">{motion}</p>}
        <ul>
          {result.constructionConflicts.map((c) => (
            <li key={`${c.shelfOperationId}/${c.hingeOperationId}`}>
              {c.message} ({c.partId}, {c.status})
            </li>
          ))}
          {result.technology.diagnostics.map((d, i) => (
            <li key={`${d.id}/${d.code}/${i}`}>{d.message}</li>
          ))}
        </ul>
      </details>
      <details>
        <summary>Zestawienie okuć i wymagań mocowań</summary>
        <ul>
          {result.billOfMaterials.hardware.map((r) => (
            <li
              key={`${r.product.manufacturer}/${r.product.sku}@${r.product.version}`}
            >
              {r.instances} × {r.product.sku}@{r.product.version}
            </li>
          ))}
        </ul>
        <ul>
          {result.billOfMaterials.fastenings.map((r) => (
            <li key={`${r.intentId}/${r.role}`}>
              {r.intentId} / {r.role}: {r.quantity ?? "unknown"} mocowań; dobór
              SKU i wymiarów wymaga potwierdzenia.
            </li>
          ))}
        </ul>
        <p>
          Liczba zastosowanych konfiguracji, nie liczba opakowań. Nie jest to
          zatwierdzone zamówienie.
        </p>
        <button
          onClick={() =>
            download(
              JSON.stringify(result.billOfMaterials, null, 2),
              "hardware-bom.json",
              "application/json",
            )
          }
        >
          Pobierz zestawienie okuć
        </button>
      </details>
      <button
        className="outline"
        onClick={() =>
          download(
            JSON.stringify(cabinetEquipmentSchema.parse(equipment), null, 2),
            "cabinet-equipment.json",
            "application/json",
          )
        }
      >
        Pobierz intencję wyposażenia
      </button>
      {notice && <p role="alert">{notice}</p>}
    </section>
  );
}
