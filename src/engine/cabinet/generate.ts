import { createPart, type Part } from "../parts";
import type { ResolvedCabinet } from "./model";
import type { CabinetContext } from "./modules/context";
import { generateCarcass } from "./modules/carcass";
import { generateCrowns } from "./modules/crowns";
import { generateShelves } from "./modules/shelves";
import { generateBack } from "./modules/back";
import { generateFronts } from "./modules/fronts";

/** One pipeline for every cabinet profile and the v1 adapter; no rendering dependencies. */
export function generateResolvedCabinet(cabinet: ResolvedCabinet): Part[] {
  const parts: Part[] = [];
  const bindings = new Map(
    cabinet.bindings.map((b) => [`${b.role}/${b.index}`, b]),
  );
  const context: CabinetContext = {
    cabinet,
    add(role, index, name, geometry) {
      const binding = bindings.get(`${role}/${index}`);
      if (!binding)
        throw new Error(`Brak powiązania części: ${role}/${index}.`);
      parts.push(
        createPart({
          ...geometry,
          id: binding.id,
          objectId: cabinet.id,
          role,
          name: binding.name ?? name,
          materialId: binding.materialId,
          grainAxis: binding.grainAxis,
          edges: { ...binding.edges },
        }),
      );
    },
  };
  for (const module of [
    generateCarcass,
    generateCrowns,
    generateShelves,
    generateBack,
    generateFronts,
  ])
    module(context);
  return parts;
}
