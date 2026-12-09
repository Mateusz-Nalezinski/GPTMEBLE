import { FrontHardwareControls } from "./FrontHardwareControls";
import { basicLiftReferences, isBasicLift } from "../../hardware/authoring/basic-lifts";
import { productIdentity } from "../../hardware/authoring/compiler";
const basicLifts = basicLiftReferences();
import type { Project } from "../../domain/schema";
import type {
  ResolvedSectionFront,
  SectionFront,
} from "../../domain/section-fronts";
import type { SectionDoorResult } from "../../engine/cabinet/section-doors";
import { translate as t } from "../i18n";
import { NumberField } from "./NumberField";
export function FrontAssemblyControls({
  front,
  project,
  result,
  angles,
  onOpening,
  onUpdate,
}: {
  front: ResolvedSectionFront;
  project: Project;
  result?: SectionDoorResult;
  angles: Record<string, number>;
  onOpening: (id: string, n: number) => void;
  onUpdate: (p: Partial<Omit<SectionFront, "id" | "target">>) => boolean;
}) {
  const f = front.definition,
    id = front.panels[0].id.slice(0, -2),
    a = result?.frontAssemblies.find((a) => a.id === id);
  return (
    <>
      {f.frontVersion !== 3 && (
        <button
          data-ui-group="opening"
          onClick={() =>
            onUpdate({ frontVersion: 3, mechanism: front.mechanism })
          }
        >
          {t("front.upgrade")}
        </button>
      )}
      <label className="studio-module-policy" data-ui-group="opening">
        {t("front.system")}
        <select
          aria-label={t("front.system")}
          value={isBasicLift(f.hardwareSystem?.definition) ? productIdentity(f.hardwareSystem!.definition!.product) : front.mechanism}
          onChange={(e) => {
            const d = basicLifts.find(x=>productIdentity(x.product)===e.target.value);
            onUpdate({
              frontVersion: 3,
              mechanism: d ? d.compatibility.mechanisms[0] : e.target.value as SectionFront["mechanism"],
              kind: e.target.value === "swing" ? f.kind : "single",
              hand: "auto",
              ...(d ? {hardwareSystem:{mode:"manual",definition:d}, hinges:{mode:"auto"}} as const
                : isBasicLift(f.hardwareSystem?.definition) ? {hardwareSystem:{mode:"auto"}} as const : {}),
            });
          }}
        >
          {(
            [
              "swing",
              "lift-up",
              "drop-down",
              "fold-up",
              "up-over",
              "parallel-up",
              "fixed",
            ] as const
          ).map((v) => (
            <option key={v} value={v}>
              {t(`front.variant.${v}`)}
            </option>
          ))}
          <optgroup label="AVENTOS BASIC">
            {basicLifts.map(d=><option key={productIdentity(d.product)} value={productIdentity(d.product)}>{d.product.label}</option>)}
            {f.hardwareSystem?.definition && isBasicLift(f.hardwareSystem.definition) && f.hardwareSystem.definition.product.version===2 && <option value={productIdentity(f.hardwareSystem.definition.product)}>{f.hardwareSystem.definition.product.label} v2</option>}
          </optgroup>
        </select>
      </label>
      {f.frontVersion === 3 && (
        <>
          <p className="studio-format-note" data-ui-group="opening">
            {t(
              front.mechanism === "fixed"
                ? "front.fixedNote"
                : "front.conceptual",
            )}
          </p>
          {isBasicLift(f.hardwareSystem?.definition) && (
            <p className="studio-format-note" data-ui-group="opening">
              {t("front.basicLiftNote")}
            </p>
          )}
          {front.mechanism !== "fixed" && (
            <div data-ui-group="opening">
              <strong>{t("front.independent")}</strong>
              {(front.mechanism === "fold-up"
                ? [{ id, label: t("front.openAll") }]
                : front.panels.map((p, i) => ({
                    id: p.id,
                    label: `${t("front.panel")} ${i + 1}`,
                  }))
              ).map((p) => (
                <label key={p.id} className="studio-module-policy">
                  {p.label}
                  <input
                    aria-label={`${t("front.independent")} ${p.label}`}
                    type="range"
                    min="0"
                    max="100"
                    value={
                      ((angles[p.id] ??
                        angles[id] ??
                        angles[
                          project.objects.find((o) =>
                            p.id.startsWith(o.id + "/"),
                          )?.id ?? ""
                        ] ??
                        0) /
                        90) *
                      100
                    }
                    onChange={(e) =>
                      onOpening(p.id, Number(e.target.value) / 100)
                    }
                  />
                </label>
              ))}
            </div>
          )}
          <details className="studio-more" data-ui-group="opening">
            <summary>{t("front.advanced")}</summary>
            <NumberField
              label={t("front.thickness")}
              value={
                f.thickness ??
                project.objects.find((o) => o.id === id.split("/fronts/")[0])
                  ?.params.thickness ??
                18
              }
              onCommit={(n) => onUpdate({ thickness: n })}
            />
            {(f.kind === "double" || front.mechanism === "fold-up") && (
              <NumberField
                label={t("front.division")}
                value={f.division ?? 0.5}
                onCommit={(n) => onUpdate({ division: n })}
              />
            )}
            {(["left", "right", "top", "bottom", "between"] as const).map(
              (edge) => (
                <NumberField
                  key={edge}
                  label={t(`front.gap.${edge}`)}
                  value={f.gaps?.[edge] ?? f.gap}
                  onCommit={(n) => onUpdate({ gaps: { ...f.gaps, [edge]: n } })}
                />
              ),
            )}
            <details>
              <summary>{t("front.overhang")}</summary>
              {(["left", "right", "top", "bottom"] as const).map((edge) => (
                <NumberField
                  key={edge}
                  label={`${t("front.overhang")} ${t(`front.${edge}`)}`}
                  value={f.overhang?.[edge] ?? 0}
                  onCommit={(n) =>
                    onUpdate({ overhang: { ...f.overhang, [edge]: n } })
                  }
                />
              ))}
            </details>
            {front.panels.map((panel, i) => {
              const key = i === 0 ? "a" : "b";
              return (
                <div key={panel.id}>
                  <strong>
                    {t("front.panel")} {i + 1}
                  </strong>
                  <NumberField
                    label={`${t("front.panelThickness")} ${i + 1}`}
                    value={panel.thickness}
                    onCommit={(n) =>
                      onUpdate({
                        panelOverrides: {
                          ...f.panelOverrides,
                          [key]: { ...f.panelOverrides?.[key], thickness: n },
                        },
                      })
                    }
                  />
                  <label className="studio-module-policy">
                    {t("front.grain")} {i + 1}
                    <select
                      aria-label={`${t("front.grain")} ${i + 1}`}
                      value={f.panelOverrides?.[key]?.grainAxis ?? "height"}
                      onChange={(e) =>
                        onUpdate({
                          panelOverrides: {
                            ...f.panelOverrides,
                            [key]: {
                              ...f.panelOverrides?.[key],
                              grainAxis: e.target.value as
                                "height" | "width" | "none",
                            },
                          },
                        })
                      }
                    >
                      {(["height", "width", "none"] as const).map((axis) => (
                        <option key={axis} value={axis}>
                          {t(`front.grain.${axis}`)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="studio-module-policy">
                    {t("front.panelMaterial")} {i + 1}
                    <select
                      aria-label={`${t("front.panelMaterial")} ${i + 1}`}
                      value={f.panelOverrides?.[key]?.materialId ?? ""}
                      onChange={(e) =>
                        onUpdate({
                          panelOverrides: {
                            ...f.panelOverrides,
                            [key]: {
                              ...f.panelOverrides?.[key],
                              materialId: e.target.value || undefined,
                            },
                          },
                        })
                      }
                    >
                      <option value="">{t("front.inherit")}</option>
                      {project.materials.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              );
            })}
            <NumberField
              label={t("front.handleMass")}
              value={f.handleMassKg ?? 0}
              onCommit={(n) => onUpdate({ handleMassKg: n })}
            />
            <NumberField
              label={t("front.mass")}
              value={f.massKg ?? 0}
              onCommit={(n) => onUpdate({ massKg: n || undefined })}
            />
            <NumberField
              label={t("front.density")}
              value={f.densityKgM3 ?? 0}
              onCommit={(n) => onUpdate({ densityKgM3: n || undefined })}
            />
            <NumberField
              label={t("front.accessoryMass")}
              value={f.accessoryMassKg ?? 0}
              onCommit={(n) => onUpdate({ accessoryMassKg: n })}
            />
            <p>
              {a?.mass.kg === null
                ? t("front.massUnknown")
                : `${t("front.massKnown")}: ${a?.mass.kg?.toFixed(3) ?? t("front.unknown")}`}
            </p>
            {f.opening === "handle" && (
              <>
                <NumberField
                  label={t("front.handleX")}
                  value={f.handlePlacement?.x ?? front.panels.at(-1)!.width / 2}
                  onCommit={(n) =>
                    onUpdate({
                      handlePlacement: {
                        x: n,
                        y: f.handlePlacement?.y ?? 30,
                        orientation:
                          f.handlePlacement?.orientation ?? "horizontal",
                      },
                    })
                  }
                />
                <NumberField
                  label={t("front.handleY")}
                  value={f.handlePlacement?.y ?? 30}
                  onCommit={(n) =>
                    onUpdate({
                      handlePlacement: {
                        x:
                          f.handlePlacement?.x ??
                          front.panels.at(-1)!.width / 2,
                        y: n,
                        orientation:
                          f.handlePlacement?.orientation ?? "horizontal",
                      },
                    })
                  }
                />
                <label className="studio-module-policy">
                  {t("front.handleOrientation")}
                  <select
                    aria-label={t("front.handleOrientation")}
                    value={f.handlePlacement?.orientation ?? "horizontal"}
                    onChange={(e) =>
                      onUpdate({
                        handlePlacement: {
                          x:
                            f.handlePlacement?.x ??
                            front.panels.at(-1)!.width / 2,
                          y: f.handlePlacement?.y ?? 30,
                          orientation: e.target.value as
                            "horizontal" | "vertical",
                        },
                      })
                    }
                  >
                    <option value="horizontal">{t("front.horizontal")}</option>
                    <option value="vertical">{t("front.vertical")}</option>
                  </select>
                </label>
              </>
            )}
            <a
              href={`${import.meta.env.BASE_URL}fronts/QUICK_START.md`}
              download="FRONT_QUICK_START.md"
            >
              {t("front.quickStart")}
            </a>
            <a
              href={`${import.meta.env.BASE_URL}fronts/AI_CONTRACT.md`}
              download="FRONT_AI_CONTRACT.md"
            >
              {t("front.aiContract")}
            </a>
            <button
              onClick={() =>
                onUpdate({
                  gaps: undefined,
                  division: undefined,
                  thickness: undefined,
                  handlePlacement: undefined,
                  panelOverrides: undefined,
                })
              }
            >
              {t("front.clear")}
            </button>
          </details>
          <FrontHardwareControls
            front={f}
            result={result}
            onUpdate={onUpdate}
          />
          <details className="studio-more" data-ui-group="technology">
            <summary>{t("front.perimeter")}</summary>
            {a?.supports.map((s) => (
              <p key={s.edge}>
                {t(`front.${s.edge}`)}: {s.partId ?? t("front.unknown")} ·{" "}
                {s.overlayMm.toFixed(2)} mm · {s.fit}
              </p>
            ))}
          </details>
        </>
      )}
    </>
  );
}
