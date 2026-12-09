import * as THREE from "three";
import type { createModel } from "./model";
import type { InteriorMountResult } from "../engine/cabinet/interior-mounts";
import { point } from "../hardware/math";

/** A pure adapter of resolved mounting frames. No hole, product or cabinet calculations here. */
export function createInteriorMountLayer(
  model: ReturnType<typeof createModel>,
  results: InteriorMountResult[],
  xray: boolean,
) {
  const cylinder = new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
    box = new THREE.BoxGeometry(1, 1, 1);
  const metal = new THREE.MeshStandardMaterial({
    color: "#526171",
    metalness: 0.6,
    roughness: 0.4,
  });
  const wood = new THREE.MeshStandardMaterial({
    color: "#bd925b",
    roughness: 0.85,
  });
  const materials = new Map<
    THREE.MeshStandardMaterial,
    { opacity: number; transparent: boolean; depthWrite: boolean }
  >();
  if (xray)
    for (const mesh of model.partMeshes.values()) {
      const list = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const m of list)
        if (m instanceof THREE.MeshStandardMaterial && !materials.has(m)) {
          materials.set(m, {
            opacity: m.opacity,
            transparent: m.transparent,
            depthWrite: m.depthWrite,
          });
          m.opacity = 0.16;
          m.transparent = true;
          m.depthWrite = false;
          m.needsUpdate = true;
        }
    }
  const meshes: THREE.Mesh[] = [];
  for (const result of results) {
    const parent = model.objects.get(result.cabinetId);
    if (!parent) continue;
    for (const mount of result.mounts)
      for (const v of mount.visual) {
        const mesh = new THREE.Mesh(
          v.shape === "cylinder" ? cylinder : box,
          mount.family === "joint.dowel" ? wood : metal,
        );
        mesh.name = v.id;
        mesh.scale.fromArray(v.size);
        mesh.position.fromArray(
          point(v.frame, v.size.map((n) => n / 2) as [number, number, number]),
        );
        mesh.quaternion.setFromRotationMatrix(
          new THREE.Matrix4().makeBasis(
            new THREE.Vector3(...v.frame.x),
            new THREE.Vector3(...v.frame.y),
            new THREE.Vector3(...v.frame.z),
          ),
        );
        mesh.userData = {
          objectId: result.cabinetId,
          partId: mount.edgeId,
          mountId: mount.id,
        };
        parent.add(mesh);
        model.meshes.push(mesh);
        meshes.push(mesh);
      }
  }
  return {
    count: meshes.length,
    xrayActive: materials.size > 0,
    dispose() {
      for (const mesh of meshes) {
        mesh.removeFromParent();
        const i = model.meshes.indexOf(mesh);
        if (i >= 0) model.meshes.splice(i, 1);
      }
      for (const [m, original] of materials)
        Object.assign(m, { ...original, needsUpdate: true });
      cylinder.dispose();
      box.dispose();
      metal.dispose();
      wood.dispose();
    },
  };
}
