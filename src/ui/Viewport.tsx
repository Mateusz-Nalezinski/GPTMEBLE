import { getHardwareBundle } from "../hardware/authoring/document";
import { TechnicalMessage } from "./i18n/technology";
import { translate as ui } from "./i18n";
import { useEffect, useRef, useState } from "react";
import type { Project } from "../domain/schema";
import { ViewportController, type CameraView } from "../render/viewport";
export function Viewport({
  project,
  selected,
  selectedPart = null,
  angles,
  onPick,
  onEquipmentReady,
  compact = false,
  mountXray = false,
  boardsVisible = true,
  motionIds,
}: {
  project: Project;
  selected: string | null;
  selectedPart?: string | null;
  angles: Record<string, number>;
  onPick: (id: string, part: string) => void;
  onEquipmentReady?: (project: Project, cabinetIds: string[]) => void;
  compact?: boolean;
  mountXray?: boolean;
  boardsVisible?: boolean;
  motionIds?: readonly string[];
}) {
  const host = useRef<HTMLDivElement>(null),
    controller = useRef<ViewportController | null>(null);
  const pick = useRef(onPick);
  const ready = useRef(onEquipmentReady);
  useEffect(() => {
    pick.current = onPick;
    ready.current = onEquipmentReady;
  }, [onPick, onEquipmentReady]);
  const [error, setError] = useState(false);
  const [equipmentError, setEquipmentError] = useState<{
    project: Project;
    message: string;
  }>();
  const [view, setView] = useState<CameraView>("iso");
  useEffect(() => {
    try {
      controller.current = new ViewportController(
        host.current!,
        (id, part) => pick.current(id, part),
        compact || Boolean(motionIds),
      );
    } catch {
      // WebGL availability is known only after attempting external renderer initialization.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError(true);
    }
    return () => {
      controller.current?.dispose();
      controller.current = null;
    };
  }, [compact, motionIds]);
  useEffect(() => {
    let active = true;
    controller.current?.setProject(project);
    // Resolution errors are shown in the inspector; the board editor remains usable.
    void controller.current
      ?.loadEquipment(project)
      .then((ids) => {
        if (active) ready.current?.(project, ids ?? []);
      })
      .catch((e: unknown) => {
        if (active && getHardwareBundle(project))
          setEquipmentError({
            project,
            message: e instanceof Error ? e.message : String(e),
          });
        if (active) ready.current?.(project, []);
      });
    return () => {
      active = false;
    };
  }, [project]);
  useEffect(() => {
    if (motionIds) controller.current?.fitModelMotion(motionIds);
  }, [project, motionIds]);
  useEffect(() => {
    controller.current?.setBoardsVisible(boardsVisible);
  }, [boardsVisible, project]);
  useEffect(() => {
    controller.current?.setMountXray(mountXray);
  }, [mountXray]);
  useEffect(() => {
    controller.current?.select(selected, selectedPart);
  }, [selected, selectedPart, project]);
  useEffect(() => {
    controller.current?.setDoorAngles(angles);
  }, [angles]);
  return (
    <section
      className={`viewport${compact ? " viewport-compact" : ""}`}
      aria-label={compact ? ui("copy.0d441d462a1c") : "Widok projektu"}
    >
      <div className="viewport-top">
        <span className="eyebrow">{ui("copy.6d0c5a4f1c91")}</span>
        <span className="unit-pill">
          {ui("copy.edbf5a92da32")}
          {project.objects.length}
          {ui("copy.0c0c1702cf61")}
        </span>
      </div>
      <div className="canvas-host" ref={host} />
      {compact && !error && (
        <button
          className="studio-3d-fit"
          aria-label={ui("copy.adfcc4126081")}
          onClick={() => controller.current?.view("iso")}
        >
          ⛶
        </button>
      )}
      {equipmentError?.project === project && (
        <p role="alert">
          <TechnicalMessage
            diagnostic={{
              code: "HARDWARE_LOAD",
              message: equipmentError.message,
            }}
          />
        </p>
      )}
      {error && (
        <div className="webgl-error" role="alert">
          <strong>{ui("copy.b47403aaf111")}</strong>
          <p>{ui("copy.16ce3333f75c")}</p>
        </div>
      )}
      <div className="camera-bar" aria-label={ui("product.cameraSettings")}>
        {(
          [
            ["iso", "3D"],
            ["front", ui("copy.206d9d05abd1")],
            ["side", ui("copy.fa49e763cce4")],
            ["top", ui("copy.0d18072f63d1")],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            className={view === key ? "active" : ""}
            onClick={() => {
              setView(key);
              controller.current?.view(key);
            }}
          >
            {label}
          </button>
        ))}
        <span className="divider" />
        <button
          onClick={() => controller.current?.view()}
          title={ui("copy.cf44f2cf91aa")}
        >
          {ui("copy.10c79152695e")}
        </button>
      </div>
      <div className="viewport-bottom">
        <span>
          <i className="axis x" />X <i className="axis y" />Y{" "}
          <i className="axis z" />Z
        </span>
        <span>{ui("copy.e3f70baaba62")}</span>
      </div>
    </section>
  );
}
