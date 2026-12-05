import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { Assembly } from "../hardware/assembly";
import { poseAssembly } from "../hardware/motion";
import { point, type Frame } from "../hardware/math";
import type { Vec } from "../hardware/schema";

/** Three.js adapter. No manufacturing or cabinet calculations here. */
export function createHardwareViewport(host: HTMLElement, assembly: Assembly) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor("#e8ede8");
  host.append(renderer.domElement);
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(42, 1, 1, 20000);
  camera.position.set(1250, 950, 1800);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(225, 350, 400);
  controls.update();
  scene.add(new THREE.HemisphereLight("#ffffff", "#7b8e82", 2.4));
  const light = new THREE.DirectionalLight("#ffffff", 2);
  light.position.set(800, 1500, 1000);
  scene.add(light);
  const geometry = new THREE.BoxGeometry(1, 1, 1),
    cylinder = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
  const board = new THREE.MeshStandardMaterial({
    color: "#c6ad87",
    roughness: 0.8,
    transparent: true,
    opacity: 0.72,
  });
  const metal = new THREE.MeshStandardMaterial({
    color: "#45585b",
    metalness: 0.5,
    roughness: 0.45,
  });
  const drawer = new THREE.MeshStandardMaterial({
    color: "#5f8279",
    transparent: true,
    opacity: 0.3,
  });
  const meshes = new Map<string, THREE.Mesh>();
  const put = (
    id: string,
    shape: "box" | "cylinder",
    size: Vec,
    material: THREE.Material,
  ) => {
    const mesh = new THREE.Mesh(
      shape === "box" ? geometry : cylinder,
      material,
    );
    mesh.name = id;
    mesh.scale.fromArray(size);
    meshes.set(id, mesh);
    scene.add(mesh);
  };
  for (const p of assembly.parts) put(p.id, "box", p.size, board);
  for (const v of assembly.visual)
    put(
      v.id,
      v.shape,
      v.size,
      v.representation === "envelope" ? drawer : metal,
    );
  const place = (id: string, frame: Frame, size: Vec) => {
    const mesh = meshes.get(id)!;
    mesh.position.fromArray(point(frame, size.map((v) => v / 2) as Vec));
    // Cylinder proxies use a centre on X/Z, their frame is still its bounding-box corner.
    mesh.quaternion.setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(
        new THREE.Vector3(...frame.x),
        new THREE.Vector3(...frame.y),
        new THREE.Vector3(...frame.z),
      ),
    );
  };
  const draw = () => renderer.render(scene, camera);
  const update = (progress: number) => {
    const posed = poseAssembly(
      assembly,
      Object.fromEntries(assembly.motions.map((m) => [m.id, progress])),
    );
    for (const p of assembly.parts) {
      const c = posed.colliders.find((c) => c.id === p.id)!;
      place(p.id, c.frame, p.size);
    }
    for (const v of posed.visual) place(v.id, v.frame, v.size);
    draw();
  };
  const resize = () => {
    const rect = host.getBoundingClientRect();
    camera.aspect = Math.max(rect.width, 1) / Math.max(rect.height, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(rect.width, rect.height);
    draw();
  };
  controls.addEventListener("change", draw);
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  update(0);
  return {
    update,
    dispose() {
      observer.disconnect();
      controls.dispose();
      geometry.dispose();
      cylinder.dispose();
      board.dispose();
      metal.dispose();
      drawer.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
