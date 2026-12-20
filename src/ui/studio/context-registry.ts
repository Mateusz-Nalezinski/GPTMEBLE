import type { MessageKey } from "../i18n";
import type { Project } from "../../domain/schema";
import { addInteriorModule } from "../../interaction/interior";
import { addFrontAssembly } from "../../interaction/section-doors";
import { addDrawer } from "../../interaction/drawers";

export type ContextKind =
  "project" | "cabinet" | "space" | "shelf" | "partition" | "front" | "drawer" | "part";
export type GraphicKind =
  | "cabinet"
  | "panel"
  | "shelf"
  | "partition"
  | "door"
  | "drawer"
  | "dimensions"
  | "move"
  | "material"
  | "back"
  | "more"
  | "mount"
  | "remove"
  | "open"
  | "presets";
export interface ContextAction {
  id: string;
  categoryId: "body" | "interior" | "fronts" | "finish";
  titleKey: MessageKey;
  descriptionKey: MessageKey;
  graphic: GraphicKind;
  targets: readonly ContextKind[];
  handler: "command" | "navigate" | "view";
  draggable?: "shelf" | "partition" | "door";
  requiresInterior?: true;
  order: number;
}
const define = (
  id: string,
  titleKey: MessageKey,
  graphic: GraphicKind,
  targets: ContextAction["targets"],
  extra: Partial<ContextAction> = {},
): ContextAction => ({
  id,
  titleKey,
  graphic,
  targets,
  descriptionKey: titleKey,
  categoryId: "body",
  handler: "navigate",
  order: 0,
  ...extra,
});
/** Presentation adapter only. Handlers use the existing API and interaction builders. */
export const contextActions: readonly ContextAction[] = [
  define("add-cabinet", "action.addCabinet", "cabinet", ["project"], {
    handler: "command",
  }),
  define("presets", "action.presets", "presets", ["project"], { order: 1 }),
  define("add-panel", "action.addPanel", "panel", ["project"], {
    handler: "command",
    order: 2,
  }),
  define("dimensions", "action.dimensions", "dimensions", [
    "cabinet",
    "shelf",
    "partition",
    "front",
    "part",
    "drawer",
  ]),
  define("interior", "action.interior", "cabinet", ["cabinet"], {
    order: 1,
    handler: "view",
    requiresInterior: true,
  }),
  define(
    "material",
    "action.material",
    "material",
    ["cabinet", "shelf", "partition", "front", "part"],
    { order: 2, categoryId: "finish" },
  ),
  define("back", "action.backPanel", "back", ["cabinet"], {
    order: 3,
    categoryId: "finish",
  }),
  define("more", "action.more", "more", ["cabinet", "space", "front", "part"], {
    order: 8,
  }),
  define("shelf", "action.shelf", "shelf", ["space"], {
    order: 0,
    categoryId: "interior",
    handler: "command",
    draggable: "shelf",
    requiresInterior: true,
  }),
  define("partition", "action.partition", "partition", ["space"], {
    order: 1,
    categoryId: "interior",
    handler: "command",
    draggable: "partition",
    requiresInterior: true,
  }),
  define("doors", "action.doors", "door", ["space"], {
    descriptionKey: "action.doorsDescription",
    order: 2,
    categoryId: "fronts",
    draggable: "door",
    requiresInterior: true,
  }),
  define("drawer", "drawer.add", "drawer", ["space"], {
    order: 3,
    categoryId: "interior",
    handler: "command",
    requiresInterior: true,
  }),
  define("move", "action.move", "move", ["shelf", "partition"], { order: 0 }),
  define("center", "action.center", "dimensions", ["shelf", "partition"], {
    order: 3,
    handler: "command",
  }),
  define("mounting", "action.mounting", "mount", ["shelf", "partition"], {
    order: 4,
    categoryId: "interior",
  }),
  define("remove", "action.remove", "remove", ["shelf", "partition", "drawer"], {
    order: 5,
    handler: "command",
  }),
  define("toggle", "action.openClose", "open", ["front", "drawer"], {
    order: -1,
    handler: "view",
  }),
  define("opening", "action.opening", "open", ["front"], {
    order: 1,
    categoryId: "fronts",
  }),
  define("handle", "action.handle", "door", ["front"], {
    order: 3,
    categoryId: "fronts",
  }),
];
export function actionsFor(kind: ContextKind) {
  return contextActions
    .filter((a) => a.targets.includes(kind))
    .sort((a, b) => a.order - b.order);
}
export function makeContextAddition(
  project: Project,
  cabinetId: string,
  target: string,
  kind: "shelf" | "partition" | "door" | "drawer",
) {
  if (kind === "drawer") {
    const added = addDrawer(project, cabinetId, target);
    return {
      command: added.command,
      selection: { kind: "drawer" as const, id: added.drawerId },
    };
  }
  if (kind === "door") {
    const added = addFrontAssembly(project, cabinetId, target, "swing");
    return {
      command: added.command,
      selection: { kind: "front" as const, id: added.frontId },
    };
  }
  const added = addInteriorModule(project, cabinetId, target, kind);
  return {
    command: added.command,
    selection: { kind: "module" as const, id: added.moduleId },
  };
}

export const frontVariants = [
  "left",
  "right",
  "double",
  "lift-up",
  "drop-down",
  "fold-up",
  "up-over",
  "parallel-up",
  "fixed",
] as const;
export type FrontVariant = (typeof frontVariants)[number];
