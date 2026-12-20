import { createModel } from "../src/render/model";
import { createEquipmentLayer } from "../src/render/equipment";
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createApi } from "../src/api";
import { studioProject } from "../src/interaction/carcass";
import {
  addFrontAssembly,
  updateSectionDoors,
  removeSectionDoors,
} from "../src/interaction/section-doors";
import {
  addInteriorModule,
  updateInteriorModule,
  workspaceForCabinet,
} from "../src/interaction/interior";
import { resolveSectionDoors } from "../src/engine/cabinet/section-doors";
import { generateParts } from "../src/engine";
import { frontReferences, automaticFrontReferences } from "../src/hardware/authoring/front-references";
import { basicLiftReferences } from "../src/hardware/authoring/basic-lifts";
import { basicHingeReferences } from "../src/hardware/authoring/basic-hinges";
import { getMatrixScrew, matrixScrewLibrary } from "../src/hardware/screws/matrix";
import { renderSheetSvg } from "../src/hardware/technology/drawing";
import { checkCollisions } from "../src/hardware/collision";
import {
  compileFrontSystem,
  acceptFrontSystem,
  localFrontSystems,
} from "../src/hardware/authoring/front-system";
import { parseFrontSystem } from "../src/hardware/authoring/front-system-schema";
import { selectFrontHardware } from "../src/engine/cabinet/front-hardware";
import { valueOf } from "../src/hardware/schema";
import { faceSpace } from "../src/hardware/technology/frames";
import {
  inspectMotionRange,
  poseAssembly,
  motionFrame,
} from "../src/hardware/motion";
import { syntheticFrontSystem } from "./fixtures/front-system";
function setup(variant: Parameters<typeof addFrontAssembly>[3] = "left") {
  const api = createApi(studioProject()),
    project = () => api.getSnapshot().project;
  api.execute({
    op: "update_params",
    payload: {
      id: "corpus-1",
      params: { width: 600, height: 700, depth: 350 },
    },
  });
  const a = addFrontAssembly(project(), "corpus-1", "root", variant);
  expect(api.execute(a.command).ok).toBe(true);
  return {
    api,
    project,
    id: a.frontId,
    front: () => workspaceForCabinet(project(), "corpus-1").fronts[0],
    set: (p: Parameters<typeof updateSectionDoors>[3]) =>
      api.execute(updateSectionDoors(project(), "corpus-1", a.frontId, p)),
    resolve: () => resolveSectionDoors(project(), "corpus-1"),
  };
}
describe("front hardware authoring v2 in the shared assembly", () => {
  it("uses GTV p.56 for equal leaves and keeps the count consistent across machining and the BOM", () => {
    const s = setup("double");
    expect(s.set({ massKg: 24 }).ok).toBe(true);
    const r = s.resolve(),
      h = r.frontHardware[0];
    expect(h.selection.selected?.hingeEstimate).toBe(4);
    expect(h.operations.filter((o) => o.kind === "cup")).toHaveLength(8);
    expect(r.billOfMaterials.frontSystems[0].components.map((c) => c.quantity)).toEqual([8, 16, 16]);
    const id = "corpus-1/fronts/" + s.id;
    expect(s.api.setFrontOpening(id, 1).ok).toBe(true);
    expect(s.api.getSnapshot().doorAngles).toMatchObject({ [id + "/a"]: 90, [id + "/b"]: 90 });
    expect(s.api.setFrontOpening(id + "/a", 0).ok).toBe(true);
    expect(s.api.getSnapshot().doorAngles).toMatchObject({ [id + "/a"]: 0, [id + "/b"]: 90 });
    expect(s.set({ division: 0.6 }).ok).toBe(true);
    expect(s.resolve().frontHardware[0].selection.selected?.hingeEstimate).toBeNull();
    expect(s.set({ division: 0.5, hingeCount: 3 }).ok).toBe(true);
    expect(s.set({ massKg: 36 }).ok).toBe(true);
    expect(s.resolve().frontHardware[0].operations.filter((o) => o.kind === "cup")).toHaveLength(6);
  });
  it("does not extrapolate hinge counts or migrate earlier front documents", () => {
    const s = setup();
    expect(s.set({ massKg: 21 }).ok).toBe(true);
    expect(s.resolve().frontHardware[0].selection.selected?.hingeEstimate).toBeNull();
    expect(s.set({ hingePolicy: undefined, massKg: 13 }).ok).toBe(true);
    const restored = createApi();
    expect(restored.importText(s.api.serializeProject()).ok).toBe(true);
    const h = resolveSectionDoors(restored.getSnapshot().project, "corpus-1").frontHardware[0];
    expect(h.operations.filter((o) => o.kind === "cup")).toHaveLength(2);
  });
  it("compiles all source-backed reference sets without promoting unknown data", () => {
    for (const d of frontReferences())
      expect(compileFrontSystem(d).definition).toEqual(d);
  });
  it("selects exact NF15/K4 for18/3 and produces cup and plate operations on actual boards", () => {
    const s = setup(),
      r = s.resolve(),
      h = r.frontHardware[0];
    expect(h.selection.selected?.definition.product.sku).toBe("ZM-FCHC090BEO");
    expect(h.operations.filter((o) => o.kind === "cup")).toHaveLength(2);
    expect(
      h.operations
        .filter((o) => o.templateKey.startsWith("cup-pilot"))
        .every((o) => o.diameter.state === "unknown"),
    ).toBe(true);
    expect(new Set(h.operations.map((o) => o.partId))).toEqual(
      new Set([s.front().panels[0].id, "corpus-1/side-left/0"]),
    );
    expect(h.selection.selected?.components[0].quantity).toBe(2);
    expect(h.selection.selected?.missing).toContain(
      "MANUFACTURER_LOAD_RULE_REQUIRED",
    );
    expect(r.productionReady).toBe(false);
  });
  it.each(["left", "right", "double"] as const)(
    "reserves an explicit hinge stand-off without changing the catalogue mounting setback (%s)",
    (variant) => {
      const s = setup(variant);
      const d = structuredClone(frontReferences().find(
        (x) => x.product.sku === "ZM-FCHC090BEO",
      )!);
      d.product.sku = "TEST-STANDOFF";
      const h = d.hinge!;
      h.product.sku = "TEST-STANDOFF-HINGE";
      h.sources.push({id:"workshop-standoff",kind:"workshop",title:"Synthetic fixture, not GTV evidence",checkedAt:"2026-12-09"});
      h.parameters.frontStandOff = {status:"workshop",value:4.5,unit:"mm",source:"workshop-standoff"};
      h.rigidModel = {version:1,source:"workshop-standoff",solids:[
        {id:"cup",member:"cup",anchor:"cup",shape:"tube",size:[35,12,35],offset:[-17.5,17.5,0],rotationX:90,wall:1},
        {id:"plate",member:"plate",anchor:"plate",shape:"box",size:[2,44,20],offset:[0,-22,-10]},
      ]};
      expect(s.set({hardwareSystem:{mode:"manual",definition:d}}).ok).toBe(true);
      const r=s.resolve();
      const parts=r.parts;
      for(const panel of s.front().panels) {
        const door=parts.find(p=>p.id===panel.id)!;
        const side=parts.find(p=>p.role===(panel.hand==="left"?"side-left":"side-right"))!;
        const bodyFace=side.position[2]+side.width;
        expect(door.position[2]-bodyFace).toBeCloseTo(4.5);
        expect(door.position[2]+door.thickness).toBeCloseTo(350);
        const ops=r.frontHardware[0].operations.filter(o=>o.partId===side.id&&o.templateKey.startsWith("plate-pilot"));
        expect(ops).toHaveLength(4);
        for(const op of ops) expect(bodyFace-valueOf(op.entry)![2]).toBeCloseTo(37);
      }
      expect(r.frontHardware[0].operations.filter(o=>o.kind==="cup")).toHaveLength(s.front().panels.length*2);
      expect(r.productionReady).toBe(false);
    },
  );
  it("uses the documented hinge limit without claiming exact OEM motion", () => {
    const s = setup();
    const r = s.resolve();
    const motion = r.technology.scene.motions.find((m) =>
      m.partIds.includes(s.front().panels[0].id),
    )!;
    expect(motion.max).toBe(96);
    expect(motion.conceptual).toBe(true);
    expect(r.productionReady).toBe(false);
  });
  it("automatically selects the inset Blum row at NF-3 and NF-2; preserves documented A datum", () => {
    const s = setup();
    expect(s.set({ fit: "inset" }).ok).toBe(true);
    expect(s.resolve().frontHardware[0].selection.selected?.definition.product.sku).toBe("71B3750");
    s.set({ gap: 2 });
    const r = s.resolve(),
      h = r.frontHardware[0];
    expect(h.selection.selected?.definition.product.sku).toBe("71B3750");
    expect(h.selection.selected?.definition.product.version).toBe(2);
    const plate = h.operations.find(
        (o) => o.partId === "corpus-1/side-left/0",
      )!,
      side = r.parts.find((p) => p.id === plate.partId)!;
    expect(valueOf(plate.entry)![2]).toBeCloseTo(
      side.position[2] + side.width - (37 + 18 + 1.5),
      8,
    );
  });
  it("keeps incompatible manual choice and diagnoses thickness instead of changing furniture", () => {
    const s = setup(),
      definition = frontReferences()[0];
    s.set({ hardwareSystem: { mode: "manual", definition }, thickness: 22 });
    const h = s.resolve().frontHardware[0];
    expect(h.selection.manualPreserved).toBe(true);
    expect(h.selection.selected).toBeNull();
    expect(h.selection.candidates[0].reasons).toContain(
      "NF_K_OR_THICKNESS_UNCONFIRMED",
    );
    expect(s.front().definition.hardwareSystem?.definition).toEqual(definition);
    expect(s.front().panels[0].thickness).toBe(22);
  });
  it("chooses HF family automatically, but withholds drilling and SKU for invalid ratio or load", () => {
    const s = setup("fold-up");
    s.set({ massKg: 5 });
    const chosen=()=>s.resolve().frontHardware[0].selection.selected!;
    expect(chosen().definition.product.sku).toBe("AVENTOS-BASIC-HF");
    expect(chosen().missing).not.toContain("INCOMPLETE_SET");
    s.set({ division: 0.4 });
    expect(chosen().planning?.blockers).toContain("AVENTOS_HF_PANEL_RATIO");
    expect(chosen().planning?.liftSku).toBeNull();
    expect(s.resolve().frontHardware[0].operations).toEqual([]);
    s.set({ division: 0.5, massKg: 40 });
    expect(chosen().planning?.blockers).toContain("AVENTOS_LOAD_OUT_OF_RANGE");
    expect(s.resolve().frontHardware[0].operations).toEqual([]);
  });
  it("ranks deterministically independent of catalogue order; generic/none generate no substituted SKU", () => {
    const s = setup(),
      o = s.project().objects[0];
    if (o.type !== "cabinet.basic") throw Error();
    const parts = generateParts(s.project());
    const a = selectFrontHardware(s.front(), o, parts),
      b = selectFrontHardware(s.front(), o, parts, automaticFrontReferences().reverse());
    expect(a).toEqual(b);
    for (const mode of ["generic", "none"] as const) {
      s.set({ hardwareSystem: { mode } });
      expect(s.resolve().frontHardware[0].selection.selected).toBeNull();
      expect(s.resolve().frontHardware[0].operations).toEqual([]);
    }
  });
  it("imports an unseen declarative family into geometry, joints, fasteners, UVN and drawings", () => {
    const s = setup("fold-up"),
      definition = syntheticFrontSystem();
    expect(s.set({ hardwareSystem: { mode: "manual", definition } }).ok).toBe(
      true,
    );
    const r = s.resolve(),
      h = r.frontHardware[0];
    expect(h.operations).toHaveLength(2);
    const op = h.operations[0],
      part = r.parts.find((p) => p.id === op.partId)!;
    expect(valueOf(op.entry)).toEqual(
      faceSpace(part, op.face, valueOf(op.uv)!).entry,
    );
    expect(
      r.drawings
        .find((d) => d.partId === part.id)
        ?.operations.some((o) => o.id === op.id),
    ).toBe(true);
    expect(
      r.technology.scene.visual.some(
        (v) => v.id.includes("/fastener/") && v.id.endsWith("/head"),
      ),
    ).toBe(true);
    const graph = r.technology.scene.motions;
    expect(
      graph.filter((m) => m.id.includes("/hardware-system/joint/")),
    ).toHaveLength(2);
    for (let n = 0; n <= 20; n++) {
      const pose = poseAssembly(
        r.technology.scene,
        Object.fromEntries(graph.map((m) => [m.id, n / 20])),
      );
      expect(
        pose.visual.every((v) => v.frame.origin.every(Number.isFinite)),
      ).toBe(true);
    }
  });
  it("preserves embedded definitions in clean import, resize, duplicate, delete, undo and redo", () => {
    const s = setup("fold-up"),
      definition = syntheticFrontSystem();
    s.set({ hardwareSystem: { mode: "manual", definition } });
    const copy = createApi(JSON.parse(s.api.serializeProject()));
    expect(copy.serializeProject()).toBe(s.api.serializeProject());
    const ids = s.resolve().frontHardware[0].operations.map((o) => o.id);
    s.api.execute({
      op: "update_params",
      payload: { id: "corpus-1", params: { width: 650 } },
    });
    expect(s.resolve().frontHardware[0].operations.map((o) => o.id)).toEqual(
      ids,
    );
    expect(
      s.api.execute({
        op: "duplicate_object",
        payload: { id: "corpus-1", newId: "duplicate" },
      }).ok,
    ).toBe(true);
    s.api.execute(removeSectionDoors(s.project(), "corpus-1", s.id));
    expect(s.resolve().frontHardware).toEqual([]);
    s.api.execute({ op: "undo", payload: {} });
    expect(s.resolve().frontHardware[0].selection.selected?.definition).toEqual(
      definition,
    );
    s.api.execute({ op: "redo", payload: {} });
    expect(s.resolve().frontHardware).toEqual([]);
  });
  it("rejects cyclic graph, bad references, units and prototype keys atomically", () => {
    for (const mutate of [
      (d: ReturnType<typeof syntheticFrontSystem>) => {
        d.mechanics.joints[0].parent = "lower";
      },
      (d: ReturnType<typeof syntheticFrontSystem>) => {
        d.operations[0].diameter = "absent";
      },
      (d: ReturnType<typeof syntheticFrontSystem>) => {
        d.parameters.d.unit = "kg";
      },
      (d: ReturnType<typeof syntheticFrontSystem>) => {
        d.operations[0].anchor.uvn[2] = 2;
      },
    ]) {
      const d = syntheticFrontSystem();
      mutate(d);
      expect(() => compileFrontSystem(d)).toThrow();
      const s = setup();
      const before = s.api.serializeProject();
      expect(
        s.set({ hardwareSystem: { mode: "manual", definition: d } }).ok,
      ).toBe(false);
      expect(s.api.serializeProject()).toBe(before);
    }
    expect(() => parseFrontSystem('{"__proto__":{}}')).toThrow();
    const wall = syntheticFrontSystem();
    wall.geometry[0].wall = 10;
    expect(() => compileFrontSystem(wall)).toThrow();
    const head = syntheticFrontSystem();
    head.parameters.head = {
      status: "workshop",
      value: 1,
      unit: "mm",
      source: "synthetic",
    };
    expect(() => compileFrontSystem(head)).toThrow();
  });
  it("uses atomic version conflicts in local library and needs no library to reopen a document", () => {
    const map = new Map<string, string>(),
      storage = {
        getItem: (k: string) => map.get(k) ?? null,
        setItem: (k: string, v: string) => {
          map.set(k, v);
        },
        removeItem: (k: string) => {
          map.delete(k);
        },
        clear: () => map.clear(),
        key: (n: number) => [...map.keys()][n] ?? null,
        get length() {
          return map.size;
        },
      } satisfies Storage,
      d = syntheticFrontSystem();
    acceptFrontSystem(d, storage);
    const original = JSON.stringify([...map]);
    const changed = structuredClone(d);
    changed.notes.push("changed");
    expect(() => acceptFrontSystem(changed, storage)).toThrow();
    expect(JSON.stringify([...map])).toBe(original);
    expect(localFrontSystems(storage)).toEqual([d]);
  });
  it("keeps unknown pilot dimensions unknown and detects a specified fastener breakthrough", () => {
    const s = setup("fold-up"),
      d = syntheticFrontSystem();
    d.parameters.boreDepth = {
      status: "unknown",
      reason: "Not documented",
      unit: "mm",
    };
    d.parameters.length = {
      status: "workshop",
      value: 40,
      unit: "mm",
      source: "synthetic",
    };
    s.set({ hardwareSystem: { mode: "manual", definition: d } });
    const r = s.resolve();
    expect(r.frontHardware[0].operations[0].depth.state).toBe("unknown");
    expect(
      r.technology.diagnostics.some((d) => d.code === "FASTENER_BREAKTHROUGH"),
    ).toBe(true);
    expect(r.productionReady).toBe(false);
  });
  it("applies explicit shelf setback without changing unrelated plates, IDs or legacy layouts", () => {
    const s = setup("fold-up"),
      add = addInteriorModule(s.project(), "corpus-1", "root", "shelf");
    s.api.execute(add.command);
    const before = generateParts(s.project());
    expect(
      s.api.execute(
        updateInteriorModule(s.project(), "corpus-1", add.moduleId, {
          frontSetback: 55,
        }),
      ).ok,
    ).toBe(true);
    const after = generateParts(s.project()),
      id = `corpus-1/interior/${add.moduleId}`;
    expect(after.map((p) => p.id)).toEqual(before.map((p) => p.id));
    expect(after.find((p) => p.id === id)!.size[2]).toBeLessThan(
      before.find((p) => p.id === id)!.size[2],
    );
    expect(after.find((p) => p.id === "corpus-1/side-left/0")).toEqual(
      before.find((p) => p.id === "corpus-1/side-left/0"),
    );
  });
  it("reports a bounded whole graph motion envelope without certifying clearance", () => {
    const s = setup("fold-up"),
      r = s.resolve(),
      m = r.technology.scene.motions[0];
    const inspection = inspectMotionRange(r.technology.scene, m.id, [], 8);
    expect(inspection.clearanceCertified).toBe(false);
    expect(inspection.samples.length).toBeGreaterThanOrEqual(9);
    expect(inspection.samples.length).toBeLessThanOrEqual(33);
    expect(inspection.swept.length).toBeGreaterThan(0);
  });
  it("mounts twin hinges on both physical faces of one stable partition without interpolating NF", () => {
    const s = setup();
    s.api.execute(removeSectionDoors(s.project(), "corpus-1", s.id));
    const partition = addInteriorModule(
      s.project(),
      "corpus-1",
      "root",
      "partition",
    );
    s.api.execute(partition.command);
    for (const [target, hand] of [
      [`${partition.moduleId}.left`, "right"],
      [`${partition.moduleId}.right`, "left"],
    ] as const) {
      const a = addFrontAssembly(s.project(), "corpus-1", target, hand);
      s.api.execute(a.command);
      s.api.execute(
        updateSectionDoors(s.project(), "corpus-1", a.frontId, { gap: 4 }),
      );
    }
    const r = s.resolve(),
      part = r.parts.find((p) => p.role === "partition")!;
    expect(
      r.frontHardware.map((h) => h.selection.selected?.definition.product.sku),
    ).toEqual(["ZM-FCHC080BEO", "ZM-FCHC080BEO"]);
    const ops = r.frontHardware
      .flatMap((h) => h.operations)
      .filter((o) => o.partId === part.id);
    expect(new Set(ops.map((o) => o.face))).toEqual(new Set(["A", "B"]));
    expect(new Set(ops.map((o) => valueOf(o.entry)![0]))).toEqual(
      new Set([part.position[0], part.position[0] + part.thickness]),
    );
  });
  it("resolves Blum 71B3650 v2 on both faces of an 18 mm shared divider",()=>{
    const s=setup();
    expect(s.api.execute(removeSectionDoors(s.project(),"corpus-1",s.id)).ok).toBe(true);
    const partition=addInteriorModule(s.project(),"corpus-1","root","partition");
    expect(s.api.execute(partition.command).ok).toBe(true);
    const half=basicHingeReferences().find(d=>d.product.sku==="71B3650"&&d.product.version===2)!;
    for(const [target,hand] of [[`${partition.moduleId}.left`,`right`],[`${partition.moduleId}.right`,`left`]] as const){
      const a=addFrontAssembly(s.project(),"corpus-1",target,hand);
      expect(s.api.execute(a.command).ok).toBe(true);
      expect(s.api.execute(updateSectionDoors(s.project(),"corpus-1",a.frontId,{gap:3,hardwareSystem:{mode:"manual",definition:half}})).ok).toBe(true);
    }
    const resolved=s.resolve(),part=resolved.parts.find(p=>p.role==="partition")!;
    expect(resolved.frontHardware.map(h=>({
      manufacturer:h.selection.selected?.definition.product.manufacturer,
      sku:h.selection.selected?.definition.product.sku,
      version:h.selection.selected?.definition.product.version,
    }))).toEqual([
      {manufacturer:"Blum",sku:"71B3650",version:2},
      {manufacturer:"Blum",sku:"71B3650",version:2},
    ]);
    const operations=resolved.frontHardware.flatMap(h=>h.operations).filter(o=>o.partId===part.id);
    expect(new Set(operations.map(o=>o.face))).toEqual(new Set(["A","B"]));
    expect(operations.filter(o=>o.kind==="pilot")).toHaveLength(8);
    expect(operations.filter(o=>o.kind==="pilot").every(o=>o.diameter.state==="unknown")).toBe(true);
    expect(resolved.frontHardware.every(h=>h.selection.selected?.components.find(c=>c.id==="plate")?.product?.sku==="175H7100")).toBe(true);
    expect(resolved.frontHardware.every(h=>h.selection.selected?.components.filter(c=>c.role==="fastener").map(c=>c.product?.sku).join(",")==="609.1700,609.1700")).toBe(true);
    expect(resolved.productionReady).toBe(false);
  });
  it("does not assign a standard sprung reference to push-to-open", () => {
    const s = setup();
    s.set({ opening: "push" });
    const r = s.resolve().frontHardware[0];
    expect(r.selection.selected).toBeNull();
    expect(
      r.selection.candidates.every((c) =>
        c.reasons.includes("OPENING_MODE_UNCONFIRMED"),
      ),
    ).toBe(true);
  });
  it("uses the separate double-handle HK formula in automatic selection", () => {
    const s = setup("lift-up");
    expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width:600,height:400,depth:350,thickness:18,backThickness:3}}}).ok).toBe(true);
    s.set({ massKg: 3, handleMassKg: 0.2 });
    const chosen=()=>s.resolve().frontHardware[0].selection.selected!;
    expect(chosen().definition.product.sku).toBe("AVENTOS-BASIC-HK");
    expect(chosen().powerFactor).toBe(400 * 3.2);
    expect(chosen().missing).not.toContain("INCOMPLETE_SET");
    expect(chosen().components.map(c=>[c.product?.sku,c.quantity])).toEqual([
      [chosen().planning?.liftSku,1],["20S4200",1],["22K8000",1],["GP3517SBO",8],[undefined,8],
    ]);
    s.set({massKg:5,handleMassKg:0.2});
    expect(chosen().planning?.liftSku).toBe("22K2700");
    s.set({massKg:8,handleMassKg:0.2});
    expect(chosen().planning?.liftSku).toBe("22K2900");
    s.set({massKg:1.5,handleMassKg:0.2});
    expect(chosen().planning?.liftSku).toBe("22K2300");
    s.set({ handleMassKg: undefined });
    expect(chosen().planning?.lf).toBeNull();
    expect(chosen().missing).toContain("AVENTOS_MASS_OR_HANDLE_UNKNOWN");
    expect(chosen().components[0].product).toBeNull();
    expect(chosen().missing).toContain("INCOMPLETE_SET");
  });
  it.each([
    ["lift-up","HK",400],["fold-up","HF",600],["up-over","HS",600],["parallel-up","HL",400],
  ] as const)("assigns the correct default lift for %s without importing a set", (mechanism, family, height)=>{
    const s=setup(mechanism);
    expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{height}}}).ok).toBe(true);
    expect(s.front().definition.hardwareSystem).toEqual({mode:"auto"});
    const r=s.resolve(),h=r.frontHardware[0];
    expect(h.selection.selected?.definition.product.sku).toBe("AVENTOS-BASIC-"+family);
    expect(r.technology.scene.visual.filter(v=>v.id.includes("/solid/lift-arm-"))).toHaveLength(2);
    expect(r.productionReady).toBe(false);
  });
  it("automatically follows overlay/inset/type changes, retaining a valid manual wide choice on resize",()=>{
    const s=setup(), sku=()=>s.resolve().frontHardware[0].selection.selected?.definition.product.sku;
    expect(sku()).toBe("ZM-FCHC090BEO");
    expect(s.set({fit:"inset"}).ok).toBe(true);
    expect(sku()).toBe("71B3750");
    expect(s.set({fit:"overlay"}).ok).toBe(true);
    expect(sku()).toBe("ZM-FCHC090BEO");
    const wide=basicHingeReferences().find(d=>d.product.sku==="71B7550")!;
    expect(s.set({hardwareSystem:{mode:"manual",definition:wide}}).ok).toBe(true);
    expect(sku()).toBe("71B7550");
    expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width:720}}}).ok).toBe(true);
    expect(sku()).toBe("71B7550");
    expect(s.set({mechanism:"fold-up",hand:"auto"}).ok).toBe(true);
    expect(s.front().definition.hardwareSystem).toEqual({mode:"auto"});
    expect(sku()).toBe("AVENTOS-BASIC-HF");
    expect(s.set({mechanism:"swing",hand:"left"}).ok).toBe(true);
    expect(sku()).toBe("ZM-FCHC090BEO");
    expect(s.set({hardwareSystem:{mode:"manual",definition:wide}}).ok).toBe(true);
    expect(s.set({fit:"inset"}).ok).toBe(true);
    expect(sku()).toBe("71B3750");
  });
  it("keeps a BASIC lift manual, preserves the fold hinge axis and rejects changed gaps", () => {
    const s = setup("fold-up");
    expect(s.api.execute({
      op: "update_params",
      payload: {id:"corpus-1", params:{width:600,height:700,depth:350,thickness:18,backThickness:3}},
    }).ok).toBe(true);
    const d = syntheticFrontSystem();
    d.mechanics.joints = [];
    for (const [key,value] of Object.entries({
      basicLiftPreview:1,demoWidth:600,demoHeight:700,demoDepth:350,
      demoThickness:18,demoBackThickness:3,demoGap:3,previewOpeningAngle:116,previewFoldAngle:150,
    }))
      d.parameters[key] = {status:"workshop",value,unit:key==="basicLiftPreview"?"scalar":key.startsWith("preview")?"deg":"mm",source:"synthetic"};
    d.geometry.push(
      {id:"lift-anchor-left-base",anchor:{role:"support.left",face:"B",uvn:[100,550,0]},shape:"box",size:[12,12,12],control:false,accuracy:"visual"},
      {id:"lift-anchor-left-tip",anchor:{role:"panel.b",face:"B",uvn:[25,100,-4]},shape:"box",size:[12,12,4],control:false,accuracy:"visual"},
    );
    expect(s.set({hardwareSystem:{mode:"manual",definition:d},gap:3,fit:"overlay",division:0.5}).ok).toBe(true);
    const r = s.resolve();
    expect(r.frontHardware[0].selection.selected).not.toBeNull();
    const lower = s.front().panels[1];
    const motion = r.technology.scene.motions.find(m=>m.partIds.includes(lower.id));
    expect(motion?.max).toBe(150);
    expect(motion?.pivot[2]).toBe(lower.z);
    const arm = r.technology.scene.visual.find(v=>v.id.endsWith("/solid/lift-arm-left"));
    expect(arm?.linkageProxy?.motionId).toBe(motion?.id);
    expect(r.productionReady).toBe(false);
    expect(s.set({gap:4}).ok).toBe(true);
    expect(s.resolve().frontHardware[0].selection.selected).toBeNull();
  });
  it.each(basicLiftReferences())("installs built-in $product.sku and recalculates partial drilling after resize", (d) => {
    const s = setup(d.compatibility.mechanisms[0]);
    const height = d.parameters.demoHeight;
    if (!("value" in height)) throw Error("missing sample height");
    expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width:600,height:height.value,depth:350,thickness:18,backThickness:3}}}).ok).toBe(true);
    expect(()=>compileFrontSystem(d)).not.toThrow();
    const assigned = s.set({hardwareSystem:{mode:"manual",definition:d},gap:3,fit:"overlay",division:0.5});
    expect(assigned.ok, JSON.stringify(assigned)).toBe(true);
    const exact=s.resolve();
    expect(exact.frontHardware[0].selection.selected?.definition.product.sku).toBe(d.product.sku);
    const plannedCount=exact.frontHardware[0].selection.selected!.planning!.operations.length;
    const exactHinges=exact.frontHardware[0].selection.selected!.planning!.hingeCount??0;
    expect(exact.frontHardware[0].operations).toHaveLength(d.product.sku==="AVENTOS-BASIC-HS"?0:d.product.sku==="AVENTOS-BASIC-HKXS"?exactHinges:plannedCount);
    expect(exact.frontHardware[0].mountingMarks).toHaveLength(d.product.sku==="AVENTOS-BASIC-HS"?plannedCount:d.product.sku==="AVENTOS-BASIC-HKXS"?plannedCount-exactHinges:0);
    expect(exact.technology.scene.visual.filter(v=>v.id.includes("/solid/lift-arm-"))).toHaveLength(2);
    expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width:720,depth:380}}}).ok).toBe(true);
    const resized=s.resolve();
    expect(resized.frontHardware[0].selection.selected?.definition.product.sku).toBe(d.product.sku);
    expect(resized.frontHardware[0].selection.selected?.planning?.kb).toBe(720);
    const resizedCount=resized.frontHardware[0].selection.selected!.planning!.operations.length;
    const resizedHinges=resized.frontHardware[0].selection.selected!.planning!.hingeCount??0;
    expect(resized.frontHardware[0].operations).toHaveLength(d.product.sku==="AVENTOS-BASIC-HS"?0:d.product.sku==="AVENTOS-BASIC-HKXS"?resizedHinges:resizedCount);
    expect(resized.frontHardware[0].mountingMarks).toHaveLength(d.product.sku==="AVENTOS-BASIC-HS"?resizedCount:d.product.sku==="AVENTOS-BASIC-HKXS"?resizedCount-resizedHinges:0);
    expect(resized.technology.scene.visual.filter(v=>v.id.includes("/solid/lift-arm-"))).toHaveLength(2);
    expect(resized.productionReady).toBe(false);
  });
  it("recalculates the HK top system-screw and front coordinates on real resized boards", () => {
    const s=setup("lift-up"), d=basicLiftReferences().find(q=>q.product.sku==="AVENTOS-BASIC-HK")!;
    expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width:600,height:400,depth:350,thickness:18,backThickness:3}}}).ok).toBe(true);
    expect(s.set({hardwareSystem:{mode:"manual",definition:d},gap:3,fit:"overlay",massKg:3,handleMassKg:0.2}).ok).toBe(true);
    for(const [width,height,depth] of [[600,400,350],[720,500,380]]) {
      expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width,height,depth}}}).ok).toBe(true);
      const h=s.resolve().frontHardware[0], plan=h.selection.selected!.planning!;
      expect(plan.blockers).toEqual([]);
      expect(plan.lf).toBeCloseTo(height*3.2);
      expect(plan.liftSku).toBe("22K2500");
      expect(h.selection.selected?.missing).not.toContain("BASIC_LIFT_PROTOTYPE_NOT_QUALIFIED");
      expect(h.selection.selected?.missing).not.toContain("MANUFACTURER_LOAD_RULE_REQUIRED");
      expect(h.selection.selected?.missing).not.toContain("INCOMPLETE_SET");
      expect(h.selection.selected?.components.map(c=>[c.product?.sku,c.quantity])).toEqual([
        [plan.liftSku,1],["20S4200",1],["22K8000",1],["GP3517SBO",8],[undefined,8],
      ]);
      expect(h.fastenings).toHaveLength(16);
      expect(h.fastenings.map(f=>[Number((f.diameter as {value?:unknown}).value),Number((f.length as {value?:unknown}).value)]).sort((a,b)=>a[0]-b[0]))
        .toEqual([...Array(8).fill([3.5,17]),...Array(8).fill([4,35])].sort((a,b)=>a[0]-b[0]));
      expect(s.resolve().technology.scene.visual.filter(v=>v.id.includes("/fastener-head/")).length).toBe(16);
      expect(h.operations).toHaveLength(16);
      const side=h.operations.filter(o=>o.partId==="corpus-1/side-left/0");
      expect(side).toHaveLength(4);
      expect(side.map(o=>valueOf(o.entry))).toEqual([[28,33],[39,33],[130,75],[141,75]]
        .map(([z,y])=>[18,height-y,depth-18-z]));
      expect(side.every(o=>o.kind==="pilot"&&o.diameter.state==="unknown"&&o.depth.state==="unknown")).toBe(true);
      const front=plan.operations.filter(o=>o.id.startsWith("left-front-"));
      expect(front.map(o=>o.anchor.uvn)).toEqual([0,1,2,3].map(i=>[27.5,height-6-77-i*32,0]));
    }
    expect(s.set({massKg:1.5,handleMassKg:0.2}).ok).toBe(true);
    const lighter=s.resolve().frontHardware[0].selection.selected!;
    expect(lighter.planning?.liftSku).toBe("22K2300");
    expect(lighter.components[0]).toMatchObject({product:{manufacturer:"Blum",sku:"22K2300",version:1},quantity:1});
  });
  it("resolves the HK-XS lift set and hinge quantities from the documented two-sided load rows", () => {
    const s=setup("lift-up"), d=basicLiftReferences().find(q=>q.product.sku==="AVENTOS-BASIC-HKXS")!;
    expect(d.product.version).toBe(4);
    expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width:600,height:300,depth:350,thickness:18,backThickness:3}}}).ok).toBe(true);
    expect(s.set({hardwareSystem:{mode:"manual",definition:d},gap:3,fit:"overlay",massKg:3,handleMassKg:0.2}).ok).toBe(true);
    const components=()=>s.resolve().frontHardware[0].selection.selected!.components;
    expect(s.resolve().frontHardware[0].selection.selected!.planning?.lf).toBeCloseTo(960);
    expect(components().map(c=>[c.id,c.product?.sku,c.quantity])).toEqual([
      ["mechanism","20K1101",2],
      ["cabinet-fixing","20K5101",2],
      ["front-fixing","20K4101",2],
      ["hinge","71B3550",2],
      ["hinge-plate","175H3100",2],
      ["fastener-GP3517SBO","GP3517SBO",12],
      ["fastener-GP3516SBO","GP3516SBO",4],
    ]);
    const installed=s.resolve(),hardware=installed.frontHardware[0],
      leftSide="corpus-1/side-left/0",rightSide="corpus-1/side-right/0";
    expect(hardware.selection.selected?.planning?.blockers).toEqual([]);
    expect(hardware.operations.filter(op=>op.kind==="cup")).toHaveLength(2);
    expect(hardware.operations.filter(op=>op.kind==="cup").map(op=>valueOf(op.depth))).toEqual([13,13]);
    expect(hardware.operations).toHaveLength(2);
    expect(hardware.mountingMarks).toHaveLength(16);
    expect(hardware.mountingMarks.filter(mark=>mark.partId===leftSide)).toHaveLength(2);
    expect(hardware.mountingMarks.filter(mark=>mark.partId===rightSide)).toHaveLength(2);
    const plan=hardware.selection.selected!.planning!,sidePart=installed.parts.find(part=>part.id===leftSide)!,
      frontPart=installed.parts.find(part=>part.id===s.front().panels[0].id)!;
    expect(plan.operations.filter(op=>op.id.startsWith("left-screw-")).map(op=>op.anchor.uvn)).toEqual([
      [sidePart.width-37,sidePart.height-155,0],[sidePart.width-37,sidePart.height-187,0],
    ]);
    expect(plan.operations.filter(op=>op.id.startsWith("left-front-")).map(op=>op.anchor.uvn)).toEqual([
      [30.5,frontPart.height-125.5,0],[30.5,frontPart.height-157.5,0],
    ]);
    expect(hardware.mountingMarks.filter(mark=>mark.fastenerLabel.includes("Ø3.5 × 16 mm"))).toHaveLength(4);
    expect(hardware.mountingMarks.filter(mark=>mark.fastenerLabel.includes("Ø3.5 × 17 mm"))).toHaveLength(12);
    expect(hardware.fastenings).toHaveLength(16);
    expect(hardware.fastenings.filter(f=>Number((f.length as {value?:unknown}).value)===16)).toHaveLength(4);
    expect(hardware.fastenings.filter(f=>Number((f.length as {value?:unknown}).value)===17)).toHaveLength(12);
    const leftDrawing=installed.drawings.find(drawing=>drawing.partId===leftSide)!;
    expect(leftDrawing.operations).toHaveLength(0);
    expect(leftDrawing.mountingMarks).toHaveLength(2);
    expect(installed.drawings.find(drawing=>drawing.partId===frontPart.id)?.operations.filter(op=>op.kind==="cup")).toHaveLength(2);
    expect(installed.drawings.find(drawing=>drawing.partId===installed.parts.find(part=>part.role==="top")!.id)?.mountingMarks).toHaveLength(4);
    expect(renderSheetSvg(leftDrawing)).toContain("Ø3.5 × 17 mm");
    const liftMotion=installed.technology.scene.motions.find(m=>m.partIds.includes(s.front().panels[0].id));
    expect(liftMotion?.max).toBe(105);
    expect(liftMotion?.approximate).toBe(true);
    expect(installed.technology.scene.visual.filter(v=>v.id.includes("/solid/lift-arm-")).length).toBe(2);
    expect(installed.technology.scene.visual.filter(v=>v.id.includes("/solid/hkxs-hinge-cup-")).length).toBe(2);
    expect(installed.technology.scene.visual.filter(v=>v.id.includes("/solid/hkxs-hinge-plate-")).length).toBe(2);
    expect(s.resolve().frontHardware[0].selection.selected!.missing).not.toContain("FASTENING_QUALIFICATION_REQUIRED");
    expect(s.resolve().frontHardware[0].selection.selected!.missing).not.toContain("INCOMPLETE_SET");
    expect(s.resolve().productionReady).toBe(false);
    const savedDefinition = structuredClone(d);
    savedDefinition.parameters.cupDepthMin = { status:"documented", value:11.7, unit:"mm", source:"hkxs-hinge-cup" };
    expect(s.set({hardwareSystem:{mode:"manual",definition:savedDefinition}}).ok).toBe(true);
    expect(s.resolve().frontHardware[0].operations.filter(op=>op.kind==="cup").map(op=>valueOf(op.depth))).toEqual([13,13]);
    expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width:239}}}).ok).toBe(true);
    const narrow = s.resolve().frontHardware[0];
    expect(narrow.selection.selected?.planning?.blockers).toContain("AVENTOS_HKXS_HINGE_STATION_CLEARANCE");
    expect(narrow.operations).toEqual([]);
    expect(narrow.mountingMarks).toEqual([]);
    expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width:600}}}).ok).toBe(true);
    expect(s.set({massKg:3.5,handleMassKg:0.2}).ok).toBe(true);
    const higher=s.resolve().frontHardware[0].selection.selected!;
    expect(higher.planning?.liftSku).toBe("20K1301");
    expect(higher.components.find(c=>c.id==="mechanism")).toMatchObject({product:{manufacturer:"Blum",sku:"20K1301",version:1},quantity:2});
    expect(higher.components.find(c=>c.id==="hinge")?.quantity).toBe(2);
    for(const [width,count] of [[900,3],[1200,4]] as const) {
      expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width,height:300,depth:350,thickness:18,backThickness:3}}}).ok).toBe(true);
      const larger=s.resolve().frontHardware[0];
      expect(larger.selection.selected?.planning?.hingeCount).toBe(count);
      expect(larger.selection.selected?.components.find(c=>c.id==="hinge")?.quantity).toBe(count);
      expect(larger.operations.filter(op=>op.kind==="cup")).toHaveLength(count);
      expect(larger.mountingMarks).toHaveLength(8+4*count);
      expect(larger.fastenings).toHaveLength(8+4*count);
    }
  });
  it.each([
    ["fold-up","HF",600,700,5,"22F2501","22F3501",2],
    ["up-over","HS",600,600,5,"22S2500","22S3500",1],
    ["parallel-up","HL",600,400,4,"22L2500","22L3800",1],
  ] as const)("shows resolved %s lift and arm SKUs in the BOM", (mechanism,family,width,height,mass,liftSku,armSku,quantity) => {
    const s=setup(mechanism), d=basicLiftReferences().find(q=>q.product.sku==="AVENTOS-BASIC-"+family)!;
    expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width,height,depth:350,thickness:18,backThickness:3}}}).ok).toBe(true);
    expect(s.set({hardwareSystem:{mode:"manual",definition:d},gap:3,fit:"overlay",massKg:mass,division:0.5}).ok).toBe(true);
    const result=s.resolve().frontHardware[0], selected=result.selection.selected!;
    expect(selected.planning?.blockers).toEqual([]);
    expect(selected.planning?.liftSku).toBe(liftSku);
    expect(selected.planning?.armSku).toBe(armSku);
    expect(selected.components.find(c=>c.id==="mechanism")).toMatchObject({product:{manufacturer:"Blum",sku:liftSku,version:1},quantity});
      expect(selected.components.find(c=>c.id==="arm")).toMatchObject({product:{manufacturer:"Blum",sku:armSku,version:1},quantity});
      expect(selected.missing).not.toContain("INCOMPLETE_SET");
      if(family==="HF"||family==="HL"){
        expect(selected.components.find(c=>c.id==="mechanism-screws")).toMatchObject({quantity:8,role:"fastener"});
        expect(result.fastenings).toHaveLength(family==="HF"?28:16);
        expect(s.resolve().technology.scene.visual.filter(v=>v.id.includes("/fastener-head/")).length).toBe(family==="HF"?28:16);
        expect(selected.missing).not.toContain("BASIC_LIFT_PROTOTYPE_NOT_QUALIFIED");
        expect(selected.missing).not.toContain("AVENTOS_HF_FULL_HINGE_SET_PENDING");
        expect(selected.missing).not.toContain("AVENTOS_HL_STABILISER_CLEARANCE_PENDING");
      }
      expect(s.resolve().productionReady).toBe(false);
  });
  it("keeps the HF top cup and screw offsets tied to the panel top and adds the separate middle hinges", () => {
    const s=setup("fold-up"),d=basicLiftReferences().find(q=>q.product.sku==="AVENTOS-BASIC-HF")!;
    expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width:600,height:600,depth:350,thickness:18,backThickness:3}}}).ok).toBe(true);
    expect(s.set({hardwareSystem:{mode:"manual",definition:d},gap:3,fit:"overlay",massKg:5,division:0.5}).ok).toBe(true);
    const plan=s.resolve().frontHardware[0].selection.selected!.planning!;
    expect(plan.blockers).toEqual([]);
    expect(plan.hingeCount).toBe(2);
    expect(plan.operations).toHaveLength(32);
    for(const prefix of ["upper","middle"]){
      const cup=plan.operations.find(o=>o.id===prefix+"-cup-0")!;
      const [x,y]=cup.anchor.uvn as number[];
      expect(plan.operations.find(o=>o.id===prefix+"-cup-screw-0-0")!.anchor.uvn).toEqual([x-22.5,y-9.5,0]);
      expect(plan.operations.find(o=>o.id===prefix+"-cup-screw-0-1")!.anchor.uvn).toEqual([x+22.5,y-9.5,0]);
    }
  });
  it("distinguishes HK-S locating dowels from front screw axes",()=>{
    const s=setup("lift-up"),d=basicLiftReferences().find(q=>q.product.sku==="AVENTOS-BASIC-HKS")!;
    expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width:600,height:300,depth:350,thickness:18,backThickness:3}}}).ok).toBe(true);
    expect(s.set({hardwareSystem:{mode:"manual",definition:d},gap:3,fit:"overlay",massKg:2,handleMassKg:0.1}).ok).toBe(true);
    const h=s.resolve().frontHardware[0],plan=h.selection.selected!.planning!;
    expect(plan.blockers).toEqual([]);
    expect(plan.liftSku).toBe("20K2C00.06");
    expect(h.operations).toHaveLength(8);
    expect(h.operations.filter(o=>o.kind==="dowel"&&o.partId==="corpus-1/side-left/0").map(o=>valueOf(o.entry))).toEqual([[18,226,295],[18,226,231]]);
    expect(plan.operations.filter(o=>o.id.startsWith("left-front-")).map(o=>o.anchor.uvn)).toEqual([[27.5,219,0],[27.5,187,0]]);
    expect(plan.warnings).toContain("AVENTOS_HKS_SIDE_SCREW_AXES_PENDING");
  });
  it("orders the HS top pair from the PL catalog and uses single handle mass",()=>{
    const s=setup("up-over"),d=basicLiftReferences().find(q=>q.product.sku==="AVENTOS-BASIC-HS")!;
    expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width:600,height:600,depth:350,thickness:18,backThickness:3}}}).ok).toBe(true);
    expect(s.set({hardwareSystem:{mode:"manual",definition:d},gap:3,fit:"overlay",massKg:5,handleMassKg:0.5}).ok).toBe(true);
    const h=s.resolve().frontHardware[0],plan=h.selection.selected!.planning!;
    expect(plan.blockers).toEqual([]);
    expect(plan.fg).toBe(5);
    expect(plan.liftSku).toBe("22S2500");
    expect(plan.armSku).toBe("22S3500");
    expect(h.operations).toHaveLength(0);
    expect(h.mountingMarks).toHaveLength(16);
    expect(h.mountingMarks.filter(mark=>mark.partId==="corpus-1/side-left/0")).toHaveLength(4);
    expect(plan.operations.filter(o=>o.id.startsWith("left-front-")).map(o=>o.anchor.uvn)).toEqual([0,1,2,3].map(i=>[27.5,384-32*i,0]));
    expect(h.fastenings).toHaveLength(16);
    expect(h.mountingMarks.filter(mark=>mark.fastenerLabel.includes("Ø4 × 35 mm"))).toHaveLength(8);
    expect(h.selection.selected?.components.find(c=>c.id==="mechanism-screws")).toMatchObject({quantity:8,role:"fastener"});
    expect(h.selection.selected?.components.find(c=>c.id==="mechanism-screws")?.label).toContain("4 × 35 mm");
    expect(h.selection.selected?.components.find(c=>c.id==="fastener-GP3517SBO")).toMatchObject({quantity:8,role:"fastener"});
    expect(s.resolve().technology.scene.visual.filter(v=>v.id.includes("/fastener-head/")).length).toBe(16);
    const sideDrawing=s.resolve().drawings.find(drawing=>drawing.partId==="corpus-1/side-left/0")!;
    expect(sideDrawing.operations).toHaveLength(0);
    expect(sideDrawing.mountingMarks).toHaveLength(4);
    expect(renderSheetSvg(sideDrawing)).toContain("Ø4 × 35 mm");
  });
  it.each(["left","right"] as const)("BASIC inset and wide hinges use exact cup, screw and plate coordinates (%s)",hand=>{
    for(const d of basicHingeReferences().filter(x=>["71B3750","71B7550"].includes(x.product.sku))){
      const s=setup(hand),inset=d.product.sku==="71B3750";
      expect(()=>compileFrontSystem(d)).not.toThrow();
      const assigned=s.set({hardwareSystem:{mode:"manual",definition:d},fit:inset?"inset":"overlay",gap:3});
      expect(assigned.ok,JSON.stringify(assigned)).toBe(true);
      const r=s.resolve(),h=r.frontHardware[0];
      expect(h.selection.selected?.definition.product.sku).toBe(d.product.sku);
      const cups=h.operations.filter(o=>o.kind==="cup");
      expect(cups).toHaveLength(2);
      const door=r.parts.find(p=>p.id===s.front().panels[0].id)!;
      const side=r.parts.find(p=>p.role==="side-"+hand)!;
      const cup=cups[0],entry=valueOf(cup.entry)!;
      expect(valueOf(cup.diameter)).toBe(35);
      expect(valueOf(cup.depth)).toBe(inset?13:11.7);
      expect(entry[0]).toBe(door.position[0]+(hand==="left"?21.5:door.width-21.5));
      const pilots=h.operations.filter(o=>o.hardwareId===cup.hardwareId&&o.templateKey.startsWith("cup-pilot"));
      expect(pilots.map(o=>valueOf(o.entry))).toEqual([-22.5,22.5].map(y=>[entry[0]+(hand==="left"?-9.5:9.5),entry[1]+y,entry[2]]));
      const plates=h.operations.filter(o=>o.hardwareId===cup.hardwareId&&o.templateKey.startsWith("plate-pilot"));
      expect(plates).toHaveLength(2);
      expect(plates.map(o=>valueOf(o.entry)![2])).toEqual([1,1].map(()=>side.position[2]+side.width-(inset?56.5:37)));
      expect(plates.map(o=>valueOf(o.entry)![1])).toEqual([entry[1]-16,entry[1]+16]);
      expect(pilots.every(o=>o.diameter.state==="unknown")).toBe(true);
      const motion=r.technology.scene.motions.find(m=>m.partIds.includes(door.id));
      expect(motion?.max).toBe(inset?110:155);
      expect(motion?.pivot[2]).toBe(door.position[2]+18);
      expect(r.productionReady).toBe(false);
      if(!inset)expect(h.selection.selected?.missing).toContain("WIDE_HINGE_ADDITIONAL_PLATE_SCREW_REQUIRED");
    }
  });
  it.each(["left", "right"] as const)("mounts GTV SILENTO PRO 155 at the documented NF15/K5 endpoints (%s)", (hand) => {
    const definition = frontReferences().find((item) => item.product.sku === "ZM-HCSLKT155-3DBEO")!;
    expect(() => compileFrontSystem(definition)).not.toThrow();
    expect(definition.product.version).toBe(1);
    expect(definition.hinge?.product.sku).toBe("ZM-HCSLKT155-3DBEO");
    expect(definition.hinge?.parameters.cupDiameter).toMatchObject({ status: "documented", value: 35 });
    expect(definition.hinge?.parameters.cupDepth).toMatchObject({ status: "documented", value: 12 });
    expect(definition.hinge?.parameters.openingAngle).toMatchObject({ status: "documented", value: 155 });
    expect(definition.hingeRows?.map((row) => [
      compileFrontSystem(definition).facts.n(row.overlay),
      compileFrontSystem(definition).facts.n(row.k),
    ])).toEqual([[13, 3], [14, 4], [15, 5]]);

    const s = setup(hand);
    const assigned = s.set({ hardwareSystem: { mode: "manual", definition }, fit: "overlay", gap: 3 });
    expect(assigned.ok, JSON.stringify(assigned)).toBe(true);
    const resolved = s.resolve(), hardware = resolved.frontHardware[0];
    expect(hardware.selection.selected?.definition.product).toMatchObject({ sku: "ZM-HCSLKT155-3DBEO", version: 1 });
    expect(hardware.selection.selected?.components.some((item) => item.role === "plate")).toBe(false);
    expect(hardware.selection.selected?.components.find((item) => item.role === "hinge")?.label).toContain("prowadnika H0");
    expect(hardware.selection.selected?.components.filter((item) => item.role === "fastener").map((item) => item.product?.sku))
      .toEqual(["GP3516SBO", "GP3517SBO"]);
    const cups = hardware.operations.filter((operation) => operation.kind === "cup");
    expect(cups).toHaveLength(2);
    expect(cups.every((operation) => valueOf(operation.diameter) === 35 && valueOf(operation.depth) === 12)).toBe(true);
    const platePoints = hardware.operations.filter((operation) => operation.templateKey.startsWith("plate-pilot"));
    expect(platePoints).toHaveLength(4);
    const side = resolved.parts.find((part) => part.role === `side-${hand}`)!;
    expect(platePoints.map((operation) => valueOf(operation.entry)![2]))
      .toEqual([side.position[2] + side.width - 37, side.position[2] + side.width - 37,
        side.position[2] + side.width - 37, side.position[2] + side.width - 37]);
    const plateYs = platePoints.map((operation) => valueOf(operation.entry)![1]).sort((a, b) => a - b);
    expect([(plateYs[0] + plateYs[1]) / 2, (plateYs[2] + plateYs[3]) / 2])
      .toEqual(cups.map((operation) => valueOf(operation.entry)![1]).sort((a, b) => a - b));
    expect(platePoints.every((operation) => operation.diameter.state === "unknown")).toBe(true);
    expect(resolved.drawings.some((drawing) => drawing.operations.some((operation) => operation.kind === "cup")))
      .toBe(true);
    const door = resolved.parts.find((part) => part.id === s.front().panels[0].id)!;
    const motion = resolved.technology.scene.motions.find((item) => item.partIds.includes(door.id))!;
    expect(motion.max).toBe(155);
    const closed = poseAssembly(resolved.technology.scene, { [motion.id]: 0 });
    const opened = poseAssembly(resolved.technology.scene, { [motion.id]: 1 });
    const returned = poseAssembly(resolved.technology.scene, { [motion.id]: 0 });
    const origins = (pose: typeof closed) => pose.visual.filter((visual) => visual.motionId === motion.id)
      .map((visual) => visual.frame.origin);
    expect(origins(opened)).not.toEqual(origins(closed));
    expect(origins(returned)).toEqual(origins(closed));
    expect(resolved.productionReady).toBe(false);
  });
  it("keeps historical AVENTOS @3 positions while @4 follows the PL catalogue",()=>{
    const s=setup("lift-up"), newer=basicLiftReferences().find(d=>d.product.sku==="AVENTOS-BASIC-HK")!;
    expect(newer.product.version).toBe(4);
    expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width:600,height:400,depth:350}}}).ok).toBe(true);
    expect(s.set({hardwareSystem:{mode:"manual",definition:newer},massKg:3,handleMassKg:0.2}).ok).toBe(true);
    const current=s.resolve().frontHardware[0].operations.filter(o=>o.partId==="corpus-1/side-left/0");
    expect(current.map(o=>valueOf(o.entry))).toEqual([[28,33],[39,33],[130,75],[141,75]]
      .map(([z,y])=>[18,400-y,332-z]));
    expect(current.every(o=>o.sources.includes("blum-pl-2027-side-hk"))).toBe(true);
    const planned=s.resolve().frontHardware[0].selection.selected;
    expect(planned?.planning?.operations.length).toBeGreaterThan(0);
    expect(planned?.missing).not.toContain("FASTENING_QUALIFICATION_REQUIRED");
    const prior=structuredClone(newer);
    prior.product.version=3;
    prior.sources=prior.sources.filter(x=>x.id!=="blum-pl-2027-side-hk");
    prior.parameters.systemDiameter={status:"documented",value:5,unit:"mm",source:"hk-drill"};
    prior.parameters.systemDepth={status:"documented",value:11.5,unit:"mm",source:"hk-drill"};
    expect(s.set({hardwareSystem:{mode:"manual",definition:prior}}).ok).toBe(true);
    const legacy=s.resolve().frontHardware[0].operations.filter(o=>o.partId==="corpus-1/side-left/0");
    expect(legacy.map(o=>valueOf(o.entry))).toEqual([37,69,133,165].map(z=>[18,364,332-z]));
  });
  it("places HF and HL side fixings at their distinct catalogue datums",()=>{
    for(const [mechanism,sku,height,mass,expected] of [
      ["fold-up","AVENTOS-BASIC-HF",600,5,[[91.5,115.5],[102.5,115.5],[215.5,178.5],[226.5,178.5]]],
      ["parallel-up","AVENTOS-BASIC-HL",400,5,[[91.5,62.5],[102.5,62.5],[215.5,125.5],[226.5,125.5]]],
    ] as const){
      const s=setup(mechanism),d=basicLiftReferences().find(x=>x.product.sku===sku)!;
      expect(s.api.execute({op:"update_params",payload:{id:"corpus-1",params:{width:600,height,depth:350}}}).ok).toBe(true);
      expect(s.set({hardwareSystem:{mode:"manual",definition:d},massKg:mass,division:0.5}).ok).toBe(true);
      const h=s.resolve().frontHardware[0];
      expect(h.selection.selected?.planning?.blockers).toEqual([]);
      expect(h.operations.filter(o=>o.partId==="corpus-1/side-left/0").map(o=>valueOf(o.entry)))
        .toEqual(expected.map(([z,y])=>[18,height-y,332-z]));
      expect(s.resolve().productionReady).toBe(false);
    }
  });
  it("offers Blum 110 screw-on full and half overlay without inventing mounting pilots",()=>{
    const full=basicHingeReferences().find(d=>d.product.sku==="71B3550")!;
    const half=basicHingeReferences().find(d=>d.product.sku==="71B3650")!;
    for(const d of [full,half])expect(()=>compileFrontSystem(d)).not.toThrow();
    expect(full.hingeRows?.map(row=>[compileFrontSystem(full).facts.n(row.overlay),compileFrontSystem(full).facts.n(row.k)]))
      .toEqual([[14,3],[15,4],[16,5],[17,6],[18,7]]);
    expect(half.hingeRows?.map(row=>[compileFrontSystem(half).facts.n(row.overlay),compileFrontSystem(half).facts.n(row.k)]))
      .toEqual([[4.5,3],[5.5,4],[6.5,5],[7.5,6],[8.5,7]]);
    expect(half.compatibility.fits).toEqual(["partial"]);
    const s=setup();
    expect(s.set({hardwareSystem:{mode:"manual",definition:full},gap:3}).ok).toBe(true);
    const r=s.resolve(),h=r.frontHardware[0];
    expect(h.selection.selected?.definition.product.sku).toBe("71B3550");
    expect(h.operations.filter(o=>o.kind==="cup")).toHaveLength(2);
    expect(h.operations.filter(o=>o.templateKey.startsWith("cup-pilot")||o.templateKey.startsWith("plate-pilot"))
      .every(o=>o.diameter.state==="unknown")).toBe(true);
    expect(h.selection.selected?.components.find(c=>c.role==="plate")?.product?.sku).toBe("173H7100");
    expect(r.technology.scene.motions.find(m=>m.partIds.includes(s.front().panels[0].id))?.max).toBe(110);
    expect(r.productionReady).toBe(false);
    expect(s.set({hardwareSystem:{mode:"manual",definition:half}}).ok).toBe(true);
    expect(s.resolve().frontHardware[0].selection.selected).toBeNull();
    expect(s.resolve().frontHardware[0].selection.candidates[0].reasons).toContain("FIT_MISMATCH");
  });
  it("keeps the original Blum 110 definitions and exposes versioned 175H7100 screw BOM",()=>{
    for(const sku of ["71B3550","71B3650"]){
      const current=basicHingeReferences().find(d=>d.product.sku===sku&&d.product.version===1)!;
      const upgraded=basicHingeReferences().find(d=>d.product.sku===sku&&d.product.version===2)!;
      expect(current.components.find(c=>c.role==="plate")?.product?.sku).toBe("173H7100");
      expect(upgraded.components.find(c=>c.role==="plate")?.product?.sku).toBe("175H7100");
      expect(upgraded.components.filter(c=>c.role==="fastener").map(c=>[c.product?.sku,c.quantity])).toEqual([
        ["609.1700","two"],["609.1700","two"],
      ]);
      expect(upgraded.hinge?.parameters.plateScrewDiameter).toMatchObject({status:"documented",value:3.5,source:"plate"});
      expect(upgraded.hinge?.parameters.plateScrewLength).toMatchObject({status:"documented",value:17,source:"plate"});
      expect(upgraded.hinge?.parameters.cupPilotDiameter?.status).toBe("unknown");
      expect(upgraded.hinge?.parameters.platePilotDiameter?.status).toBe("unknown");
      expect(()=>compileFrontSystem(upgraded)).not.toThrow();
    }
    const full=basicHingeReferences().find(d=>d.product.sku==="71B3550"&&d.product.version===2)!;
    const s=setup();
    expect(s.set({hardwareSystem:{mode:"manual",definition:full},gap:3}).ok).toBe(true);
    const resolved=s.resolve().frontHardware[0];
    expect(resolved.selection.selected?.definition.product.version).toBe(2);
    expect(resolved.selection.selected?.components.find(c=>c.id==="plate")?.product?.sku).toBe("175H7100");
    expect(resolved.selection.selected?.components.filter(c=>c.role==="fastener").map(c=>c.product?.sku)).toEqual(["609.1700","609.1700"]);
    expect(resolved.operations.filter(o=>o.kind==="pilot").every(o=>o.diameter.state==="unknown")).toBe(true);
    expect(s.resolve().productionReady).toBe(false);
  });
  it("preserves Blum 71B3750 v1 and exposes an inset v2 screw BOM without inventing pilots",()=>{
    const v1=basicHingeReferences().find(d=>d.product.sku==="71B3750"&&d.product.version===1)!;
    const v2=basicHingeReferences().find(d=>d.product.sku==="71B3750"&&d.product.version===2)!;
    expect(v1.product.version).toBe(1);
    expect(v2.hinge?.fastenings.find(f=>f.mount==="plate")?.product?.sku).toBe("609.1700");
    expect(v2.components.filter(c=>c.role==="fastener").map(c=>[c.product?.sku,c.quantity])).toEqual([["609.1700","two"],["609.1700","two"]]);
    expect(v2.hinge?.parameters.cupPilotDiameter.status).toBe("unknown");
    expect(v2.hinge?.parameters.platePilotDiameter.status).toBe("unknown");
    expect(v2.mechanics.mode).toBe("conceptual");
    expect(v2.product.version).toBe(2);
  });
  it("uses the shared versioned MATRIX standard for the three screw-on BASIC hinges",()=>{
    expect(matrixScrewLibrary.schemaVersion).toBe(1);
    expect(matrixScrewLibrary.defaults.hingeCup.sku).toBe("GP3516SBO");
    expect(matrixScrewLibrary.defaults.hingePlate.sku).toBe("GP3517SBO");
    expect(getMatrixScrew("GP3516SBO")).toMatchObject({
      nominal: { diameterMm: 3.5, lengthMm: 16, lengthConvention: "unknown" },
      head: { profile: "raised-countersunk-lens", diameterMm: null, heightMm: null },
      qualification: { manufacturerSpec: "documented", hingeSpecificFit: "not-verified" },
    });
    for (const sku of ["71B3550", "71B3650", "71B3750"]) {
      const standard = basicHingeReferences().find(
        (definition) => definition.product.sku === sku && definition.product.version === 3,
      )!;
      expect(standard.components.filter((component) => component.role === "fastener").map(
        (component) => [component.product?.manufacturer, component.product?.sku, component.quantity],
      )).toEqual([
        ["MATRIX", "GP3516SBO", "two"],
        ["MATRIX", "GP3517SBO", "two"],
      ]);
      expect(standard.hinge?.fastenings.find((fastening) => fastening.mount === "cup")?.product)
        .toMatchObject({ manufacturer: "MATRIX", sku: "GP3516SBO", version: 1 });
      expect(standard.hinge?.parameters.cupScrewHeadDiameter?.status).toBe("unknown");
      expect(standard.hinge?.parameters.platePilotDiameter?.status).toBe("unknown");
      expect(compileFrontSystem(standard).definition.product.version).toBe(3);
    }
    const s = setup();
    const standard = basicHingeReferences().find(
      (definition) => definition.product.sku === "71B3550" && definition.product.version === 3,
    )!;
    expect(s.set({ hardwareSystem: { mode: "manual", definition: standard }, gap: 3 }).ok).toBe(true);
    const resolved = s.resolve(), hardware = resolved.frontHardware[0];
    expect(hardware.selection.selected?.definition.product.version).toBe(3);
    expect(hardware.selection.selected?.components.filter((component) => component.role === "fastener")
      .map((component) => component.product?.sku)).toEqual(["GP3516SBO", "GP3517SBO"]);
    const screws = resolved.technology.scene.visual.filter((visual) => visual.id.includes("/fastener/shaft"));
    expect(screws).toHaveLength(8);
    expect(new Set(screws.map((screw) => screw.size[1]))).toEqual(new Set([16, 17]));
    expect(resolved.technology.scene.colliders.filter((collider) => collider.kind === "screw")).toHaveLength(8);
    expect(resolved.productionReady).toBe(false);
  });
  it("qualifies MATRIX Blum overlay and inset hinges for the practical 18 mm / 3 mm-gap workflow",()=>{
    for (const [sku, inset] of [["71B3550",false],["71B3750",true]] as const) {
      const s=setup("left"), definition=basicHingeReferences().find(
        (item)=>item.product.sku===sku&&item.product.version===3,
      )!;
      expect(s.set({hardwareSystem:{mode:"manual",definition},gap:3,...(inset?{fit:"inset" as const}:{})}).ok).toBe(true);
      const resolved=s.resolve(), station=resolved.frontHardware[0];
      expect(station.selection.selected?.definition.product).toMatchObject({manufacturer:"Blum",sku,version:3});
      expect(station.operations.filter((operation)=>operation.kind==="cup")).toHaveLength(2);
      expect(station.operations.filter((operation)=>operation.kind==="cup").every((operation)=>
        valueOf(operation.diameter)===35&&valueOf(operation.depth)===13,
      )).toBe(true);
      expect(station.operations.every((operation)=>operation.partId&&operation.face)).toBe(true);
      expect(station.selection.selected?.components.filter((component)=>component.role==="fastener").map(
        (component)=>[component.product?.manufacturer,component.product?.sku,component.quantity],
      )).toEqual([["MATRIX","GP3516SBO",4],["MATRIX","GP3517SBO",4]]);
      expect(resolved.technology.scene.visual.filter((visual)=>visual.id.includes("/fastener/shaft")).map((visual)=>visual.size[1]).sort())
        .toEqual([16,16,16,16,17,17,17,17]);
      expect(resolved.technology.scene.colliders.filter((collider)=>collider.kind==="screw")).toHaveLength(8);
      const door=resolved.parts.find((part)=>part.id===s.front().panels[0].id)!;
      const hingeMotion=resolved.technology.scene.motions.find((motion)=>motion.partIds.includes(door.id))!;
      expect(hingeMotion.max).toBe(110);
      const closed=poseAssembly(resolved.technology.scene,{[hingeMotion.id]:0});
      const opened=poseAssembly(resolved.technology.scene,{[hingeMotion.id]:1});
      const returned=poseAssembly(resolved.technology.scene,{[hingeMotion.id]:0});
      const moving=(pose:typeof closed)=>pose.visual.filter((visual)=>visual.motionId===hingeMotion.id);
      expect(moving(opened).length).toBeGreaterThan(0);
      expect(moving(opened).map((visual)=>visual.frame.origin)).not.toEqual(moving(closed).map((visual)=>visual.frame.origin));
      expect(moving(returned).map((visual)=>visual.frame.origin)).toEqual(moving(closed).map((visual)=>visual.frame.origin));
      expect(moving(opened).every((visual)=>visual.frame.origin.every(Number.isFinite))).toBe(true);
      expect(resolved.productionReady).toBe(false);
      expect(resolved.drawings.some((drawing)=>drawing.operations.length>0)).toBe(true);
    }
  });
  it("offers source-backed GTV full/half/inset screw-on variants with the same shared MATRIX BOM",()=>{
    for (const sku of ["ZM-FCHC090BEO", "ZM-FCHC080BEO", "ZM-FCHC070BEO"]) {
      const standard = frontReferences().find(
        (definition) => definition.product.sku === sku && definition.product.version === 4,
      )!;
      expect(standard.components.filter((component) => component.role === "fastener").map(
        (component) => component.product?.sku,
      )).toEqual(["GP3516SBO", "GP3517SBO"]);
      expect(standard.hinge?.fastenings.map((fastening) => fastening.product?.sku)).toEqual([
        "GP3516SBO", "GP3517SBO",
      ]);
      expect(standard.hinge?.parameters.cupScrewHeadHeight?.status).toBe("unknown");
      expect(compileFrontSystem(standard).definition.product.version).toBe(4);
    }
  });
  it("keeps opposing screw envelopes on the two faces of a shared 18 mm partition",()=>{
    const s = setup();
    expect(s.api.execute(removeSectionDoors(s.project(), "corpus-1", s.id)).ok).toBe(true);
    const partition = addInteriorModule(s.project(), "corpus-1", "root", "partition");
    expect(s.api.execute(partition.command).ok).toBe(true);
    const standard = basicHingeReferences().find(
      (definition) => definition.product.sku === "71B3650" && definition.product.version === 3,
    )!;
    for (const [target, hand] of [
      [`${partition.moduleId}.left`, "right"],
      [`${partition.moduleId}.right`, "left"],
    ] as const) {
      const front = addFrontAssembly(s.project(), "corpus-1", target, hand);
      expect(s.api.execute(front.command).ok).toBe(true);
      expect(s.api.execute(updateSectionDoors(s.project(), "corpus-1", front.frontId, {
        gap: 3, hardwareSystem: { mode: "manual", definition: standard },
      })).ok).toBe(true);
    }
    const resolved = s.resolve(), board = resolved.parts.find((part) => part.role === "partition")!;
    expect(resolved.frontHardware).toHaveLength(2);
    for (const front of resolved.frontHardware) {
      expect(front.selection.selected?.definition.product).toMatchObject({sku:"71B3650",version:3});
      const cups=front.operations.filter((operation)=>operation.kind==="cup");
      expect(cups).toHaveLength(2);
      expect(cups.every((operation)=>valueOf(operation.diameter)===35&&valueOf(operation.depth)===13)).toBe(true);
      const door=resolved.parts.find((part)=>cups.some((operation)=>operation.partId===part.id))!;
      const motion=resolved.technology.scene.motions.find((item)=>item.partIds.includes(door.id))!;
      expect(motion.max).toBe(110);
      const closed=poseAssembly(resolved.technology.scene,{[motion.id]:0});
      const opened=poseAssembly(resolved.technology.scene,{[motion.id]:1});
      const returned=poseAssembly(resolved.technology.scene,{[motion.id]:0});
      expect(opened.visual.filter((visual)=>visual.motionId===motion.id).map((visual)=>visual.frame.origin))
        .not.toEqual(closed.visual.filter((visual)=>visual.motionId===motion.id).map((visual)=>visual.frame.origin));
      expect(returned.visual.filter((visual)=>visual.motionId===motion.id).map((visual)=>visual.frame.origin))
        .toEqual(closed.visual.filter((visual)=>visual.motionId===motion.id).map((visual)=>visual.frame.origin));
      expect(resolved.drawings.some((drawing)=>drawing.operations.length>0)).toBe(true);
    }
    const operations = resolved.frontHardware.flatMap((front) => front.operations)
      .filter((operation) => operation.partId === board.id);
    expect(new Set(operations.map((operation) => operation.face))).toEqual(new Set(["A", "B"]));
    expect(resolved.frontHardware.every((front) => front.selection.selected?.components
      .filter((component) => component.role === "fastener")
      .every((component) => component.product?.manufacturer === "MATRIX"))).toBe(true);
    const screwColliders = resolved.technology.scene.colliders.filter((collider) => collider.kind === "screw" && collider.id.includes("/fastener/body"));
    const screwVisuals = resolved.technology.scene.visual.filter((visual) => visual.id.includes("/fastener/shaft"));
    expect(screwColliders.length).toBeGreaterThanOrEqual(16);
    expect(screwColliders.map((collider) => collider.id).sort()).toEqual(screwVisuals.map((visual) => visual.id.replace("/shaft", "/body")).sort());
    expect(screwVisuals.map((visual)=>visual.size[1]).filter((length)=>length===16)).toHaveLength(8);
    expect(screwVisuals.map((visual)=>visual.size[1]).filter((length)=>length===17)).toHaveLength(8);
    expect(resolved.productionReady).toBe(false);

    const opposed = checkCollisions([
      { id: "side-a-screw", ownerId: "hardware-a", kind: "screw", confidence: "partial", frame: {
        origin: [0, 0, 0], x: [0, 1, 0], y: [1, 0, 0], z: [0, 0, -1],
      }, size: [3.5, 17, 3.5] },
      { id: "side-b-screw", ownerId: "hardware-b", kind: "screw", confidence: "partial", frame: {
        origin: [18, 0, -3.5], x: [0, 1, 0], y: [-1, 0, 0], z: [0, 0, 1],
      }, size: [3.5, 17, 3.5] },
    ]);
    expect(opposed.collisions).toEqual([
      expect.objectContaining({ status: "potential", a: "side-a-screw", b: "side-b-screw" }),
    ]);
  });
  it("round-trips the shared MATRIX hinge showcase without claiming production readiness",()=>{
    const raw = readFileSync(new URL("../examples/hinge-matrix-showcase.v3.json", import.meta.url), "utf8");
    const reopened = createApi(studioProject());
    expect(reopened.importText(raw).ok).toBe(true);
    const project = reopened.getSnapshot().project;
    const results = project.objects.map((object) => resolveSectionDoors(project, object.id));
    const fronts = results.flatMap((result) => result.frontHardware);
    expect(fronts).toHaveLength(9);
    expect(fronts.map((front) => `${front.selection.selected?.definition.product.sku}@${front.selection.selected?.definition.product.version}`))
      .toEqual(["71B3550@3", "71B3650@3", "71B3650@3", "71B3750@3", "ZM-FCHC090BEO@4", "ZM-FCHC080BEO@4", "ZM-FCHC080BEO@4", "ZM-FCHC070BEO@4", "ZM-HCSLKT155-3DBEO@1"]);
    expect(fronts.every((front) => front.selection.status === "partial")).toBe(true);
    expect(results.every((result) => result.productionReady === false)).toBe(true);
    const model = createModel(project), layer = createEquipmentLayer(model, results);
    expect(model.meshes.filter((mesh) => mesh.name.includes("/fastener/")).length).toBeGreaterThan(0);
    layer.dispose();
    model.dispose();
  });
  it("supports a declared prismatic hardware member without pretending it is a hinge", () => {
    const d = syntheticFrontSystem();
    d.parameters.stroke = {
      status: "workshop",
      value: 12,
      unit: "mm",
      source: "synthetic",
    };
    d.mechanics.joints.push({
      id: "plunger",
      kind: "prismatic",
      axis: "z",
      pivot: { role: "support.left", face: "B", uvn: [20, 40, 0] },
      angle: "stroke",
      direction: -1,
    });
    expect(compileFrontSystem(d).definition.mechanics.joints[2].kind).toBe(
      "prismatic",
    );
    expect(
      motionFrame(
        {
          id: "slide",
          kind: "slide",
          max: 12,
          pivot: [0, 0, 0],
          direction: -1,
          partIds: [],
          approximate: true,
        },
        0.5,
      ).origin,
    ).toEqual([0, 0, -6]);
    d.mechanics.joints[2].axis = "x";
    expect(() => compileFrontSystem(d)).toThrow();
  });
  it("picks the real anchor plate for runtime solids and fasteners in the shared Three layer", () => {
    const s = setup("fold-up");
    s.set({
      hardwareSystem: { mode: "manual", definition: syntheticFrontSystem() },
    });
    const r = s.resolve(),
      model = createModel(s.project()),
      layer = createEquipmentLayer(model, [r]);
    expect(
      model.meshes.find((m) => m.name.endsWith("/solid/member"))!.userData
        .partId,
    ).toBe(s.front().panels[1].id);
    expect(
      model.meshes.find((m) => m.name.endsWith("/fastener/pilot-1"))!.userData
        .partId,
    ).toBe("corpus-1/side-left/0");
    layer.dispose();
    model.dispose();
  });
});
