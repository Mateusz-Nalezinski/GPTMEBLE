import { createRoot } from "react-dom/client";
import { createApi } from "../api";
import { HardwarePreview } from "./HardwarePreview";
import { examples, prepareExample } from "./examples";
import { setLocale } from "../ui/i18n";
import { Studio } from "../ui/studio/Studio";
import "../ui/style.css";

const params = new URLSearchParams(location.search);
const example = examples.find(item => item.id === params.get("okucie")) ?? examples.find(item => item.id === "tandem-blumotion")!;
const demo = params.get("studio") === "1" ? prepareExample(example) : undefined;
const api = demo?.api ?? createApi();
declare global {
  interface Window { gptmeble: typeof api }
}
window.gptmeble = api;
setLocale("pl");
document.title = demo ? `${example.name} · GPTMEBLE Studio` : "Okucia w 3D · GPTMEBLE";

if (demo) for (const id of demo.motionIds) api.setFrontOpening(id, 0.72);
createRoot(document.getElementById("root")!).render(demo
  ? <Studio api={api} initialSelection={demo.selection} initialNotice="" />
  : <HardwarePreview initial={example} />);
