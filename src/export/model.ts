import type { Project } from "../domain/schema";
import { createModel } from "../render/model";
export async function exportModel(
  project: Project,
  format: "glb" | "obj",
  angles: Record<string, number> = {},
): Promise<Blob> {
  const model = createModel(project, format === "glb" ? 0.001 : 1);
  let equipment:
    | ReturnType<typeof import("../render/equipment").createEquipmentLayer>
    | undefined;
  try {
    model.setAngles(angles);
    if (project.schemaVersion === 2 && project.equipment.length) {
      const [{ resolveProjectEquipment }, { createEquipmentLayer }] =
        await Promise.all([
          import("../engine/cabinet/equipment"),
          import("../render/equipment"),
        ]);
      equipment = createEquipmentLayer(model, resolveProjectEquipment(project));
      equipment.setAngles(angles);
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
    equipment?.dispose();
    model.dispose();
  }
}
