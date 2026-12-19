import { useMemo, useState, useSyncExternalStore } from "react";
import { renderSheetSvg, type SheetDrawing } from "../hardware/technology/drawing";
import { Viewport } from "../ui/Viewport";
import { examples, prepareExample, type Example } from "./examples";
import "./preview.css";

const groups = ["Zawiasy", "Podnośniki", "Szuflady"] as const;
const audit = "https://github.com/Mateusz-Nalezinski/GPTMEBLE/blob/docs/selected-hardware-dossiers/docs/hardware/selected/implementation-audit.md";
const noop = () => {};
const offline = location.protocol === "file:";
declare global {
  interface Window { hardwarePreviewImages?: Record<string, string>; }
}

function download(contents: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const partNames: Record<string, string> = {
  "back": "Tył szuflady", "bottom": "Dno szuflady", "side-left": "Bok lewy", "side-right": "Bok prawy", "box-front": "Przód skrzynki", "front": "Front szuflady",
};
function drawingName(drawing: SheetDrawing) {
  return drawing.partId.includes("/drawer/") ? partNames[drawing.partId.split("/").at(-1) ?? ""] ?? drawing.name : drawing.name;
}

function Specimen({ example }: { example: Example }) {
  const demo = useMemo(() => {
    const result = prepareExample(example);
    for (const id of result.motionIds) result.api.setFrontOpening(id, 0.72);
    return result;
  }, [example]);
  const angles = useSyncExternalStore(demo.api.subscribe, demo.api.getSnapshot).doorAngles;
  const [opening, setOpening] = useState(72);
  const [boards, showBoards] = useState(true);
  const [selectedDrawing, setSelectedDrawing] = useState("");
  const drawing = demo.drawings.find(item => item.partId === selectedDrawing);
  const image = `${example.id}${boards ? "" : "-hardware"}.webp`;
  const fallbackSheet = "drawer" in example && (example.drawer.patch || example.drawer.width) ?
    demo.drawings.find(sheet=>sheet.partId.endsWith("/"+(boards?"front":"back"))) : undefined;
  const setPosition = (value: number) => {
    for (const id of demo.motionIds) demo.api.setFrontOpening(id, value / 100);
    setOpening(value);
  };
  return <section className="audit-specimen" aria-labelledby="fitting-title">
    <header className="audit-specimen-heading">
      <div>
        <p className="audit-code">{demo.sku}</p>
        <h2 id="fitting-title">{example.name}</h2>
        <p className="audit-context">{example.context}</p>
      </div>
      <span className="audit-status" data-partial={example.status === "PARTIAL"} title={example.status === "PASS*" ? "Odbiór w zakresie konfiguracji z audytu" : undefined}>{example.status}</span>
    </header>
    <div className="audit-stage">
      <Viewport project={demo.project} angles={angles} selected={null} onPick={noop} boardsVisible={boards} motionIds={demo.motionIds} />
      {fallbackSheet ? <img className="audit-fallback" alt={drawingName(fallbackSheet)}
        src={"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(renderSheetSvg(fallbackSheet,{callouts:true}))}/> :
      <img className="audit-fallback" alt={`Poglądowy widok ${example.name}${boards ? " w korpusie" : " bez płyt"}`} src={window.hardwarePreviewImages?.[image] ?? `./podglad/${image}`} />}
      <p className="audit-fallback">Widok statyczny · przeglądarka nie obsługuje WebGL</p>
      <button type="button" className="audit-toggle" aria-pressed={!boards} onClick={() => showBoards(!boards)}>{boards ? "Ukryj płyty" : "Pokaż płyty"}</button>
    </div>
    <div className="audit-motion">
      <button type="button" onClick={() => setPosition(0)}>Zamknij</button>
      <label>
        <span>{example.group === "Szuflady" ? "Wysunięcie" : "Otwarcie"} <output>{opening}%</output></span>
        <input type="range" min="0" max="100" value={opening} onChange={event => setPosition(Number(event.target.value))} />
      </label>
      <button type="button" onClick={() => setPosition(100)}>Otwórz</button>
    </div>
    <div className="audit-details">
      <details>
        <summary>Elementy zestawu{example.id === "71b3650" ? " na jeden front" : ""}</summary>
        <ul>{demo.hardware.map((line, index) => <li key={`${index}/${line}`}>{line}</li>)}</ul>
      </details>
      <details>
        <summary>Rysunki formatek ({demo.drawings.length})</summary>
        <div className="audit-drawing-controls">
          <label htmlFor="audit-drawing-part">Formatka</label>
          <select id="audit-drawing-part" value={selectedDrawing} onChange={event => setSelectedDrawing(event.target.value)}>
            <option value="">Wybierz formatkę</option>
            {demo.drawings.map(item => <option key={item.partId} value={item.partId}>{drawingName(item)}</option>)}
          </select>
          <button type="button" disabled={!drawing} onClick={() => drawing && download(renderSheetSvg(drawing), `${example.id}-${drawing.partId.split("/").slice(-2).join("-")}.svg`, "image/svg+xml")}>Pobierz SVG</button>
        </div>
        {drawing && <img className="audit-drawing" alt={`Rysunek formatki ${drawingName(drawing)}`} src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderSheetSvg(drawing))}`} />}
      </details>
    </div>
    <div className="audit-actions">
      <a href={`?studio=1&okucie=${example.id}`}>Otwórz w Studio</a>
      <button type="button" onClick={() => download(demo.api.serializeProject(), `gptmeble-${example.id}.json`, "application/json")}>Pobierz projekt JSON</button>
    </div>
    <p className="audit-note">W Studio zapisz zmiany przez „Pobierz projekt”. Odświeżenie otworzy przykład od początku. Model 3D i ruch są poglądowe. <a href={audit} target="_blank" rel="noreferrer">Audyt i źródła</a></p>
  </section>;
}

export function HardwarePreview({ initial }: { initial: Example }) {
  const [current, setCurrent] = useState(initial);
  const select = (example: Example) => {
    const url = new URL(location.href);
    url.searchParams.set("okucie", example.id);
    if (!offline) history.replaceState(null, "", url);
    setCurrent(example);
  };
  return <div className="audit-preview">
    <header className="audit-header">
      <div><p className="audit-brand">GPTMEBLE</p><h1>Okucia w 3D</h1></div>
      <span className="audit-revision">{examples.length} konfiguracji · PR #26</span>
    </header>
    <main className="audit-layout">
      <nav className="audit-list" aria-label="Okucia do obejrzenia">
        {groups.map(group => <section key={group}>
          <h2>{group}</h2>
          {examples.filter(example => example.group === group).map(example => <button key={example.id} type="button" onClick={() => select(example)} aria-current={current.id === example.id ? "true" : undefined}>{example.name}</button>)}
        </section>)}
      </nav>
      <label className="audit-mobile-selector">Wybierz okucie
        <select value={current.id} onChange={event => {
          const example = examples.find(item => item.id === event.target.value);
          if (example) select(example);
        }}>
          {groups.map(group => <optgroup key={group} label={group}>{examples.filter(example => example.group === group).map(example => <option key={example.id} value={example.id}>{example.name}</option>)}</optgroup>)}
        </select>
      </label>
      <Specimen key={current.id} example={current} />
    </main>
  </div>;
}
