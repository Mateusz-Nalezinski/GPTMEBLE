import { useState, useSyncExternalStore, useMemo } from "react";
import type { ProjectApi } from "../api";
import { resolveProjectSectionDoors } from "../engine/cabinet/section-doors";
import { workspaceForCabinet } from "../engine/cabinet/layout";
import { updateSectionDoors } from "../interaction/section-doors";
import { FrontHardwareControls } from "./studio/FrontHardwareControls";
import { translate as t } from "./i18n";
export function FrontSystemLab({ api }: { api: ProjectApi }) {
  const snapshot = useSyncExternalStore(api.subscribe, api.getSnapshot),
    [key, setKey] = useState("");
  const results = useMemo(
      () => resolveProjectSectionDoors(snapshot.project),
      [snapshot.project],
    ),
    options = results.flatMap((r) =>
      workspaceForCabinet(snapshot.project, r.cabinetId).fronts.map((f) => ({
        key: r.cabinetId + ":" + f.definition.id,
        front: f,
        result: r,
      })),
    );
  const selected = options.find((o) => o.key === key) ?? options[0];
  return (
    <details className="studio-more">
      <summary>Hardware Authoring v2 · {t("front.hardware")}</summary>
      <a
        href={`${import.meta.env.BASE_URL}fronts/HARDWARE_AI_CONTRACT.md`}
        download
      >
        {t("front.hardwareContract")}
      </a>
      <label>
        {t("front.panel")}
        <select
          aria-label="FrontAssembly"
          value={selected?.key ?? ""}
          onChange={(e) => setKey(e.target.value)}
        >
          {options.map((o) => (
            <option key={o.key} value={o.key}>
              {o.key}
            </option>
          ))}
        </select>
      </label>
      {selected && (
        <FrontHardwareControls
          key={selected.key}
          front={selected.front.definition}
          result={selected.result}
          onUpdate={(patch) =>
            api.execute(
              updateSectionDoors(
                api.getSnapshot().project,
                selected.result.cabinetId,
                selected.front.definition.id,
                patch,
              ),
              { expectedRevision: snapshot.revision },
            ).ok
          }
        />
      )}
    </details>
  );
}
