import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { Assembly } from "../hardware/assembly";
import { poseAssembly } from "../hardware/motion";
import { point, type Frame } from "../hardware/math";
import type { Vec } from "../hardware/schema";
import { hardwareGeometryPool } from "./hardware-geometry";
export interface HardwareViewOptions {
  isolated: boolean;
  transparent: boolean;
  exploded: boolean;
  axes: boolean;
}
/** Common Assembly consumer; presentation offsets never alter resolved mounting or manufacturing. */
export function createHardwareViewport(host: HTMLElement, assembly: Assembly) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor("#f5f7fa");
  host.append(renderer.domElement);
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(42, 1, 0.1, 20000),
    ortho = new THREE.OrthographicCamera(-100, 100, 100, -100, 0.1, 20000);
  let active: THREE.PerspectiveCamera | THREE.OrthographicCamera = camera;
  let controls: OrbitControls<
      THREE.PerspectiveCamera | THREE.OrthographicCamera
    > = new OrbitControls(active, renderer.domElement),
    mode = "iso",
    progress = 0,
    options: HardwareViewOptions = {
      isolated: false,
      transparent: true,
      exploded: false,
      axes: false,
    };
  scene.add(new THREE.HemisphereLight("#ffffff", "#7b8e82", 2.4));
  const light = new THREE.DirectionalLight("#ffffff", 3);
  light.position.set(800, 1500, 1000);
  scene.add(light);
  const board = new THREE.MeshStandardMaterial({
      color: "#c6ad87",
      roughness: 0.8,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    }),
    metal = new THREE.MeshStandardMaterial({
      color: "#75828c",
      metalness: 0.65,
      roughness: 0.38,
    }),
    proxy = new THREE.MeshStandardMaterial({
      color: "#d97706",
      metalness: 0.2,
      roughness: 0.6,
    }),
    envelope = new THREE.MeshStandardMaterial({
      color: "#5f8279",
      transparent: true,
      opacity: 0.2,
    });
  const meshes = new Map<string, THREE.Mesh>(),
    geometries: THREE.BufferGeometry[] = [];
  const pool = hardwareGeometryPool(),
    boardGeometry = new THREE.BoxGeometry(1, 1, 1);
  geometries.push(boardGeometry);
  for (const p of assembly.parts) {
    const geo = boardGeometry;
    const mesh = new THREE.Mesh(geo, board);
    mesh.scale.fromArray(p.size);
    meshes.set(p.id, mesh);
    scene.add(mesh);
  }
  for (const v of assembly.visual) {
    const geo = pool.get(v);
    const mesh = new THREE.Mesh(
      geo,
      v.authoringGeometry?.proxy
        ? proxy
        : v.representation === "envelope"
          ? envelope
          : metal,
    );
    mesh.name = v.id;
    mesh.scale.fromArray(v.size);
    mesh.renderOrder = 2;
    meshes.set(v.id, mesh);
    scene.add(mesh);
  }
  const axes = new THREE.AxesHelper(50);
  axes.visible = false;
  scene.add(axes);
  const place = (id: string, frame: Frame, size: Vec) => {
    const mesh = meshes.get(id)!;
    mesh.scale.fromArray(size);
    mesh.position.fromArray(point(frame, size.map((v) => v / 2) as Vec));
    mesh.quaternion.setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(
        new THREE.Vector3(...frame.x),
        new THREE.Vector3(...frame.y),
        new THREE.Vector3(...frame.z),
      ),
    );
  };
  const draw = () => renderer.render(scene, active);
  const update = (p: number) => {
    progress = p;
    const pose = poseAssembly(
      assembly,
      Object.fromEntries(assembly.motions.map((m) => [m.id, p])),
    );
    for (const part of assembly.parts) {
      const c = pose.colliders.find((c) => c.id === part.id)!;
      place(part.id, c.frame, part.size);
      meshes.get(part.id)!.visible = !options.isolated;
    }
    for (const v of pose.visual) {
      place(v.id, v.frame, v.size);
      if (options.exploded) {
        const mesh = meshes.get(v.id)!;
        mesh.position.add(
          new THREE.Vector3(
            v.id.includes("plate") || v.id.includes("fixed") ? -25 : 25,
            v.id.includes("fastener") ? 25 : 0,
            v.id.includes("cup") ? 35 : 0,
          ),
        );
      }
    }
    host.dataset.hardwareSolids = String(pose.visual.length);
    host.dataset.hardwarePose = JSON.stringify(
      pose.visual.map((v) => ({
        id: v.id,
        origin: v.frame.origin,
        size: v.size,
      })),
    );
    draw();
  };
  const fit = (detail = false) => {
    const bounds = new THREE.Box3();
    for (const [id, m] of meshes)
      if (m.visible && (!detail || !assembly.parts.some((p) => p.id === id)))
        bounds.expandByObject(m);
    if (bounds.isEmpty()) return;
    const center = bounds.getCenter(new THREE.Vector3()),
      size = bounds.getSize(new THREE.Vector3()),
      radius = Math.max(15, size.length() / 2),
      aspect =
        active instanceof THREE.PerspectiveCamera
          ? active.aspect
          : host.clientWidth / Math.max(1, host.clientHeight);
    const direction =
      mode === "front"
        ? new THREE.Vector3(0, 0, 1)
        : mode === "side"
          ? new THREE.Vector3(1, 0, 0)
          : mode === "top"
            ? new THREE.Vector3(0, 1, 0)
            : new THREE.Vector3(1.3, 1, 1.8).normalize();
    active.up.set(0, mode === "top" ? 0 : 1, mode === "top" ? -1 : 0);
    active.position.copy(center).addScaledVector(direction, radius * 3.4);
    active.lookAt(center);
    controls.target.copy(center);
    if (active instanceof THREE.OrthographicCamera) {
      const h = radius * 1.25;
      active.left = -h * aspect;
      active.right = h * aspect;
      active.top = h;
      active.bottom = -h;
      active.updateProjectionMatrix();
    }
    controls.update();
    draw();
  };
  controls.addEventListener("change", draw);
  const resize = () => {
    const r = host.getBoundingClientRect();
    camera.aspect = Math.max(1, r.width) / Math.max(1, r.height);
    camera.updateProjectionMatrix();
    renderer.setSize(r.width, r.height);
    draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  update(0);
  fit();
  return {
    update,
    fit,
    setOptions(next: Partial<HardwareViewOptions>) {
      options = { ...options, ...next };
      board.opacity = options.transparent ? 0.22 : 1;
      board.transparent = options.transparent;
      board.depthWrite = !options.transparent;
      axes.visible = options.axes;
      update(progress);
      fit(options.isolated);
    },
    view(next: string) {
      mode = next;
      controls.dispose();
      active = next === "iso" ? camera : ortho;
      controls = new OrbitControls(active, renderer.domElement);
      controls.enableRotate = next === "iso";
      controls.addEventListener("change", draw);
      fit(options.isolated);
    },
    dispose() {
      observer.disconnect();
      controls.dispose();
      geometries.forEach((g) => g.dispose());
      pool.dispose();
      board.dispose();
      metal.dispose();
      proxy.dispose();
      envelope.dispose();
      axes.geometry.dispose();
      (axes.material as THREE.Material).dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
