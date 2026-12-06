import { useEffect, useRef, useState } from "react";
import type { Project } from "../domain/schema";
import { ViewportController, type CameraView } from "../render/viewport";
export function Viewport({
  project,
  selected,
  angles,
  onPick,
  onEquipmentReady,
  compact = false,
  mountXray = false,
}: {
  project: Project;
  selected: string | null;
  angles: Record<string, number>;
  onPick: (id: string, part: string) => void;
  onEquipmentReady?: (project: Project, cabinetIds: string[]) => void;
  compact?: boolean;
  mountXray?: boolean;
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
  const [view, setView] = useState<CameraView>("iso");
  useEffect(() => {
    try {
      controller.current = new ViewportController(
        host.current!,
        (id, part) => pick.current(id, part),
        compact,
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
  }, [compact]);
  useEffect(() => {
    let active = true;
    controller.current?.setProject(project);
    // Resolution errors are shown in the inspector; the board editor remains usable.
    void controller.current
      ?.loadEquipment(project)
      .then((ids) => {
        if (active) ready.current?.(project, ids ?? []);
      })
      .catch(() => {
        if (active) ready.current?.(project, []);
      });
    return () => {
      active = false;
    };
  }, [project]);
  useEffect(() => {
    controller.current?.setMountXray(mountXray);
  }, [mountXray]);
  useEffect(() => {
    controller.current?.select(selected);
  }, [selected, project]);
  useEffect(() => {
    controller.current?.setDoorAngles(angles);
  }, [angles]);
  return (
    <section
      className={`viewport${compact ? " viewport-compact" : ""}`}
      aria-label={compact ? "Podgląd 3D" : "Widok projektu"}
    >
      <div className="viewport-top">
        <span className="eyebrow">PRZESTRZEŃ PROJEKTOWA</span>
        <span className="unit-pill">
          mm · {project.objects.length} obiektów
        </span>
      </div>
      <div className="canvas-host" ref={host} />
      {compact && !error && (
        <button
          className="studio-3d-fit"
          aria-label="Dopasuj podgląd 3D"
          onClick={() => controller.current?.view("iso")}
        >
          ⛶
        </button>
      )}
      {error && (
        <div className="webgl-error" role="alert">
          <strong>Widok 3D jest niedostępny</strong>
          <p>
            Włącz WebGL i akcelerację sprzętową w przeglądarce. Nadal możesz
            edytować projekt, importować JSON i eksportować formatki.
          </p>
        </div>
      )}
      <div className="camera-bar" aria-label="Ustawienia kamery">
        {(
          [
            ["iso", "3D"],
            ["front", "Przód"],
            ["side", "Bok"],
            ["top", "Góra"],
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
          title="Dopasuj cały projekt do widoku"
        >
          Dopasuj
        </button>
      </div>
      <div className="viewport-bottom">
        <span>
          <i className="axis x" />X <i className="axis y" />Y{" "}
          <i className="axis z" />Z
        </span>
        <span>
          Obrót: przeciągnij · Zoom: kółko · Przesuwanie: prawy przycisk
        </span>
      </div>
    </section>
  );
}
