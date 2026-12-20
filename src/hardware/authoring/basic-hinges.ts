import type { HardwareDefinition } from "./schema";
import { frontSystemSchema, type FrontSystemDefinition as D } from "./front-system-schema";
import { matrixScrewLibrary } from "../screws/matrix";

/** Apply the shared MATRIX policy without repeating or guessing screw data. */
export function useMatrixHingeScrews(definition: D, sku: string, version = 3): D {
  const cup = matrixScrewLibrary.products.find((screw) => screw.product.sku === "GP3516SBO")!;
  const plate = matrixScrewLibrary.products.find((screw) => screw.product.sku === "GP3517SBO")!;
  const sources: HardwareDefinition["sources"] = [
    {
      id: "matrix-cup-screw",
      kind: "product-page",
      title: cup.source.title,
      url: cup.source.url,
      checkedAt: "2026-12-13",
    },
    {
      id: "matrix-plate-screw",
      kind: "product-page",
      title: plate.source.title,
      url: plate.source.url,
      checkedAt: "2026-12-13",
    },
  ];
  if (definition.sources !== definition.hinge!.sources)
    definition.sources.push(...structuredClone(sources));
  definition.hinge!.sources.push(...structuredClone(sources));
  const p = definition.hinge!.parameters;
  p.cupScrewDiameter = { status: "documented", value: cup.nominal.diameterMm, unit: "mm", source: "matrix-cup-screw" };
  p.cupScrewLength = { status: "documented", value: cup.nominal.lengthMm, unit: "mm", source: "matrix-cup-screw" };
  p.plateScrewDiameter = { status: "documented", value: plate.nominal.diameterMm, unit: "mm", source: "matrix-plate-screw" };
  p.plateScrewLength = { status: "documented", value: plate.nominal.lengthMm, unit: "mm", source: "matrix-plate-screw" };
  p.cupScrewHeadDiameter = { status: "unknown", unit: "mm", reason: "MATRIX does not publish this dimension on the selected product page." };
  p.cupScrewHeadHeight = { status: "unknown", unit: "mm", reason: "MATRIX does not publish this dimension on the selected product page." };
  p.plateScrewHeadDiameter = { status: "unknown", unit: "mm", reason: "MATRIX does not publish this dimension on the selected product page." };
  p.plateScrewHeadHeight = { status: "unknown", unit: "mm", reason: "MATRIX does not publish this dimension on the selected product page." };
  const cupFixing = definition.hinge!.fastenings.find((fastening) => fastening.mount === "cup")!;
  const plateFixing = definition.hinge!.fastenings.find((fastening) => fastening.mount === "plate")!;
  Object.assign(cupFixing, {
    diameter: "cupScrewDiameter", length: "cupScrewLength",
    headDiameter: "cupScrewHeadDiameter", headHeight: "cupScrewHeadHeight",
    product: { ...cup.product }, lengthConvention: "unknown" as const,
  });
  Object.assign(plateFixing, {
    diameter: "plateScrewDiameter", length: "plateScrewLength",
    headDiameter: "plateScrewHeadDiameter", headHeight: "plateScrewHeadHeight",
    product: { ...plate.product }, lengthConvention: "unknown" as const,
  });
  definition.parameters.two = { status: "documented", value: 2, unit: "count", source: "matrix-cup-screw" };
  definition.product = {
    ...definition.product,
    sku,
    version,
    label: `${definition.product.manufacturer} ${sku} – hinge with shared MATRIX screw standard`,
  };
  definition.hinge!.product = { ...definition.product };
  definition.components = definition.components.filter((component) => component.role !== "fastener");
  definition.components.push(
    { id: "cup-screws", product: { ...cup.product }, label: "MATRIX GP3516SBO, hinge-cup screws Ø3.5 × 16 mm", quantity: "two", required: true, role: "fastener" },
    { id: "plate-screws", product: { ...plate.product }, label: "MATRIX GP3517SBO, mounting-plate screws Ø3.5 × 17 mm", quantity: "two", required: true, role: "fastener" },
  );
  const note = "Version 3 applies the project MATRIX screw standard. Manufacturer nominal dimensions and product identity are documented; hinge-specific head seating, length convention, penetration and physical fit remain unverified. No pilot drilling is inferred.";
  definition.hinge!.notes = [...definition.hinge!.notes, note];
  definition.notes = [...definition.notes, note];
  return frontSystemSchema.parse(definition);
}

/** Independent BASIC geometry; exact MD0 fit rows only. Manual, not auto-selected.
 * Source tables: standard 110 inset FA=TB-7; 155 overlay FA=TB+11.
 * The visual/clearance scope is deliberately limited to 18 mm fronts. */
function make(inset: boolean, version: 1 | 2 | 3 = 1): D {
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
  const definition: D = frontSystemSchema.parse({authoringVersion:2,product,template:{id:"front.system",version:1},units:"mm",sources,parameters:top,hingeRows,
    compatibility:{mechanisms:["swing"],openingModes:["handle","edge"],fits:[inset?"inset":"full"],ranges:[]},
    components:[
      {id:"hinge",product:{manufacturer:"Blum",sku,version:1},label:"Hinge",quantity:"one",required:true,role:"hinge"},
      {id:"plate",product:{manufacturer:"Blum",sku:"173L6100",version:1},label:"MD0 cross mounting plate",quantity:"one",required:true,role:"plate"},
      ...(!inset?[{id:"extra-screw",label:"Additional plate screw min.20 mm — axis/stack unresolved",quantity:"one",required:true,role:"fastener"}]:[]),
    ],
    mechanics:{mode:"conceptual",note:"Approximate opening; not OEM kinematics.",joints:[]},geometry:[],operations:[],hinge,notes:[...hinge.notes],
  });
  if(version>=2 && inset){
    const identity={manufacturer:"Blum",sku:"71B3750",version:2};
    definition.product={...definition.product,...identity,label:"Blum 71B3750 – inset 110° with screw BOM"};
    definition.hinge!.product={...definition.product};
    definition.hinge!.sources=definition.hinge!.sources.map(source=>
      source.id==="plate"
        ? {...source,title:"Blum 173L6100 screw-on mounting plate, 37/32",url:"https://publications.blum.com/2026/catalogue/en/147/",pdfPage:147}
        : source.id==="cup-screw"
          ? {...source,title:"Blum 609.1700 chipboard screw, Ø3.5 × 17 mm",url:"https://publications.blum.com/2026/catalogue/pl/70/",pdfPage:70}
          : source);
    definition.sources=structuredClone(definition.hinge!.sources);
    definition.parameters.two={status:"documented",value:2,unit:"count",source:"cup-screw"};
    const plateFixing=definition.hinge!.fastenings.find(f=>f.mount==="plate");
    if(plateFixing)plateFixing.product={manufacturer:"Blum",sku:"609.1700",version:1};
    definition.components[0]={...definition.components[0],product:identity,label:"CLIP top BLUMOTION inset hinge; screw-on fixing"};
    definition.components[1]={...definition.components[1],label:"173L6100 MD0 cross mounting plate, screw-on fixing"};
    definition.components.push(
      {id:"cup-screws",product:{manufacturer:"Blum",sku:"609.1700",version:1},label:"Chipboard screws for the hinge cup, Ø3.5 × 17 mm",quantity:"two",required:true,role:"fastener"},
      {id:"plate-screws",product:{manufacturer:"Blum",sku:"609.1700",version:1},label:"Chipboard screws for the mounting plate, Ø3.5 × 17 mm",quantity:"two",required:true,role:"fastener"},
    );
    definition.hinge!.notes=[...definition.hinge!.notes,"Version 2 records the screw-on 173L6100 plate with 2 × 609.1700 at the cup and 2 × 609.1700 at the plate per hinge. Pilot and screw-head seating remain unknown; no pilot drilling is asserted."];
    definition.notes=[...definition.hinge!.notes];
  }
  return version === 3 ? useMatrixHingeScrews(definition, "71B3750") : definition;
}
/** Additional screw-on 110° variants. Only the MD0/TB table is transferred from
 * the exact Blum planning sheet; pilot drilling and OEM motion remain unknown. */
function makeStandard110(fit: "full" | "partial", version: 1 | 2 | 3 = 1): D {
  const d = structuredClone(make(true));
  const sku = fit === "full" ? "71B3550" : "71B3650";
  const label = fit === "full" ? "overlay" : "dual application";
  d.product = {manufacturer:"Blum",sku,version:1,label:`Blum ${sku} – ${label} 110° BASIC`};
  d.hinge!.product = {...d.product};
  d.hinge!.sources = d.hinge!.sources.map(source => source.id === "hinge"
    ? {...source,title:`Blum ${sku} screw-on hinge and boss`,url:"https://d2.blum.com/services/BEC003/clp0001-td-032_td_dok_bau_%24sen_%24aof_%24v4.pdf",pdfPage:2}
    : source.id === "plate"
      ? {...source,title:"Blum 173H7100 MD0 mounting plate, 37/32",url:"https://publications.blum.com/2026/catalogue/en/146/"}
      : source);
  d.sources = d.hinge!.sources;
  const h = d.hinge!.parameters;
  h.overlay = {status:"documented",value:fit === "full" ? 15 : 7.5,unit:"mm",source:"planning"};
  h.k = {status:"documented",value:fit === "full" ? 4 : 6,unit:"mm",source:"planning"};
  h.plateSetback = {status:"documented",value:37,unit:"mm",source:"plate"};
  delete h.insetAllowance;
  h.basicHingePreview = {status:"visual",value:1,unit:"scalar",source:"visual"};
  for (const key of ["plateScrewDiameter","plateScrewLength"])
    h[key] = {status:"unknown",unit:"mm",reason:"Exact mounting-plate screw and seating stack not qualified for this set."};
  d.hinge!.notes = ["Exact MD0/TB 3–7 planning rows only; screw-on boss, not INSERTA.",
    "Plate fastener, pilots, load selection and OEM linkage axes are unqualified."];
  d.parameters = {one:{status:"documented",value:1,unit:"count",source:"planning"}};
  d.hingeRows = Array.from({length:5},(_,i) => {
    const k=3+i, overlay=fit === "full" ? k+11 : k+1.5;
    d.parameters["nf"+i]={status:"documented",value:overlay,unit:"mm",source:"planning"};
    d.parameters["edgeK"+i]={status:"documented",value:k,unit:"mm",source:"planning"};
    return {overlay:"nf"+i,k:"edgeK"+i};
  });
  d.compatibility.fits=[fit];
  d.components[0].product={manufacturer:"Blum",sku,version:1};
  d.components[1].product={manufacturer:"Blum",sku:"173H7100",version:1};
  d.notes=[...d.hinge!.notes];
  if(version>=2){
    const hingeProduct={manufacturer:"Blum",sku,version:2};
    d.product={...d.product,version:2,label:`Blum ${sku} – ${label} 110° with screw-on mounting data`};
    d.hinge!.product={...d.product};
    d.hinge!.sources=d.hinge!.sources.map(source=>{
      if(source.id==="hinge")return {...source,title:`Blum ${sku} screw-on hinge, 110° planning and screw options`,url:"https://publications.blum.com/2026/catalogue/pl/70/",pdfPage:70};
      if(source.id==="plate")return {...source,title:"Blum 175H7100 screw-on mounting plate, 37/32",url:"https://publications.blum.com/2026/catalogue/pl/147/",pdfPage:147};
      if(source.id==="cup-screw")return {...source,title:"Blum 609.1700 chipboard screw, Ø3.5 × 17 mm",url:"https://publications.blum.com/2026/catalogue/pl/70/",pdfPage:70};
      return source;
    });
    d.sources=d.hinge!.sources;
    d.hinge!.parameters.plateScrewDiameter={status:"documented",value:3.5,unit:"mm",source:"plate"};
    d.hinge!.parameters.plateScrewLength={status:"documented",value:17,unit:"mm",source:"plate"};
    const plateFastening=d.hinge!.fastenings.find(f=>f.mount==="plate");
    if(plateFastening)plateFastening.product={manufacturer:"Blum",sku:"609.1700",version:1};
    d.parameters.two={status:"documented",value:2,unit:"count",source:"cup-screw"};
    d.components[0]={...d.components[0],product:hingeProduct,label:"Screw-on hinge; two cup screws and two plate screws required per hinge"};
    d.components[1]={...d.components[1],product:{manufacturer:"Blum",sku:"175H7100",version:1},label:"MD0 37/32 cross mounting plate with screw-on fixing"};
    d.components.push(
      {id:"cup-screws",product:{manufacturer:"Blum",sku:"609.1700",version:1},label:"Chipboard screws for the hinge cup, Ø3.5 × 17 mm",quantity:"two",required:true,role:"fastener"},
      {id:"plate-screws",product:{manufacturer:"Blum",sku:"609.1700",version:1},label:"Chipboard screws for the mounting plate, Ø3.5 × 17 mm",quantity:"two",required:true,role:"fastener"},
    );
    d.hinge!.notes=[...d.hinge!.notes,"Version 2 selects the screw-on 175H7100 plate and 2 × 609.1700 at the cup plus 2 × 609.1700 at the plate per hinge. Pilot and screw-head seating data remain unknown; no pilot drilling is asserted."];
    d.notes=[...d.hinge!.notes];
  }
  return version === 3
    ? useMatrixHingeScrews(d, sku)
    : frontSystemSchema.parse(d);
}
export function basicHingeReferences(){return [make(true),make(false),makeStandard110("full"),makeStandard110("partial"),makeStandard110("full",2),makeStandard110("partial",2),make(true,2),makeStandard110("full",3),makeStandard110("partial",3),make(true,3)];}
export function basicHingeKind(d:D|undefined){
  if(d?.product.manufacturer!=="Blum"||![1,2,3].includes(d.product.version)||!d.hinge)return undefined;
  if(d.product.sku==="71B3750")return "inset" as const;
  if(d.product.sku==="71B7550")return "wide" as const;
  if(d.product.sku==="71B3550")return "full" as const;
  if(d.product.sku==="71B3650")return "half" as const;
  return undefined;
}
