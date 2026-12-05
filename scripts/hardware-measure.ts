import { performance } from "node:perf_hooks";
import { mkdirSync, writeFileSync } from "node:fs";
import { cpus, platform, release } from "node:os";
import { loadCatalogue } from "../src/hardware/catalogue/library";
import { gtvCatalogueInput } from "../src/hardware/catalogue/gtv";
import { technologyExample } from "../src/hardware/technology/examples";
import { createTechnologySession } from "../src/hardware/technology/session";
import {
  buildSheetDrawing,
  renderSheetSvg,
} from "../src/hardware/technology/drawing";
const sample = (count: number, fn: () => unknown) => {
  const times = Array.from({ length: count }, () => {
    const t = performance.now();
    fn();
    return performance.now() - t;
  }).sort((a, b) => a - b);
  return {
    samples: count,
    medianMs: +times[Math.floor(count * 0.5)].toFixed(3),
    p95Ms: +times[Math.min(count - 1, Math.floor(count * 0.95))].toFixed(3),
  };
};
const input = gtvCatalogueInput(),
  load = sample(10, () => loadCatalogue(input)),
  lib = loadCatalogue(input),
  example = technologyExample("resize"),
  session = createTechnologySession(example.cabinet, example.plan, lib);
let update = 0;
const updates = sample(100, () =>
    session.execute({ type: "resize", width: 450 + (update++ % 20) * 10 }),
  ),
  query = sample(200, () => lib.search({ family: "handle.bar", pitch: 128 })),
  r = session.result,
  d = buildSheetDrawing(
    r.scene.parts.find((p) => p.role === "door")!,
    r.operations,
    r.scene.world,
  ),
  svg = sample(100, () => renderSheetSvg(d));
const report = {
  node: process.version,
  os: platform() + " " + release(),
  cpu: cpus()[0]?.model,
  products: lib.search().length,
  loadOnce: load,
  resizeFullPipeline: updates,
  indexQuery: query,
  svg,
  notes:
    "Local Node benchmark. Includes cabinet generation and checks; no renderer/GPU/AI measurement.",
};
mkdirSync("test-results", { recursive: true });
writeFileSync(
  "test-results/hardware-performance.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(JSON.stringify(report, null, 2));
