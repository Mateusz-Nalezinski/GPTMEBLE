import { useState } from "react";
import type {
  InteriorModule,
  ResolvedCabinetLayout,
  ResolvedInteriorModule,
} from "../../domain/layout";
import type { Material } from "../../domain/schema";
import type { InteriorSelection } from "./InteriorOverlay";
import { NumberField } from "./NumberField";
import { formatMm } from "./labels";

export function CabinetModules({
  workspace,
  selection,
  unavailable,
  needsMigration,
  onAdd,
  onSelect,
  onBack,
  onAddFront,
  frontLayer,
  onLayer,
}: {
  workspace: ResolvedCabinetLayout;
  selection: InteriorSelection;
  unavailable: string;
  needsMigration: boolean;
  onAdd: (kind: InteriorModule["kind"]) => void;
  onSelect: (s: InteriorSelection) => void;
  onBack: () => void;
  onAddFront: (target: string | string[], kind: "single" | "double") => void;
  frontLayer: boolean;
  onLayer: (front: boolean) => void;
}) {
  const [picked, setPicked] = useState<{ cabinetId: string; ids: string[] }>({
    cabinetId: "",
    ids: [],
  });
  const ids =
    picked.cabinetId === workspace.layout.cabinetId
      ? picked.ids.filter((id) => workspace.spaces.some((s) => s.id === id))
      : [];
  const space =
    selection?.kind === "space"
      ? workspace.spaces.find((s) => s.id === selection.id)
      : undefined;
  const targets = ids.length ? ids : space ? [space.id] : [];
  return (
    <>
      <button className="studio-back" onClick={onBack}>
        ← Cały projekt
      </button>
      <div className="studio-library-top">
        <span className="studio-eyebrow">WEWNĄTRZ KORPUSU</span>
        <h2>Moduły</h2>
        <p>Wybierz przestrzeń na rysunku i dodaj element.</p>
      </div>
      <div className="studio-layer-tabs" aria-label="Warstwa edycji">
        <button aria-pressed={!frontLayer} onClick={() => onLayer(false)}>
          Wnętrze
        </button>
        <button aria-pressed={frontLayer} onClick={() => onLayer(true)}>
          Fronty
        </button>
      </div>
      <div className="studio-module-library">
        {frontLayer ? (
          <>
            <button
              onClick={() => targets.length && onAddFront(targets, "single")}
              disabled={!targets.length || Boolean(unavailable)}
              aria-label="Dodaj drzwi pojedyncze"
            >
              <span>▯</span>
              <strong>Drzwi pojedyncze</strong>
              <b>+</b>
            </button>
            <button
              onClick={() => targets.length && onAddFront(targets, "double")}
              disabled={!targets.length || Boolean(unavailable)}
              aria-label="Dodaj drzwi podwójne"
            >
              <span>▯▯</span>
              <strong>Drzwi podwójne</strong>
              <b>+</b>
            </button>
            <button
              onClick={() => onAddFront("root", "double")}
              disabled={Boolean(unavailable) || workspace.fronts.length > 0}
              aria-label="Drzwi na cały korpus"
            >
              <strong>Drzwi na cały korpus</strong>
              <b>+</b>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => onAdd("shelf")}
              disabled={!space || Boolean(unavailable)}
              aria-label="Dodaj półkę"
            >
              <span className="studio-module-icon horizontal" />
              <span>
                <strong>Półka</strong>
                <small>Podziel w poziomie</small>
              </span>
              <b>+</b>
            </button>
            <button
              onClick={() => onAdd("partition")}
              disabled={!space || Boolean(unavailable)}
              aria-label="Dodaj przegrodę"
            >
              <span className="studio-module-icon vertical" />
              <span>
                <strong>Przegroda</strong>
                <small>Podziel w pionie</small>
              </span>
              <b>+</b>
            </button>
          </>
        )}
      </div>
      <label className="studio-space-picker">
        Przestrzeń do edycji
        <select
          aria-label="Wybierz przestrzeń"
          disabled={Boolean(unavailable)}
          value={space?.id ?? ""}
          onChange={(e) => onSelect({ kind: "space", id: e.target.value })}
        >
          <option value="" disabled>
            Wybierz na rysunku lub z listy
          </option>
          {workspace.spaces.map((s, i) => (
            <option key={s.id} value={s.id}>
              Przestrzeń {i + 1} · {formatMm(s.width)} × {formatMm(s.height)} mm
            </option>
          ))}
        </select>
      </label>
      {frontLayer && !unavailable && (
        <details className="studio-more studio-front-coverage">
          <summary>Jeden front na kilka pól ({ids.length})</summary>
          <p>
            Wskaż pola tworzące prostokąt. Półki i przegrody pozostaną pod
            wspólnym frontem.
          </p>
          {workspace.spaces.map((s, i) => (
            <label key={s.id}>
              <input
                type="checkbox"
                aria-label={`Zakryj przestrzeń ${i + 1}`}
                checked={ids.includes(s.id)}
                onChange={(e) =>
                  setPicked({
                    cabinetId: workspace.layout.cabinetId,
                    ids: e.target.checked
                      ? [...ids, s.id]
                      : ids.filter((id) => id !== s.id),
                  })
                }
              />
              Przestrzeń {i + 1} · {formatMm(s.width)} × {formatMm(s.height)} mm
            </label>
          ))}
          <button
            onClick={() =>
              setPicked({ cabinetId: workspace.layout.cabinetId, ids: [] })
            }
          >
            Wyczyść wybór pól
          </button>
        </details>
      )}
      <p className="studio-module-hint" role="status">
        {unavailable ||
          (space
            ? `Wybrana przestrzeń: ${formatMm(space.width)} × ${formatMm(space.height)} mm.`
            : "Kliknij wolną przestrzeń, aby dodać kolejny moduł.")}
      </p>
      {needsMigration && !unavailable && (
        <p className="studio-format-note">
          Dodanie modułu zapisze układ wnętrza w nowym formacie projektu (v3).
          Plik pozostaje lokalny.
        </p>
      )}
      {!unavailable && (
        <div className="studio-module-tree">
          <h3>
            W tym korpusie <span>{workspace.modules.length}</span>
          </h3>
          <button aria-pressed={!selection} onClick={() => onSelect(null)}>
            ▯ Wymiary korpusu
          </button>
          {workspace.modules.map((m, i) => (
            <button
              key={m.definition.id}
              onClick={() => onSelect({ kind: "module", id: m.definition.id })}
              aria-pressed={
                selection?.kind === "module" && selection.id === m.definition.id
              }
            >
              <span>{m.definition.kind === "shelf" ? "━" : "┃"}</span>
              <span>
                {m.definition.kind === "shelf" ? "Półka" : "Przegroda"} {i + 1}
                <small>
                  {formatMm(m.definition.kind === "shelf" ? m.width : m.height)}{" "}
                  mm
                </small>
              </span>
            </button>
          ))}
          {workspace.fronts.map((f, i) => (
            <button
              key={f.definition.id}
              aria-pressed={
                selection?.kind === "front" && selection.id === f.definition.id
              }
              onClick={() => {
                onLayer(true);
                onSelect({ kind: "front", id: f.definition.id });
              }}
            >
              ▯ Drzwi {i + 1} ·{" "}
              {f.definition.kind === "double" ? "podwójne" : "pojedyncze"}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export function ModuleProperties({
  module,
  workspace,
  materials,
  unavailable,
  onUpdate,
  onRemove,
}: {
  module: ResolvedInteriorModule;
  workspace: ResolvedCabinetLayout;
  materials: Material[];
  unavailable: string;
  onUpdate: (
    patch: Partial<Pick<InteriorModule, "position" | "materialId">>,
  ) => boolean;
  onRemove: () => void;
}) {
  const shelf = module.definition.kind === "shelf";
  const index =
    workspace.modules.findIndex(
      (m) => m.definition.id === module.definition.id,
    ) + 1;
  const children = workspace.modules.some((m) =>
    ["left", "right", "below", "above"].some(
      (s) => m.definition.target === `${module.definition.id}.${s}`,
    ),
  );
  return (
    <div className="studio-module-properties" aria-label="Właściwości modułu">
      <div className="studio-section-heading">
        <span className="studio-eyebrow">MODUŁ W KORPUSIE</span>
        <h1>
          {shelf ? "Półka" : "Przegroda"} {index}
        </h1>
        <p>
          {shelf
            ? "Przeciągnij w górę lub w dół."
            : "Przeciągnij w lewo lub w prawo."}
        </p>
      </div>
      <NumberField
        key={`${module.definition.id}-${module.offset}`}
        label={shelf ? "Od dołu przestrzeni" : "Od lewej przestrzeni"}
        value={+module.offset.toFixed(3)}
        onCommit={(value) => onUpdate({ position: { mode: "offset", value } })}
      />
      <p className="studio-module-hint">
        Wymiar do{" "}
        {shelf ? "dolnej powierzchni półki" : "lewej powierzchni przegrody"}.{" "}
        {shelf ? "Wysokość" : "Położenie"} jest liczone od wybranej przestrzeni
        wewnętrznej.
      </p>
      <label className="studio-module-policy">
        Po zmianie rozmiaru korpusu
        <select
          aria-label="Zachowanie po zmianie korpusu"
          disabled={Boolean(unavailable)}
          value={module.definition.position.mode}
          onChange={(e) =>
            onUpdate({
              position:
                e.target.value === "ratio"
                  ? {
                      mode: "ratio",
                      value:
                        module.offset /
                        ((shelf ? module.space.height : module.space.width) -
                          workspace.thickness),
                    }
                  : { mode: "offset", value: module.offset },
            })
          }
        >
          <option value="ratio">Zachowaj proporcję</option>
          <option value="offset">Zachowaj odległość</option>
        </select>
      </label>
      <dl className="studio-module-dimensions">
        <div>
          <dt>{shelf ? "Szerokość" : "Wysokość"}</dt>
          <dd>{formatMm(shelf ? module.width : module.height)} mm</dd>
        </div>
        <div>
          <dt>Głębokość</dt>
          <dd>{formatMm(workspace.depth)} mm</dd>
        </div>
        <div>
          <dt>Grubość płyty</dt>
          <dd>{formatMm(workspace.thickness)} mm</dd>
        </div>
      </dl>
      <details className="studio-more">
        <summary>Materiał modułu</summary>
        <label className="studio-module-policy">
          Materiał
          <select
            aria-label="Materiał modułu"
            disabled={Boolean(unavailable)}
            value={module.definition.materialId ?? ""}
            onChange={(e) =>
              onUpdate({ materialId: e.target.value || undefined })
            }
          >
            <option value="">Taki jak korpus</option>
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
      </details>
      <button
        className="studio-delete"
        disabled={children || Boolean(unavailable)}
        onClick={onRemove}
      >
        Usuń moduł
      </button>
      {children && (
        <p className="studio-module-hint">
          Najpierw usuń elementy z przestrzeni tego modułu. Dzięki temu nie
          stracisz pozostałego układu.
        </p>
      )}
    </div>
  );
}
