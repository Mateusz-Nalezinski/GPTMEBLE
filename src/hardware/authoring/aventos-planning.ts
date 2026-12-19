import type { FrontSystemDefinition as D } from "./front-system-schema";
import type { ResolvedSectionFront } from "../../domain/section-fronts";
import type { Part } from "../../engine/parts";
import type { FurnitureObject } from "../../domain/schema";
import { describeFrontAssembly } from "../../engine/cabinet/front-assembly";

type Cabinet = Extract<FurnitureObject,{type:"cabinet.basic"}>;
type Family = "HF"|"HS"|"HL"|"HK"|"HKS"|"HKXS"|"HKI";
type Hole = D["operations"][number];
type PowerRow = readonly [number,number,string];
const powerRows: Partial<Record<Family,readonly PowerRow[]>> = {
  HF:[[1350,6750,"22F2201"],[2700,13500,"22F2501"],[10000,19300,"22F2801"]],
  HK:[[420,1610,"22K2300"],[930,2800,"22K2500"],[1730,5200,"22K2700"],[3200,9000,"22K2900"]],
  HKS:[[220,500,"20K2B00.06"],[400,1000,"20K2C00.06"],[960,2215,"20K2E00.06"]],
  HKXS:[[400,2000,"20K1101"],[1000,3000,"20K1301"],[1600,3600,"20K1501"]],
  HKI:[[420,1610,"24K2300"],[930,2800,"24K2500"],[1730,5200,"24K2700"],[2600,7800,"24K2800"]],
};
const ranges: Record<Family,readonly [number,number,number]> = {
  HF:[480,1200,264],HS:[350,800,264],HL:[300,580,264],HK:[205,600,187],
  HKS:[0,600,163],HKXS:[240,600,125],HKI:[0,600,271],
};
export function aventosPlanningSources(family: string): D["sources"] {
  const sources: D["sources"] = [];
  if(family==="HF") sources.push(
    {id:"hf-order",kind:"technical-sheet",title:"Blum TD-142/3 EN 06.26 – order",url:"https://d2.blum.com/services/BEC003/me55579279_td_dok_bau_%24sen_%24aof_%24v3.pdf",pdfPage:2,checkedAt:"2026-12-09"},
    {id:"hf-side",kind:"technical-sheet",title:"Blum TD-142/3 – system screws",url:"https://d2.blum.com/services/BEC003/me55579279_td_dok_bau_%24sen_%24aof_%24v3.pdf",pdfPage:9,checkedAt:"2026-12-09"},
    {id:"hf-front",kind:"technical-sheet",title:"Blum TD-142/3 – front and hinge planning",url:"https://d2.blum.com/services/BEC003/me55579279_td_dok_bau_%24sen_%24aof_%24v3.pdf",pdfPage:11,checkedAt:"2026-12-09"},
    {id:"hf-upper-hinge",kind:"technical-sheet",title:"Blum 70T5550.TL screw-on technical attributes",url:"https://www.hpponline.co.uk/DocumentHandler/26544/70t5550-product-data-sheet.pdf",pdfPage:1,checkedAt:"2026-12-09"},
    {id:"hf-middle-hinge",kind:"technical-sheet",title:"Blum 78Z5500T product data, 134 degrees, screw-on 45/9.5",url:"https://store.venerota.it/download/GetProductAttachment?downloadGuid=55a8fb9c-0655-42f7-b0e6-55dbfa8813be",pdfPage:1,checkedAt:"2026-12-09"},
    {id:"hf-plate",kind:"catalog",title:"Blum straight mounting plate 175H3100, 20/32",url:"https://publications.blum.com/2026/catalogue/en/144/",checkedAt:"2026-12-09"},
    {id:"hf-stations",kind:"workshop",title:"GPTMEBLE equal station spacing, 100 mm edge inset; not OEM station coordinates",checkedAt:"2026-12-09"},
  );
  if(family==="HS") sources.push(
    {id:"hs-order",kind:"technical-sheet",title:"Blum TD-144/4 EN 04.26 – chipboard-screw mechanisms with positioning system and lever arms",url:"https://d2.blum.com/services/BEC003/me55579283_td_dok_bau_%24sen_%24aof_%24v4.pdf",pdfPage:2,checkedAt:"2026-12-14"},
    {id:"hs-side",kind:"technical-sheet",title:"Blum TD-144/4 EN 04.26 – side drilling",url:"https://d2.blum.com/services/BEC003/me55579283_td_dok_bau_%24sen_%24aof_%24v4.pdf",pdfPage:5,checkedAt:"2026-12-09"},
    {id:"hs-front",kind:"technical-sheet",title:"Blum TD-144/4 EN 04.26 – front fixing",url:"https://d2.blum.com/services/BEC003/me55579283_td_dok_bau_%24sen_%24aof_%24v4.pdf",pdfPage:6,checkedAt:"2026-12-09"},
  );
  if(family==="HKXS") sources.push(
    {id:"hkxs-order",kind:"catalog",title:"Blum catalogue PL 2027/28 – AVENTOS HK-XS",url:"https://publications.blum.com/2026/catalogue/pl/56/",checkedAt:"2026-12-14"},
    {id:"hkxs-install",kind:"technical-sheet",title:"Blum AVENTOS HK-XS standard installation – screw-on cabinet and front fixings",url:"https://d2.blum.com/services/BEC003/aventoshk-xsnarrowalum_ma_dok_bus_%24sen-us_%24aof_%24v1.pdf",pdfPage:2,checkedAt:"2026-12-14"},
    {id:"hkxs-hinge-cup",kind:"technical-sheet",title:"Blum CLIP top 71B3550 cup nominal geometry, 45/9.5 screw layout",url:"https://s1.img-b.com/build.com/mediabase/specifications/blum/316646/blum-71b3550-specification-sheet.pdf",pdfPage:1,checkedAt:"2026-12-14"},
    {id:"hkxs-hinge-plate",kind:"catalog",title:"Blum straight screw-on mounting plate 175H3100, 20/32",url:"https://publications.blum.com/2026/catalogue/pl/144/",checkedAt:"2026-12-14"},
    {id:"hkxs-hinge-stations",kind:"workshop",title:"GPTMEBLE top-flap hinge stations: 100 mm end inset with equal spacing",checkedAt:"2026-12-14"},
  );
  if(family==="HKS") sources.push(
    {id:"hks-pins",kind:"technical-sheet",title:"Blum AVENTOS HK-S standard assembly – locating pins",url:"https://d2.blum.com/services/BEC003/kla0006-md-006_md_dok_bau_%24sall_%24aof_%24v2.pdf",pdfPage:3,checkedAt:"2026-12-09"},
    {id:"hks-front",kind:"technical-sheet",title:"Blum AVENTOS HK-S standard assembly – front fixing",url:"https://d2.blum.com/services/BEC003/kla0006-md-006_md_dok_bau_%24sall_%24aof_%24v2.pdf",pdfPage:6,checkedAt:"2026-12-09"},
    {id:"hks-screws",kind:"technical-sheet",title:"Blum AVENTOS HK-S standard assembly – mechanism fasteners",url:"https://d2.blum.com/services/BEC003/kla0006-md-006_md_dok_bau_%24sall_%24aof_%24v2.pdf",pdfPage:4,checkedAt:"2026-12-09"},
  );
  if(family==="HK") sources.push(
    {id:"hk-drill",kind:"technical-sheet",title:"Blum TD-113/1 EN-CA – mechanism screw mounting positions",url:"https://d2.blum.com/services/BEC003/me171192_td_dok_bau_%24sen-ca_%24aof_%24v1.pdf",pdfPage:4,checkedAt:"2026-12-09"},
    {id:"hk-front",kind:"technical-sheet",title:"Blum TD-113/1 EN-CA – wooden-front fixing positions",url:"https://d2.blum.com/services/BEC003/me171192_td_dok_bau_%24sen-ca_%24aof_%24v1.pdf",pdfPage:4,checkedAt:"2026-12-14"},
    {id:"hk-order",kind:"catalog",title:"Blum PO-128/1 PL/01.22 – screw-on power-factor sets",url:"https://d2.blum.com/services/BEC003/me25006426_po_dok_bau_%24spl_%24aof_%24v1.pdf",pdfPage:2,checkedAt:"2026-12-14"},
    {id:"hk-front-workshop",kind:"workshop",title:"GPTMEBLE front fastener length choice for the 18 mm HK top preview",checkedAt:"2026-12-14"},
  );
  if(family==="HL") sources.push(
    {id:"hl-order",kind:"technical-sheet",title:"Blum TD-145/3 EN 04.26 – order",url:"https://d2.blum.com/services/BEC003/me55579287_td_dok_bau_%24sen_%24aof_%24v3.pdf",pdfPage:2,checkedAt:"2026-12-09"},
    {id:"hl-side",kind:"technical-sheet",title:"Blum TD-145/3 – side drilling",url:"https://d2.blum.com/services/BEC003/me55579287_td_dok_bau_%24sen_%24aof_%24v3.pdf",pdfPage:5,checkedAt:"2026-12-09"},
    {id:"hl-front",kind:"technical-sheet",title:"Blum TD-145/3 – front drilling",url:"https://d2.blum.com/services/BEC003/me55579287_td_dok_bau_%24sen_%24aof_%24v3.pdf",pdfPage:6,checkedAt:"2026-12-09"},
  );
  return sources;
}
export function catalogLiftFamily(d:D): Family|undefined {
  const key=d.product.sku.replace(/^AVENTOS-BASIC-/,"");
  return d.product.manufacturer==="GPTMEBLE" && (d.product.version===3||d.product.version===4) && d.product.sku.startsWith("AVENTOS-BASIC-") &&
    Object.hasOwn(ranges,key) ? key as Family : undefined;
}
export function planAventos(d:D,front:ResolvedSectionFront,object:Cabinet,parts:Part[]) {
  const family=catalogLiftFamily(d);
  if(!family)return undefined;
  const report=describeFrontAssembly(front,parts);
  const a=front.panels[0], b=front.panels[1];
  const p=object.params, f=front.definition;
  const part=(edge:string)=>parts.find(q=>q.id===report.supports.find(s=>s.edge===edge)?.partId);
  const left=part("left"),right=part("right"),top=part("top"),bottom=part("bottom");
  const overlay=(edge:string)=>report.supports.find(s=>s.edge===edge)?.overlayMm??0;
  const gap=(edge:"top"|"bottom"|"between"|"left"|"right")=>f.gaps?.[edge]??f.gap;
  const kh=front.space.height+(top?.thickness??0)+(bottom?.thickness??0);
  const kb=front.space.width+(left?.thickness??0)+(right?.thickness??0);
  const lt=Math.min(left?.width??0,right?.width??0), lh=front.space.height;
  const mass=report.mass.kg;
  const doubled=family!=="HF"&&family!=="HL"&&family!=="HS";
  const fg=mass===null|| (doubled&&f.handleMassKg===undefined) ? null : mass+(doubled?f.handleMassKg!:0);
  const tkh=family==="HF"&&b?2*a.height+gap("top")+gap("between")+gap("bottom"):kh;
  const lf=fg===null?null:fg*tkh;
  const warnings:string[]=[], blockers:string[]=[], operations:Hole[]=[];
  const numericParameter=(key:string)=>{
    const parameter=d.parameters[key];
    return parameter&&"value" in parameter?parameter.value:null;
  };
  const hkxsMd=family==="HKXS"?numericParameter("hkxsMd"):0,
    hkxsK=family==="HKXS"?numericParameter("hkxsK"):0;
  const [minH,maxH,minD]=ranges[family];
  if(!left||!right||!top||!bottom)blockers.push("AVENTOS_SUPPORTS_UNKNOWN");
  if(aventosPlanningSources(family).some(s=>!d.sources.some(q=>q.id===s.id)))blockers.push("AVENTOS_SOURCE_MISSING");
  const updatedSide = d.product.version===4 && ["HF","HS","HL","HK","HKXS"].includes(family);
  const sideSource=family==="HKXS"?"hkxs-install":"blum-pl-2027-side-"+family.toLowerCase();
  if(d.product.version===4&&["HF","HS","HL","HK","HKXS"].includes(family)&&!d.sources.some(s=>s.id===sideSource))blockers.push("AVENTOS_SIDE_DRAWING_MISSING");
  if(kh<minH||kh>maxH||kb>1800||lt<minD)blockers.push("AVENTOS_CABINET_RANGE");
  if(f.target!=="root"||f.covers?.length||f.size||f.overhang||Math.abs(kh-p.height)>1e-6||Math.abs(kb-p.width)>1e-6)blockers.push("AVENTOS_STANDARD_ROOT_ONLY");
  if(f.fit==="inset"||f.opening==="push")blockers.push("AVENTOS_STANDARD_OVERLAY_ONLY");
  if(a.thickness<16||a.thickness>28|| (b&&(b.thickness<16||b.thickness>28)))blockers.push("AVENTOS_BOARD_THICKNESS_UNQUALIFIED");
  if(d.product.version===4&&["HF","HS","HL","HK","HKXS"].includes(family)&&(a.thickness!==18||(b&&b.thickness!==18)))blockers.push("AVENTOS_MATRIX_FRONT_SCREW_SCOPE");
  if(family==="HF" && (!b||a.height+1e-6<b.height||tkh>1200))blockers.push("AVENTOS_HF_PANEL_RATIO");
  if(family==="HS"&&lh<307)blockers.push("AVENTOS_HS_INTERNAL_HEIGHT");
  if(family==="HK"&&(lh<173||overlay("top")>25.4))blockers.push("AVENTOS_HK_TOP_CLEARANCE");
  if(family==="HKS"&&(lh<150||(top?.thickness??100)>22))blockers.push("AVENTOS_HKS_CLEARANCE");
  if(family==="HKI"&&[left,right].some(q=>!q||q.thickness<16||q.thickness>25))blockers.push("AVENTOS_HKI_SIDE_THICKNESS");
  if(["HK","HKS","HKI"].includes(family)&&gap("top")<2)blockers.push("AVENTOS_MIN_GAP");
  if(family==="HF"&&gap("between")<1.5)blockers.push("AVENTOS_MIN_GAP");
  if((family==="HK"||family==="HKI")&&fg!==null&&fg>18)blockers.push("AVENTOS_TWO_LIFTS_MASS_LIMIT");
  if(fg===null)warnings.push("AVENTOS_MASS_OR_HANDLE_UNKNOWN");
  let liftSku:string|null=null, armSku:string|null=null, hingeCount:number|null=null, armHeight:number|null=null;
  let armOffset:number|null=null;
  if(lf!==null&&powerRows[family]) {
    const row=powerRows[family]!.filter(([lo,hi])=>lf>=lo&&lf<=hi).at(-1);
    liftSku=row?.[2]??null;
    if(family==="HF"&&d.product.version===3&&liftSku)
      liftSku=liftSku.replace(/01$/,"11");
  }
  if(family==="HS"&&fg!==null) {
    // PL 2027/28, p. 26: the screw-on ordering codes are pairs.
    const options=[[350,450,2,11.5,"22S2200"],[450,540,2.5,12.5,"22S2200"],[480,660,2.75,15.25,"22S2500"],[650,800,3.5,18.5,"22S2800"]] as const;
    armSku="22S3500";
    liftSku=options.filter(([lo,hi,mn,mx])=>kh>=lo&&kh<=hi&&fg>=mn&&fg<=mx).at(-1)?.[4]??null;
    if(d.product.version===3){
      liftSku=liftSku?.replace(/00$/,"01")??null;
      armSku="22S3501";
    }
  }
  if(family==="HF"){
    const rows=[[480,610,443,"22F3201"],[600,910,512,"22F3501"],[840,1200,632,"22F3901"]] as const;
    armSku=rows.find(([lo,hi,h])=>tkh>=lo&&tkh<=hi&&lh>=h)?.[3]??null;
    if(!armSku)blockers.push("AVENTOS_HF_ARM_CLEARANCE");
    if(mass!==null)hingeCount=kb>=1800||mass>=20?4:kb>=1200||mass>=12?3:2;
  }
  if(family==="HL"){
    // PL 2027/28, pp. 32–34: pairs with chipboard screws and positioning.
    liftSku=kh>=300&&kh<=389?"22L2200":kh>=390&&kh<=580?"22L2500":null;
    const rows=[[300,339,1.5,9,255,113,"22L3200"],[340,389,1.75,10,295,153,"22L3500"],[390,540,2,12.25,345,203,"22L3800"],[480,580,2.5,14,399,256,"22L3900"]] as const;
    const row=rows.find(([lo,hi,mn,mx,h])=>fg!==null&&kh>=lo&&kh<=hi&&fg>=mn&&fg<=mx&&lh>=h);
    armSku=row?.[6]??null;armOffset=row?.[5]??null;armHeight=row?.[4]??null;
    if(!armSku)warnings.push("AVENTOS_HL_ARM_UNRESOLVED");
    if(front.space.width>=1190||kb>=1228)warnings.push("AVENTOS_HL_SPLIT_STABILISER");
    if(d.product.version===3){
      liftSku=liftSku?.replace(/00$/,"11")??null;
      armSku=armSku?.replace(/00$/,"01")??null;
    }
  }
  if(family==="HKXS"&&lf!==null)hingeCount=kb>=1200||lf>=2700?4:kb>=900||lf>=1800?3:2;
  if(family==="HKXS"&&(hkxsMd===null||hkxsK===null))blockers.push("AVENTOS_HKXS_DATUM_UNKNOWN");
  if(family==="HKXS"&&hingeCount!==null&&a.width-200<(hingeCount-1)*80)
    blockers.push("AVENTOS_HKXS_HINGE_STATION_CLEARANCE");
  if(fg!==null&&!liftSku)blockers.push("AVENTOS_LOAD_OUT_OF_RANGE");
  if(family==="HKI")warnings.push("AVENTOS_HKI_MILLING_UNQUALIFIED");
  if(family==="HS")warnings.push("AVENTOS_HS_WALL_GAP_CHECK");
  if(family==="HKS")warnings.push("AVENTOS_HKS_SIDE_SCREW_AXES_PENDING");
  if(family==="HL"&&(front.space.width>=1190||kb>=1228))warnings.push("AVENTOS_HL_STABILISER_CLEARANCE_PENDING");
  // Only for the explicitly supported standard board construction; no extrapolation of
  // fixed samples, no guessing pilot diameter or depth for chipboard screws.
  const push=(id:string,role:Hole["anchor"]["role"],face:Hole["anchor"]["face"],u:number,v:number,source:string,kind:Hole["kind"]="pilot",diameter="pilotDiameter",depth="pilotDepth",fastener?:Hole["fastener"])=>{
    const board=role==="panel.a"?parts.find(q=>q.id===a.id):role==="panel.b"?parts.find(q=>q.id===b?.id):part(role.split(".")[1]);
    const radius=kind==="cup"?17.5:kind==="blind"||kind==="dowel"?2.5:0;
    if(!board||u<radius||v<radius||u>board.width-radius||v>board.height-radius||(kind==="cup"&&board.thickness<12.6)||(kind==="blind"&&board.thickness<11.5)||(kind==="dowel"&&board.thickness<5)){
      warnings.push("AVENTOS_DRILL_OUTSIDE_BOARD");return;
    }
    operations.push({id,anchor:{role,face,uvn:[u,v,0]},kind,diameter,depth,through:false,source,...(fastener?{fastener}:{})});
  };
  const screw=(sku:string|undefined,diameter:string,length:string):Hole["fastener"]=>({...((sku)?{product:{manufacturer:"MATRIX",sku,version:1}}:{}),diameter,length,headDiameter:"unknownScrewHeadDiameter",headHeight:"unknownScrewHeadHeight",hardwareThickness:"unknownSystemThickness",lengthConvention:"unknown"});
  const frontFastener=d.product.version===4&&["HF","HS","HL","HK","HKXS"].includes(family)?screw("GP3517SBO","frontScrewDiameter","frontScrewLength"):undefined;
  const cupFastener=family==="HF"||family==="HKXS"?screw("GP3516SBO","cupScrewDiameter","cupScrewLength"):undefined;
  const sideFastener=["HK","HF","HL","HS"].includes(family)
    ? screw(undefined,"systemScrewDiameter","systemScrewLength")
    : family==="HKXS"
      ? screw("GP3517SBO","cabinetPlateScrewDiameter","cabinetPlateScrewLength")
      : undefined;
  if(!blockers.length && (family==="HF"||family==="HL"||family==="HK"||family==="HS"||family==="HKXS")) {
    for(const hand of ["left","right"] as const){
      const side=hand==="left"?left!:right!,role=hand==="left"?"support.left":"support.right",face=hand==="left"?"B":"A";
      const topY=top!.position[1]+top!.thickness-side.position[1];
      const source=family==="HF"?"hf-side":family==="HL"?"hl-side":family==="HS"?"hs-side":family==="HKXS"?"hkxs-install":"hk-drill";
      if(updatedSide){
        const station: Record<"HF"|"HS"|"HL"|"HK",readonly (readonly [number,number])[]>={
          HK:[[28,33],[39,33],[130,75],[141,75]],
          HF:kh<520?[[91.5,93],[102.5,93],[215.5,156],[226.5,156]]:
            [[91.5,115.5],[102.5,115.5],[215.5,178.5],[226.5,178.5]],
          HS:[[104.5,121.5],[115.5,121.5],[215.5,69],[226.5,69]],
          HL:[[91.5,62.5],[102.5,62.5],[215.5,125.5],[226.5,125.5]],
        };
        const stations: readonly (readonly [number,number])[]=family==="HKXS"
          ? [[37,137+hkxsMd!+hkxsK!+(top?.thickness??0)],[37,169+hkxsMd!+hkxsK!+(top?.thickness??0)]]
          : station[family as "HF"|"HS"|"HL"|"HK"];
        stations.forEach(([dist,drop],i)=>
          // The PL drawing specifies screw positions, not a Ø5 system-screw
          // pilot. Keep both drill dimensions unknown until the wood stack is
          // qualified for the exact mechanism revision.
          push(hand+"-screw-"+i,role,face,side.width-dist,topY-drop,sideSource,"pilot","pilotDiameter","pilotDepth",sideFastener));
      }else{
        // Historical @3 definitions retain their saved planning semantics.
        const drops=family==="HK"?[36]:family==="HF"?[kh<520?93.5:116,(kh<520?93.5:116)+64]:[63,127];
        const setbacks=family==="HK"?[37,69,133,165]:[101,229];
        for(const [i,dist] of setbacks.entries())for(const [j,drop] of drops.entries())
          push(hand+"-system-"+i+"-"+j,role,face,side.width-dist,topY-drop,source,"blind","systemDiameter","systemDepth");
      }
      const panel=family==="HF"?b!:a, panelRole=family==="HF"?"panel.b":"panel.a";
      if(family==="HKXS") {
        const x=hand==="left"?15.5+overlay("left"):panel.width-15.5-overlay("right"),
          topOffset=125.5+hkxsMd!+hkxsK!;
        for(let i=0;i<2;i++)
          push(hand+"-front-"+i,panelRole,"B",x,panel.height-topOffset-i*32,"hkxs-order","pilot","pilotDiameter","pilotDepth",frontFastener);
        continue;
      }
      const x=hand==="left"?overlay("left")+12.5:panel.width-overlay("right")-12.5;
      const z=family==="HF"?(kh<520?170:189):family==="HK"?62+overlay("top"):family==="HS"?195+overlay("top"):armOffset===null?null:armOffset+overlay("top");
      if(family==="HF" && z!==null && panel.height-z-32<17+overlay("bottom")) warnings.push("AVENTOS_DRILL_OUTSIDE_BOARD");
      if(z!==null)for(let i=0;i<(family==="HF"?2:4);i++)
        push(hand+"-front-"+i,panelRole,"B",x,panel.height-z-32*i,family==="HF"?"hf-front":family==="HL"?"hl-front":family==="HS"?"hs-front":family==="HK"?"hk-front":"hk-drill","pilot","pilotDiameter","pilotDepth",frontFastener);
    }
    if(family==="HKXS"&&hingeCount!==null){
      const edgeInset=100, stationSpan=a.width-2*edgeInset;
      const cupK=numericParameter("hkxsHingeK"), cupDiameter=numericParameter("cupDiameter"),
        cupPitch=numericParameter("cupPitch"), cupOffset=numericParameter("cupOffset"),
        plateSetback=numericParameter("plateSetback"), platePitch=numericParameter("platePitch");
      if([cupK,cupDiameter,cupPitch,cupOffset,plateSetback,platePitch].some(v=>v===null))
        blockers.push("AVENTOS_HKXS_HINGE_LAYOUT_UNKNOWN");
      else {
        for(let i=0;i<hingeCount;i++){
          const x=edgeInset+stationSpan*i/(hingeCount-1), y=a.height-(cupDiameter!/2+cupK!);
          push("hkxs-hinge-cup-"+i,"panel.a","B",x,y,"hkxs-hinge-stations","cup","cupDiameter","cupDepthMin");
          for(const [j,dx] of [-cupPitch!/2,cupPitch!/2].entries())
            push("hkxs-hinge-cup-screw-"+i+"-"+j,"panel.a","B",x+dx,y-cupOffset!,"hkxs-hinge-stations","pilot","pilotDiameter","pilotDepth",cupFastener);
          const worldX=a.x+x;
          for(const [j,dist] of [plateSetback!,plateSetback!+platePitch!].entries())
            push("hkxs-hinge-plate-"+i+"-"+j,"support.top","A",worldX-top!.position[0],top!.height-dist,"hkxs-hinge-stations","pilot","pilotDiameter","pilotDepth",frontFastener);
        }
      }
    }
    if(family==="HF"&&b&&hingeCount!==null&&a.width>=240){
      const tb=overlay("top")-11, middleTb=9-gap("between");
      const rowOk=Number.isInteger(tb)&&tb>=3&&tb<=6;
      const middleOk=Number.isInteger(middleTb)&&middleTb>=3&&middleTb<=6;
      if(!rowOk||!middleOk)warnings.push("AVENTOS_HF_TB_ROW_UNQUALIFIED");
      for(let i=0;i<hingeCount;i++){
        const x=100+(a.width-200)*i/(hingeCount-1);
        if(rowOk){
          const y=a.height-17.5-tb;
          push("upper-cup-"+i,"panel.a","B",x,y,"hf-stations","cup","cupDiameter","cupDepthMin");
          for(const [j,dx] of [-22.5,22.5].entries())push("upper-cup-screw-"+i+"-"+j,"panel.a","B",x+dx,y-9.5,"hf-stations","pilot","pilotDiameter","pilotDepth",cupFastener);
          // Top panel horizontal 20/32 plate; X is aligned to the cup station.
          const worldX=a.x+x;
          for(const [j,dist] of [20,52].entries())push("upper-plate-"+i+"-"+j,"support.top","A",worldX-top!.position[0],top!.height-dist,"hf-stations","pilot","pilotDiameter","pilotDepth",frontFastener);
        }
        if(middleOk){
          const y=b.height-17.5-middleTb;
          push("middle-cup-"+i,"panel.b","B",x,y,"hf-stations","cup","cupDiameter","cupDepthMin");
          for(const [j,dx] of [-22.5,22.5].entries())push("middle-cup-screw-"+i+"-"+j,"panel.b","B",x+dx,y-9.5,"hf-stations","pilot","pilotDiameter","pilotDepth",cupFastener);
          for(const [j,dist] of [20,52].entries())push("middle-plate-"+i+"-"+j,"panel.a","B",x,dist,"hf-stations","pilot","pilotDiameter","pilotDepth",frontFastener);
        }
      }
    }
  }
  if(!blockers.length&&family==="HKS") {
    for(const hand of ["left","right"] as const) {
      const side=hand==="left"?left!:right!,role=hand==="left"?"support.left":"support.right",face=hand==="left"?"B":"A";
      const topY=top!.position[1]+top!.thickness-side.position[1];
      for(const [i,z] of [37,101].entries())push(hand+"-pin-"+i,role,face,side.width-z,topY-74,"hks-pins","dowel","locatingDiameter","locatingDepth");
      const x=hand==="left"?overlay("left")+12.5:a.width-overlay("right")-12.5;
      for(let i=0;i<2;i++)push(hand+"-front-"+i,"panel.a","B",x,a.height-(78-gap("top"))-32*i,"hks-front");
    }
  }
  // Withhold the entire calculated pattern on any invalid point, not just the offending hole.
  if(blockers.length||warnings.includes("AVENTOS_DRILL_OUTSIDE_BOARD"))operations.length=0;
  return {family,kh,kb,lt,lh,tkh,fg,lf,liftSku:blockers.length?null:liftSku,
    armSku:blockers.length?null:armSku,hingeCount,armHeight,operations,
    warnings:[...new Set(warnings)],blockers:[...new Set(blockers)],productionReady:false as const};
}
