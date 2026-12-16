import { z } from "zod";
import type { ResolvedCabinet } from "../model";
import { freezeDeep } from "../model";
import { createPart, type Part } from "../../parts";
import type { Product } from "../../../hardware/schema";
import { resolveBallSlideFit, resolveUndermountSlideFit } from "../../../hardware/slide-fit";
import type { CatalogueProduct } from "../../../hardware/catalogue/schema";
import { loadCatalogue } from "../../../hardware/catalogue/library";
import { selectedHardwareCatalogueInput } from "../../../hardware/catalogue/gtv";
import type { DrawerAssembly } from "../../../domain/layout";

/** Shared wooden box module. Persisted intent lives in explicitly versioned layout4. */
export const drawerInputSchema = z.strictObject({
  key: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,39}$/),
  height: z.number().finite().min(60).max(500).default(150),
  wall: z.number().finite().min(10).max(25).default(16),
  bottom: z.number().finite().min(3).max(18).default(6),
  floorY: z.number().finite().min(0),
  frontSetback: z.number().finite().min(0).max(100).default(0),
  frontHeight: z.number().finite().min(60).max(500).default(150),
  frontGap: z.number().finite().min(0).max(20).default(3),
});

const blumTandem560fStationsByNominalLength: Readonly<Record<number, readonly number[]>> = {
  250: [19, 37, 69, 133, 197],
  270: [19, 37, 69, 133, 197],
  300: [19, 37, 69, 165, 261],
  350: [19, 37, 69, 165, 261],
  400: [19, 37, 69, 165, 229],
  450: [19, 37, 69, 165, 261],
  500: [19, 37, 69, 243, 261, 284],
  550: [19, 37, 69, 243, 261, 284],
  600: [19, 37, 69, 243, 261, 325],
};
const modernSlideProStations = [37, 69, 197, 293] as const;
const modernBoxRearPitch: Readonly<Record<number, number>> = {
  250: 96, 300: 128, 350: 128, 400: 192, 450: 224, 500: 224, 550: 224,
};

export function isBlumTandemTipOn(product: { manufacturer: string; sku: string }) {
  return product.manufacturer === "Blum" && /^560F\d{3}0T$/.test(product.sku);
}

export function isBlumTandem560f(product: { manufacturer: string; sku: string }) {
  return product.manufacturer === "Blum" && /^560F\d{3}0[BT]$/.test(product.sku);
}

export type DrawerMountingMark = {
  id: string;
  hardwareId: string;
  partId: string;
  side: "left" | "right";
  face: "A" | "B";
  uv: readonly [number, number];
  position: readonly [number, number, number];
  axis: readonly [-1, 0, 0] | readonly [1, 0, 0];
  distanceFromFrontMm: number;
  fastenerLabel: string;
  sourceId: string;
};

export type DrawerMountingPlan = {
  sourceId: string;
  stationReference: "cabinet-front-edge";
  verticalDatum: "schematic-runner-centre";
  fastener: {
    manufacturer: "MATRIX" | null;
    sku: "GP3516SBO" | null;
    kind: "chipboard-screw";
    diameterMm: 3.5 | 4;
    lengthMm: 15 | 16;
    sourceOption: "A" | "workshop";
  };
  accessories: readonly {
    manufacturer: "Blum" | "GTV";
    sku: "T51.1700.04" | null;
    label: string;
    quantity: 2;
    handedness: "left-and-right";
    included: boolean;
    sourceId: string;
  }[];
  marks: readonly DrawerMountingMark[];
  limitations: readonly string[];
};

/** Mounting plans are marking guides; only dimensions stated by the cited source are used. */
function resolveDrawerMountingPlan(
  cabinet: ResolvedCabinet,
  params: z.infer<typeof drawerInputSchema>,
  railLength: number,
  slide: Product | CatalogueProduct,
): DrawerMountingPlan | null {
  const isBlum560f = slide.manufacturer === "Blum" && /^560F\d{3}0[BT]$/.test(slide.sku),
    isBlum560fTipOn = isBlumTandemTipOn(slide),
    skuSegments = slide.sku.split("-"),
    gtvNominalLength = slide.manufacturer === "GTV" && skuSegments[0] === "PB" && skuSegments[1] === "3D0SHX18" && skuSegments[3] === "PRO"
      ? Number(skuSegments[2])
      : 0,
    isGtvModernSlidePro = gtvNominalLength > 0;
  if (!isBlum560f && !isGtvModernSlidePro) return null;

  const nominalLength = isBlum560f ? Number(slide.sku.slice(4, 7)) || railLength : gtvNominalLength,
    stations = isBlum560f
      ? blumTandem560fStationsByNominalLength[nominalLength]
      : nominalLength >= 300 && nominalLength <= 550 && nominalLength % 50 === 0
        ? modernSlideProStations
        : undefined;
  if (!stations)
    throw new Error("Brak mapy mocowania " + (isBlum560f ? "Blum TANDEM 560F" : "GTV MODERN SLIDE PRO") + " dla NL" + nominalLength + ".");
  if (isBlum560f && cabinet.effective.thickness < 16)
    throw new Error("Mocowanie Blum TANDEM 560F wkrętem 4×15 wymaga boku korpusu o grubości co najmniej 16 mm.");
  if (isGtvModernSlidePro && (cabinet.effective.thickness < 18 || cabinet.effective.thickness > 19))
    throw new Error("GTV MODERN SLIDE PRO 3D 18 wymaga boku korpusu o grubości 18–19 mm.");

  const sourceId = isBlum560f ? "blum-2027-28-catalogue-p477" : "gtv-modern-slide-pro-tech-sheet-p2",
    hardwareKey = isBlum560f ? "560f" : "gtv-modern-slide-pro",
    bodyDepth = cabinet.metrics.bodyDepth,
    frontZ = cabinet.effective.backThickness + bodyDepth,
    v = isBlum560f
      ? params.floorY + Math.min(params.height * 0.35, 40)
      : params.floorY + params.bottom + 20,
    fastenerLabel = isBlum560f
      ? "Wkręt do płyty wiórowej Ø4 × 15 mm (wariant A; SKU producenta nieprzypisany)"
      : "MATRIX GP3516SBO Ø3,5 × 16 mm (wybór warsztatowy; bez pilota)",
    marks: DrawerMountingMark[] = [];
  for (const [side, face, x, axis] of [
    ["left", "B", cabinet.effective.thickness, [-1, 0, 0]],
    ["right", "A", cabinet.effective.width - cabinet.effective.thickness, [1, 0, 0]],
  ] as const) {
    const sideRole = side === "left" ? "side-left" : "side-right",
      partId = cabinet.bindings.find((binding) => binding.role === sideRole && binding.index === 0)?.id
        ?? cabinet.id + "/" + sideRole + "/0";
    for (const station of stations) {
      marks.push({
        id: cabinet.id + "/hardware/drawer/" + params.key + "/" + hardwareKey + "/" + side + "/" + station,
        hardwareId: cabinet.id + "/hardware/drawer/" + params.key + "/" + hardwareKey,
        partId,
        side,
        face,
        uv: [bodyDepth - station, v],
        position: [x, v, frontZ - station],
        axis,
        distanceFromFrontMm: station,
        fastenerLabel,
        sourceId,
      });
    }
  }
  return freezeDeep({
    sourceId,
    stationReference: "cabinet-front-edge" as const,
    verticalDatum: "schematic-runner-centre" as const,
    fastener: isBlum560f
      ? {
          manufacturer: null,
          sku: null,
          kind: "chipboard-screw" as const,
          diameterMm: 4 as const,
          lengthMm: 15 as const,
          sourceOption: "A" as const,
        }
      : {
          manufacturer: "MATRIX" as const,
          sku: "GP3516SBO" as const,
          kind: "chipboard-screw" as const,
          diameterMm: 3.5 as const,
          lengthMm: 16 as const,
          sourceOption: "workshop" as const,
        },
    accessories: isBlum560f
      ? [{
          manufacturer: "Blum" as const,
          sku: "T51.1700.04" as const,
          label: "T51.1700.04",
          quantity: 2 as const,
          handedness: "left-and-right" as const,
          included: false,
          sourceId: isBlum560fTipOn ? "blum-2027-28-catalogue-p536" : "blum-2027-28-catalogue-p454",
        }]
      : [{
          manufacturer: "GTV" as const,
          sku: null,
          label: "sprzęgła prowadnicy L/P",
          quantity: 2 as const,
          handedness: "left-and-right" as const,
          included: true,
          sourceId: "gtv-modern-slide-pro-tech-sheet-p1",
        }],
    marks,
    limitations: isBlum560f
      ? [
          "Wzdłużne stacje dla NL pochodzą z tabeli Blum 2027/28, drukowana strona 477; użyto jednego oznaczenia na każdą stację i stronę.",
          "Pozioma baza oznaczeń jest regułą podglądu Studio; katalog nie podaje jej względem dna skrzynki ani osi pionowych otworów.",
          "Ø4×15 mm jest katalogowym wariantem A; producent i SKU wkrętu pozostają nieprzypisane, a pilot nie jest generowany.",
          "Dwie blokady T51.1700.04 są zamawiane osobno L/P; ich otwory w skrzynce nie są generowane bez pewnego datum z szablonu T65.1000.02.",
        ]
      : [
          "Stacje wzdłużne wynikają z łańcucha wymiarów GTV 37 + 32 + 128 + 96 mm. Wybór pojedynczego otworu w każdej grupie jest warsztatowy.",
          "Wysokość znacznika jest warsztatowym środkiem uproszczonej prowadnicy; karta nie wiąże go z poziomem dna skrzynki. Znaczniki nie tworzą otworów CNC.",
          "MATRIX GP3516SBO Ø3,5×16 mm to kompatybilny wybór warsztatowy dla boku 18–19 mm; karta GTV nie podaje mocowania do boku ani wymiaru tych wkrętów.",
          "Para sprzęgieł L/P i ich wkręty jest wymieniona w zestawie GTV; nie dodano osobnego SKU ani niezweryfikowanych otworów sprzęgieł.",
        ],
  });
}
export function resolveDrawer(
  cabinet: ResolvedCabinet,
  input: unknown,
  slide: Product | CatalogueProduct,
) {
  const params = drawerInputSchema.parse(input);
  if (
    params.floorY < cabinet.effective.thickness ||
    params.bottom >= params.height ||
    2 * params.wall >= cabinet.metrics.bodyDepth ||
    params.floorY + params.frontHeight >
      cabinet.effective.height - cabinet.effective.thickness
  )
    throw new Error("Skrzynka szuflady nie mieści się w świetle korpusu.");
  const intent={
    drawerWall: params.wall,
    drawerHeight: params.height,
    frontSetback: params.frontSetback,
    height: params.floorY,
  };
  const fit = (() => {
    if ("schemaVersion" in slide && slide.schemaVersion === 2 && slide.family === "slide.undermount")
      return resolveUndermountSlideFit(cabinet, slide, intent);
    if (slide.schemaVersion === 1 && slide.family === "slide.ball")
      return resolveBallSlideFit(cabinet, slide, intent);
    throw new Error("Nieobsługiwana rodzina prowadnicy do drewnianej szuflady.");
  })();
  if (fit.railLength <= 2 * params.wall) throw new Error("Za krótka skrzynka.");
  const isGtvModernSlide = slide.manufacturer === "GTV" && /^PB-3D0SHX18-\d{3}-PRO$/.test(slide.sku),
    nominalLength = "nominalLength" in fit && typeof fit.nominalLength === "number" ? fit.nominalLength : fit.railLength,
    fitIssue = isGtvModernSlide && fit.outerWidth > nominalLength
      ? `GTV MODERN SLIDE PRO: szerokość skrzynki ${fit.outerWidth} mm przekracza NL${nominalLength}.`
      : null,
    isTandem560f = isBlumTandem560f(slide),
    bottomRecess = isTandem560f || isGtvModernSlide ? 12 : 0,
    frontClearance = isBlumTandemTipOn(slide) ? 3.5 : 0,
    mounting = fitIssue ? null : resolveDrawerMountingPlan(cabinet, params, fit.railLength, slide);
  return freezeDeep({
    cabinetId: cabinet.id,
    cabinetSignature: JSON.stringify(cabinet.effective),
    key: params.key,
    params,
    product: {
      manufacturer: slide.manufacturer,
      sku: slide.sku,
      version: slide.version,
    },
    fit,
    mounting,
    fitIssue,
    bottomRecess,
    frontClearance,
    system: null,
    x: cabinet.effective.thickness + fit.clearance,
    z:
      cabinet.effective.backThickness +
      cabinet.metrics.bodyDepth -
      params.frontSetback -
      fit.railLength + frontClearance,
    construction: "box-between-sides@1" as const,
    limitations: [
      "Własna nominalna konstrukcja skrzynki, bez rowka dna i bez kwalifikacji złączy.",
      "Niepotwierdzone pionowe bazowanie i piloty prowadnicy; brak produkcyjnych wierceń.",
      ...(slide.family === "slide.undermount" ? ["Dane wymiarowe prowadnicy ukrytej są dopasowaniem skrzynki wg producenta; wiercenia okuć pozostają niekwalifikowane."] : []),
      ...(isTandem560f ? ["TANDEM 560F wymaga dwóch tylnych otworów Ø6 × 10 mm, podcięć i montażu sprzęgieł wg wzornika T65.1000.02."] : []),
      ...(frontClearance ? ["TANDEM TIP-ON: ustawiono 3,5 mm luzu za frontem. Dobierz synchronizację i sprawdź strefę aktywacji wg strony 537 katalogu Blum."] : []),
      ...(!mounting ? ["Rozstaw i wkręty mocujące prowadnicę nie są generowane, dopóki nie wynikają z mapy montażu."] : []),
      ...(mounting?.limitations ?? []),
    ],
    productionReady: false as const,
  });
}
type ModernBoxType = "A" | "B" | "C";
const modernBoxData: Readonly<Record<ModernBoxType, { sideHeight: number; minimumOpening: number; backHeight: number; minimumLength: number }>> = {
  A: { sideHeight: 83, minimumOpening: 96.5, backHeight: 84, minimumLength: 250 },
  B: { sideHeight: 146, minimumOpening: 160, backHeight: 135, minimumLength: 300 },
  C: { sideHeight: 210, minimumOpening: 224, backHeight: 199, minimumLength: 250 },
};
const modernBoxLengthSchema = z.union([250, 300, 350, 400, 450, 500, 550].map((n) => z.literal(n)));

/** Resolved GTV MODERN BOX set in the same drawer assembly and motion pipeline. */
export function resolveModernBoxDrawer(cabinet: ResolvedCabinet, definition: DrawerAssembly) {
  if (!("construction" in definition) || definition.construction !== "gtv-modern-box@1" || !definition.modernBox)
    throw new Error("Wybierz wariant i długość GTV MODERN BOX.");
  const { type, nominalLength } = z.strictObject({ type: z.enum(["A", "B", "C"]), nominalLength: modernBoxLengthSchema }).parse(definition.modernBox),
    spec = modernBoxData[type],
    innerWidth = cabinet.metrics.innerWidth,
    minimumDepth = nominalLength + 5,
    sideLength = nominalLength - 3,
    bottomWidth = innerWidth - 86,
    backWidth = innerWidth - 97,
    frontZ = cabinet.effective.backThickness + cabinet.metrics.bodyDepth;
  if (type === "B" && nominalLength < 300)
    throw new Error("GTV MODERN BOX B zaczyna się od długości NL300.");
  if (cabinet.metrics.bodyDepth < minimumDepth)
    throw new Error(`GTV MODERN BOX NL${nominalLength} wymaga głębokości korpusu co najmniej ${minimumDepth} mm.`);
  if (definition.floorY + spec.minimumOpening > cabinet.effective.height - cabinet.effective.thickness)
    throw new Error(`GTV MODERN BOX ${type} wymaga co najmniej ${spec.minimumOpening} mm wolnej wysokości.`);
  if (bottomWidth <= 0 || backWidth <= 0)
    throw new Error("Szerokość korpusu jest za mała dla formuł formatek GTV MODERN BOX.");
  const kitSku = `PB-D-KPL${nominalLength}${type}`,
    drawerZ = frontZ - sideLength,
    fitIssue = innerWidth > nominalLength
      ? `GTV MODERN BOX: światło korpusu ${innerWidth} mm przekracza NL${nominalLength}.`
      : cabinet.effective.thickness < 18
        ? "GTV MODERN BOX: warsztatowe mocowanie MATRIX 3,5 × 16 wymaga boku korpusu o grubości co najmniej 18 mm."
        : null,
    params = drawerInputSchema.parse({
      key: definition.id,
      floorY: definition.floorY,
      height: spec.sideHeight,
      wall: 16,
      bottom: 16,
      frontSetback: definition.frontSetback,
      frontHeight: definition.frontHeight,
      frontGap: cabinet.effective.gap,
    }),
    sourceId = "gtv-modern-box-2020-tech-sheet-p6-p7",
    fastenerLabel = "MATRIX GP3516SBO Ø3,5 × 16 mm (wybór warsztatowy)",
    marks: DrawerMountingMark[] = [];
  for (const [side, face, x, axis] of [
    ["left", "B", cabinet.effective.thickness, [-1, 0, 0]],
    ["right", "A", cabinet.effective.width - cabinet.effective.thickness, [1, 0, 0]],
  ] as const) {
    const sideRole = side === "left" ? "side-left" : "side-right",
      partId = cabinet.bindings.find((binding) => binding.role === sideRole && binding.index === 0)?.id
        ?? `${cabinet.id}/${sideRole}/0`;
    for (const station of [37, 37 + modernBoxRearPitch[nominalLength]]) {
      marks.push({
        id: `${cabinet.id}/hardware/drawer/${definition.id}/modern-box/${side}/${station}`,
        hardwareId: `${cabinet.id}/hardware/drawer/${definition.id}/modern-box`,
        partId,
        side,
        face,
        uv: [cabinet.metrics.bodyDepth - station, definition.floorY + spec.sideHeight / 2],
        position: [x, definition.floorY + spec.sideHeight / 2, frontZ - station],
        axis,
        distanceFromFrontMm: station,
        fastenerLabel,
        sourceId,
      });
    }
  }
  const mounting: DrawerMountingPlan = {
    sourceId,
    stationReference: "cabinet-front-edge",
    verticalDatum: "schematic-runner-centre",
    fastener: { manufacturer: "MATRIX", sku: "GP3516SBO", kind: "chipboard-screw", diameterMm: 3.5, lengthMm: 16, sourceOption: "workshop" },
    accessories: [],
    marks,
    limitations: [
      "Zestaw GTV MODERN BOX obejmuje boki i prowadnice L/P; pozycje wkrętów do korpusu nie są kompletnie zwymiarowane dla każdego NL.",
      "Obie stacje wzdłużne są oznaczone na rysunku GTV dla danego NL. Pionowy środek jest regułą podglądu; znaczniki nie tworzą otworów CNC.",
      "MATRIX GP3516SBO Ø3,5×16 mm jest wyborem warsztatowym dla boku 18 mm; dokument GTV nie przypisuje SKU ani wymiaru tych wkrętów.",
      "Dla warunku szerokości względem NL przyjmujemy konserwatywnie pełne światło LW. Szerokości formatek wynikają z formuł LW−86 i LW−97.",
      "Formatki wymagają mocowań frontu i ścianki tylnej oraz mocowania dna wg karty GTV, s. 6–7. Rysunki i znaczniki nie obejmują tej obróbki.",
    ],
  };
  return freezeDeep({
    cabinetId: cabinet.id,
    cabinetSignature: JSON.stringify(cabinet.effective),
    key: definition.id,
    params,
    product: { manufacturer: "GTV", sku: kitSku, version: 1 },
    fit: {
      clearance: 0,
      railLength: sideLength,
      railHeight: spec.sideHeight,
      outerWidth: innerWidth,
      innerWidth: bottomWidth,
      rear: 0,
      nominalLength,
      minimumDepth,
      minimumOpening: spec.minimumOpening,
    },
    mounting: fitIssue ? null : mounting,
    fitIssue,
    bottomRecess: 0,
    frontClearance: 0,
    system: {
      family: "GTV MODERN BOX" as const,
      type,
      nominalLength,
      kitSku,
      sideHeight: spec.sideHeight,
      sideLength,
      bottomWidth,
      bottomLength: nominalLength - 24,
      backWidth,
      backHeight: spec.backHeight,
    },
    x: cabinet.effective.thickness,
    z: drawerZ,
    construction: "gtv-modern-box@1" as const,
    limitations: [
      "Wymiary dna, tyłu, boków i minimalnej zabudowy pochodzą z karty GTV MODERN BOX 2020; materiał płyt wynosi 16 mm.",
      ...mounting.limitations,
      "Boki metalowe, zaczepy i profile 3D są uproszczonym symbolem; wysuw jest poglądowy i nie deklaruje skoku OEM.",
    ],
    productionReady: false as const,
  });
}
export type ResolvedModernBoxDrawer = ReturnType<typeof resolveModernBoxDrawer>;
export type ResolvedDrawer = ReturnType<typeof resolveDrawer> | ResolvedModernBoxDrawer;

/** A module of the one Cabinet generator. Never a replacement Cabinet or a separate mesh source. */
export function generateDrawerParts(
  cabinet: ResolvedCabinet,
  drawer: ResolvedDrawer,
): Part[] {
  if (drawer.cabinetId !== cabinet.id)
    throw new Error("Szuflada należy do innej szafki.");
  if (drawer.cabinetSignature !== JSON.stringify(cabinet.effective))
    throw new Error("Przelicz wymagania szuflady po zmianie szafki.");
  const params = drawer.params;
  const { wall, height, bottom, floorY } = params;
  const { outerWidth, innerWidth, railLength } = drawer.fit;
  const x = drawer.x,
    z = drawer.z;
  const base = {
    objectId: cabinet.id,
    materialId: cabinet.effective.materialId,
    grainAxis: "width" as const,
    edges: {},
  };
  const part = (
    key: string,
    geometry: Pick<
      Part,
      "width" | "height" | "thickness" | "position" | "plane"
    >,
  ) =>
    createPart({
      ...base,
      ...geometry,
      id: `${cabinet.id}/root/drawer/${drawer.key}/${key}`,
      role: `drawer-${key}`,
      name: `Szuflada ${drawer.key} — ${key}`,
    });
  if (drawer.system) {
    const faceWidth = cabinet.metrics.innerWidth - 2 * params.frontGap;
    if (faceWidth <= 0) throw new Error("Front szuflady nie mieści się w korpusie.");
    const generated = [
      part("bottom", {
        width: drawer.system.bottomWidth,
        height: drawer.system.bottomLength,
        thickness: 16,
        plane: "xz",
        position: [x + (outerWidth - drawer.system.bottomWidth) / 2, floorY, z + 16],
      }),
      part("back", {
        width: drawer.system.backWidth,
        height: drawer.system.backHeight,
        thickness: 16,
        plane: "xy",
        position: [x + (outerWidth - drawer.system.backWidth) / 2, floorY, z],
      }),
      createPart({
        id: `${cabinet.id}/root/drawer/${drawer.key}/front`,
        objectId: cabinet.id,
        role: "drawer-front",
        name: `Front szuflady ${drawer.key}`,
        width: faceWidth,
        height: params.frontHeight,
        thickness: cabinet.effective.thickness,
        plane: "xy",
        position: [cabinet.effective.thickness + params.frontGap, floorY, cabinet.effective.backThickness + cabinet.metrics.bodyDepth],
        materialId: cabinet.effective.frontMaterialId,
        grainAxis: "height",
        edges: { top: "ABS 1 mm", bottom: "ABS 1 mm", left: "ABS 1 mm", right: "ABS 1 mm" },
      }),
    ];
    const motionId = `${cabinet.id}/drawers/${drawer.key}/slide`,
      assemblyId = `${cabinet.id}/drawers/${drawer.key}`,
      graph = [{ id: motionId, kind: "slide" as const, max: railLength, pivot: [0, 0, 0] as [number, number, number], direction: 1 as const, partIds: generated.map((item) => item.id), approximate: true as const, driverId: assemblyId }];
    return generated.map((item) => ({ ...item, frontMotion: { assemblyId, motionId, graph } }));
  }
  const faceWidth = cabinet.metrics.innerWidth - 2 * params.frontGap;
  if (faceWidth <= 0) throw new Error("Front szuflady nie mieści się w korpusie.");
  const faceId = `${cabinet.id}/root/drawer/${drawer.key}/front`;
  const bottomY = floorY + drawer.bottomRecess;
  const generated = [
    part("side-left", {
      width: railLength,
      height,
      thickness: wall,
      plane: "yz",
      position: [x, floorY, z],
    }),
    part("side-right", {
      width: railLength,
      height,
      thickness: wall,
      plane: "yz",
      position: [x + outerWidth - wall, floorY, z],
    }),
    part("back", {
      width: innerWidth,
      height: height - bottom - drawer.bottomRecess,
      thickness: wall,
      plane: "xy",
      position: [x + wall, bottomY + bottom, z],
    }),
    part("box-front", {
      width: innerWidth,
      height: height - bottom - drawer.bottomRecess,
      thickness: wall,
      plane: "xy",
      position: [x + wall, bottomY + bottom, z + railLength - wall],
    }),
    part("bottom", {
      width: innerWidth,
      height: railLength,
      thickness: bottom,
      plane: "xz",
      position: [x + wall, bottomY, z],
    }),
    createPart({
      id: faceId,
      objectId: cabinet.id,
      role: "drawer-front",
      name: `Front szuflady ${drawer.key}`,
      width: faceWidth,
      height: params.frontHeight,
      thickness: cabinet.effective.thickness,
      plane: "xy",
      position: [cabinet.effective.thickness + params.frontGap, floorY, cabinet.effective.backThickness + cabinet.metrics.bodyDepth + drawer.frontClearance],
      materialId: cabinet.effective.frontMaterialId,
      grainAxis: "height",
      edges: { top: "ABS 1 mm", bottom: "ABS 1 mm", left: "ABS 1 mm", right: "ABS 1 mm" },
    }),
  ];
  const motionId = `${cabinet.id}/drawers/${drawer.key}/slide`;
  const assemblyId = `${cabinet.id}/drawers/${drawer.key}`;
  const graph = [{
    id: motionId,
    kind: "slide" as const,
    max: railLength,
    pivot: [0, 0, 0] as [number, number, number],
    direction: 1 as const,
    partIds: generated.map((item) => item.id),
    approximate: true as const,
    driverId: assemblyId,
  }];
  return generated.map((item) => ({
    ...item,
    frontMotion: { assemblyId, motionId, graph },
  }));
}

let cachedCatalogue: ReturnType<typeof loadCatalogue> | undefined;
function drawerCatalogue() {
  return (cachedCatalogue ??= loadCatalogue(selectedHardwareCatalogueInput()));
}

function supportsWoodenBoxRunner(product: CatalogueProduct) {
  return product.family === "slide.undermount" || product.family === "slide.ball";
}

function isPushToOpenRunner(product: CatalogueProduct) {
  return product.features.state === "known" && product.features.value.includes("push-to-open");
}

export function drawerSlideOptions() {
  return drawerCatalogue().data.products
    .filter(supportsWoodenBoxRunner)
    .map((p) => {
      const entry = drawerCatalogue().get(p);
      return {
        manufacturer: p.manufacturer,
        sku: p.sku,
        version: p.version,
        family: p.family,
        label: p.label,
        length: entry.index.length ?? 0,
        packageQuantity:
          p.variant.handedness.state === "known" && p.variant.handedness.value === "pair"
            ? 1
            : null,
        wallRange:
          p.family === "slide.undermount" && p.profile.wallThickness.state === "known"
            ? p.profile.wallThickness.value
            : null,
      };
    })
    .sort((a, b) => a.length - b.length || a.sku.localeCompare(b.sku));
}

/** Deterministic fit-based selection. Manual references never fall back to another SKU. */
export function resolveDrawerAssemblies(
  cabinet: ResolvedCabinet,
  definitions: readonly DrawerAssembly[],
): ResolvedDrawer[] {
  const catalogue = drawerCatalogue();
  const products = catalogue.data.products.filter(supportsWoodenBoxRunner);
  return definitions.map((definition) => {
    if ("construction" in definition && definition.construction === "gtv-modern-box@1")
      return resolveModernBoxDrawer(cabinet, definition);
    const manualRef = definition.slide.mode === "manual" ? definition.slide : undefined;
    const candidates = manualRef
      ? products.filter((p) =>
          p.manufacturer === manualRef.manufacturer &&
          p.sku === manualRef.sku &&
          p.version === manualRef.version,
        )
      : products.filter((product) => !isPushToOpenRunner(product)).slice().sort((a, b) => {
          const familyRank = (p: CatalogueProduct) => p.family === "slide.undermount" ? 0 : 1;
          const preferredBrand = (p: CatalogueProduct) => p.manufacturer === "GTV" ? 0 : 1;
          const length = (p: CatalogueProduct) => catalogue.get(p).index.length ?? 0;
          return familyRank(a) - familyRank(b) || preferredBrand(a) - preferredBrand(b) || length(b) - length(a) || a.sku.localeCompare(b.sku);
        });
    if (manualRef && candidates.length === 0)
      throw new Error(`Nie znaleziono prowadnicy ${manualRef.manufacturer}/${manualRef.sku}@${manualRef.version}.`);
    let lastError: unknown;
    let previewFallback: ResolvedDrawer | undefined;
    for (const product of candidates) {
      const entry = catalogue.get(product),
        slide = product.family === "slide.ball" ? entry.legacy : product;
      if (!slide) continue;
      try {
        const drawer = resolveDrawer(cabinet, {
          key: definition.id,
          floorY: definition.floorY,
          height: definition.height,
          wall: definition.wall,
          bottom: definition.bottom,
          frontSetback: definition.frontSetback,
          frontHeight: definition.frontHeight,
          frontGap: cabinet.effective.gap,
        }, slide);
        if (manualRef || !drawer.fitIssue) return drawer;
        previewFallback ??= drawer;
      } catch (error) {
        lastError = error;
        if (manualRef) throw error;
      }
    }
    if (previewFallback) return previewFallback;
    throw new Error(lastError instanceof Error ? lastError.message : "Brak kompatybilnej prowadnicy w wybranym katalogu.");
  });
}
