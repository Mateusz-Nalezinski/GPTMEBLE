import { createRoot } from "react-dom/client";
import { createApi } from "./api";
import { loadLocalProject, loadPresets } from "./api/storage";
import type { Preset } from "./domain/schema";
import { App } from "./ui/App";
import "./ui/style.css";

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
  return createApi();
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
  <App api={api} initialNotice={notice} initialPresets={presets} />,
);
