import type { ResolvedSectionFront } from "../../domain/section-fronts";
import type { Part } from "../parts";
import { describeFrontAssembly } from "./front-assembly";
import {
  compileFrontSystem,
  type FrontContext,
} from "../../hardware/authoring/front-system";
import { automaticFrontReferences } from "../../hardware/authoring/front-references";
import { catalogLiftFamily, planAventos } from "../../hardware/authoring/aventos-planning";
import { basicHingeKind } from "../../hardware/authoring/basic-hinges";
import type { FrontSystemDefinition } from "../../hardware/authoring/front-system-schema";
import {
  compileDefinition,
  productIdentity,
} from "../../hardware/authoring/compiler";
import { resolveAuthored, axisFrame } from "../../hardware/authoring/resolve";
import { resolveHingeFit } from "../../hardware/hinge-fit";
import { resolveCabinetV1 } from "./adapter-v1";
import type { FurnitureObject } from "../../domain/schema";
type Cabinet = Extract<FurnitureObject, { type: "cabinet.basic" }>;
export type FrontMountingMark = {
  id: string;
  hardwareId: string;
  partId: string;
  face: FrontSystemDefinition["operations"][number]["anchor"]["face"];
  uv: [number, number];
  fastenerLabel: string;
  sourceId: string;
};
import type { Assembly, Motion } from "../../hardware/assembly";
import { known, unknown, type Vec } from "../../hardware/schema";
import { faceSpace } from "../../hardware/technology/frames";
import { deriveEntry } from "../../hardware/technology/templates";
import {
  operationV2Schema,
  type OperationV2,
} from "../../hardware/technology/schema";
import { add, scale, identityFrame } from "../../hardware/math";
import { BASIC_DOOR_POLICY } from "../../domain/equipment-policy";
import { matrixScrewLibrary } from "../../hardware/screws/matrix";
const refs = automaticFrontReferences();
const defaultLifts: Partial<Record<ResolvedSectionFront["mechanism"], string>> = {
  "lift-up": "HK", "fold-up": "HF", "up-over": "HS", "parallel-up": "HL",
};
function context(
  front: ResolvedSectionFront,
  object: Cabinet,
  parts: Part[],
): FrontContext {
  const report = describeFrontAssembly(front, parts),
    a = front.panels[0],
    b = front.panels[1] ?? a;
  return {
    width: object.params.width,
    height: object.params.height,
    depth: object.params.depth,
    frontThickness: Math.max(...front.panels.map((p) => p.thickness)),
    massKg: report.mass.kg,
    powerFactor:
      report.mass.kg === null ? null : object.params.height * report.mass.kg,
    pAWidth: a.width,
    pAHeight: a.height,
    pAThickness: a.thickness,
    pBWidth: b.width,
    pBHeight: b.height,
    pBThickness: b.thickness,
  };
}
function cupDefinition(d: FrontSystemDefinition) {
  if (!d.hinge) return undefined;
  const h = d.hinge;
  const compiled = compileDefinition(h);
  if (!d.hingeRows?.length || compiled.product.family !== "hinge.cup")
    return compiled;
  const facts = compileFrontSystem(d).facts,
    rows = d.hingeRows
      .filter(
        (row) =>
          facts.resolve(row.overlay).trusted &&
          facts.resolve(row.k).trusted &&
          facts.n(row.overlay) !== undefined &&
          facts.n(row.k) !== undefined,
      )
      .map((row) => ({ overlay: facts.n(row.overlay)!, k: facts.fact(row.k) }));
  return {
    ...compiled,
    product: {
      ...compiled.product,
      profile: {
        ...compiled.product.profile,
        overlayTable: known(
          rows,
          d.sources[0].id,
          "Exact documented NF/K rows; no interpolation",
        ),
      },
    },
  };
}
/** Original BASIC sample gate: never reuse fixed UV outside its exact layout. */
function exactBasicLiftLayout(
  front: ResolvedSectionFront, object: Cabinet, parts: Part[],
  facts: ReturnType<typeof compileFrontSystem>["facts"],
) {
  const description = describeFrontAssembly(front, parts);
        const p = object.params, f = front.definition;
        const g = facts.n("demoGap"), t = facts.n("demoThickness");
        const b = facts.n("demoBackThickness");
        const near = (a: number, x: number) => Math.abs(a - x) < 1e-6;
        const folded = front.mechanism === "fold-up";
        const ph = (p.height - (folded ? 3 : 2) * (g ?? 0)) / (folded ? 2 : 1);
        const exact =
          f.target === "root" &&
          !f.covers?.length && f.fit !== "inset" &&
          ["fold-up", "up-over", "parallel-up", "lift-up"].includes(front.mechanism) &&
          g !== undefined && t !== undefined && b !== undefined &&
          near(p.width, facts.n("demoWidth") ?? -1) &&
          near(p.height, facts.n("demoHeight") ?? -1) &&
          near(p.depth, facts.n("demoDepth") ?? -1) &&
          near(p.thickness, t) && near(p.backThickness, b) &&
          (["left", "right", "top", "bottom", "between"] as const)
            .every(k => near(f.gaps?.[k] ?? f.gap, g)) &&
          front.panels.length === (folded ? 2 : 1) &&
          front.panels.every((a, i) =>
            near(a.x, g) && near(a.y, folded && i === 0 ? p.height - g - ph : g) &&
            near(a.width, p.width - 2 * g) && near(a.height, ph) &&
            near(a.thickness, t) && near(a.z, p.depth - t)) &&
          description.supports.filter(s => s.edge === "left" || s.edge === "right")
            .every(s => {
              const side = parts.find(q => q.id === s.partId);
              return side !== undefined && near(side.position[2], b) &&
                near(side.position[1], 0) && near(side.width, p.depth - t - b) &&
                near(side.height, p.height) && near(side.thickness, t);
            });

  return exact;
}

/** GTV Furniture Accessories 2025, printed p. 56. This is a planning aid,
 * not a load rating. No height cut-offs are inferred from the illustration. */
function supportsGtvCount(front: ResolvedSectionFront, d: FrontSystemDefinition) {
  const f = front.definition;
  if (
    f.hingePolicy !== "gtv-cup@1" ||
    f.hardwareSystem?.mode !== "auto" ||
    d.product.manufacturer !== "GTV" ||
    !/^ZM-FCHC0[789]0BEO$/.test(d.product.sku) ||
    front.panels.some(
      (p) => p.width > 600 || p.height > 2500 || p.height * BASIC_DOOR_POLICY.shortDoorInsetFraction < 90,
    )
  )
    return false;
  const [a, b] = front.panels;
  if (
    b &&
    (a.width !== b.width ||
      a.height !== b.height ||
      a.thickness !== b.thickness ||
      f.panelOverrides?.a ||
      f.panelOverrides?.b)
  )
    return false;
  return true;
}

function gtvHingeEstimate(kg: number | null, leaves: number) {
  if (kg === null) return null;
  const leafKg = kg / leaves;
  if (leafKg < 4 || leafKg > 20) return null;
  // At shared endpoints use the higher count.
  return leafKg >= 17 ? 5 : leafKg >= 12 ? 4 : leafKg >= 6 ? 3 : 2;
}

export function selectFrontHardware(
  front: ResolvedSectionFront,
  object: Cabinet,
  parts: Part[],
  available = refs,
) {
  const choice = front.definition.hardwareSystem ?? { mode: "auto" as const },
    description = describeFrontAssembly(front, parts),
    ctx = context(front, object, parts);
  const family = defaultLifts[front.mechanism];
  const source =
    choice.mode === "manual"
      ? choice.definition
        ? [choice.definition]
        : []
      : available.filter(d => {
          // A front type chooses a family, not a random highest scoring SKU.
          // HK-S/HK-XS/HKi and wide-angle remain explicit manual alternatives.
          const lift = catalogLiftFamily(d);
          if (family) return lift === family;
          return lift === undefined && basicHingeKind(d) !== "wide";
        });
  const candidates = source
    .map((definition) => {
      const oldCupDepth = definition.parameters.cupDepthMin;
      const d = catalogLiftFamily(definition) === "HKXS" &&
        oldCupDepth?.status === "documented" && oldCupDepth.source === "hkxs-hinge-cup" && oldCupDepth.value === 11.7
        ? { ...definition, parameters: { ...definition.parameters, cupDepthMin: { ...oldCupDepth, value: 13 } } }
        : definition;
      const adjusted = { ...ctx };
      if (d.compatibility.powerFactor === "height-times-mass-plus-handle")
        adjusted.powerFactor =
          ctx.massKg === null || front.definition.handleMassKg === undefined
            ? null
            : object.params.height *
              (ctx.massKg + front.definition.handleMassKg);
      if (d.compatibility.powerFactor === "twice-upper-height-times-total-mass")
        adjusted.powerFactor =
          ctx.massKg === null
            ? null
            : (2 * front.panels[0].height +
                (front.definition.gaps?.top ?? front.definition.gap) +
                (front.definition.gaps?.bottom ?? front.definition.gap) +
                (front.definition.gaps?.between ?? front.definition.gap)) *
              ctx.massKg;
      const c = compileFrontSystem(d, adjusted),
        reasons: string[] = [],
        missing: string[] = [];
      // A BASIC lift with fixed UV coordinates is a manual, exact-layout sample.
      // Never silently reuse its drilling after editing the furniture.
      const basicMode = c.facts.n("basicLiftPreview");
      const planning = planAventos(d,front,object,parts);
      const practicalAventos = d.product.version === 4 && planning?.blockers.length === 0 &&
        planning.liftSku !== null && (
          planning.family === "HK" ||
          (planning.family === "HF" && planning.armSku !== null && planning.hingeCount !== null) ||
          (planning.family === "HL" && planning.armSku !== null) ||
          (planning.family === "HS" && planning.armSku !== null) ||
          (planning.family === "HKXS" && planning.hingeCount !== null)
        );
      if (basicMode === 1 || basicMode === 2 || basicMode === 3) {
        const exact = exactBasicLiftLayout(front, object, parts, c.facts);
        if ((basicMode !== 3 && choice.mode !== "manual") || (basicMode === 1 && !exact))
          reasons.push("BASIC_LIFT_SAMPLE_LAYOUT_MISMATCH");
        if (basicMode === 2 && !exact)
          missing.push("BASIC_LIFT_VISUAL_ONLY_NO_DRILLING");
        if (!practicalAventos) missing.push("BASIC_LIFT_PROTOTYPE_NOT_QUALIFIED");
      }
      if(planning) {
        missing.push(...planning.blockers,...planning.warnings);
        // Keep the correct family preview, even outside the catalog range.
        // planAventos already withholds drilling and SKU on blockers.
      }
      if (!d.compatibility.mechanisms.includes(front.mechanism))
        reasons.push("MECHANISM_MISMATCH");
      if (!d.compatibility.openingModes.includes(front.definition.opening))
        reasons.push("OPENING_MODE_UNCONFIRMED");
      if (d.compatibility.minimumGap) {
        const minimum = c.facts.resolve(d.compatibility.minimumGap);
        if (!minimum.trusted || minimum.value === undefined)
          missing.push("OPENING_GAP_UNKNOWN");
        else if (
          Math.min(
            ...(["left", "right", "top", "bottom", "between"] as const).map(
              (edge) => front.definition.gaps?.[edge] ?? front.definition.gap,
            ),
          ) < minimum.value
        )
          reasons.push("OPENING_GAP_TOO_SMALL");
      }
      const mountingEdges =
        front.mechanism === "swing"
          ? front.panels.map((p) => p.hand)
          : ["left", "right"];
      const fits = description.supports.filter((s) =>
        mountingEdges.includes(s.edge),
      );
      if (fits.some((s) => !s.partId)) reasons.push("SUPPORT_PLATE_MISSING");
      if (
        fits.some(
          (s) =>
            !d.compatibility.fits.includes(
              s.fit as "full" | "partial" | "inset",
            ),
        )
      )
        reasons.push("FIT_MISMATCH");
      if (
        d.compatibility.symmetry === "equal" &&
        Math.abs(ctx.pAHeight! - ctx.pBHeight!) > 1e-6
      )
        reasons.push("EQUAL_PANELS_REQUIRED");
      if (
        d.compatibility.symmetry === "upper-at-least-lower" &&
        ctx.pAHeight! < ctx.pBHeight!
      )
        reasons.push("UPPER_PANEL_TOO_SMALL");
      for (const r of d.compatibility.ranges) {
        const x = adjusted[r.field],
          lo = r.min ? c.facts.resolve(r.min) : undefined,
          hi = r.max ? c.facts.resolve(r.max) : undefined;
        if (x === null || (lo && !lo.trusted) || (hi && !hi.trusted))
          missing.push("RANGE_UNKNOWN:" + r.field);
        else if (
          (lo?.value !== undefined && x! < lo.value) ||
          (hi?.value !== undefined && x! > hi.value)
        )
          reasons.push("OUT_OF_RANGE:" + r.field);
      }
      if (description.mass.kg === null) missing.push("FRONT_MASS_UNKNOWN");
      if (
        !d.compatibility.ranges.some(
          (r) => r.field === "massKg" || r.field === "powerFactor",
        )
      ) {
        if (!(d.product.version === 4 && planning?.lf !== null && planning?.liftSku))
          missing.push("MANUFACTURER_LOAD_RULE_REQUIRED");
      }
      const basicHinge = basicHingeKind(d);
      if(basicHinge) {
        missing.push("BASIC_HINGE_APPROXIMATE_TRAJECTORY");
        if(basicHinge==="wide")missing.push("WIDE_HINGE_ADDITIONAL_PLATE_SCREW_REQUIRED");
        if(front.panels.some(p=>p.thickness!==18))reasons.push("BASIC_HINGE_18MM_SCOPE");
        if(basicHinge==="inset" && Math.min(front.definition.gaps?.left??front.definition.gap,front.definition.gaps?.right??front.definition.gap)<1) reasons.push("BASIC_INSET_MINIMUM_GAP");
      }
      const cup = cupDefinition(d);
      if (cup)
        for (const panel of front.panels) {
          const p = parts.find((p) => p.id === panel.id)!,
            side = parts.find(
              (p) =>
                p.id ===
                description.supports.find((s) => s.edge === panel.hand)?.partId,
            );
          try {
            if (!side) throw Error("No support");
            resolveHingeFit(
              cup.product,
              p,
              side,
              panel.hand as "left" | "right",
            );
          } catch {
            reasons.push("NF_K_OR_THICKNESS_UNCONFIRMED");
          }
        }
      const estimateByMass = supportsGtvCount(front, d);
      const hingeEstimate = estimateByMass ? gtvHingeEstimate(description.mass.kg, front.panels.length) : null;
      const hingeCount = hingeEstimate ?? front.definition.hingeCount;
      const silentoKit = d.product.manufacturer === "GTV" && d.product.sku === "ZM-HCSLKT155-3DBEO";
      const components = d.components.filter((component) =>
        !silentoKit || component.id !== "plate" || component.product?.sku !== "PZ-HCSL3D-H0-BE0",
      ).map((k) => {
        const plannedFamily = d.product.version === 4 && planning !== undefined;
        const plannedSku = plannedFamily &&
          ((k.id === "mechanism" && planning.family !== undefined) ||
            (k.id === "arm" && planning.family !== undefined));
        const sku = k.id === "mechanism" ? planning?.liftSku : k.id === "arm" ? planning?.armSku : null;
        const individualHf = plannedSku && planning?.family === "HF";
        const plannedHingeCount = plannedFamily && planning?.family === "HF" &&
          ["upper-hinge","middle-hinge","upper-plate","middle-plate"].includes(k.id)
          ? planning.hingeCount
          : d.product.version === 4 && planning?.family === "HKXS" &&
              (k.id === "hinge" || k.id === "hinge-plate")
            ? planning.hingeCount
            : null;
        return {
          id: k.id,
          product: plannedSku
            ? sku
              ? {manufacturer:"Blum",sku,version:1}
              : null
            : k.product ?? null,
          label: silentoKit && k.id === "hinge"
            ? "GTV SILENTO PRO 155° · zestaw zawiasu i prowadnika H0"
            : individualHf
              ? `${sku ?? "AVENTOS HF top"} · ${k.id === "mechanism" ? "siłownik na wkręty" : "ramię teleskopowe"} (szt.)`
              : k.label,
          quantity:
            (plannedSku && !sku) ||
            (plannedHingeCount === null && (!c.facts.resolve(k.quantity).trusted || c.facts.n(k.quantity) === undefined))
              ? null
              : individualHf ? 2 : plannedHingeCount ?? c.facts.n(k.quantity)! *
                (d.hinge ? hingeCount * front.panels.length : 1),
          required: k.required,
          role: k.role,
        };
      });
      if (planning && ["HK","HF","HS","HL","HKXS"].includes(planning.family) && planning.blockers.length === 0) {
        const bySku = new Map<string, number>();
        for (const op of planning.operations) {
          const sku = op.fastener?.product?.sku;
          if (sku) bySku.set(sku, (bySku.get(sku) ?? 0) + 1);
        }
        for (const [sku, quantity] of bySku) {
          const screw = matrixScrewLibrary.products.find((item) => item.product.sku === sku);
          if (screw) components.push({
            id:"fastener-"+sku, product:screw.product,
            label:`MATRIX ${sku} Ø${screw.nominal.diameterMm} × ${screw.nominal.lengthMm} mm — ${planning.family === "HKXS" ? "mocowanie systemu i frontu" : "wkręty mocujące front i prowadniki"}`,
            quantity, required:true, role:"fastener",
          });
        }
        const included = planning.operations.filter((op) => /^(left|right)-screw-/.test(op.id) && op.fastener && !op.fastener.product).length;
        if (included) components.push({
          id:"mechanism-screws", product:null,
          label:planning.family === "HF"
            ? "Wkręty Ø4 × 35 mm wg katalogu PL · sprawdź zawartość opakowania siłownika"
            : "Wkręty do mechanizmu Ø4 × 35 mm w zestawie PL · pokazano miejsca wkręcania",
          quantity:included, required:false, role:"fastener",
        });
      }
      if (
        components.some(
          (k) => k.required && (!k.product || k.quantity === null),
        )
      )
        missing.push("INCOMPLETE_SET");
      if (!d.operations.length && !planning?.operations.length)
        missing.push("FASTENING_QUALIFICATION_REQUIRED");
      if (d.mechanics.mode === "unknown") missing.push("OEM_MECHANICS_UNKNOWN");
      return {
        definition: d,
        estimateByMass,
        hingeEstimate,
        key: productIdentity(d.product),
        compatible: reasons.length === 0,
        reasons: [...new Set(reasons)],
        missing: [...new Set(missing)],
        components,
        score:
          components.filter((k) => k.product && k.quantity !== null).length *
            10 -
          missing.length,
        powerFactor: planning?.lf ?? adjusted.powerFactor,
        planning,
      };
    })
    .sort(
      (a, b) =>
        Number(b.compatible) - Number(a.compatible) ||
        b.score - a.score ||
        a.key.localeCompare(b.key, "en"),
    );
  const selected = ["auto", "manual"].includes(choice.mode)
    ? candidates.find((c) => c.compatible)
    : undefined;
  return {
    mode: choice.mode,
    policy: "front-hardware@1",
    selected: selected ?? null,
    candidates,
    manualPreserved: choice.mode === "manual",
    status:
      choice.mode === "none"
        ? "none"
        : choice.mode === "generic"
          ? "generic"
          : selected
            ? "partial"
            : "unresolved",
  };
}
/** Adds validated family data into the existing Assembly and OperationV2 pipeline. */
export function installFrontHardware(
  front: ResolvedSectionFront,
  object: Cabinet,
  parts: Part[],
  scene: Assembly,
) {
  const selection = selectFrontHardware(front, object, parts),
    selected = selection.selected,
    operations: OperationV2[] = [],
    mountingMarks: FrontMountingMark[] = [];
  if (!selected)
    return {
      selection,
      operations,
      mountingMarks,
      sources: [] as FrontSystemDefinition["sources"],
      fastenings: [] as {
        id: string;
        partId: string;
        product: unknown;
        diameter: unknown;
        length: unknown;
      }[],
    };
  const d = selected.definition,
    markOnlyFasteners = d.product.version === 4 &&
      (selected.planning?.family === "HS" || selected.planning?.family === "HKXS"),
    ctx = context(front, object, parts),
    compiled = compileFrontSystem(d, ctx),
    owner = front.panels[0].id.slice(0, -2) + "/hardware-system",
    description = describeFrontAssembly(front, parts);
  const role = (r: string) =>
    r.startsWith("panel.")
      ? parts.find((p) => p.id === front.panels[r.endsWith("a") ? 0 : 1]?.id)
      : parts.find(
          (p) =>
            p.id ===
            description.supports.find((s) => s.edge === r.split(".")[1])
              ?.partId,
        );
  const anchor = (a: FrontSystemDefinition["geometry"][number]["anchor"]) => {
    const part = role(a.role);
    if (!part) return undefined;
    const r = a.uvn.map((e) => compiled.facts.evaluate(e));
    if (r.some((x) => x.value === undefined)) return undefined;
    const face = faceSpace(part, a.face, [r[0].value!, r[1].value!]);
    return {
      part,
      face,
      point: add(face.entry, scale(face.inward, r[2].value!)),
      trusted: r.every((x) => x.trusted),
    };
  };
  const cup=cupDefinition(d);
  if (cup) {
    const intents = front.panels.map((p) => {
      const door = parts.find((k) => k.id === p.id)!,
        inset = Math.min(
          BASIC_DOOR_POLICY.hingeEndInsetMm,
          door.height * BASIC_DOOR_POLICY.shortDoorInsetFraction,
        ),
        count = selected.hingeEstimate ?? front.definition.hingeCount;
      return {
        id: `front-system-${front.definition.id}-${p.id.split("/").at(-1)}`,
        kind: "hinge" as const,
        sectionId: "root",
        product: {
          manufacturer: cup.product.manufacturer,
          sku: cup.product.sku,
          version: cup.product.version,
        },
        doorId: p.id,
        sideId: description.supports.find((s) => s.edge === p.hand)!.partId!,
        hand: p.hand as "left" | "right",
        mounts: Array.from({ length: count }, (_, i) => ({
          key: "station-" + i,
          y: p.y + inset + ((p.height - 2 * inset) * i) / (count - 1),
        })),
      };
    });
    const authored = resolveAuthored(
      resolveCabinetV1(object),
      { hardwareSchemaVersion: 1, cabinetId: object.id, intents },
      [cup],
      parts,
    );
    // Preserve the rigid station graph when supplied; never remap its arms
    // to the front transform. The front, handles and screws share the cup pose.
    const rigidDrivers = authored.scene.motions.filter(
      (m) => m.rigidHinge && m.partIds.length > 0,
    );
    for (const driver of rigidDrivers) {
      const target = scene.motions.find((m) => m.partIds.some((id) => driver.partIds.includes(id)));
      if (!target) continue;
      target.rigidHinge = driver.rigidHinge;
      for (const link of authored.scene.motions.filter(
        (m) => m.rigidHinge && m.driverId === driver.id && m.id !== driver.id,
      )) {
        scene.motions.push({...link,driverId:target.driverId ?? target.id});
      }
    }
    // Keep the shared front driver and conceptual pivot, but use the
    // documented product limit, not the generic 90-degree preview limit.
    const opening = cup.values.get("openingAngle");
    if (opening?.trusted && opening.value !== undefined &&
        opening.value > 0 && opening.value <= 180) {
      for (const intent of intents) {
        const target = scene.motions.find((m) =>
          m.partIds.includes(intent.doorId),
        );
        if (target?.kind === "hinge") {
          target.max = opening.value;
          if(basicHingeKind(d)) {
            // Approximate safe outer-face pivot for square 18mm boards. Do not
            // change actual drilling or assert OEM zero protrusion.
            const door=parts.find(p=>p.id===intent.doorId)!;
            const edge=intent.hand==="left"?door.position[0]:door.position[0]+door.width;
            target.pivot=[edge,target.pivot[1],door.position[2]+door.thickness];
            target.conceptual=true;
          }
        }
      }
    }
    for (const item of [
      ...authored.scene.visual,
      ...authored.scene.colliders,
    ]) {
      const intent = intents.find((i) => {
        const root = `${object.id}/hardware/${i.id}`;
        return item.ownerId === root || item.ownerId.startsWith(root + "/");
      });
      if (intent) {
        const target = scene.motions.find((m) =>
          m.partIds.includes(intent.doorId),
        )?.id;
        if (item.motionId && !authored.scene.motions.some(
          (m) => m.id === item.motionId && m.rigidHinge && m.partIds.length === 0,
        )) item.motionId = target;
        if ("linkageProxy" in item && item.linkageProxy && target)
          item.linkageProxy.motionId = target;
      }
    }
    scene.plan.intents.push(...authored.scene.plan.intents);
    scene.visual.push(...authored.scene.visual);
    scene.colliders.push(
      ...authored.scene.colliders.filter(
        (c) => !parts.some((p) => p.id === c.id),
      ),
    );
    scene.contacts.push(...authored.scene.contacts);
    scene.diagnostics.push(...authored.scene.diagnostics);
    operations.push(...authored.operations);
  }
  const graph: Motion[] = [];
  for (const j of d.mechanics.joints) {
    const a = anchor(j.pivot),
      angle = compiled.facts.n(j.angle),
      part = j.panel ? role("panel." + j.panel) : undefined;
    if (!a || angle === undefined || (j.panel && !part)) continue;
    graph.push({
      id: owner + "/joint/" + j.id,
      parentId: j.parent ? owner + "/joint/" + j.parent : undefined,
      driverId: front.panels[0].id.slice(0, -2),
      kind: j.kind === "prismatic" ? "slide" : "hinge",
      axis: j.axis === "z" ? undefined : j.axis,
      pivot: a.point,
      max: selected.planning?.family === "HKXS" ? Math.min(angle,105) : angle,
      direction: j.direction,
      partIds: part ? [part.id] : [],
      approximate: true,
      ...(d.mechanics.mode !== "approximate"
        ? { conceptual: true as const }
        : {}),
    });
  }
  // Incomplete declared graphs never partially replace a working conceptual graph.
  const graphInstalled =
    !cup?.definition.rigidModel?.linkage &&
    graph.length === d.mechanics.joints.length &&
    front.panels.every((p) => graph.some((m) => m.partIds.includes(p.id))) &&
    d.mechanics.mode !== "unknown";
  if (graphInstalled) {
    const previous = scene.motions.filter((m) =>
      m.partIds.some((id) => front.panels.some((p) => p.id === id)),
    );
    for (const item of [...scene.visual, ...scene.colliders]) {
      const old = previous.find((m) => m.id === item.motionId),
        next =
          old &&
          graph.find((m) => m.partIds.some((id) => old.partIds.includes(id)));
      if (next) item.motionId = next.id;
      if ("linkageProxy" in item && item.linkageProxy) {
        const link = item.linkageProxy;
        const previousMotion = previous.find((m) => m.id === link.motionId);
        const replacement =
          previousMotion &&
          graph.find((m) =>
            m.partIds.some((id) => previousMotion.partIds.includes(id)),
          );
        if (replacement) link.motionId = replacement.id;
      }
    }
    scene.motions = scene.motions.filter((m) => !previous.includes(m));
    scene.motions.push(...graph);
    for (const p of front.panels) {
      const m = graph.find((m) => m.partIds.includes(p.id))!;
      for (const item of [...scene.visual, ...scene.colliders])
        if (item.id === p.id) item.motionId = m.id;
    }
  }
  const basicMode = compiled.facts.n("basicLiftPreview");
  const basicLift = basicMode === 1 || basicMode === 2 || basicMode === 3;
  const adaptive = (basicMode === 2 || basicMode === 3) && !exactBasicLiftLayout(front, object, parts, compiled.facts);
  const activeOperations = basicMode===3 ? selected.planning?.operations??[] : adaptive ? [] : d.operations;
  if (basicLift && !graphInstalled) {
    const first = front.panels[0];
    const main = scene.motions.find(m => m.partIds.includes(first.id));
    const angle = compiled.facts.n("previewOpeningAngle");
    if (main && angle !== undefined && angle > 0 && angle <= 180) {
      main.max = selected.planning?.family === "HKXS" ? Math.min(angle,105) : angle;
      if (front.mechanism === "up-over")
        main.trajectory = {kind: "over", rise: 0.16 * first.height + 25,
          reach: 0.12 * first.height, backtrack: 0.58 * first.height};
    }
    const lower = front.panels[1];
    if (front.mechanism === "fold-up" && lower) {
      const joint = scene.motions.find(m => m.partIds.includes(lower.id));
      const fold = compiled.facts.n("previewFoldAngle");
      if (joint && fold !== undefined && fold > 0 && fold <= 180) {
        joint.max = fold;
        joint.pivot = [joint.pivot[0], joint.pivot[1], lower.z];
      }
    }
  }
  const motionFor = (part: Part) =>
    scene.motions.find((m) => m.partIds.includes(part.id))?.id;
  if(selected.planning?.family==="HKXS") {
    const cups=activeOperations.filter(op=>/^hkxs-hinge-cup-\d+$/.test(op.id));
    for(const [index,op] of cups.entries()) {
      const a=anchor(op.anchor), diameter=compiled.facts.n(op.diameter), depth=compiled.facts.n(op.depth);
      if(!a||diameter===undefined||depth===undefined)continue;
      const frame=axisFrame(a.point,a.face.inward);
      frame.origin=add(frame.origin,add(scale(frame.x,-diameter/2),scale(frame.z,-diameter/2)));
      scene.visual.push({id:owner+"/solid/hkxs-hinge-cup-"+index,ownerId:owner,mountedPartId:a.part.id,shape:"cylinder",size:[diameter,depth,diameter],frame,motionId:motionFor(a.part),representation:"authored-proxy",authoringGeometry:{kind:"cylinder",proxy:true}});
    }
    const plates=new Map<number,typeof activeOperations>();
    for(const op of activeOperations) {
      const match=/^hkxs-hinge-plate-(\d+)-\d+$/.exec(op.id);
      if(!match)continue;
      const index=Number(match[1]),group=plates.get(index)??[];group.push(op);plates.set(index,group);
    }
    for(const [index,ops] of plates) {
      const anchors=ops.flatMap(op=>{const a=anchor(op.anchor);return a?[a]:[];});
      if(anchors.length!==2)continue;
      const center=scale(add(anchors[0].point,anchors[1].point),0.5), frame=axisFrame(center,scale(anchors[0].face.inward,-1));
      frame.origin=add(center,add(scale(frame.x,-4),add(scale(frame.y,-1),scale(frame.z,-20))));
      scene.visual.push({id:owner+"/solid/hkxs-hinge-plate-"+index,ownerId:owner,mountedPartId:anchors[0].part.id,shape:"box",size:[8,2,40],frame,representation:"authored-proxy",authoringGeometry:{kind:"box",proxy:true}});
    }
  }
  for (const g of d.geometry) {
    if(selected.planning?.family==="HKXS"&&g.id.startsWith("top-hinge-"))continue;
    // At other dimensions, adapt only the visual origin. Never rescale a
    // manufacturer's drilling or pretend a fixed sample fits a new cabinet.
    let visualAnchor = g.anchor;
    if (adaptive) {
      const part = role(g.anchor.role);
      if (!part || g.control) continue;
      const uvn = g.anchor.uvn.map(e=>compiled.facts.evaluate(e).value!) as Vec;
      const size = g.size.map(e=>compiled.facts.evaluate(e).value!) as Vec;
      const side = g.anchor.role.startsWith("support.");
      const demoWidth = compiled.facts.n("demoWidth")!;
      const demoHeight = compiled.facts.n("demoHeight")!;
      const demoGap = compiled.facts.n("demoGap")!;
      const demoDepth = compiled.facts.n("demoDepth")! - compiled.facts.n("demoThickness")! - compiled.facts.n("demoBackThickness")!;
      const ph = (demoHeight - (front.mechanism==="fold-up"?3:2)*demoGap)/(front.mechanism==="fold-up"?2:1);
      const width = demoWidth - 2*demoGap;
      const du = side ? part.width-demoDepth : uvn[0]>width/2 ? part.width-width : 0;
      const dv = side ? front.bounds.y+front.bounds.height+(front.definition.gaps?.top??front.definition.gap)-part.position[1]-demoHeight : uvn[1]>ph/2 ? part.height-ph : 0;
      const extentU = side ? size[2] : size[0], extentV = size[1];
      if (extentU > part.width || extentV > part.height || (side && extentV > front.bounds.height)) {
        scene.diagnostics.push({id:owner+"/solid/"+g.id,code:"BASIC_LIFT_VISUAL_NO_SPACE",message:"Preview solid omitted: insufficient space",severity:"unknown"});
        continue;
      }
      visualAnchor={...g.anchor,uvn:[Math.max(0,Math.min(part.width-extentU,uvn[0]+du)),Math.max(0,Math.min(part.height-extentV,uvn[1]+dv)),uvn[2]]};
    }
    // The preview bracket and arm tip follow the calculated screw axis, not the sample location.
    if(basicMode===3) {
      const match=g.id.match(/^(plate|lift-anchor)-(left|right)(?:-tip)?$/);
      if(match && !g.anchor.role.startsWith("support.")) {
        const positions=activeOperations.filter(o=>o.id.startsWith(match[2]+"-front-"));
        if(positions.length) {
          const uv=positions.map(o=>o.anchor.uvn.map(q=>compiled.facts.evaluate(q).value!));
          const size=g.size.map(q=>compiled.facts.evaluate(q).value!);
          const ys=uv.map(q=>q[1]);
          visualAnchor={...visualAnchor,uvn:[uv[0][0]-size[0]/2,(Math.min(...ys)+Math.max(...ys)-size[1])/2,visualAnchor.uvn[2]]};
        }
      }
    }
    const a = anchor(visualAnchor);
    if (!a) continue;
    if (g.motion && !graphInstalled) {
      scene.diagnostics.push({
        id: owner + "/solid/" + g.id,
        code: "MOTION_ANCHOR_UNRESOLVED",
        message: "The declared joint graph is incomplete; moving solid omitted",
        severity: "unknown",
      });
      continue;
    }
    const size = g.size.map((e) => compiled.facts.evaluate(e).value!) as Vec,
      frame = { ...identityFrame, origin: a.point },
      motionId = g.motion
        ? graph.find((m) => m.id === owner + "/joint/" + g.motion)?.id
        : motionFor(a.part),
      id = owner + "/solid/" + g.id;
    scene.visual.push({
      id,
      ownerId: owner,
      mountedPartId: a.part.id,
      shape:
        g.shape === "cylinder" || g.shape === "tube" || g.shape === "cone"
          ? "cylinder"
          : "box",
      size,
      frame,
      motionId,
      representation: "authored-proxy",
      authoringGeometry: { kind: g.shape, wall: g.wall },
    });
    if (g.control)
      scene.colliders.push({
        id,
        ownerId: owner,
        kind: "hardware",
        size,
        frame,
        motionId,
        confidence: "approximate",
      });
  }
  // Pair visual-only anchors; the existing link renderer follows the moving
  // panel. Its varying length is a preview, NOT a rigid OEM linkage.
  if (basicLift) for (const hand of ["left", "right"]) {
    const fixed = scene.visual.find(v => v.id === owner + "/solid/lift-anchor-" + hand + "-base");
    const moving = scene.visual.find(v => v.id === owner + "/solid/lift-anchor-" + hand + "-tip");
    if (!fixed || !moving || !moving.motionId || fixed.motionId) continue;
    const a = add(fixed.frame.origin, scale(fixed.size, 0.5));
    const b = add(moving.frame.origin, scale(moving.size, 0.5));
    const distance = Math.hypot(...b.map((v, i) => v - a[i]));
    if (distance < 1e-6) continue;
    scene.visual.push({
      id: owner + "/solid/lift-arm-" + hand, ownerId: owner,
      mountedPartId: moving.mountedPartId, shape: "box",
      size: [8, distance, 16], frame: { ...identityFrame, origin: a },
      representation: "authored-proxy",
      linkageProxy: {fixed: a, moving: b, motionId: moving.motionId},
    });
  }
  for (const op of activeOperations) {
    const a = anchor(op.anchor);
    if (!a) continue;
    const source = d.sources.find((s) => s.id === op.source)!,
      trusted = a.trusted;
    const facts = compiled.facts,
      technical = (ref: string) =>
        facts.resolve(ref).trusted
          ? facts.fact(ref)
          : unknown("Unverified parameter: " + ref),
      uv = op.anchor.uvn.slice(0, 2).map((e) => facts.evaluate(e).value!) as [
        number,
        number,
      ];
    const screwDiameter = op.fastener ? facts.n(op.fastener.diameter) : undefined,
      screwLength = op.fastener ? facts.n(op.fastener.length) : undefined,
      markerOnly = Boolean(
        markOnlyFasteners && op.fastener &&
          (!facts.resolve(op.diameter).trusted || !facts.resolve(op.depth).trusted),
      );
    if (markerOnly && op.fastener) {
      mountingMarks.push({
        id: owner + "/mount-mark/" + op.id,
        hardwareId: owner,
        partId: a.part.id,
        face: op.anchor.face,
        uv,
        fastenerLabel:
          screwDiameter !== undefined && screwLength !== undefined
            ? `Miejsce wkręcania · wkręt Ø${screwDiameter} × ${screwLength} mm`
            : "Miejsce wkręcania · wymiar wkrętu nieznany",
        sourceId: source.id,
      });
    }
    const operation = operationV2Schema.parse(
      deriveEntry(a.part, {
        schemaVersion: 2,
        id: owner + "/op/" + op.id,
        hardwareId: owner,
        partId: a.part.id,
        templateKey: op.id,
        kind: op.kind,
        face: op.anchor.face,
        uv: trusted
          ? known(uv, source.id, "Authored physical UV", "derived")
          : unknown("Visual-only UV"),
        entry: unknown(),
        direction: unknown(),
        diameter: technical(op.diameter),
        depth: technical(op.depth),
        through: op.through,
        length: unknown(),
        width: unknown(),
        angle: unknown(),
        axis: "u",
        tolerance: unknown(),
        constraints: { edgeMargin: unknown(), remainingMaterial: unknown() },
        fastening: op.fastener?.product
          ? known(op.fastener.product, source.id)
          : unknown(),
        authority: source.kind === "workshop" ? "workshop" : "manufacturer",
        sources: [source.id],
      }),
    );
    if (!markerOnly) operations.push(operation);
    if (op.fastener && trusted) {
      const screwDiameter = facts.n(op.fastener.diameter);
      if (screwDiameter !== undefined && screwDiameter > 0) {
        // Exact mounting point, simplified visible head only. The screw axis
        // and head profile are not documented well enough to model a shank.
        const headDiameter = 6, headHeight = 1.2;
        const headFrame = axisFrame(
          add(a.face.entry, scale(a.face.inward, -headHeight)),
          a.face.inward,
        );
        headFrame.origin = add(
          headFrame.origin,
          add(scale(headFrame.x, -headDiameter / 2), scale(headFrame.z, -headDiameter / 2)),
        );
        scene.visual.push({
          id: owner + "/fastener-head/" + op.id,
          ownerId: owner,
          mountedPartId: a.part.id,
          shape: "cylinder",
          size: [headDiameter, headHeight, headDiameter],
          frame: headFrame,
          motionId: motionFor(a.part),
          representation: "authored-proxy",
          authoringGeometry: {kind:"cylinder",proxy:true},
        });
      }
      const f = op.fastener,
        diam = facts.n(f.diameter),
        len = facts.n(f.length),
        head = facts.n(f.headDiameter),
        hh = facts.n(f.headHeight),
        stack = facts.n(f.hardwareThickness),
        refs = [
          f.diameter,
          f.length,
          f.headDiameter,
          f.headHeight,
          f.hardwareThickness,
        ],
        complete =
          refs.every((k) => facts.resolve(k).trusted) &&
          f.lengthConvention !== "unknown";
      if (
        complete &&
        diam! > 0 &&
        len! > 0 &&
        head! > 0 &&
        hh! > 0 &&
        stack !== undefined
      ) {
        const effective =
            len! - (f.lengthConvention === "including-head" ? hh! : 0),
          base = add(a.face.entry, scale(a.face.inward, -stack)),
          frame = axisFrame(base, a.face.inward),
          motionId = motionFor(a.part),
          id = owner + "/fastener/" + op.id;
        frame.origin = add(
          frame.origin,
          add(scale(frame.x, -diam! / 2), scale(frame.z, -diam! / 2)),
        );
        scene.visual.push({
          id,
          ownerId: owner,
          mountedPartId: a.part.id,
          shape: "cylinder",
          size: [diam!, effective, diam!],
          frame,
          motionId,
          representation: "authored-proxy",
        });
        scene.colliders.push({
          id,
          ownerId: owner,
          kind: "screw",
          size: [diam!, effective, diam!],
          frame,
          motionId,
          confidence: "approximate",
        });
        const headFrame = axisFrame(
          add(base, scale(a.face.inward, -hh!)),
          a.face.inward,
        );
        headFrame.origin = add(
          headFrame.origin,
          add(scale(headFrame.x, -head! / 2), scale(headFrame.z, -head! / 2)),
        );
        scene.visual.push({
          id: id + "/head",
          ownerId: owner,
          mountedPartId: a.part.id,
          shape: "cylinder",
          size: [head!, hh!, head!],
          frame: headFrame,
          motionId,
          representation: "authored-proxy",
        });
        if (effective - stack > a.part.thickness)
          scene.diagnostics.push({
            id,
            code: "FASTENER_BREAKTHROUGH",
            message: "Fastener penetrates opposite face",
            severity: "error",
          });
      }
    }
  }
  scene.productionReady = false;
  const sources = [
    ...d.sources,
    ...(cup
      ? cup.definition.sources.flatMap((s) => [
          s,
          {
            ...s,
            id: `authoring/${cup.product.manufacturer}/${cup.product.sku}/v${cup.product.version}/${s.id}`,
          },
        ])
      : []),
  ];
  const fastenings = activeOperations
    .filter((o) => o.fastener)
    .map((o) => ({
      id: owner + "/fastener/" + o.id,
      partId: role(o.anchor.role)?.id ?? "unknown",
      product: o.fastener!.product ?? null,
      diameter: compiled.facts.fact(o.fastener!.diameter),
      length: compiled.facts.fact(o.fastener!.length),
    }));
  return { selection, operations, mountingMarks, sources, fastenings };
}
