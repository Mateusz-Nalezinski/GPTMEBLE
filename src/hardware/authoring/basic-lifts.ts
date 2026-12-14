import { frontSystemSchema, type FrontSystemDefinition as D } from "./front-system-schema";
import type { Vec } from "../schema";
import { aventosPlanningSources } from "./aventos-planning";

/** Reconstruct the previously authored BASIC samples, not manufacturer CAD.
 * The samples keep their drilling only at the exact test layout.
 * All other dimensions are visual-only; no automatic part ordering. */
type Family = "HF" | "HS" | "HL" | "HK" | "HKS" | "HKXS" | "HKI";
type Row = {
  label: string; mechanism: D["compatibility"]["mechanisms"][number];
  height: number; angle: number; page: number; planning: number;
  housing: Vec; housingSize: Vec; base: Vec; tipY: number; plateY: number; plateH: number;
  side: [number, number][]; frontY: number[];
  drawing?: string; components: [string, string, D["components"][number]["role"]][];
};
const rows: Record<Family, Row> = {
  HF: {label:"HF top",mechanism:"fold-up",height:600,angle:116,page:14,planning:16,
    housing:[84,416,0],housingSize:[24,84,245],base:[218,474,0],tipY:84.5,plateY:66.5,plateH:48,
    side:[[228,484],[228,420],[100,484],[100,420]],frontY:[106.5,74.5],
    drawing:"https://d2.blum.com/services/BEC003/me55579279_td_dok_bau_%24sen_%24aof_%24v3.pdf",
    components:[["22F2211","Lift mechanism","mechanism"],["22F3201","Arm","arm"],["70T5550.TL","Upper hinge","hinge"],["78Z5500T","Middle hinge","middle-hinge"],["175H3100","Mounting plate","plate"],["22.8001","Cover","cover"]]},
  HS: {label:"HS top",mechanism:"up-over",height:600,angle:105,page:26,planning:28,
    housing:[84,492,0],housingSize:[24,84,245],base:[218,519,0],tipY:442,plateY:424,plateH:48,
    side:[],frontY:[],components:[["22S2510","Lift mechanism","mechanism"],["20S4200","Front fixing","plate"],["22.8000","Cover","cover"],["","Arm selection unresolved","arm"]]},
  HL: {label:"HL top",mechanism:"parallel-up",height:400,angle:90,page:32,planning:34,
    housing:[84,292,0],housingSize:[24,84,245],base:[218,324,0],tipY:122,plateY:72,plateH:112,
    side:[[228,337],[228,273],[100,337],[100,273]],frontY:[176,144,112,80],
    drawing:"https://www.hdlusa.com/amfile/file/download/file/701/product/62054/",
    components:[["22L2510","Lift mechanism","mechanism"],["22L3800","Arms","arm"],["20S4200","Front fixing","plate"],["22.8000","Cover","cover"],["22Q1076U","Stabiliser","accessory"]]},
  HK: {label:"HK top",mechanism:"lift-up",height:400,angle:107,page:38,planning:40,
    housing:[142,290,0],housingSize:[24,86,187],base:[281,346,0],tipY:263,plateY:213,plateH:112,
    side:[[292,364],[260,364],[196,364],[164,364]],frontY:[317,285,253,221],
    drawing:"https://d2.blum.com/services/BEC003/me171192_td_dok_bau_%24sen-ca_%24aof_%24v1.pdf",
    components:[["22K2510","Lift mechanism","mechanism"],["20S4200","Front fixing","plate"],["22K8000","Cover","cover"]]},
  HKS: {label:"HK-S",mechanism:"lift-up",height:300,angle:107,page:48,planning:49,
    housing:[214,181,0],housingSize:[23,95,115],base:[280,230,0],tipY:197,plateY:179,plateH:48,
    side:[[292,226],[228,226]],frontY:[219,187],
    drawing:"https://erfa.hu/api/dotnet-proxy/Product/GetDoc?name=180417_2_AVENTOS+HK-S+standard+alkalmaz%C3%A1sok.PDF",
    components:[["20K2C00.06","Lift mechanism","mechanism"],["175H3100","Mounting plate","plate"]]},
  HKXS: {label:"HK-XS",mechanism:"lift-up",height:300,angle:105,page:54,planning:56,
    housing:[274,244,0],housingSize:[15,32,55],base:[298,139,0],tipY:142,plateY:124,plateH:48,
    side:[],frontY:[],components:[["20K1101","Lift mechanism","mechanism"],["20K5101","Cabinet fixing","plate"],["20K4101","Front fixing","plate"],["71B3550","Separate hinge","hinge"],["175H3100","Mounting plate","plate"]]},
  HKI: {label:"HKi",mechanism:"lift-up",height:400,angle:107,page:6,planning:7,
    housing:[64,259,0],housingSize:[2,120,265],base:[299,340,0],tipY:242,plateY:224,plateH:48,
    side:[],frontY:[],components:[["24K2500","Integrated lift mechanism","mechanism"],["24K42E1","Front fixing","plate"]]},
};
function make(family: Family, row: Row): D {
  const sources: D["sources"] = [
    {id:"catalog",kind:"catalog",title:"Blum catalogue – "+row.label,url:"https://publications.blum.com/2026/catalogue/en/"+row.page+"/",checkedAt:"2026-12-09"},
    {id:"planning",kind:"catalog",title:"Blum planning – "+row.label,url:"https://publications.blum.com/2026/catalogue/en/"+row.planning+"/",checkedAt:"2026-12-09"},
    {id:"visual",kind:"design",title:"Independent BASIC visual preview",checkedAt:"2026-12-09"},
    {id:"sample",kind:"workshop",title:"Original BASIC exact sample dimensions, not production approval",checkedAt:"2026-12-09"},
  ];
  if(row.drawing) sources.push({id:"drawing",kind:"technical-sheet",title:"BASIC sample drawing source – "+row.label,url:row.drawing,checkedAt:"2026-12-09"});
  const parameters: D["parameters"] = {};
  const sample = (key:string,value:number) => {parameters[key]={status:"workshop",value,unit:"mm",source:"sample"};};
  for(const [key,value] of Object.entries({demoWidth:600,demoHeight:row.height,demoDepth:350,demoThickness:18,demoGap:3,demoBackThickness:3})) sample(key,value);
  parameters.basicLiftPreview={status:"visual",value:2,unit:"scalar",source:"visual"};
  parameters.previewOpeningAngle={status:"visual",value:row.angle,unit:"deg",source:"visual"};
  if(family==="HF") parameters.previewFoldAngle={status:"visual",value:150,unit:"deg",source:"visual"};
  parameters.quantity={status:"unknown",unit:"count",reason:"Exact set and quantities depend on load and dimensions; examples only."};
  parameters.pilotDiameter={status:"unknown",unit:"mm",reason:"Not qualified"};
  parameters.pilotDepth={status:"unknown",unit:"mm",reason:"Not qualified"};
  if(row.side.length) {
    parameters.sideHoleDiameter={status:"documented",value:5,unit:"mm",source:"drawing"};
    parameters.sideHoleDepthMin={status:"documented",value:family==="HKS"?5:11.5,unit:"mm",source:"drawing",note:"Minimum from sample; not CNC approval"};
  }
  if(family==="HF") {
    parameters.cupDiameter={status:"documented",value:35,unit:"mm",source:"drawing"};
    parameters.cupDepthMin={status:"documented",value:12.6,unit:"mm",source:"drawing",note:"Minimum from sample; not CNC approval"};
  }
  const geometry: D["geometry"]=[], operations: D["operations"]=[];
  type Anchor=D["geometry"][number]["anchor"];
  const solid=(id:string,role:Anchor["role"],face:Anchor["face"],uvn:Vec,size:Vec)=>{
    geometry.push({id,anchor:{role,face,uvn:[...uvn]},shape:"box",size:[...size],control:false,accuracy:"visual"});
  };
  const op=(id:string,role:Anchor["role"],face:Anchor["face"],u:number,v:number,kind:D["operations"][number]["kind"],diameter:string,depth:string)=>{
    operations.push({id,anchor:{role,face,uvn:[u,v,0]},kind,diameter,depth,through:false,source:"drawing"});
  };
  const panel=family==="HF"?"panel.b":"panel.a";
  for(const hand of ["left","right"] as const) {
    const right=hand==="right",role=right?"support.right":"support.left",face=right?"A":"B";
    solid("case-"+hand,role,face,[row.housing[0],row.housing[1],right?-row.housingSize[0]:0],row.housingSize);
    solid("lift-anchor-"+hand+"-base",role,face,[row.base[0],row.base[1],right?-12:0],[12,12,12]);
    solid("lift-anchor-"+hand+"-tip",panel,"B",[right?560.5:21.5,row.tipY,-4],[12,12,4]);
    solid("plate-"+hand,panel,"B",[right?559.5:20.5,row.plateY,-2],[14,row.plateH,2]);
    row.side.forEach(([u,v],i)=>op(hand+"-side-"+i,role,face,u,v,family==="HKS"?"dowel":"blind","sideHoleDiameter","sideHoleDepthMin"));
    row.frontY.forEach((v,i)=>op(hand+"-front-"+i,panel,"B",right?566.5:27.5,v,"pilot","pilotDiameter","pilotDepth"));
  }
  if(family==="HF") for(const [i,x] of [100,494].entries()) {
    solid("cup-a-"+i+"-flange","panel.a","B",[x-28.5,263,-3.2],[57,22,3.2]);
    solid("cup-b-"+i+"-flange","panel.b","B",[x-28.5,261,-3.2],[57,22,3.2]);
    solid("center-plate-"+i,"panel.a","B",[x-9,12,-3],[18,48,3]);
    op("cup-a-"+i,"panel.a","B",x,274,"cup","cupDiameter","cupDepthMin");
    op("cup-b-"+i,"panel.b","B",x,272,"cup","cupDiameter","cupDepthMin");
    [20,52].forEach((v,j)=>op("center-plate-"+i+"-"+j,"panel.a","B",x,v,"pilot","pilotDiameter","pilotDepth"));
  }
  if(family==="HKXS") for(const [i,x] of [100,494].entries())
    solid("top-hinge-"+i,"panel.a","B",[x-28.5,262,-3],[57,22,3]);
  return frontSystemSchema.parse({
    authoringVersion:2,product:{manufacturer:"GPTMEBLE",sku:"AVENTOS-BASIC-"+family,version:2,label:"AVENTOS "+row.label+" (BASIC)"},
    template:{id:"front.system",version:1},units:"mm",sources,parameters,
    compatibility:{mechanisms:[row.mechanism],openingModes:["handle","edge"],fits:["full"],ranges:[]},
    components:row.components.map(([sku,label,role],i)=>({id:"part-"+i,...(sku?{product:{manufacturer:"Blum",sku,version:1}}:{}),label,quantity:"quantity",required:true,role})),
    mechanics:{mode:"conceptual",note:"Visual motion, no verified OEM kinematics or load rule.",joints:[]},
    geometry,operations,notes:["Manual prototype; reference part numbers only, no complete ordering or manufacturing approval.","Sample drilling only at exact original layout. At other dimensions: visual only, no drilling.","HKi milling and HK-XS separate hinges remain unqualified."],
  });
}
export function basicLiftReferences(): D[] {
  return (Object.keys(rows) as Family[]).map(key=>{
    const d=make(key,rows[key]);
    const drawingPage: Partial<Record<Family,number>>={HF:16,HS:28,HL:34,HK:40};
    const page=drawingPage[key];
    d.product.version=page||key==="HKXS"?4:3;
    if(page)d.sources.push({id:"blum-pl-2027-side-"+key.toLowerCase(),kind:"catalog",
      title:`Blum catalogue PL 2027/28, printed page ${page}: screw-on side mounting`,
      url:`https://publications.blum.com/2026/catalogue/pl/${page}/`,
      checkedAt:"2026-12-13"});
    d.sources.push(...aventosPlanningSources(key));
    const matrixFrontFasteners = ["HF","HS","HL","HK","HKXS"].includes(key);
    if(matrixFrontFasteners) {
      d.sources.push({id:"matrix-project-fasteners",kind:"workshop",title:"GPTMEBLE MATRIX screw choice for standard 18 mm wooden fronts and mounting plates",checkedAt:"2026-12-14"});
      d.parameters.frontScrewDiameter={status:"workshop",value:3.5,unit:"mm",source:"matrix-project-fasteners",note:"Project choice GP3517SBO for standard 18 mm wooden-front fixings; not asserted as an OEM-supplied screw."};
      d.parameters.frontScrewLength={status:"workshop",value:17,unit:"mm",source:"matrix-project-fasteners",note:"Project choice GP3517SBO for the 18 mm front only; stack and head seating are not production-qualified."};
      d.parameters.unknownScrewHeadDiameter={status:"unknown",unit:"mm",reason:"Head geometry and seating are not required for this visual screw marker."};
      d.parameters.unknownScrewHeadHeight={status:"unknown",unit:"mm",reason:"Head geometry and seating are not required for this visual screw marker."};
      d.parameters.unknownSystemThickness={status:"unknown",unit:"mm",reason:"Fitting thickness is not qualified; no penetration is inferred."};
      d.parameters.unknownFrontFixingThickness={status:"unknown",unit:"mm",reason:"Front-fixing thickness is not qualified; no penetration is inferred."};
    }
    if(key==="HKXS") {
      d.parameters.cabinetPlateScrewDiameter={status:"workshop",value:3.5,unit:"mm",source:"matrix-project-fasteners",
        note:"Project screw-on plate choice GP3517SBO for a standard 18 mm cabinet side; not an OEM-supplied size."};
      d.parameters.cabinetPlateScrewLength={status:"workshop",value:17,unit:"mm",source:"matrix-project-fasteners",
        note:"Project screw-on plate choice GP3517SBO for a standard 18 mm cabinet side; not an OEM-supplied size."};
      d.parameters.hkxsMd={status:"documented",value:0,unit:"mm",source:"hkxs-order",
        note:"Standard screw-on fixing with 175H3100 uses MD0 in the catalog planning diagram."};
      d.parameters.hkxsK={status:"documented",value:0,unit:"mm",source:"hkxs-order",
        note:"Standard overlay planning row; nonzero K rows are not selected by this configuration."};
      d.parameters.hkxsHingeK={status:"documented",value:4,unit:"mm",source:"hkxs-hinge-cup",note:"The 71B3550 cup centre uses the standard K=4 row; the top-flap station distribution is a separate workshop rule."};
      d.parameters.cupDiameter={status:"documented",value:35,unit:"mm",source:"hkxs-hinge-cup"};
      d.parameters.cupDepthMin={status:"documented",value:11.7,unit:"mm",source:"hkxs-hinge-cup"};
      d.parameters.cupPitch={status:"documented",value:45,unit:"mm",source:"hkxs-hinge-cup"};
      d.parameters.cupOffset={status:"documented",value:9.5,unit:"mm",source:"hkxs-hinge-cup"};
      d.parameters.plateSetback={status:"documented",value:20,unit:"mm",source:"hkxs-hinge-plate"};
      d.parameters.platePitch={status:"documented",value:32,unit:"mm",source:"hkxs-hinge-plate"};
      d.parameters.cupScrewDiameter={status:"workshop",value:3.5,unit:"mm",source:"matrix-project-fasteners",note:"Project MATRIX GP3516SBO choice for the 71B3550 cup on an 18 mm wooden flap."};
      d.parameters.cupScrewLength={status:"workshop",value:16,unit:"mm",source:"matrix-project-fasteners",note:"Project MATRIX GP3516SBO choice for the 71B3550 cup on an 18 mm wooden flap."};
    }
    if(key==="HS") {
      d.sources.push({id:"hs-screw-size-assumption",kind:"workshop",
        title:"Project assumption: apply the documented 22S2500 screw size to current screw-on 22S2501 positions",checkedAt:"2026-12-14"});
      d.parameters.systemScrewDiameter={status:"workshop",value:4,unit:"mm",source:"hs-screw-size-assumption",
        note:"Ø4 is documented for the 22S2500 screw-on positioning set; its transfer to 22S2501 is a project assumption."};
      d.parameters.systemScrewLength={status:"workshop",value:35,unit:"mm",source:"hs-screw-size-assumption",
        note:"35 mm is documented for the 22S2500 screw-on positioning set; its transfer to 22S2501 is a project assumption."};
    }
    d.parameters.basicLiftPreview={status:"visual",value:3,unit:"scalar",source:"visual"};
    const source=key==="HF"?"hf-side":key==="HL"?"hl-side":key==="HK"?"hk-drill":key==="HS"?"hs-side":undefined;
    if(source&&!page){
      d.parameters.systemDiameter={status:"documented",value:5,unit:"mm",source};
      d.parameters.systemDepth={status:"documented",value:11.5,unit:"mm",source,note:"HF/HL/HS minimum, HK specified; not CNC approval"};
    }
    if(key==="HKS"){
      d.parameters.locatingDiameter={status:"documented",value:5,unit:"mm",source:"hks-pins"};
      d.parameters.locatingDepth={status:"documented",value:5,unit:"mm",source:"hks-pins",note:"Minimum locating pin hole depth"};
      d.parameters.frontScrewDiameter={status:"documented",value:3.5,unit:"mm",source:"hks-front"};
      d.parameters.frontScrewLength={status:"documented",value:15,unit:"mm",source:"hks-front"};
      d.parameters.caseScrewDiameter={status:"documented",value:4,unit:"mm",source:"hks-screws"};
      d.parameters.caseScrewLength={status:"documented",value:35,unit:"mm",source:"hks-screws"};
      d.parameters.caseScrewCount={status:"documented",value:3,unit:"count",source:"hks-screws",note:"Per mechanism; exact screw axes pending"};
    }
    if(key==="HF"){
      d.parameters.systemScrewDiameter={status:"documented",value:4,unit:"mm",source:"hf-side",note:"Nominal supplied screw diameter for the screw-on mechanism set; screw direction and stack remain unqualified."};
      d.parameters.systemScrewLength={status:"documented",value:35,unit:"mm",source:"hf-side",note:"4 × 4×35 mm per side, 8 total for the pair; no pilot geometry is inferred."};
      d.parameters.cupScrewDiameter={status:"workshop",value:3.5,unit:"mm",source:"matrix-project-fasteners",note:"MATRIX GP3516SBO selected for the standard 18 mm cup-hinge mount."};
      d.parameters.cupScrewLength={status:"workshop",value:16,unit:"mm",source:"matrix-project-fasteners",note:"MATRIX GP3516SBO selected for the standard 18 mm cup-hinge mount."};
      d.parameters.cupDiameter={status:"documented",value:35,unit:"mm",source:"hf-front"};
      d.parameters.cupDepthMin={status:"documented",value:12.6,unit:"mm",source:"hf-front"};
      d.parameters.cupPitch={status:"documented",value:45,unit:"mm",source:"hf-upper-hinge"};
      d.parameters.cupOffset={status:"documented",value:9.5,unit:"mm",source:"hf-upper-hinge"};
      d.parameters.middleCupPitch={status:"documented",value:45,unit:"mm",source:"hf-middle-hinge"};
      d.parameters.middleCupOffset={status:"documented",value:9.5,unit:"mm",source:"hf-middle-hinge"};
      d.parameters.platePitch={status:"documented",value:32,unit:"mm",source:"hf-plate"};
      d.parameters.plateSetback={status:"documented",value:20,unit:"mm",source:"hf-plate"};
    }
    d.operations=[]; // Runtime pattern is derived from actual boards, never the old sample.
    d.components=d.components.map(k=>({...k,product:undefined}));
    if(key==="HKXS"){
      d.parameters.two={status:"documented",value:2,unit:"count",source:"catalog"};
      d.parameters.hingeCount={status:"unknown",unit:"count",reason:"Blum hinge quantity depends on cabinet width and power factor; resolved from the planning table."};
      d.components=[
        {id:"mechanism",product:{manufacturer:"Blum",sku:"20K1101",version:1},label:"AVENTOS HK-XS lift mechanism (SKU selected from power factor)",quantity:"two",required:true,role:"mechanism"},
        {id:"cabinet-fixing",product:{manufacturer:"Blum",sku:"20K5101",version:1},label:"HK-XS screw-on cabinet fixing",quantity:"two",required:true,role:"plate"},
        {id:"front-fixing",product:{manufacturer:"Blum",sku:"20K4101",version:1},label:"HK-XS screw-on wooden-front fixing",quantity:"two",required:true,role:"plate"},
        {id:"hinge",product:{manufacturer:"Blum",sku:"71B3550",version:3},label:"Recommended screw-on CLIP top BLUMOTION hinge; count by Blum width/load rule",quantity:"hingeCount",required:true,role:"hinge"},
        {id:"hinge-plate",product:{manufacturer:"Blum",sku:"175H3100",version:1},label:"Recommended screw-on hinge mounting plate",quantity:"hingeCount",required:true,role:"plate"},
      ];
    }
    if(key==="HS"){
      d.parameters.unknownSideScrewDiameter={status:"unknown",unit:"mm",reason:"The selected screw-on set is confirmed, but the reviewed manufacturer sheet does not expose the nominal cabinet-side screw size."};
      d.parameters.unknownSideScrewLength={status:"unknown",unit:"mm",reason:"The selected screw-on set is confirmed, but the reviewed manufacturer sheet does not expose the nominal cabinet-side screw length."};
    }
    if(key==="HF"){
      d.parameters.one={status:"documented",value:1,unit:"count",source:"catalog"};
      d.parameters.two={status:"documented",value:2,unit:"count",source:"catalog"};
      d.parameters.hingeCount={status:"unknown",unit:"count",reason:"Blum recommends hinge count by width and front mass; resolver computes it from the documented planning rule."};
      d.components=[
        {id:"mechanism",product:{manufacturer:"Blum",sku:"22F2211",version:1},label:"AVENTOS HF top mechanism (SKU selected from power factor)",quantity:"one",required:true,role:"mechanism"},
        {id:"arm",product:{manufacturer:"Blum",sku:"22F3201",version:1},label:"HF top telescopic arm set (SKU selected from cabinet height)",quantity:"one",required:true,role:"arm"},
        {id:"upper-hinge",product:{manufacturer:"Blum",sku:"70T5550.TL",version:1},label:"HF top upper hinge",quantity:"hingeCount",required:true,role:"hinge"},
        {id:"middle-hinge",product:{manufacturer:"Blum",sku:"78Z5500T",version:1},label:"HF top middle hinge",quantity:"hingeCount",required:true,role:"middle-hinge"},
        {id:"upper-plate",product:{manufacturer:"Blum",sku:"175H3100",version:1},label:"HF top upper-hinge mounting plate",quantity:"hingeCount",required:true,role:"plate"},
        {id:"middle-plate",product:{manufacturer:"Blum",sku:"175H3100",version:1},label:"HF top middle-hinge mounting plate",quantity:"hingeCount",required:true,role:"plate"},
        {id:"cover",product:{manufacturer:"Blum",sku:"22.8001",version:1},label:"AVENTOS HF top cover set",quantity:"two",required:true,role:"cover"},
      ];
    }
    if(key==="HS"){
      d.parameters.one={status:"documented",value:1,unit:"count",source:"catalog"};
      d.parameters.two={status:"documented",value:2,unit:"count",source:"catalog"};
      d.components=[
        {id:"mechanism",product:{manufacturer:"Blum",sku:"22S2510",version:1},label:"AVENTOS HS top mechanism (SKU selected from front/height range)",quantity:"one",required:true,role:"mechanism"},
        {id:"arm",product:{manufacturer:"Blum",sku:"22S3501",version:1},label:"AVENTOS HS top arm set",quantity:"one",required:true,role:"arm"},
        {id:"front-fixing",product:{manufacturer:"Blum",sku:"20S4200",version:1},label:"HS top wooden-front fixing",quantity:"one",required:true,role:"plate"},
        {id:"cover",product:{manufacturer:"Blum",sku:"22.8000",version:1},label:"AVENTOS HS top cover set",quantity:"one",required:true,role:"cover"},
      ];
    }
    if(key==="HL"){
      d.parameters.one={status:"documented",value:1,unit:"count",source:"catalog"};
      d.parameters.two={status:"documented",value:2,unit:"count",source:"catalog"};
      d.components=[
        {id:"mechanism",product:{manufacturer:"Blum",sku:"22L2510",version:1},label:"AVENTOS HL top mechanism (SKU selected from cabinet height)",quantity:"one",required:true,role:"mechanism"},
        {id:"arm",product:{manufacturer:"Blum",sku:"22L3800",version:1},label:"AVENTOS HL top arm set (SKU selected from cabinet height/front mass)",quantity:"one",required:true,role:"arm"},
        {id:"front-fixing",product:{manufacturer:"Blum",sku:"20S4200",version:1},label:"HL top wooden-front fixing",quantity:"one",required:true,role:"plate"},
        {id:"cover",product:{manufacturer:"Blum",sku:"22.8000",version:1},label:"AVENTOS HL top cover set",quantity:"one",required:true,role:"cover"},
      ];
    }
    if(key==="HK"){
      // The shared resolver selects the documented screw-on order set; one
      // SKU represents the left/right pair in the practical cabinet preview.
      d.parameters.systemScrewDiameter={status:"documented",value:4,unit:"mm",source:"hk-drill",note:"Nominal supplied wood-screw diameter; no pilot geometry is inferred."};
      d.parameters.systemScrewLength={status:"documented",value:35,unit:"mm",source:"hk-drill",note:"Four supplied screws per mechanism."};
      for(const key of ["unknownSystemThickness","unknownFrontFixingThickness"])
        d.parameters[key]={status:"unknown",unit:"mm",reason:"Head geometry or fitting thickness is not qualified; the model shows only a visual screw-head marker."};
      d.parameters.one={status:"documented",value:1,unit:"count",source:"catalog"};
      d.parameters.two={status:"documented",value:2,unit:"count",source:"catalog"};
      d.components=[
        {id:"mechanism",product:{manufacturer:"Blum",sku:"22K2510",version:1},label:"AVENTOS HK top lift mechanism (SKU selected from power factor)",quantity:"one",required:true,role:"mechanism"},
        {id:"front-fixing",product:{manufacturer:"Blum",sku:"20S4200",version:1},label:"AVENTOS HK top front fixing",quantity:"one",required:true,role:"plate"},
        {id:"cover",product:{manufacturer:"Blum",sku:"22K8000",version:1},label:"AVENTOS HK top cover",quantity:"one",required:true,role:"cover"},
      ];
    }
    if(key==="HL"){
      d.parameters.systemScrewDiameter={status:"documented",value:4,unit:"mm",source:"hl-side",note:"Nominal supplied screw diameter for the screw-on mechanism pair; direction and board stack remain unqualified."};
      d.parameters.systemScrewLength={status:"documented",value:35,unit:"mm",source:"hl-side",note:"8 × 4×35 mm supplied for the pair; no pilot geometry is inferred."};
      d.parameters.unknownSystemThickness={status:"unknown",unit:"mm",reason:"Fitting thickness is not qualified; no penetration is inferred."};
    }
    d.notes=[`${page?"Version 4: catalogue side stations; ":"Version 3: "}documented planning and parametric partial drilling, standard manual board fronts only. No fixed sample drilling.`,"Actual product selection remains advisory; no CNC, load or OEM kinematic qualification."];
    return frontSystemSchema.parse(d);
  });
}
export function isBasicLift(d: D | undefined) {
  return d?.product.manufacturer==="GPTMEBLE" && d.product.sku.startsWith("AVENTOS-BASIC-") &&
    (d.product.version===2||d.product.version===3||d.product.version===4);
}
