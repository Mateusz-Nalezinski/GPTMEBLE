import { createRoot } from "react-dom/client";
import { lazy, Suspense } from "react";
import { createApi } from "./api";
import { loadLocalProject, loadPresets } from "./api/storage";
import type { Preset } from "./domain/schema";
import { Studio } from "./ui/studio/Studio";
import { studioProject } from "./interaction/carcass";
import "./ui/style.css";
const HardwareLab = lazy(() => import("./ui/HardwareLab"));
const App = lazy(() => import("./ui/App").then((m) => ({ default: m.App })));
const params = new URLSearchParams(location.search);
const legacy =
  params.get("legacy") === "1" ||
  params.get("aiLab") === "1" ||
  params.get("hardwareLab") === "1";

let notice = "";
function initialize() {
  try {
    const stored = loadLocalProject(localStorage);
    if (stored?.ok) return createApi(stored.data);
    if (stored && !stored.ok)
      notice =
        "Zapisany projekt jest niepoprawny. Wczytano przykład; poprzedni zapis zostanie zastąpiony dopiero po zmianie projektu.";
  } catch {
    notice =
      "Pamięć lokalna jest niedostępna. Używaj eksportu JSON do zapisu projektu.";
  }
  return createApi(legacy ? undefined : studioProject());
}
const api = initialize();
let presets: Preset[] = [];
try {
  presets = loadPresets(localStorage);
} catch {
  notice +=
    " Nie udało się odczytać lokalnych presetów. Możesz nadal pracować i eksportować JSON.";
}
/** Versioned, local integration surface; no server or network access required. */
declare global {
  interface Window {
    gptmeble: typeof api;
  }
}
window.gptmeble = api;
createRoot(document.getElementById("root")!).render(
  params.get("hardwareLab") === "1" ? (
    <Suspense fallback={<p>Ładowanie laboratorium okuć…</p>}>
      <HardwareLab api={api} />
    </Suspense>
  ) : legacy ? (
    <Suspense fallback={<p>Wczytywanie edytora klasycznego…</p>}>
      <App api={api} initialNotice={notice} initialPresets={presets} />
    </Suspense>
  ) : (
    <Studio api={api} initialNotice={notice} />
  ),
);
