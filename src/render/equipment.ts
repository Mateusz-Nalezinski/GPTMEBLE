import * as THREE from "three";
import type { createModel } from "./model";
import type { FunctionalCabinet } from "../engine/cabinet/equipment";
import { motionFrame } from "../hardware/motion";
import { compose, identityFrame, point, type Frame } from "../hardware/math";
import type { Vec } from "../hardware/schema";

/** Lazy adapter in the existing viewport. It consumes resolved frames, never board formulas. */
export function createEquipmentLayer(
  model: ReturnType<typeof createModel>,
  results: FunctionalCabinet[],
) {
  const box = new THREE.BoxGeometry(1, 1, 1);
  const cylinder = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
  const metal = new THREE.MeshStandardMaterial({
    color: "#536064",
    roughness: 0.4,
    metalness: 0.65,
  });
  const items = results.map((result) => {
    const scene = result.technology.scene,
      parent = model.objects.get(result.cabinetId)!;
    const visual = scene.visual.map((v) => {
      const mesh = new THREE.Mesh(v.shape === "box" ? box : cylinder, metal);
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
        const pose = (id?: string, stage?: number) => {
          const m = scene.motions.find((m) => m.id === id);
          return m
            ? motionFrame(
                m,
                Math.min(
                  1,
                  Math.max(0, (angles[result.cabinetId] ?? 0) / m.max),
                ),
                stage,
              )
            : identityFrame;
        };
        for (const { part, mesh, motion } of fronts)
          place(
            mesh,
            compose(pose(motion?.id), {
              ...identityFrame,
              origin: part.position,
            }),
            part.size,
          );
        for (const { v, mesh } of visual)
          place(mesh, compose(pose(v.motionId, v.stage), v.frame), v.size);
      }
    },
    dispose() {
      for (const { visual } of items)
        for (const { mesh } of visual) {
          mesh.removeFromParent();
          const i = model.meshes.indexOf(mesh);
          if (i >= 0) model.meshes.splice(i, 1);
        }
      box.dispose();
      cylinder.dispose();
      metal.dispose();
    },
  };
}
