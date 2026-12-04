import { useEffect, useRef, useState } from "react";
import type { Project } from "../domain/schema";
import { ViewportController, type CameraView } from "../render/viewport";
export function Viewport({
  project,
  selected,
  angles,
  onPick,
}: {
  project: Project;
  selected: string | null;
  angles: Record<string, number>;
  onPick: (id: string, part: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null),
    controller = useRef<ViewportController | null>(null);
  const pick = useRef(onPick);
  useEffect(() => {
    pick.current = onPick;
  }, [onPick]);
  const [error, setError] = useState(false);
  const [view, setView] = useState<CameraView>("iso");
  useEffect(() => {
    try {
      controller.current = new ViewportController(host.current!, (id, part) =>
        pick.current(id, part),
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
  }, []);
  useEffect(() => {
    controller.current?.setProject(project);
  }, [project]);
  useEffect(() => {
    controller.current?.select(selected);
  }, [selected, project]);
  useEffect(() => {
    controller.current?.setDoorAngles(angles);
  }, [angles]);
  return (
    <section className="viewport" aria-label="Widok projektu">
      <div className="viewport-top">
        <span className="eyebrow">PRZESTRZEŃ PROJEKTOWA</span>
        <span className="unit-pill">
          mm · {project.objects.length} obiektów
        </span>
      </div>
      <div className="canvas-host" ref={host} />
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
