import type { CabinetContext } from "./context";
export function generateFronts({ cabinet: c, add }: CabinetContext) {
  const p = c.effective;
  if (!p.doorCount) return;
  const fw = c.metrics.doorWidth!;
  for (let i = 0; i < p.doorCount; i++) {
    const x = p.gap + i * (fw + p.gap),
      z = p.backThickness + c.metrics.bodyDepth;
    add("door", i, `Front ${i + 1}`, {
      width: fw,
      height: c.metrics.doorHeight!,
      thickness: p.thickness,
      plane: "xy",
      position: [x, p.gap, z],
      hinge: {
        pivot: [i === 0 ? x : x + fw, p.gap, z + p.thickness],
        direction: i === 0 ? -1 : 1,
        maxAngleDeg: 110,
      },
    });
  }
}
