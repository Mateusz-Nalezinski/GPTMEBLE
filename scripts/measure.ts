import { performance } from "node:perf_hooks";
import { cpus, platform, release, totalmem } from "node:os";
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { exampleProject, makeObject } from "../src/library";
import { generateCutlist, generateParts } from "../src/engine";
const project = exampleProject();
project.objects = Array.from({ length: 200 }, (_, i) => {
  const o = makeObject("cabinet.basic", `bench-${i}`);
  if (o.type === "cabinet.basic")
    Object.assign(o.params, { shelfCount: 1, doorCount: 0, backThickness: 0 });
  o.position = [(i % 20) * 1000, 0, Math.floor(i / 20) * 600];
  return o;
});
const run = (fn: () => unknown) => {
  const results = Array.from({ length: 100 }, () => {
    const start = performance.now();
    fn();
    return performance.now() - start;
  }).sort((a, b) => a - b);
  return { medianMs: +results[50].toFixed(3), p95Ms: +results[95].toFixed(3) };
};
const manifest: Record<
  string,
  { file: string; isEntry?: boolean; imports?: string[] }
> = JSON.parse(readFileSync("dist/.vite/manifest.json", "utf8"));
const files = new Set<string>();
function collect(key: string) {
  const entry = manifest[key];
  if (!entry || files.has(entry.file)) return;
  files.add(entry.file);
  entry.imports?.forEach(collect);
}
Object.keys(manifest)
  .filter((key) => manifest[key].isEntry)
  .forEach(collect);
const initialGzip = [...files]
  .filter((f) => f.endsWith(".js"))
  .reduce((n, file) => n + gzipSync(readFileSync("dist/" + file)).length, 0);
console.log(
  JSON.stringify(
    {
      node: process.version,
      os: `${platform()} ${release()}`,
      cpu: cpus()[0]?.model,
      logicalCpus: cpus().length,
      ramGiB: +(totalmem() / 1024 ** 3).toFixed(1),
      parts: generateParts(project).length,
      engine: run(() => generateParts(project)),
      cutlist: run(() => generateCutlist(project)),
      initialJsGzipKiB: +(initialGzip / 1024).toFixed(2),
      initialBudgetPass: initialGzip <= 500 * 1024,
    },
    null,
    2,
  ),
);
if (initialGzip > 500 * 1024) process.exitCode = 1;
