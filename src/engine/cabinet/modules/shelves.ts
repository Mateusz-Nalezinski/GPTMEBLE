import type { CabinetContext } from "./context";
export function generateShelves({ cabinet: c, add }: CabinetContext) {
  const p = c.effective;
  for (let i = 0; i < p.shelfCount; i++)
    add("shelf", i, `Półka ${i + 1}`, {
      width: c.metrics.innerWidth,
      height: c.metrics.bodyDepth,
      thickness: p.thickness,
      plane: "xz",
      position: [
        p.thickness,
        p.thickness + (i + 1) * c.metrics.shelfClearance + i * p.thickness,
        p.backThickness,
      ],
    });
}
