import type { CabinetContext } from "./context";
export function generateCarcass({ cabinet: c, add }: CabinetContext) {
  const p = c.effective;
  for (const [role, x, name] of [
    ["side-left", 0, "Bok lewy"],
    ["side-right", p.width - p.thickness, "Bok prawy"],
  ] as const)
    add(role, 0, name, {
      width: c.metrics.bodyDepth,
      height: p.height,
      thickness: p.thickness,
      plane: "yz",
      position: [x, 0, p.backThickness],
    });
}
