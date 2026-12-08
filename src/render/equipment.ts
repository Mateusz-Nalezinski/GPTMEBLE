import * as THREE from "three";
import type { createModel } from "./model";
import type { Assembly } from "../hardware/assembly";
import type { Part } from "../engine";
import { hardwareGeometryPool } from "./hardware-geometry";
import { poseAssembly } from "../hardware/motion";
import { identityFrame, point, type Frame } from "../hardware/math";
import type { Vec } from "../hardware/schema";

/** Lazy adapter in the existing viewport. It consumes resolved frames, never board formulas. */
export function createEquipmentLayer(
  model: ReturnType<typeof createModel>,
  results: {
    cabinetId: string;
    parts: Part[];
    technology: { scene: Assembly };
  }[],
) {
  const geometries = hardwareGeometryPool();
  const metal = new THREE.MeshStandardMaterial({
    color: "#536064",
    roughness: 0.4,
    metalness: 0.65,
  });
  const proxy = new THREE.MeshStandardMaterial({
    color: "#d97706",
    roughness: 0.5,
  });
  const items = results.map((result) => {
    const scene = result.technology.scene,
      parent = model.objects.get(result.cabinetId)!;
    const visual = scene.visual.map((v) => {
      const geometry = geometries.get(v);
      const mesh = new THREE.Mesh(
        geometry,
        v.authoringGeometry?.proxy ? proxy : metal,
      );
      mesh.scale.fromArray(v.size);
      mesh.name = v.id;
      const intent = scene.plan.intents.find(
        (i) =>
          v.ownerId === `${scene.cabinetId}/hardware/${i.id}` ||
          v.ownerId.startsWith(`${scene.cabinetId}/hardware/${i.id}/`),
      );
      mesh.userData = {
        objectId: result.cabinetId,
        partId:
          intent?.kind === "hinge"
            ? intent.doorId
            : intent?.kind === "handle"
              ? intent.partId
              : scene.parts[0].id,
      };
      parent.add(mesh);
      model.meshes.push(mesh);
      return { v, mesh };
    });
    const fronts = result.parts
      .filter(
        (p) =>
          p.role === "door" &&
          scene.motions.some((m) => m.partIds.includes(p.id)),
      )
      .map((part) => {
        const mesh = model.partMeshes.get(part.id)!;
        // Remove the v1 display pivot; resolved multi-link surrogate supplies the whole frame.
        parent.add(mesh);
        return {
          part,
          mesh,
          motion: scene.motions.find((m) => m.partIds.includes(part.id)),
        };
      });
    return { result, visual, fronts };
  });
  const place = (mesh: THREE.Mesh, frame: Frame, size: Vec) => {
    mesh.position.fromArray(point(frame, size.map((v) => v / 2) as Vec));
    mesh.quaternion.setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(
        new THREE.Vector3(...frame.x),
        new THREE.Vector3(...frame.y),
        new THREE.Vector3(...frame.z),
      ),
    );
  };
  return {
    setAngles(angles: Record<string, number>) {
      for (const { result, visual, fronts } of items) {
        const scene = result.technology.scene;
        const posed = poseAssembly(
          { ...scene, world: identityFrame },
          Object.fromEntries(
            scene.motions.map((m) => [
              m.id,
              Math.min(1, Math.max(0, (angles[result.cabinetId] ?? 0) / m.max)),
            ]),
          ),
        );
        for (const { part, mesh } of fronts) {
          const c = posed.colliders.find((c) => c.id === part.id)!;
          place(mesh, c.frame, part.size);
        }
        for (const { v, mesh } of visual) {
          const p = posed.visual.find((p) => p.id === v.id)!;
          mesh.scale.fromArray(p.size);
          place(mesh, p.frame, p.size);
        }
      }
    },
    dispose() {
      for (const { visual } of items)
        for (const { mesh } of visual) {
          mesh.removeFromParent();
          const i = model.meshes.indexOf(mesh);
          if (i >= 0) model.meshes.splice(i, 1);
        }
      geometries.dispose();
      metal.dispose();
      proxy.dispose();
    },
  };
}
