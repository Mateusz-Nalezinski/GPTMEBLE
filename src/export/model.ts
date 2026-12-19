import type { Project } from "../domain/schema";
import { createModel } from "../render/model";
import { isSectionDoorLayout } from "../domain/layout";
export async function exportModel(
  project: Project,
  format: "glb" | "obj",
  angles: Record<string, number> = {},
): Promise<Blob> {
  const model = createModel(project, format === "glb" ? 0.001 : 1);
  let equipment:
    | ReturnType<typeof import("../render/equipment").createEquipmentLayer>
    | undefined;
  let mounts:
    | ReturnType<
        typeof import("../render/interior-mounts").createInteriorMountLayer
      >
    | undefined;
  try {
    model.setAngles(angles);
    if (
      project.schemaVersion !== 1 &&
      (project.equipment.length ||
        (project.schemaVersion === 3 &&
          project.layouts.some(
            (l) => isSectionDoorLayout(l) && l.fronts.length,
          )))
    ) {
      const [{ resolveProjectEquipment }, { createEquipmentLayer }] =
        await Promise.all([
          import("../engine/cabinet/equipment"),
          import("../render/equipment"),
        ]);
      const { resolveProjectSectionDoors } =
        await import("../engine/cabinet/section-doors");
      equipment = createEquipmentLayer(model, [
        ...resolveProjectEquipment(project),
        ...resolveProjectSectionDoors(project),
      ]);
      equipment.setAngles(angles);
    }
    if (
      project.schemaVersion === 3 &&
      project.layouts.some((l) => l.layoutVersion !== 1)
    ) {
      const [{ resolveProjectInteriorMounts }, { createInteriorMountLayer }] =
        await Promise.all([
          import("../engine/cabinet/interior-mounts"),
          import("../render/interior-mounts"),
        ]);
      mounts = createInteriorMountLayer(
        model,
        resolveProjectInteriorMounts(project),
        false,
      );
    }
    model.root.updateMatrixWorld(true);
    if (format === "obj") {
      const { OBJExporter } =
        await import("three/addons/exporters/OBJExporter.js");
      return new Blob(
        [
          "# GPTMEBLE: units mm; X width, Y up, front +Z; no MTL\n",
          new OBJExporter().parse(model.root),
        ],
        { type: "text/plain" },
      );
    }
    const { GLTFExporter } =
      await import("three/addons/exporters/GLTFExporter.js");
    const output = await new GLTFExporter().parseAsync(model.root, {
      binary: true,
    });
    if (!(output instanceof ArrayBuffer))
      throw new Error("Eksporter nie zwrócił GLB.");
    return new Blob([output], { type: "model/gltf-binary" });
  } finally {
    mounts?.dispose();
    equipment?.dispose();
    model.dispose();
  }
}
