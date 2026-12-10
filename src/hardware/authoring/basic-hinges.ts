import type { HardwareDefinition } from "./schema";
import { frontSystemSchema, type FrontSystemDefinition as D } from "./front-system-schema";

/** Independent BASIC geometry; exact MD0 fit rows only. Manual, not auto-selected.
 * Source tables: standard 110 inset FA=TB-7; 155 overlay FA=TB+11.
 * The visual/clearance scope is deliberately limited to 18 mm fronts. */
function make(inset: boolean): D {
  const sku=inset?"71B3750":"71B7550", angle=inset?110:155;
  const sources: HardwareDefinition["sources"]=[
    {id:"hinge",kind:"technical-sheet",title:"Blum "+sku+" technical attributes",url:inset?"https://www.blum.org.uk/pdf/HIO71B3750-spec.pdf":"https://www.blum.org.uk/pdf/HI71B7550-spec.pdf",pdfPage:1,checkedAt:"2026-12-09"},
    {id:"planning",kind:"catalog",title:"Blum 2027/28 — hinge planning MD0",url:"https://publications.blum.com/2026/catalogue/en/"+(inset?71:79)+"/",checkedAt:"2026-12-09"},
    {id:"plate",kind:"technical-sheet",title:"Blum 173L6100 MD0, fixing 37/32",url:"https://www.blum.org.uk/pdf/HI173610-spec.pdf",pdfPage:1,checkedAt:"2026-12-09"},
    {id:"plate-planning",kind:"catalog",title:"Blum cruciform mounting plates, extra wide-angle fastening",url:"https://publications.blum.com/2026/catalogue/en/147/",checkedAt:"2026-12-09"},
    {id:"cup-screw",kind:"catalog",title:"Blum 609.1700 chipboard screw",url:inset?"https://publications.blum.com/2024/catalogue/pl/76/":"https://publications.blum.com/2026/catalogue/en/78/",checkedAt:"2026-12-09"},
    {id:"visual",kind:"design",title:"GPTMEBLE BASIC approximate hinge geometry and opening path",checkedAt:"2026-12-09"},
    {id:"scope",kind:"workshop",title:"Initial validated layout scope: 18 mm boards, manual MD0 reference",checkedAt:"2026-12-09"},
  ];
  const parameters: HardwareDefinition["parameters"]={};
  const put=(key:string,value:number,source:string,unit:"mm"|"deg"|"scalar"="mm",status:"documented"|"workshop"|"visual"="documented")=>{
    parameters[key]={status,value,unit,source};
  };
  for(const [key,value] of Object.entries({cupDiameter:35,cupDepth:inset?13:11.7,cupPitch:45,cupScrewOffset:9.5}))put(key,value,"hinge");
  put("openingAngle",angle,"hinge","deg");
  put("overlay",inset?-3:15,"planning");
  put("k",4,"planning");
  put("plateHeight",0,"plate");put("platePitch",32,"plate");
  put("plateDatum",37,"plate");
  if(inset){
    put("insetAllowance",1.5,"planning");
    parameters.plateSetback={status:"derived",unit:"mm",source:"planning",expr:{op:"add",args:[{ref:"plateDatum"},{ref:"insetAllowance"}]},note:"Setback relative to front back; flush inset total from cabinet edge = 37 + front thickness + 1.5."};
  }else put("plateSetback",37,"plate");
  put("frontMin",18,"scope","mm","workshop");put("frontMax",18,"scope","mm","workshop");
  put("cupScrewDiameter",3.5,"cup-screw");put("cupScrewLength",17,"cup-screw");
  put("plateScrewDiameter",3.5,"plate-planning");put("plateScrewLength",17,"plate-planning");
  put("basicHingePreview",inset?1:2,"visual","scalar","visual");
  if(!inset)put("additionalPlateScrewMinLength",20,"plate-planning");
  for(const key of ["cupPilotDiameter","platePilotDiameter","pilotDepth"])parameters[key]={status:"unknown",unit:"mm",reason:"Pilot dimension not specified for this wood screw and board."};
  const product={manufacturer:"Blum",sku,version:1,label:inset?"Blum 71B3750 – inset 110° BASIC":"Blum 71B7550 – wide-angle 155° BASIC"};
  const hinge:HardwareDefinition={authoringVersion:1,product:{...product},template:{id:"hinge.cup",version:1},units:"mm",sources,parameters,
    motion:{mode:"conceptual",note:"Mounting coordinates are distinct from a schematic outer-corner rotation. No certified OEM trajectory or zero-protrusion guarantee."},
    fastenings:[
      {mount:"cup",diameter:"cupScrewDiameter",length:"cupScrewLength",pilotDiameter:"cupPilotDiameter",pilotDepth:"pilotDepth",product:{manufacturer:"Blum",sku:"609.1700",version:1},lengthConvention:"unknown"},
      {mount:"plate",diameter:"plateScrewDiameter",length:"plateScrewLength",pilotDiameter:"platePilotDiameter",pilotDepth:"pilotDepth",lengthConvention:"unknown"},
    ],
    geometry:[],notes:["BASIC visual geometry. Exact MD0 catalogue rows, no interpolation.","Screw seating/head dimensions and pilot drilling unresolved.",...(!inset?["Additional fixing screw min.20 mm required by Blum for wide-angle hinge; exact axis and stack not verified. Do not manufacture."]:[])]};
  const top: D["parameters"]={one:{status:"documented",value:1,unit:"count",source:"planning"}};
  const hingeRows=Array.from({length:inset?5:6},(_,i)=>{
    const k=3+i,nf=inset?k-7:k+11;
    top["nf"+i]={status:"documented",value:nf,unit:"mm",source:"planning"};
    top["edgeK"+i]={status:"documented",value:k,unit:"mm",source:"planning"};
    return {overlay:"nf"+i,k:"edgeK"+i};
  });
  return frontSystemSchema.parse({authoringVersion:2,product,template:{id:"front.system",version:1},units:"mm",sources,parameters:top,hingeRows,
    compatibility:{mechanisms:["swing"],openingModes:["handle","edge"],fits:[inset?"inset":"full"],ranges:[]},
    components:[
      {id:"hinge",product:{manufacturer:"Blum",sku,version:1},label:"Hinge",quantity:"one",required:true,role:"hinge"},
      {id:"plate",product:{manufacturer:"Blum",sku:"173L6100",version:1},label:"MD0 cross mounting plate",quantity:"one",required:true,role:"plate"},
      ...(!inset?[{id:"extra-screw",label:"Additional plate screw min.20 mm — axis/stack unresolved",quantity:"one",required:true,role:"fastener"}]:[]),
    ],
    mechanics:{mode:"conceptual",note:"Approximate opening; not OEM kinematics.",joints:[]},geometry:[],operations:[],hinge,notes:[...hinge.notes],
  });
}
export function basicHingeReferences(){return [make(true),make(false)];}
export function basicHingeKind(d:D|undefined){
  if(d?.product.manufacturer!=="Blum"||d.product.version!==1||!d.hinge)return undefined;
  if(d.product.sku==="71B3750")return "inset" as const;
  if(d.product.sku==="71B7550")return "wide" as const;
  return undefined;
}
