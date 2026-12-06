import { createPart, type Part } from "../../parts";
import type { ResolvedCabinetLayout } from "../../../domain/layout";

export function generateInterior(
  layout: ResolvedCabinetLayout,
  frontEdge: string,
): Part[] {
  return layout.modules.map((m, i) => {
    const shelf = m.definition.kind === "shelf";
    return createPart({
      id: m.partId,
      objectId: layout.layout.cabinetId,
      role: shelf ? "shelf" : "partition",
      name: `${shelf ? "Półka" : "Przegroda"} ${i + 1}`,
      width: shelf ? m.width : layout.depth,
      height: shelf ? layout.depth : m.height,
      thickness: layout.thickness,
      plane: shelf ? "xz" : "yz",
      position: [m.x, m.y, layout.z],
      materialId: m.materialId,
      grainAxis: shelf ? "width" : "height",
      edges: shelf ? { top: frontEdge } : { right: frontEdge },
    });
  });
}
