import { Box3, Vector3 } from "three";

/** Fit actual box corners, rather than a sphere that wastes tall preview panels. */
export function fitViewDistance(
  bounds: Box3,
  direction: Vector3,
  up: Vector3,
  fovRadians: number,
  aspect: number,
) {
  if (bounds.isEmpty()) return 3;
  const centre = bounds.getCenter(new Vector3());
  const right = new Vector3().crossVectors(up, direction).normalize();
  const vertical = new Vector3().crossVectors(direction, right).normalize();
  const tanV = Math.tan(fovRadians / 2),
    tanH = tanV * Math.max(aspect, 0.001);
  let distance = 0.2;
  for (const x of [bounds.min.x, bounds.max.x])
    for (const y of [bounds.min.y, bounds.max.y])
      for (const z of [bounds.min.z, bounds.max.z]) {
        const corner = new Vector3(x, y, z).sub(centre),
          depth = corner.dot(direction);
        distance = Math.max(
          distance,
          depth + Math.abs(corner.dot(right)) / tanH,
          depth + Math.abs(corner.dot(vertical)) / tanV,
        );
      }
  return distance * 1.18;
}
