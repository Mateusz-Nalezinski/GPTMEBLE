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
  const drawerScrewGeometry = new THREE.CylinderGeometry(2, 2, 15, 8),
    drawerScrewHeadGeometry = new THREE.CylinderGeometry(2.6, 2.6, 1.4, 12),
    drawerScrewMaterial = new THREE.MeshStandardMaterial({
      color: "#67747a",
      metalness: 0.82,
      roughness: 0.32,
    }),
    drawerLockMaterial = new THREE.MeshStandardMaterial({
      color: "#d88734",
      metalness: 0.28,
      roughness: 0.52,
    });
  if (project.schemaVersion === 3) {
    for (const layout of project.layouts) {
      if ((layout.layoutVersion !== 4 && layout.layoutVersion !== 5) || !layout.drawers.length) continue;
      const parent = objects.get(layout.cabinetId);
      if (!parent) continue;
      for (const drawer of resolveProjectDrawers(project, layout.cabinetId)) {
        const assemblyId = `${layout.cabinetId}/drawers/${drawer.key}`;
        const movingPart = parts.find((part) => part.frontMotion?.assemblyId === assemblyId);
        const graph = movingPart?.frontMotion?.graph;
        const motionId = graph?.find((motion) => motion.kind === "slide")?.id;
        if (!graph || !motionId) continue;
        const railLength = drawer.fit.railLength,
          isGtvUndermount = drawer.product.manufacturer === "GTV" && drawer.product.sku.startsWith("PB-3D0SHX18-"),
          railWidth = isGtvUndermount ? 8 : 6,
          railY = isGtvUndermount
            ? drawer.params.floorY - 5
            : drawer.params.floorY + Math.min(drawer.params.height * 0.35, 40),
          movingRailY = isGtvUndermount ? railY + 3 : railY;
        const z = drawer.z + railLength / 2;
        const leftFixedX = isGtvUndermount ? drawer.x + drawer.params.wall / 2 : drawer.x - drawer.fit.clearance / 2;
        const rightFixedX = isGtvUndermount
          ? drawer.x + drawer.fit.outerWidth - drawer.params.wall / 2
          : drawer.x + drawer.fit.outerWidth + drawer.fit.clearance / 2;
        const leftMovingX = isGtvUndermount ? leftFixedX + 3 : drawer.x - railWidth / 2 - 2;
        const rightMovingX = isGtvUndermount ? rightFixedX - 3 : drawer.x + drawer.fit.outerWidth + railWidth / 2 + 2;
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
        // The visible tracks are schematic stand-ins, not OEM runner profiles.
        // Mounting stations, section geometry and drilling remain source-gated.
        addRunner("left", "fixed", leftFixedX, railY);
        addRunner("right", "fixed", rightFixedX, railY);
        addRunner("left", "moving", leftMovingX, movingRailY);
        addRunner("right", "moving", rightMovingX, movingRailY);
        if (drawer.system?.family === "GTV MODERN BOX") {
          for (const side of ["left", "right"] as const) {
            const x = side === "left"
              ? drawer.x + 7
              : drawer.x + drawer.fit.outerWidth - 7,
              y = drawer.params.floorY + drawer.system.sideHeight / 2,
              sideBody = new THREE.Mesh(geometry, runnerMaterials[0]);
            sideBody.name = `${layout.cabinetId}/hardware/drawer/${drawer.key}/modern-box-side-${side}`;
            sideBody.userData = { objectId: layout.cabinetId, hardwareKind: "gtv-modern-box-side-schematic", approximate: true };
            sideBody.scale.set(14, drawer.system.sideHeight, drawer.system.sideLength);
            sideBody.position.set(x, y, drawer.z + drawer.system.sideLength / 2);
            parent.add(sideBody);
            articulatedDrawerRunners.push({
              mesh: sideBody,
              objectId: layout.cabinetId,
              base: [x, y, drawer.z + drawer.system.sideLength / 2],
              graph,
              motionId,
            });
          }
        }
        if (drawer.system?.family === "GTV AXIS PRO") {
          for (const side of ["left", "right"] as const) {
            const x = side === "left"
              ? drawer.x + drawer.system.sideThickness / 2
              : drawer.x + drawer.fit.outerWidth - drawer.system.sideThickness / 2,
              y = drawer.params.floorY + drawer.system.sideHeight / 2,
              sideBody = new THREE.Mesh(geometry, runnerMaterials[0]);
            sideBody.name = `${layout.cabinetId}/hardware/drawer/${drawer.key}/axis-pro-side-${side}`;
            sideBody.userData = { objectId: layout.cabinetId, hardwareKind: "gtv-axis-pro-side-schematic", approximate: true };
            sideBody.scale.set(drawer.system.sideThickness, drawer.system.sideHeight, drawer.system.sideLength);
            sideBody.position.set(x, y, drawer.z + drawer.system.sideLength / 2);
            parent.add(sideBody);
            articulatedDrawerRunners.push({
              mesh: sideBody,
              objectId: layout.cabinetId,
              base: [x, y, drawer.z + drawer.system.sideLength / 2],
              graph,
              motionId,
            });
          }
        }
        if (drawer.system) {
          for (const side of ["left", "right"] as const) {
            const x = side === "left"
              ? drawer.x + 14
              : drawer.x + drawer.fit.outerWidth - 14,
              y = drawer.params.floorY + drawer.params.frontHeight / 2,
              z = drawer.z + railLength - 6,
              clip = new THREE.Mesh(geometry, drawerLockMaterial);
            clip.name = `${layout.cabinetId}/hardware/drawer/${drawer.key}/front-clip-${side}`;
            clip.userData = { objectId: layout.cabinetId, hardwareKind: "drawer-front-clip-schematic", approximate: true };
            clip.scale.set(16, 24, 8);
            clip.position.set(x, y, z);
            parent.add(clip);
            articulatedDrawerRunners.push({ mesh: clip, objectId: layout.cabinetId, base: [x, y, z], graph, motionId });
          }
        }
        for (const mark of drawer.mounting?.marks ?? []) {
          const fixedX = mark.side === "left" ? leftFixedX : rightFixedX,
            headX = fixedX + (mark.side === "left" ? railWidth / 2 : -railWidth / 2),
            direction = mark.axis[0];
          const shaft = new THREE.Mesh(drawerScrewGeometry, drawerScrewMaterial),
            head = new THREE.Mesh(drawerScrewHeadGeometry, drawerScrewMaterial);
          shaft.name = `${mark.id}/shaft`;
          head.name = `${mark.id}/head`;
          shaft.userData = { objectId: layout.cabinetId, hardwareKind: "drawer-screw-schematic", approximate: true };
          head.userData = { objectId: layout.cabinetId, hardwareKind: "drawer-screw-schematic", approximate: true };
          shaft.rotation.z = direction < 0 ? -Math.PI / 2 : Math.PI / 2;
          head.rotation.z = shaft.rotation.z;
          shaft.scale.y = drawer.mounting?.fastener.lengthMm ? drawer.mounting.fastener.lengthMm / 15 : 1;
          shaft.position.set(headX + direction * 8.2, mark.position[1], mark.position[2]);
          head.position.set(headX + direction * 0.75, mark.position[1], mark.position[2]);
          parent.add(shaft, head);
        }
        if (drawer.mounting) {
          for (const accessory of drawer.mounting.accessories) {
          for (const side of ["left", "right"] as const) {
            const lock = new THREE.Mesh(geometry, drawerLockMaterial),
              x = side === "left"
                ? drawer.x + drawer.params.wall / 2
                : drawer.x + drawer.fit.outerWidth - drawer.params.wall / 2,
              y = isGtvUndermount
                ? drawer.params.floorY - 3
                : drawer.params.floorY + Math.min(drawer.params.height / 3, 32),
              lockZ = drawer.z + railLength - 55;
            lock.name = `${layout.cabinetId}/hardware/drawer/${drawer.key}/${accessory.manufacturer === "Blum" ? "lock" : "coupling"}-${side}`;
            lock.userData = {
              objectId: layout.cabinetId,
              hardwareKind: "drawer-coupling-schematic",
              manufacturer: accessory.manufacturer,
              sku: accessory.sku,
              label: accessory.label,
              included: accessory.included,
              sourceId: accessory.sourceId,
              approximate: true,
            };
            lock.scale.set(12, isGtvUndermount ? 8 : 18, isGtvUndermount ? 14 : 8);
            lock.position.set(x, y, lockZ);
            parent.add(lock);
            articulatedDrawerRunners.push({ mesh: lock, objectId: layout.cabinetId, base: [x, y, lockZ], graph, motionId });
          }
          }
        }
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
      drawerScrewGeometry.dispose();
      drawerScrewHeadGeometry.dispose();
      drawerScrewMaterial.dispose();
      drawerLockMaterial.dispose();
      materials.forEach((m) => m.dispose());
      instances.forEach((instance) => instance.dispose());
    },
  };
}
