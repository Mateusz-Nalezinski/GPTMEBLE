import type { ResolvedCabinet, CabinetRole } from "../model";
import type { Part } from "../../parts";
export type GeometryInput = Pick<
  Part,
  "width" | "height" | "thickness" | "plane" | "position"
> & { hinge?: Part["hinge"] };
export interface CabinetContext {
  cabinet: ResolvedCabinet;
  add: (
    role: CabinetRole,
    index: number,
    name: string,
    geometry: GeometryInput,
  ) => void;
}
