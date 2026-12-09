import { describe, expect, it } from "vitest";
import { Box3, Vector3, InstancedMesh, Matrix4, Raycaster } from "three";
import { exportCsv, csvCell } from "../src/export/csv";
import { exportModel } from "../src/export/model";
import { createModel } from "../src/render/model";
import { exampleProject } from "../src/library";
import {
  loadLocalProject,
  loadPresets,
  saveLocalProject,
  savePresets,
} from "../src/api/storage";
import type { Preset } from "../src/domain/schema";
class MemoryStorage implements Storage {
  private data = new Map<string, string>();
  get length() {
    return this.data.size;
  }
  clear() {
    this.data.clear();
  }
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  key(index: number) {
    return [...this.data.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
}
describe("renderer model and exports", () => {
  it("batches 1000 static plates while preserving bounds, transforms and picking IDs", () => {
    const p = exampleProject(),
      template = p.objects[0];
    p.objects = Array.from({ length: 200 }, (_, i) => ({
      ...structuredClone(template),
      id: `c-${i}`,
      position: [i * 1000, 0, 0],
      rotationYDeg: i === 1 ? 90 : 0,
      params: {
        ...template.params,
        shelfCount: 1,
        doorCount: 0,
        backThickness: 0,
      },
    })) as typeof p.objects;
    const simple = createModel(p),
      batched = createModel(p, 0.001, true);
    const a = new Box3().setFromObject(simple.root),
      b = new Box3().setFromObject(batched.root);
    b.min
      .toArray()
      .forEach((value, i) => expect(value).toBeCloseTo(a.min.toArray()[i], 8));
    b.max
      .toArray()
      .forEach((value, i) => expect(value).toBeCloseTo(a.max.toArray()[i], 8));
    expect(batched.meshes).toHaveLength(1);
    const batch = batched.meshes[0] as InstancedMesh;
    expect(batch.count).toBe(1000);
    const instanceMatrix = new Matrix4();
    batch.getMatrixAt(5, instanceMatrix);
    const original = simple.meshes[5];
    original.parent!.updateMatrix();
    original.updateMatrix();
    const expectedMatrix = new Matrix4().multiplyMatrices(
      original.parent!.matrix,
      original.matrix,
    );
    instanceMatrix.elements.forEach((value, i) =>
      expect(value).toBeCloseTo(expectedMatrix.elements[i], 6),
    );
    const hits = new Raycaster(
      new Vector3(0.009, 1, 2),
      new Vector3(0, 0, -1),
    ).intersectObjects(batched.meshes);
    expect(hits.length).toBeGreaterThan(0);
    expect(batch.userData.parts[hits[0].instanceId!].objectId).toBe("c-0");
    const selected = new Box3().setFromObject(batched.objects.get("c-0")!);
    expect(selected.getSize(new Vector3()).toArray()).toEqual([
      expect.closeTo(0.9),
      expect.closeTo(2.1),
      expect.closeTo(0.4),
    ]);
    simple.dispose();
    batched.dispose();
  });
  it("keeps external dimensions in meters and rotates doors around outer hinges", () => {
    const model = createModel(exampleProject());
    const size = new Box3().setFromObject(model.root).getSize(new Vector3());
    expect(size.toArray()).toEqual([
      expect.closeTo(0.9),
      expect.closeTo(2.1),
      expect.closeTo(0.4),
    ]);
    const hingePositions = model.hinges.map((h) =>
      h.pivot.getWorldPosition(new Vector3()).toArray(),
    );
    model.setAngles({ "cabinet-1": 90 });
    model.root.updateMatrixWorld(true);
    expect(
      model.hinges.map((h) =>
        h.pivot.getWorldPosition(new Vector3()).toArray(),
      ),
    ).toEqual(hingePositions);
    const doorMesh = model.meshes.find((m) => m.name === "cabinet-1/door/0")!;
    const center = doorMesh.getWorldPosition(new Vector3());
    expect(center.z).toBeGreaterThan(0.4);
    expect(model.hinges[0].pivot.rotation.y).toBeCloseTo(-Math.PI / 2);
    model.dispose();
  });
  it("exports OBJ coordinates in mm, closed by default, with no view state leakage", async () => {
    const text = await (await exportModel(exampleProject(), "obj")).text();
    const vertices = text
      .split("\n")
      .filter((l) => l.startsWith("v "))
      .map((l) => l.split(" ").slice(1).map(Number));
    expect(Math.max(...vertices.map((v) => v[0]))).toBeCloseTo(900);
    expect(Math.max(...vertices.map((v) => v[1]))).toBeCloseTo(2100);
    expect(Math.max(...vertices.map((v) => v[2]))).toBeCloseTo(400);
    expect(text).toContain("units mm");
    const opened = await (
      await exportModel(exampleProject(), "obj", { "cabinet-1": 90 })
    ).text();
    expect(opened).not.toBe(text);
  });
  it("escapes CSV separators, quotes, line breaks and spreadsheet formulas", () => {
    expect(csvCell('a;"b\nc')).toBe('"a;""b\nc"');
    for (const v of ["=1+1", "+cmd", "@SUM(1)", "-1", " \t=SUM(1)"])
      expect(csvCell(v).startsWith("\"'")).toBe(true);
    const p = exampleProject();
    p.materials[0].name = '=HYPERLINK("bad")';
    const csv = exportCsv(p);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv.split("\r\n")).toHaveLength(13);
    expect(csv).toContain("445.5");
    expect(csv).toContain("'=HYPERLINK");
    expect(csv).toContain("Wymiary nominalne");
  });
});
describe("local project and safe presets", () => {
  it("persists and restores projects and presets with validation", () => {
    const storage = new MemoryStorage(),
      p = exampleProject();
    expect(saveLocalProject(p, storage)).toBeNull();
    const result = loadLocalProject(storage);
    expect(result?.ok && result.data).toEqual(p);
    const o = p.objects[0];
    const preset = {
      id: "my-preset",
      label: "Moja szafa",
      type: o.type,
      typeVersion: 1,
      params: o.params,
    } as Preset;
    savePresets([preset], storage);
    expect(loadPresets(storage)).toEqual([preset]);
    expect(() => savePresets([preset, preset], storage)).toThrow();
    expect(() =>
      savePresets(
        [{ ...preset, script: "run()" } as unknown as Preset],
        storage,
      ),
    ).toThrow();
  });
  it("reports quota errors without claiming to have saved", () => {
    const storage = new MemoryStorage();
    storage.setItem = () => {
      throw new Error("QuotaExceeded");
    };
    expect(saveLocalProject(exampleProject(), storage)).toContain("Nie udało");
  });
});
