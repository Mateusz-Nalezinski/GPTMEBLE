import type { CabinetContext } from "./context";
export function generateCrowns({ cabinet: c, add }: CabinetContext) {
  const p = c.effective;
  for (const [role, y, name] of [
    ["bottom", 0, "Wieniec dolny"],
    ["top", p.height - p.thickness, "Wieniec górny"],
  ] as const)
    add(role, 0, name, {
      width: c.metrics.innerWidth,
      height: c.metrics.bodyDepth,
      thickness: p.thickness,
      plane: "xz",
      position: [p.thickness, y, p.backThickness],
    });
}
