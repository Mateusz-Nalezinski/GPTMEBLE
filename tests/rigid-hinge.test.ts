import { describe,it,expect } from "vitest";
import { solveFourBar,fourBarFrame,rigidSolidFrame,validateFourBar,type FourBar } from "../src/hardware/authoring/rigid-hinge";
import { point, validFrame } from "../src/hardware/math";
import { hingeDefinition,authoringExample } from "../src/hardware/authoring/examples";
import { compileDefinition } from "../src/hardware/authoring/compiler";
import { valueOf } from "../src/hardware/schema";
import { poseAssembly } from "../src/hardware/motion";

const f:FourBar={a:[0,0],b:[0,10],c:[20,10],d:[20,0],sweepDeg:30,plateDatum:[0,0,0],source:"test"};
describe("catalogue hinge replacement model",()=>{
  it("preserves both link lengths and closes joints in both hands",()=>{
    for(const hand of [1,-1] as const) for(let i=0;i<=100;i++){
      const t=i/100,p=solveFourBar(f,t), origin:[number,number,number]=[50,100,200];
      const world=(a:[number,number]):[number,number,number]=>[50+hand*a[0],100,200+a[1]];
      const cup=fourBarFrame(f,"cup",origin,hand,t);
      const a=fourBarFrame(f,"link-a",origin,hand,t);
      const b=fourBarFrame(f,"link-b",origin,hand,t);
      for(const [x,y] of [[point(a,world(f.b)),point(cup,world(f.b))],[point(b,world(f.c)),point(cup,world(f.c))],[point(cup,world(f.b)),world(p.b)],[point(cup,world(f.c)),world(p.c)]])
        x.forEach((v,k)=>expect(v).toBeCloseTo(y[k],7));
    }
  });
  it("rotates cylinder axes and mirrors asymmetric solids without reflecting the frame",()=>{
    const solid={id:"shell",member:"cup" as const,anchor:"cup" as const,shape:"tube" as const,
      size:[35,13,35] as [number,number,number],offset:[-17.5,17.5,0] as [number,number,number],
      rotationX:90,wall:1};
    for(const hand of [1,-1] as const){
      const frame=rigidSolidFrame(solid,[100,200,300],hand);
      expect(validFrame(frame)).toBe(true);
      const center=point(frame,[17.5,0,17.5]);
      center.forEach((v,k)=>expect(v).toBeCloseTo([100,200,300][k],7));
      frame.y.forEach((v,k)=>expect(v).toBeCloseTo([0,0,1][k],7));
    }
  });
  it("validates the whole continuous path",()=>{
    expect(()=>validateFourBar(f)).not.toThrow();
    expect(()=>validateFourBar({...f,sweepDeg:90})).toThrow(/FOUR_BAR/);
  });
  it("rejects a singular or unreachable configuration",()=>{
    expect(()=>solveFourBar({...f,b:[0,0]},0)).toThrow(/FOUR_BAR/);
    expect(()=>solveFourBar({...f,sweepDeg:90},1)).toThrow(/FOUR_BAR/);
  });
  it.each(["left","right"] as const)("poses a complete linked model using actual cup and plate anchors (%s)",hand=>{
    const d=hingeDefinition();
    const before=authoringExample(d,hand);
    const cup=valueOf(before.operations.find(o=>o.kind==="cup")!.entry)!;
    const plate=before.operations.filter(o=>o.templateKey.startsWith("plate-pilot"))
      .map(o=>valueOf(o.entry)!);
    const datum=cup.map((v,k)=>((plate[0][k]+plate[1][k])/2-v)*(k===0&&hand==="right"?-1:1)) as [number,number,number];
    d.sources.push({id:"synthetic-motion",kind:"workshop",title:"Synthetic linkage, not GTV evidence",checkedAt:"2026-12-09"});
    d.rigidModel={version:1,source:"synthetic-motion",linkage:{...f,source:"synthetic-motion",plateDatum:datum},
      solids:[
        {id:"cup",member:"cup",anchor:"cup",shape:"tube",size:[35,12,35],offset:[-17.5,17.5,0],rotationX:90,wall:1},
        {id:"plate",member:"plate",anchor:"plate",shape:"box",size:[2,44,20],offset:[0,-22,-10]},
        {id:"arm-a",member:"link-a",anchor:"cup",shape:"box",size:[2,4,10],offset:[-1,-2,0]},
        {id:"arm-b",member:"link-b",anchor:"cup",shape:"box",size:[2,4,10],offset:[19,-2,0]},
      ]};
    const result=authoringExample(d,hand);
    const driver=result.scene.motions.find(m=>m.partIds.length)!;
    expect(result.scene.motions.filter(m=>m.rigidHinge)).toHaveLength(3);
    const start=poseAssembly(result.scene,{[driver.id]:0});
    const end=poseAssembly(result.scene,{[driver.id]:1});
    for(const member of ["arm-a","arm-b","cup"]){
      const s=start.visual.find(v=>v.id.endsWith("/model/"+member))!;
      const e=end.visual.find(v=>v.id===s.id)!;
      expect(e.size).toEqual(s.size);
      expect(e.frame.origin).not.toEqual(s.frame.origin);
    }
    const p0=start.visual.find(v=>v.id.endsWith("/model/plate"))!;
    expect(end.visual.find(v=>v.id===p0.id)?.frame).toEqual(p0.frame);
    for(const screw of result.fastenings){
      const head=screw.id+"/head", s=start.visual.find(v=>v.id===head)!;
      const e=end.visual.find(v=>v.id===head)!;
      if(screw.partId===driver.partIds[0]) expect(e.frame.origin).not.toEqual(s.frame.origin);
      else expect(e.frame.origin).toEqual(s.frame.origin);
    }
    expect(result.readiness.production).toBe(false);
  });
  it.each(["left","right"] as const)("replaces proxy shapes while retaining actual drilling and all four screws (%s)",hand=>{
    const d=hingeDefinition();
    const before=authoringExample(d,hand);
    d.rigidModel={version:1,source:d.sources[0].id,solids:[
      {id:"cup",member:"cup",anchor:"cup",shape:"tube",size:[35,12,35],offset:[-17.5,0,-17.5],wall:1},
      {id:"plate",member:"plate",anchor:"plate",shape:"box",size:[3,44,20],offset:[0,-22,-10]},
    ]};
    expect(()=>compileDefinition(d)).not.toThrow();
    const after=authoringExample(d,hand);
    expect(after.operations.map(o=>[o.id,valueOf(o.entry)])).toEqual(before.operations.map(o=>[o.id,valueOf(o.entry)]));
    expect(after.fastenings).toHaveLength(4);
    expect(after.scene.visual.filter(v=>v.id.includes("/model/"))).toHaveLength(2);
    expect(after.scene.visual.some(v=>v.id.endsWith("/cup-shell"))).toBe(false);
    expect(after.scene.visual.some(v=>v.linkageProxy)).toBe(false);
    expect(()=>poseAssembly(after.scene,{[after.scene.motions[0].id]:1})).not.toThrow();
    expect(after.readiness.production).toBe(false);
  });
});
