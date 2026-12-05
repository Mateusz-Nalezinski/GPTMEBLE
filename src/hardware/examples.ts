import { resolveCabinet } from "../engine/cabinet";
import { generateResolvedCabinet } from "../engine/cabinet";
import type { HardwarePlan } from "./schema";
import { resolveHardware } from "./assembly";
export const demoCabinetInput = {
  id: "hardware-cabinet",
  instance: {
    modules: {
      dimensions: { width: 450, height: 720, depth: 560 },
      shelves: { count: 0 },
      fronts: { count: 1, gap: 1 },
    },
  },
};
export function hardwareExample(mode: "front" | "drawer" = "front") {
  const cabinet = resolveCabinet(
    mode === "front"
      ? demoCabinetInput
      : {
          ...demoCabinetInput,
          instance: {
            modules: {
              ...demoCabinetInput.instance.modules,
              fronts: { enabled: false, count: 0, gap: 1 },
            },
          },
        },
  );
  const parts = generateResolvedCabinet(cabinet),
    id = (role: string) => parts.find((p) => p.role === role)!.id;
  const product = (sku: string) => ({ manufacturer: "GTV", sku, version: 1 });
  const plan: HardwarePlan = {
    hardwareSchemaVersion: 1,
    cabinetId: cabinet.id,
    intents:
      mode === "front"
        ? [
            {
              id: "hinges",
              product: product("ZM-DCHCB09-3DBEO"),
              sectionId: "root",
              kind: "hinge",
              doorId: id("door"),
              sideId: id("side-left"),
              hand: "left",
              mounts: [
                { key: "lower", y: 100 },
                { key: "upper", y: 620 },
              ],
            },
            {
              id: "handle",
              product: product("UZ-G1-128-05"),
              sectionId: "root",
              kind: "handle",
              partId: id("door"),
              center: [398, 359],
              orientation: "vertical",
            },
          ]
        : [
            {
              id: "drawer",
              product: product("PK-0-H45-450"),
              sectionId: "root",
              kind: "slide",
              leftId: id("side-left"),
              rightId: id("side-right"),
              height: 100,
              frontSetback: 10,
              drawerWall: 16,
              drawerHeight: 150,
            },
          ],
  };
  return { cabinet, plan, assembly: resolveHardware(cabinet, plan) };
}
