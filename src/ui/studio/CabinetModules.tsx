import { translate as ui } from "../i18n";
import type {
  InteriorModule,
  ResolvedCabinetLayout,
  ResolvedInteriorModule,
} from "../../domain/layout";
import { isSectionDoorLayout } from "../../domain/layout";
import type { Material } from "../../domain/schema";
import { NumberField } from "./NumberField";
import { formatMm } from "./labels";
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
    patch: Partial<
      Pick<InteriorModule, "position" | "materialId" | "frontSetback">
    >,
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
    <div
      className="studio-module-properties"
      aria-label={ui("copy.e51e7436a416")}
    >
      <div className="studio-section-heading">
        <span className="studio-eyebrow">{ui("copy.6e1eed1ffde4")}</span>
        <h1>
          {shelf ? ui("copy.a56929973cab") : ui("copy.19d20e12b29a")} {index}
        </h1>
        <p>{shelf ? ui("copy.efa2ce0d9142") : ui("copy.a58cd053af86")}</p>
      </div>
      <NumberField
        key={`${module.definition.id}-${module.offset}`}
        label={shelf ? ui("copy.a4883f9d8ab1") : ui("copy.8547047e789c")}
        value={+module.offset.toFixed(3)}
        onCommit={(value) => onUpdate({ position: { mode: "offset", value } })}
      />
      <p className="studio-module-hint">
        {ui(shelf ? "module.shelfOffset" : "module.partitionOffset")}
      </p>
      <label className="studio-module-policy">
        {ui("copy.7297aa0adee8")}
        <select
          aria-label={ui("copy.5a301d13f700")}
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
          <option value="ratio">{ui("copy.cba68eeebf0b")}</option>
          <option value="offset">{ui("copy.1bdb9c7b7fa0")}</option>
        </select>
      </label>
      <dl className="studio-module-dimensions">
        <div>
          <dt>{shelf ? ui("copy.8e15e9e06eb7") : ui("copy.a90645be2af3")}</dt>
          <dd>{formatMm(shelf ? module.width : module.height)} mm</dd>
        </div>
        <div>
          <dt>{ui("copy.4d9842656264")}</dt>
          <dd>{formatMm(module.depth)} mm</dd>
        </div>
        <div>
          <dt>{ui("copy.6c2c0af259a5")}</dt>
          <dd>{formatMm(workspace.thickness)} mm</dd>
        </div>
      </dl>
      {isSectionDoorLayout(workspace.layout) && (
        <NumberField
          label={ui("front.shelfSetback")}
          value={module.definition.frontSetback ?? 0}
          onCommit={(n) => onUpdate({ frontSetback: n })}
        />
      )}
      <details className="studio-more">
        <summary>{ui("copy.920a8fae074c")}</summary>
        <label className="studio-module-policy">
          {ui("copy.3489ae8fc1bf")}
          <select
            aria-label={ui("copy.920a8fae074c")}
            disabled={Boolean(unavailable)}
            value={module.definition.materialId ?? ""}
            onChange={(e) =>
              onUpdate({ materialId: e.target.value || undefined })
            }
          >
            <option value="">{ui("copy.a990ed3a4d20")}</option>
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
        {ui("copy.6baf988f3eb4")}
      </button>
      {children && (
        <p className="studio-module-hint">{ui("copy.89e107ece602")}</p>
      )}
    </div>
  );
}
