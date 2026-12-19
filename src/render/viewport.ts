import type { Part } from "../engine";
import type { Assembly } from "../hardware/assembly";
import { getHardwareBundle } from "../hardware/authoring/document";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { Project } from "../domain/schema";
import { createModel } from "./model";
import { fitViewDistance } from "./fit";
import { isSectionDoorLayout } from "../domain/layout";
export type CameraView = "iso" | "front" | "side" | "top";
export class ViewportController {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(38, 1, 0.01, 1000);
  private controls: OrbitControls;
  private model: ReturnType<typeof createModel> | null = null;
  private equipment: ReturnType<
    typeof import("./equipment").createEquipmentLayer
  > | null = null;
  private interiorMounts: ReturnType<
    typeof import("./interior-mounts").createInteriorMountLayer
  > | null = null;
  private mountXray = false;
  private project: Project | null = null;
  private helper: THREE.BoxHelper | null = null;
  private grid = new THREE.GridHelper(20, 80, "#bac8c0", "#dce3dd");
  private axes = new THREE.AxesHelper(0.5);
  private resizeObserver: ResizeObserver;
  private selectedId: string | null = null;
  private selectedPartId: string | null = null;
  private selectedObject: THREE.Object3D | null = null;
  private sceneIdentity = "";
  private motionBounds: THREE.Box3 | null = null;
  private targetAngles: Record<string, number> = {};
  private currentAngles: Record<string, number> = {};
  private frame = 0;
  private lastTime = 0;
  private disposed = false;
  private pointerStart = { x: 0, y: 0 };
  constructor(
    private host: HTMLElement,
    onPick: (id: string, partId: string) => void,
    private studio = false,
  ) {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "low-power",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(studio ? "#f5f7fa" : "#edf1ea");
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.setAttribute(
      "aria-label",
      "Interaktywny model 3D mebla",
    );
    this.host.appendChild(this.renderer.domElement);
    this.scene.add(new THREE.HemisphereLight("#ffffff", "#8e9c87", 2.6));
    const light = new THREE.DirectionalLight("#fff8e9", 3);
    light.position.set(3, 5, 6);
    this.scene.add(light);
    this.scene.add(this.grid, this.axes);
    this.axes.visible = !studio;
    if (studio) this.grid.visible = false;
    this.camera.position.set(3.2, 2.5, 4);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = false;
    this.controls.minDistance = 0.02;
    this.controls.maxDistance = 400;
    this.controls.addEventListener("change", this.draw);
    this.renderer.domElement.addEventListener("pointerdown", (event) => {
      this.pointerStart = { x: event.clientX, y: event.clientY };
    });
    this.renderer.domElement.addEventListener("pointerup", (event) => {
      if (
        event.button !== 0 ||
        Math.hypot(
          event.clientX - this.pointerStart.x,
          event.clientY - this.pointerStart.y,
        ) > 5 ||
        !this.model
      )
        return;
      const rect = this.renderer.domElement.getBoundingClientRect();
      const pointer = new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        (-(event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      const ray = new THREE.Raycaster();
      ray.setFromCamera(pointer, this.camera);
      const hit = ray.intersectObjects(this.model.meshes, false)[0];
      if (hit) {
        const data =
          hit.instanceId === undefined
            ? hit.object.userData
            : hit.object.userData.parts[hit.instanceId];
        onPick(String(data.objectId), String(data.partId));
      }
    });
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(host);
    this.resize();
  }
  private resize() {
    const w = this.host.clientWidth,
      h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.studio && this.model) this.view();
    this.draw();
  }
  private publishBounds() {
    if (this.studio && this.model) {
      const size = new THREE.Box3()
        .setFromObject(this.model.root)
        .getSize(new THREE.Vector3());
      this.host.dataset.modelSize = JSON.stringify(
        size.toArray().map((n) => Math.round(n * 1e6) / 1000),
      );
      this.host.dataset.partCount = String(
        this.model.meshes.reduce(
          (count, mesh) =>
            count + (mesh instanceof THREE.InstancedMesh ? mesh.count : 1),
          0,
        ),
      );
    }
  }
  draw = () => {
    if (!this.disposed) {
      this.helper?.update();
      this.renderer.render(this.scene, this.camera);
    }
  };
  setProject(project: Project) {
    this.motionBounds = null;
    this.project = project;
    this.equipment?.dispose();
    this.equipment = null;
    this.interiorMounts?.dispose();
    this.interiorMounts = null;
    this.host.dataset.mountCount = "0";
    this.host.dataset.mountXray = "false";
    if (this.studio && this.model?.updateProject(project)) {
      this.select(this.selectedId, this.selectedPartId);
      this.publishBounds();
      this.draw();
      return;
    }
    const first = !this.model;
    const drawerIds = this.studio && project.schemaVersion === 3 ? project.layouts.flatMap(layout =>
      layout.layoutVersion === 4 || layout.layoutVersion === 5 ?
        layout.drawers.map(d => layout.cabinetId + "/drawers/" + d.id) : []) : [];
    const identity = `${project.id}:${project.objects.map((o) => o.id).join("|")}:${drawerIds.join("|")}`;
    const refit = !this.model || identity !== this.sceneIdentity;
    this.sceneIdentity = identity;
    if (this.model) {
      this.scene.remove(this.model.root);
      this.model.dispose();
    }
    this.model = createModel(project, 0.001, true);
    this.scene.add(this.model.root);
    this.model.setAngles(this.currentAngles);
    this.select(this.selectedId, this.selectedPartId);
    this.publishBounds();
    // Linear runners need just the two endpoints. Keep the user's view while editing dimensions.
    if (drawerIds.length) this.motionBounds = this.measureMotion(drawerIds, [0,90]);
    if (refit) this.view(first ? "iso" : undefined);
    else this.draw();
  }
  async loadEquipment(project: Project) {
    const authoredBundle = getHardwareBundle(project);
    const authoredModule = authoredBundle
      ? await import("../hardware/authoring/resolve")
      : undefined;
    const hasDoors =
      project.schemaVersion === 3 &&
      project.layouts.some((l) => isSectionDoorLayout(l) && l.fronts.length);
    const hasEquipment =
      (project.schemaVersion !== 1 && project.equipment.length > 0) ||
      hasDoors ||
      Boolean(authoredBundle);
    const hasMounts =
      project.schemaVersion === 3 &&
      project.layouts.some((l) => l.layoutVersion !== 1);
    if (!hasEquipment && !hasMounts) return;
    const equipmentModules = hasEquipment
      ? await Promise.all([
          import("../engine/cabinet/equipment"),
          import("./equipment"),
        ])
      : undefined;
    const mountingModules = hasMounts
      ? await Promise.all([
          import("../engine/cabinet/interior-mounts"),
          import("./interior-mounts"),
        ])
      : undefined;
    const doorModule = hasDoors
      ? await import("../engine/cabinet/section-doors")
      : undefined;
    if (this.disposed || this.project !== project || !this.model) return;
    this.equipment?.dispose();
    this.interiorMounts?.dispose();
    const results: {
      cabinetId: string;
      parts: Part[];
      technology: { scene: Assembly };
    }[] = equipmentModules
      ? [...equipmentModules[0].resolveProjectEquipment(project)]
      : [];
    results.push(...(doorModule?.resolveProjectSectionDoors(project) ?? []));
    if (authoredBundle && authoredModule) {
      for (const authored of authoredModule.resolveAuthoredProject(
        project,
        authoredBundle,
      )) {
        const index = results.findIndex(
          (r) => r.cabinetId === authored.cabinetId,
        );
        if (index >= 0)
          results[index] = {
            ...results[index],
            technology: {
              ...results[index].technology,
              scene: authoredModule.mergeAuthoredScene(
                results[index].technology.scene,
                authored.technology.scene,
              ),
            },
          };
        else results.push(authored);
      }
      this.host.dataset.authoredHardwareCount = String(
        authoredBundle.bindings.length,
      );
    }
    if (equipmentModules) {
      this.equipment = equipmentModules[1].createEquipmentLayer(
        this.model,
        results,
      );
      this.equipment.setAngles(this.currentAngles);
    }
    if (mountingModules) {
      const mounted = mountingModules[0].resolveProjectInteriorMounts(project);
      this.interiorMounts = mountingModules[1].createInteriorMountLayer(
        this.model,
        mounted,
        this.mountXray,
      );
      this.host.dataset.mountCount = String(this.interiorMounts.count);
      this.host.dataset.mountXray = String(this.interiorMounts.xrayActive);
    }
    this.publishDoorBounds();
    this.draw();
    return results
      .filter((r) => r.technology.scene.motions.length > 0)
      .map((r) => r.cabinetId);
  }
  private measureMotion(ids: readonly string[], poses: readonly number[]) {
    const bounds = new THREE.Box3();
    if (!this.model) return bounds;
    for (const angle of poses) {
      this.model.setAngles(Object.fromEntries(ids.map(id => [id, angle])));
      bounds.expandByObject(this.model.root);
    }
    this.model.setAngles(this.currentAngles);
    return bounds;
  }
  fitModelMotion(ids: readonly string[]) {
    if (!this.model || ids.length === 0) return;
    this.motionBounds = this.measureMotion(ids, [0,30,60,90]);
    this.view("iso");
  }
  setBoardsVisible(visible: boolean) {
    for (const mesh of this.model?.meshes ?? []) mesh.visible = visible;
    this.host.dataset.boardsVisible = String(visible);
    this.draw();
  }
  setMountXray(value: boolean) {
    if (this.mountXray === value) return;
    this.mountXray = value;
    if (this.project)
      void this.loadEquipment(this.project).catch(() => {
        this.host.dataset.mountCount = "error";
      });
  }
  select(id: string | null, partId: string | null = null) {
    const part = partId ? this.model?.partMeshes.get(partId) : undefined;
    const group = part?.parent ? part : id ? this.model?.objects.get(id) : null;
    this.host.dataset.selectedPart = partId ?? "";
    this.selectedPartId = partId;
    if (
      this.helper &&
      id === this.selectedId &&
      group === this.selectedObject
    ) {
      this.helper.update();
      this.draw();
      return;
    }
    this.selectedId = id;
    this.selectedObject = group ?? null;
    if (this.helper) {
      this.scene.remove(this.helper);
      this.helper.geometry.dispose();
      (this.helper.material as THREE.Material).dispose();
      this.helper = null;
    }
    if (group) {
      this.helper = new THREE.BoxHelper(
        group,
        this.studio ? "#1d4ed8" : "#288271",
      );
      (this.helper.material as THREE.Material).depthTest = false;
      this.helper.renderOrder = 2;
      this.scene.add(this.helper);
    }
    this.draw();
  }
  view(view?: CameraView) {
    const bounds = this.motionBounds ?? (this.model
      ? new THREE.Box3().setFromObject(this.model.root)
      : new THREE.Box3());
    const center = bounds.isEmpty()
      ? new THREE.Vector3(0, 0.6, 0)
      : bounds.getCenter(new THREE.Vector3());
    const direction =
      view === "front"
        ? new THREE.Vector3(0, 0, 1)
        : view === "side"
          ? new THREE.Vector3(1, 0, 0)
          : view === "top"
            ? new THREE.Vector3(0, 1, 0)
            : view === "iso"
              ? new THREE.Vector3(1.3, 0.8, 1.8).normalize()
              : this.camera.position
                  .clone()
                  .sub(this.controls.target)
                  .normalize();
    if (view)
      this.camera.up.set(0, view === "top" ? 0 : 1, view === "top" ? -1 : 0);
    const distance = fitViewDistance(
      bounds,
      direction,
      this.camera.up,
      THREE.MathUtils.degToRad(this.camera.fov),
      this.camera.aspect,
    );
    this.camera.position.copy(center).addScaledVector(direction, distance);
    this.controls.target.copy(center);
    this.camera.far = Math.max(1000, distance * 10);
    this.camera.updateProjectionMatrix();
    this.controls.update();
    this.draw();
  }
  setDoorAngles(angles: Record<string, number>) {
    this.targetAngles = { ...angles };
    if (!this.frame) {
      this.lastTime = performance.now();
      this.frame = requestAnimationFrame(this.animate);
    }
  }
  private publishDoorBounds() {
    if (!this.studio || !this.model) return;
    this.host.dataset.doorBounds = JSON.stringify(
      Object.fromEntries(
        [...this.model.partMeshes]
          .filter(([, m]) => m.name.includes("/fronts/"))
          .map(([id, mesh]) => {
            const bounds = new THREE.Box3().setFromObject(mesh);
            return [
              id,
              { min: bounds.min.toArray(), max: bounds.max.toArray() },
            ];
          }),
      ),
    );
  }
  private animate = (time: number) => {
    this.frame = 0;
    if (this.disposed) return;
    const factor =
      1 - Math.exp(-Math.min((time - this.lastTime) / 1000, 0.1) * 12);
    this.lastTime = time;
    let moving = false;
    for (const key of new Set([
      ...Object.keys(this.currentAngles),
      ...Object.keys(this.targetAngles),
    ])) {
      const target = this.targetAngles[key] ?? 0,
        current = this.currentAngles[key] ?? 0;
      this.currentAngles[key] =
        Math.abs(target - current) < 0.1
          ? target
          : current + (target - current) * factor;
      if (this.currentAngles[key] !== target) moving = true;
    }
    this.model?.setAngles(this.currentAngles);
    this.equipment?.setAngles(this.currentAngles);
    this.publishDoorBounds();
    this.draw();
    if (moving) this.frame = requestAnimationFrame(this.animate);
  };
  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    this.controls.removeEventListener("change", this.draw);
    this.controls.dispose();
    this.equipment?.dispose();
    this.interiorMounts?.dispose();
    this.model?.dispose();
    this.helper?.geometry.dispose();
    if (this.helper) (this.helper.material as THREE.Material).dispose();
    this.grid.geometry.dispose();
    (this.grid.material as THREE.Material).dispose();
    this.axes.geometry.dispose();
    (this.axes.material as THREE.Material).dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}
