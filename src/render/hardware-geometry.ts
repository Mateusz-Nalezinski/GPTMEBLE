import * as THREE from "three";
import type { MountedPrimitive } from "../hardware/assembly";
/** Small, bounded meshes shared by Lab and Studio; visual outlines never cut boards. */
export function hardwareGeometry(v: MountedPrimitive) {
  const g = v.authoringGeometry,
    kind = g?.kind ?? v.shape;
  if (kind === "box") return new THREE.BoxGeometry(1, 1, 1);
  if (kind === "cylinder") return new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
  if (kind === "cone") return new THREE.CylinderGeometry(0, 0.5, 1, 12);
  const wall = Math.min(
    0.45,
    Math.max(
      0.02,
      (g?.wall ?? 1) /
        (kind === "tube" ? v.size[0] : Math.min(v.size[0], v.size[1])),
    ),
  );
  if (kind === "tube") {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 0.5, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.5 - wall, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1,
      bevelEnabled: false,
      curveSegments: 12,
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, -0.5, 0);
    return geo;
  }
  const shape = new THREE.Shape(),
    points =
      g?.points ??
      (kind === "L"
        ? [
            [-0.5, -0.5],
            [0.5, -0.5],
            [0.5, -0.5 + wall],
            [-0.5 + wall, -0.5 + wall],
            [-0.5 + wall, 0.5],
            [-0.5, 0.5],
          ]
        : [
            [-0.5, -0.5],
            [0.5, -0.5],
            [0.5, 0.5],
            [0.5 - wall, 0.5],
            [0.5 - wall, -0.5 + wall],
            [-0.5 + wall, -0.5 + wall],
            [-0.5 + wall, 0.5],
            [-0.5, 0.5],
          ]);
  const contour = g?.mirrorX
    ? points.map(([x, y]) => [-x, y]).reverse()
    : points;
  contour.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  shape.closePath();
  for (const h of g?.holes ?? []) {
    const path = new THREE.Path();
    path.absarc(
      g?.mirrorX ? -h.center[0] : h.center[0],
      h.center[1],
      h.radius,
      0,
      Math.PI * 2,
      true,
    );
    shape.holes.push(path);
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1,
    bevelEnabled: false,
    curveSegments: 12,
  });
  geo.translate(0, 0, -0.5);
  return geo;
}

export function hardwareGeometryPool() {
  const cache = new Map<string, THREE.BufferGeometry>();
  return {
    get(v: MountedPrimitive) {
      const kind = v.authoringGeometry?.kind ?? v.shape,
        key = ["box", "cylinder", "cone"].includes(kind)
          ? kind
          : JSON.stringify([kind, v.authoringGeometry, v.size]);
      let geometry = cache.get(key);
      if (!geometry) {
        geometry = hardwareGeometry(v);
        cache.set(key, geometry);
      }
      return geometry;
    },
    dispose() {
      cache.forEach((g) => g.dispose());
      cache.clear();
    },
  };
}
