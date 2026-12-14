import { motionTransform, anglesToMotionState } from "../hardware/motion";
import { point } from "../hardware/math";
import * as THREE from "three";
import type { Project } from "../domain/schema";
import { generateParts, resolveProjectDrawers } from "../engine";

/** Shared geometry/materials per model; positions are converted from mm here. */
export function createModel(
  project: Project,
  unitScale = 0.001,
  outlines = false,
) {
  const root = new THREE.Group();
  root.name = project.name;
  root.scale.setScalar(unitScale);
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const parts = generateParts(project);
  // Large viewport scenes batch static plates by material. Exports keep individual named meshes.
  const useInstances = outlines && parts.length >= 300;
  const edgeGeometry =
    outlines && !useInstances ? new THREE.EdgesGeometry(geometry) : null;
  const edgeMaterial = new THREE.LineBasicMaterial({
    color: "#35433d",
    transparent: true,
    opacity: 0.35,
  });
  const materials = new Map(
    project.materials.map((m) => [
      m.id,
      new THREE.MeshStandardMaterial({
        color: m.color,
        roughness: 0.8,
        metalness: 0,
      }),
    ]),
  );
  const objects = new Map<string, THREE.Group>();
  const hinges: {
    objectId: string;
    pivot: THREE.Group;
    direction: number;
    maxAngleDeg: number;
    axis: "x" | "y";
  }[] = [];
  const articulated: { part: (typeof parts)[number]; mesh: THREE.Mesh }[] = [];
  const articulatedDrawerRunners: {
    mesh: THREE.Mesh;
    objectId: string;
    base: [number, number, number];
    graph: NonNullable<(typeof parts)[number]["frontMotion"]>["graph"];
    motionId: string;
  }[] = [];
  const meshes: THREE.Mesh[] = [];
  const partMeshes = new Map<string, THREE.Mesh>();
  const batches = new Map<string, THREE.Mesh[]>();
  const instances: THREE.InstancedMesh[] = [];
  for (const object of project.objects) {
    const group = new THREE.Group();
    group.name = object.id;
    group.position.fromArray(object.position);
    group.rotation.y = THREE.MathUtils.degToRad(object.rotationYDeg);
    root.add(group);
    objects.set(object.id, group);
  }
  for (const part of parts) {
    const parent = objects.get(part.objectId)!;
    const mesh = new THREE.Mesh(geometry, materials.get(part.materialId));
    mesh.name = part.id;
    partMeshes.set(part.id, mesh);
    mesh.userData = { objectId: part.objectId, partId: part.id };
    mesh.scale.fromArray(part.size);
    mesh.position.set(
      ...(part.position.map((v, i) => v + part.size[i] / 2) as [
        number,
        number,
        number,
      ]),
    );
    if (outlines && edgeGeometry)
      mesh.add(new THREE.LineSegments(edgeGeometry, edgeMaterial));
    if (part.frontMotion) {
      parent.add(mesh);
      articulated.push({ part, mesh });
    } else if (part.hinge) {
      const pivot = new THREE.Group();
      pivot.position.fromArray(part.hinge.pivot);
      mesh.position.sub(pivot.position);
      pivot.add(mesh);
      parent.add(pivot);
      hinges.push({
        objectId: part.objectId,
        pivot,
        direction: part.hinge.direction,
        maxAngleDeg: part.hinge.maxAngleDeg,
        axis: part.hinge.axis ?? "y",
      });
    } else {
      parent.add(mesh);
      if (useInstances) {
        // Invisible per-object proxies retain exact selection bounds without extra draw calls.
        mesh.visible = false;
        const batch = batches.get(part.materialId) ?? [];
        batch.push(mesh);
        batches.set(part.materialId, batch);
      }
    }
    if (part.hinge || part.frontMotion || !useInstances) meshes.push(mesh);
  }
  // Schematic renderer-only tracks: use the resolved drawer envelope and motion
  // graph, but keep these meshes out of cutlists and do not imply OEM dimensions.
  const runnerMaterials = [
    new THREE.MeshStandardMaterial({ color: "#53636a", metalness: 0.72, roughness: 0.38 }),
    new THREE.MeshStandardMaterial({ color: "#a5b1b5", metalness: 0.68, roughness: 0.42 }),
  ];
  if (project.schemaVersion === 3) {
    for (const layout of project.layouts) {
      if (layout.layoutVersion !== 4 || !layout.drawers.length) continue;
      const parent = objects.get(layout.cabinetId);
      if (!parent) continue;
      for (const drawer of resolveProjectDrawers(project, layout.cabinetId)) {
        const assemblyId = `${layout.cabinetId}/drawers/${drawer.key}`;
        const movingPart = parts.find((part) => part.frontMotion?.assemblyId === assemblyId);
        const graph = movingPart?.frontMotion?.graph;
        const motionId = graph?.find((motion) => motion.kind === "slide")?.id;
        if (!graph || !motionId) continue;
        const railLength = drawer.fit.railLength;
        const railWidth = 6;
        const railY = drawer.params.floorY + Math.min(drawer.params.height * 0.35, 40);
        const z = drawer.z + railLength / 2;
        const leftFixedX = drawer.x - drawer.fit.clearance / 2;
        const rightFixedX = drawer.x + drawer.fit.outerWidth + drawer.fit.clearance / 2;
        const leftMovingX = drawer.x - railWidth / 2 - 2;
        const rightMovingX = drawer.x + drawer.fit.outerWidth + railWidth / 2 + 2;
        const addRunner = (
          side: "left" | "right",
          member: "fixed" | "moving",
          x: number,
          y: number,
        ) => {
          const mesh = new THREE.Mesh(geometry, runnerMaterials[member === "fixed" ? 0 : 1]);
          mesh.name = `${layout.cabinetId}/hardware/drawer/${drawer.key}/runner-${side}-${member}`;
          mesh.userData = {
            objectId: layout.cabinetId,
            partId: mesh.name,
            hardwareKind: "drawer-runner-schematic",
            approximate: true,
          };
        mesh.scale.set(railWidth, 10, railLength);
          mesh.position.set(x, y, z);
          parent.add(mesh);
          if (member === "moving")
            articulatedDrawerRunners.push({ mesh, objectId: layout.cabinetId, base: [x, y, z], graph, motionId });
        };
        // The side-mounted strips are visible stand-ins, not OEM runner profiles.
        // Mounting stations, section geometry and drilling remain source-gated.
        addRunner("left", "fixed", leftFixedX, railY);
        addRunner("right", "fixed", rightFixedX, railY);
        addRunner("left", "moving", leftMovingX, railY);
        addRunner("right", "moving", rightMovingX, railY);
      }
    }
  }
  for (const [materialId, batch] of batches) {
    const instanced = new THREE.InstancedMesh(
      geometry,
      materials.get(materialId),
      batch.length,
    );
    instanced.name = `plates/${materialId}`;
    instanced.userData.parts = batch.map((mesh) => mesh.userData);
    batch.forEach((mesh, index) => {
      mesh.updateMatrix();
      mesh.parent!.updateMatrix();
      instanced.setMatrixAt(
        index,
        new THREE.Matrix4().multiplyMatrices(mesh.parent!.matrix, mesh.matrix),
      );
    });
    instanced.instanceMatrix.needsUpdate = true;
    root.add(instanced);
    instances.push(instanced);
    meshes.push(instanced);
  }
  return {
    root,
    objects,
    hinges,
    meshes,
    partMeshes,
    /** Fast path for the simple carcass studio: retain meshes, geometry and materials. */
    updateProject(next: Project) {
      const nextParts = generateParts(next);
      if (
        useInstances ||
        hinges.length ||
        articulated.length ||
        nextParts.some((p) => p.hinge || p.frontMotion) ||
        nextParts.length !== partMeshes.size ||
        next.objects.length !== objects.size ||
        next.materials.length !== materials.size ||
        next.objects.some((o) => !objects.has(o.id)) ||
        next.materials.some((m) => !materials.has(m.id)) ||
        nextParts.some(
          (p) => !partMeshes.has(p.id) || !materials.has(p.materialId),
        )
      )
        return false;
      next.materials.forEach((m) => materials.get(m.id)!.color.set(m.color));
      next.objects.forEach((o) => {
        const group = objects.get(o.id)!;
        group.position.fromArray(o.position);
        group.rotation.y = THREE.MathUtils.degToRad(o.rotationYDeg);
      });
      nextParts.forEach((p) => {
        const mesh = partMeshes.get(p.id)!;
        mesh.scale.fromArray(p.size);
        mesh.position.set(
          p.position[0] + p.size[0] / 2,
          p.position[1] + p.size[1] / 2,
          p.position[2] + p.size[2] / 2,
        );
        mesh.material = materials.get(p.materialId)!;
      });
      root.name = next.name;
      root.updateMatrixWorld(true);
      return true;
    },
    setAngles(angles: Record<string, number>) {
      for (const { part, mesh } of articulated) {
        const info = part.frontMotion!,
          frame = motionTransform(
            info.graph,
            info.motionId,
            anglesToMotionState(info.graph, angles, part.objectId),
          );
        mesh.position.fromArray(
          point(
            frame,
            part.position.map((v, i) => v + part.size[i] / 2) as [
              number,
              number,
              number,
            ],
          ),
        );
        mesh.quaternion.setFromRotationMatrix(
          new THREE.Matrix4().makeBasis(
            new THREE.Vector3(...frame.x),
            new THREE.Vector3(...frame.y),
            new THREE.Vector3(...frame.z),
          ),
        );
      }
      for (const runner of articulatedDrawerRunners) {
        const frame = motionTransform(
          runner.graph,
          runner.motionId,
          anglesToMotionState(runner.graph, angles, runner.objectId),
        );
        runner.mesh.position.fromArray(point(frame, runner.base));
        runner.mesh.quaternion.setFromRotationMatrix(
          new THREE.Matrix4().makeBasis(
            new THREE.Vector3(...frame.x),
            new THREE.Vector3(...frame.y),
            new THREE.Vector3(...frame.z),
          ),
        );
      }
      for (const hinge of hinges)
        hinge.pivot.rotation[hinge.axis] =
          THREE.MathUtils.degToRad(
            Math.min(
              hinge.maxAngleDeg,
              Math.max(0, angles[hinge.objectId] ?? 0),
            ),
          ) * hinge.direction;
    },
    dispose() {
      geometry.dispose();
      edgeGeometry?.dispose();
      edgeMaterial.dispose();
      runnerMaterials.forEach((material) => material.dispose());
      materials.forEach((m) => m.dispose());
      instances.forEach((instance) => instance.dispose());
    },
  };
}
