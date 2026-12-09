import type { CabinetContext } from "./context";
export function generateBack({ cabinet: c, add }: CabinetContext) {
  const p = c.effective;
  if (p.backThickness > 0)
    add("back", 0, "Plecy", {
      width: p.width,
      height: p.height,
      thickness: p.backThickness,
      plane: "xy",
      position: [0, 0, 0],
    });
}
