import { performance } from "node:perf_hooks";
import { compileDefinition } from "../src/hardware/authoring/compiler";
import {
  hingeDefinition,
  authoringExample,
} from "../src/hardware/authoring/examples";
import { poseAssembly } from "../src/hardware/motion";
const summary = (xs: number[]) => {
  xs.sort((a, b) => a - b);
  return {
    medianMs: +xs[Math.floor(xs.length / 2)].toFixed(3),
    p95Ms: +xs[Math.floor(xs.length * 0.95)].toFixed(3),
  };
};
const cold: number[] = [],
  warm: number[] = [],
  mount: number[] = [],
  pose: number[] = [];
const d = hingeDefinition();
for (let i = 0; i < 60; i++) {
  const data = hingeDefinition();
  data.product.sku = "MEASURE-" + i;
  let t = performance.now();
  compileDefinition(data);
  cold.push(performance.now() - t);
  t = performance.now();
  compileDefinition(data);
  warm.push(performance.now() - t);
  t = performance.now();
  authoringExample(d);
  mount.push(performance.now() - t);
}
const r = authoringExample(d);
for (let i = 0; i < 101; i++) {
  const t = performance.now();
  poseAssembly(r.scene, { [r.scene.motions[0].id]: i / 100 });
  pose.push(performance.now() - t);
}
console.log(
  JSON.stringify(
    {
      environment: { node: process.version, platform: process.platform },
      method: "Node CPU; no GPU/FPS/INP claim",
      coldCompile: summary(cold),
      cachedCompile: summary(warm),
      mountAndTechnology: summary(mount),
      poseAndBroadCollision: summary(pose),
      solids: r.scene.visual.length,
      fasteners: r.fastenings.length,
      productionReady: r.readiness.production,
    },
    null,
    2,
  ),
);
