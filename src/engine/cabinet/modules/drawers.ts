import { z } from "zod";
import type { ResolvedCabinet } from "../model";
import { freezeDeep } from "../model";
import { createPart, type Part } from "../../parts";
import type { Product } from "../../../hardware/schema";
import { fitUndermountBox, resolveBallSlideFit, resolveUndermountSlideFit } from "../../../hardware/slide-fit";
import type { CatalogueProduct } from "../../../hardware/catalogue/schema";
import { loadCatalogue } from "../../../hardware/catalogue/library";
import { selectedHardwareCatalogueInput } from "../../../hardware/catalogue/gtv";
import type { DrawerAssembly, DrawerAssemblyV5 } from "../../../domain/layout";
import { resolveModernSlideSoftMove, resolveTandem560fTipOn, systemProfile } from "./system-drawers";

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
const softMoveRunners = ([450, 500] as const).map((length) => ({
  manufacturer: "GTV" as const,
  sku: "PB-2IN1-3D0SHX18-" + length + "-PRO",
  version: 1,
  label: "GTV Soft Move 2-in-1",
  length,
  family: "slide.undermount" as const,
  schemaVersion: "soft-move" as const,
  packageQuantity: 1,
  wallRange: { min: 16, max: 19 },
}));
type WoodenRunner = Product | CatalogueProduct | (typeof softMoveRunners)[number];
const modernSlideProStations = [37, 69, 197, 293] as const;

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
  verticalDatum: "schematic-runner-centre" | "opening-base";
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
  slide: WoodenRunner,
  openRear = false,
): DrawerMountingPlan | null {
  const isBlum560f = slide.manufacturer === "Blum" && /^560F\d{3}0[BT]$/.test(slide.sku),
    isBlum560fTipOn = isBlumTandemTipOn(slide),
    softMove = slide.schemaVersion === "soft-move",
    skuSegments = slide.sku.split("-"),
    gtvNominalLength = softMove
      ? slide.length
      : slide.manufacturer === "GTV" &&
          skuSegments[0] === "PB" &&
          skuSegments[1] === "3D0SHX18" &&
          skuSegments[3] === "PRO"
        ? Number(skuSegments[2])
        : 0,
    isGtvModernSlidePro = gtvNominalLength > 0;
  if (!isBlum560f && !isGtvModernSlidePro) return null;

  const nominalLength = isBlum560f ? Number(slide.sku.slice(4, 7)) || railLength : gtvNominalLength,
    stations = softMove
      ? [37, 165, 293]
      : isBlum560f
        ? blumTandem560fStationsByNominalLength[nominalLength]
        : nominalLength >= 300 && nominalLength <= 550 && nominalLength % 50 === 0
          ? modernSlideProStations
          : undefined;
  if (!stations)
    throw new Error(
      "Brak mapy mocowania " +
        (isBlum560f ? "Blum TANDEM 560F" : "GTV MODERN SLIDE PRO") +
        " dla NL" +
        nominalLength +
        ".",
    );
  if (isBlum560f && cabinet.effective.thickness < 16)
    throw new Error(
      "Mocowanie Blum TANDEM 560F wkrętem 4×15 wymaga boku korpusu o grubości co najmniej 16 mm.",
    );
  if (softMove && cabinet.effective.thickness <= 16)
    throw Error("Soft Move: dla wkrętu 16 mm wybierz grubszy bok korpusu.");
  if (
    !softMove &&
    isGtvModernSlidePro &&
    (cabinet.effective.thickness < 18 || cabinet.effective.thickness > 19)
  )
    throw new Error("GTV MODERN SLIDE PRO 3D 18 wymaga boku korpusu o grubości 18–19 mm.");

  const sourceId = softMove
      ? "gtv-soft-move-p2"
      : isBlum560f
        ? "blum-2027-28-catalogue-p477"
        : "gtv-modern-slide-pro-tech-sheet-p2",
    hardwareKey = softMove ? "gtv-soft-move" : isBlum560f ? "560f" : "gtv-modern-slide-pro",
    bodyDepth = cabinet.metrics.bodyDepth,
    frontZ = cabinet.effective.backThickness + bodyDepth,
    rowHeight = softMove ? 41 : isBlum560fTipOn ? 38 : 37,
    v = openRear
      ? params.floorY + rowHeight
      : isBlum560f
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
      partId =
        cabinet.bindings.find((binding) => binding.role === sideRole && binding.index === 0)?.id ??
        cabinet.id + "/" + sideRole + "/0";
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
    verticalDatum: openRear ? ("opening-base" as const) : ("schematic-runner-centre" as const),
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
      ? [
          {
            manufacturer: "Blum" as const,
            sku: "T51.1700.04" as const,
            label: "T51.1700.04",
            quantity: 2 as const,
            handedness: "left-and-right" as const,
            included: false,
            sourceId: isBlum560fTipOn ? "blum-2027-28-catalogue-p536" : "blum-2027-28-catalogue-p454",
          },
        ]
      : [
          {
            manufacturer: "GTV" as const,
            sku: null,
            label: "sprzęgła prowadnicy L/P",
            quantity: 2 as const,
            handedness: "left-and-right" as const,
            included: true,
            sourceId: softMove ? "gtv-soft-move-p1" : "gtv-modern-slide-pro-tech-sheet-p1",
          },
        ],
    marks,
    limitations: isBlum560f
      ? [
          "Wzdłużne stacje dla NL pochodzą z tabeli Blum 2027/28, drukowana strona 477; użyto jednego oznaczenia na każdą stację i stronę.",
          openRear
            ? "Rząd " + rowHeight + " mm względem dolnej bazy otworu."
            : "Pozioma baza oznaczeń jest regułą podglądu Studio; katalog nie podaje jej względem dna skrzynki ani osi pionowych otworów.",
          "Ø4×15 mm jest katalogowym wariantem A; producent i SKU wkrętu pozostają nieprzypisane, a pilot nie jest generowany.",
          "Dwie blokady T51.1700.04 są zamawiane osobno L/P; ich otwory w skrzynce nie są generowane bez pewnego datum z szablonu T65.1000.02.",
        ]
      : [
          softMove
            ? "GTV Soft Move, s. 2. Stacje 37, 165, 293 mm."
            : "Stacje wzdłużne wynikają z łańcucha wymiarów GTV 37 + 32 + 128 + 96 mm. Wybór pojedynczego otworu w każdej grupie jest warsztatowy.",
          openRear
            ? "Rząd " + rowHeight + " mm od dolnej bazy otworu. Znaczniki bez pilota."
            : "Wysokość znacznika jest warsztatowym środkiem uproszczonej prowadnicy; karta nie wiąże go z poziomem dna skrzynki. Znaczniki nie tworzą otworów CNC.",
          "MATRIX GP3516SBO Ø3,5×16 mm to kompatybilny wybór warsztatowy dla boku grubszego niż 16 mm; karta GTV nie podaje mocowania do boku ani wymiaru tych wkrętów.",
          "Para sprzęgieł L/P i ich wkręty jest wymieniona w zestawie GTV; nie dodano osobnego SKU ani niezweryfikowanych otworów sprzęgieł.",
        ],
  });
}
export function resolveDrawer(cabinet: ResolvedCabinet, input: unknown, slide: WoodenRunner, openRear = false) {
  const params = drawerInputSchema.parse(input);
  if (
    params.floorY < cabinet.effective.thickness ||
    params.bottom >= params.height ||
    2 * params.wall >= cabinet.metrics.bodyDepth ||
    params.floorY + params.frontHeight > cabinet.effective.height - cabinet.effective.thickness
  )
    throw new Error("Skrzynka szuflady nie mieści się w świetle korpusu.");
  const intent = {
    drawerWall: params.wall,
    drawerHeight: params.height,
    frontSetback: params.frontSetback,
    height: params.floorY,
  };
  const softMove =
    slide.schemaVersion === "soft-move"
      ? resolveModernSlideSoftMove({
          nominalLength: slide.length,
          cabinetWidth: cabinet.effective.width,
          boardThickness: cabinet.effective.thickness,
        })
      : null;
  if (softMove && params.frontSetback) throw Error("Soft Move wymaga standardowego frontu.");
  const fit = (() => {
    if (slide.schemaVersion === "soft-move")
      return fitUndermountBox(cabinet, intent, {
        nominalLength: slide.length,
        reduction: 49,
        shortening: 10,
        rear: 5,
        wall: slide.wallRange,
      });
    if ("schemaVersion" in slide && slide.schemaVersion === 2 && slide.family === "slide.undermount")
      return resolveUndermountSlideFit(cabinet, slide, intent);
    if (slide.schemaVersion === 1 && slide.family === "slide.ball")
      return resolveBallSlideFit(cabinet, slide, intent);
    throw new Error("Nieobsługiwana rodzina prowadnicy do drewnianej szuflady.");
  })();
  if (fit.railLength <= 2 * params.wall) throw new Error("Za krótka skrzynka.");
  const isGtvModernSlide = slide.manufacturer === "GTV" && /^PB-3D0SHX18-\d{3}-PRO$/.test(slide.sku),
    nominalLength =
      "nominalLength" in fit && typeof fit.nominalLength === "number" ? fit.nominalLength : fit.railLength,
    fitIssue =
      isGtvModernSlide && fit.outerWidth > nominalLength
        ? `GTV MODERN SLIDE PRO: szerokość skrzynki ${fit.outerWidth} mm przekracza NL${nominalLength}.`
        : null,
    isTandem560f = isBlumTandem560f(slide),
    bottomRecess = isTandem560f || isGtvModernSlide || softMove ? 12 : 0,
    openBase = Boolean(bottomRecess && (openRear || softMove)),
    baseHeight = softMove ? 32 : isBlumTandemTipOn(slide) ? 28.5 : 27.5,
    boxRise = openBase ? baseHeight - bottomRecess : 0,
    tipOn =
      isBlumTandemTipOn(slide) && openBase && [17, 18, 19].includes(params.wall)
        ? resolveTandem560fTipOn({
            nominalLength,
            boardThickness: params.wall,
            bodyDepth: cabinet.metrics.bodyDepth,
            innerCabinetWidth: cabinet.metrics.innerWidth,
            synchronize: cabinet.metrics.innerWidth <= 1179,
          })
        : null,
    linkage = tipOn?.bom.find((item) => item.sku === "T57.1140S" && "cutLength" in item),
    frontClearance = tipOn?.recommendedFrontGap ?? (isBlumTandemTipOn(slide) ? 3.5 : 0),
    mounting = fitIssue ? null : resolveDrawerMountingPlan(cabinet, params, fit.railLength, slide, openBase);
  if (openBase && (fit.innerWidth < (isTandem560f ? 66 : 150) || params.frontSetback))
    throw Error("Za mało miejsca na sprzęgła lub niestandardowa pozycja frontu.");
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
    bodyDepth: cabinet.metrics.bodyDepth,
    bottomRecess,
    frontClearance,
    system: null,
    softMove,
    openBase,
    boxRise,
    linkage: linkage?.cutLength !== undefined ? { sku: linkage.sku, cutLength: linkage.cutLength } : null,
    x: cabinet.effective.thickness + fit.clearance,
    z:
      cabinet.effective.backThickness +
      cabinet.metrics.bodyDepth -
      params.frontSetback -
      fit.railLength +
      frontClearance,
    construction: "box-between-sides@1" as const,
    limitations: [
      ...(softMove?.limitations ?? []),
      ...(openBase
        ? [
            "Tył pomiędzy bokami, dolna krawędź na poziomie spodu dna. Prześwit ciągły pod tyłem. Dwa otwory Ø6 × 10 mm.",
          ]
        : []),
      "Własna nominalna konstrukcja skrzynki, bez rowka dna i bez kwalifikacji złączy.",
      openBase
        ? "Punkty wkręcania bez założonej średnicy pilota."
        : "Niepotwierdzone pionowe bazowanie i piloty prowadnicy; brak produkcyjnych wierceń.",
      ...(slide.family === "slide.undermount"
        ? [
            "Dane wymiarowe prowadnicy ukrytej są dopasowaniem skrzynki wg producenta; wiercenia okuć pozostają niekwalifikowane.",
          ]
        : []),
      ...(isTandem560f && !openBase
        ? [
            "TANDEM 560F wymaga dwóch tylnych otworów Ø6 × 10 mm, podcięć i montażu sprzęgieł wg wzornika T65.1000.02.",
          ]
        : []),
      ...(frontClearance
        ? [
            linkage
              ? "Strefę aktywacji z synchronizacją sprawdź na s. 537 katalogu Blum."
              : "Bez synchronizacji. Sprawdź strefę aktywacji na s. 537 katalogu Blum.",
          ]
        : []),
      ...(!mounting
        ? ["Rozstaw i wkręty mocujące prowadnicę nie są generowane, dopóki nie wynikają z mapy montażu."]
        : []),
      ...(mounting?.limitations ?? []),
    ],
    productionReady: false as const,
  });
}
type PanelMark = {
  id: string;
  hardwareId: string;
  partId: string;
  face: "B" | "A";
  uv: readonly [number, number];
  diameterMm?: number;
  depthMm?: number;
  fastenerLabel: string;
  sourceId: string;
};

function resolveSystemDrawer(cabinet: ResolvedCabinet, definition: DrawerAssemblyV5) {
  const profile = systemProfile(cabinet, definition);
  const { family, nominalLength, sideLength, sideHeight, type, minimumOpening, calc, frontClearance } = profile;
  const [bottom, back] = calc.panels;
  const { thickness, width, gap, backThickness } = cabinet.effective;
  const { innerWidth, bodyDepth } = cabinet.metrics;
  const { floorY, frontHeight, id: key } = definition;
  const leg = family === "Blum LEGRABOX",
    gtv = family.startsWith("GTV");
  const manufacturer = gtv ? "GTV" : "Blum";
  const frontZ = backThickness + bodyDepth;
  const params = drawerInputSchema.parse({
    key,
    floorY,
    height: sideHeight,
    wall: profile.sideThickness,
    bottom: 16,
    frontHeight,
    frontGap: gap,
  });
  const baseId = `${cabinet.id}/hardware/drawer/${key}`;
  const slug = definition.construction.split("@")[0].replace(/^(gtv|blum)-/, "");
  const hardwareId = baseId + "/" + slug;
  const frontWidth = innerWidth - 2 * gap;
  const edge = profile.frontInset - gap; // Face spans the opening minus the side gaps. FA = -gap.
  if (back.width <= 24 || bottom.width < (leg ? 102 : 24) || edge <= 2 || frontWidth <= edge * 2)
    throw Error("Za mało miejsca na mocowania szuflady. Sprawdź szerokość i szczelinę.");
  const highest = Math.max(...profile.front, profile.gallery ?? 0);
  const fitIssue =
    gtv && innerWidth > nominalLength
      ? `${family}: światło korpusu ${innerWidth} mm przekracza NL${nominalLength}.`
      : thickness < (gtv ? 18 : 16)
        ? `${family}: wymagany bok o grubości co najmniej ${gtv ? 18 : 16} mm.`
        : frontHeight < highest + 6
          ? `${family}: zwiększ wysokość frontu do co najmniej ${Math.ceil(highest + 6)} mm.`
          : null;
  const panelMarks = (
    role: "back" | "front" | "bottom",
    span: number,
    inset: number,
    rows: readonly number[],
    label: string,
    diameterMm?: number,
    depthMm?: number,
  ): PanelMark[] => {
    const id = baseId + "/" + role + "-clips";
    if (fitIssue) return [];
    return rows.flatMap((v) =>
      [inset, span - inset].map((u, index) => ({
        id: id + (index ? "/right/" : "/left/") + v,
        hardwareId: id,
        partId: `${cabinet.id}/root/drawer/${key}/${role}`,
        face: role === "bottom" ? ("A" as const) : ("B" as const),
        uv: [u, v] as const,
        fastenerLabel: label,
        sourceId: profile.page,
        diameterMm,
        depthMm,
      })),
    );
  };
  const frontMarks = panelMarks(
    "front",
    frontWidth,
    edge,
    profile.front,
    gtv ? "Otwór zaczepu frontu Ø2 × 12 mm" : leg ? "Blum 609.1500 Ø3,5 × 15 mm" : "ZSF.35A2 · punkt wkręcania",
    gtv ? 2 : undefined,
    gtv ? 12 : undefined,
  );
  const galleryMarks =
    profile.gallery === null
      ? []
      : panelMarks(
          "front",
          frontWidth,
          edge,
          [profile.gallery],
          gtv ? "Reling Ø10 · sprawdź głębokość" : "Reling Ø10 × 12 mm",
          10,
          gtv ? undefined : 12,
        );
  const backMarks = panelMarks(
    "back",
    back.width,
    profile.rearInset,
    profile.back,
    "Uchwyt tyłu · punkt wkręcania",
  );
  const marks: DrawerMountingMark[] = [];
  const y = floorY + profile.railY;
  for (const [side, face, x, axis] of [
    ["left", "B", thickness, [-1, 0, 0]],
    ["right", "A", width - thickness, [1, 0, 0]],
  ] as const) {
    const role = "side-" + side;
    const partId =
      cabinet.bindings.find((b) => b.role === role && b.index === 0)?.id ?? `${cabinet.id}/${role}/0`;
    for (const station of profile.stations)
      marks.push({
        id: `${hardwareId}/${side}/${station}`,
        hardwareId,
        partId,
        side,
        face,
        axis,
        uv: [bodyDepth - station, y],
        position: [x, y, frontZ - station],
        distanceFromFrontMm: station,
        fastenerLabel: gtv ? "MATRIX GP3516SBO Ø3,5 × 16 mm · dobór warsztatowy" : "Wkręt A Ø4 × 15 mm",
        sourceId: profile.railPage,
      });
  }
  const limits = [
    "Wysokość montażu odniesiono do dolnej krawędzi strefy szuflady. Stacje prowadnic służą do oznaczania, bez pilotów.",
    ...(leg
      ? ["Dno wymaga dwóch wybrań od spodu 38 × 8 mm. Sprawdź zakończenia i mocowanie dna przed frezowaniem."]
      : []),
    ...(family === "GTV MODERN BOX" && type === "B" ? ["Rozstaw mocowań tyłu B wymaga szablonu zestawu."] : []),
    ...(gtv && profile.gallery ? ["Głębokość gniazda relingu sprawdź na elemencie zestawu."] : []),
    ...(family === "GTV MODERN BOX" && profile.push
      ? ["Luz 3,5 mm to założenie podglądu. Sprawdź aktywację na zestawie."]
      : []),
  ];
  const mounting: DrawerMountingPlan = {
    sourceId: profile.railPage,
    stationReference: "cabinet-front-edge",
    verticalDatum: "opening-base",
    fastener: gtv
      ? {
          manufacturer: "MATRIX",
          sku: "GP3516SBO",
          kind: "chipboard-screw",
          diameterMm: 3.5,
          lengthMm: 16,
          sourceOption: "workshop",
        }
      : {
          manufacturer: null,
          sku: null,
          kind: "chipboard-screw",
          diameterMm: 4,
          lengthMm: 15,
          sourceOption: "A",
        },
    accessories: [],
    marks,
    limitations: limits,
  };
  const { calc: calculation, ...system } = profile;
  const clearance = (innerWidth - bottom.width) / 2 - profile.sideThickness;
  return freezeDeep({
    cabinetId: cabinet.id,
    cabinetSignature: JSON.stringify(cabinet.effective),
    key,
    params,
    product: { manufacturer, sku: profile.productSku, version: 1 },
    fit: {
      clearance,
      railLength: sideLength,
      railHeight: sideHeight,
      outerWidth: innerWidth - 2 * clearance,
      innerWidth: bottom.width,
      rear: 0,
      nominalLength,
      minimumDepth: calculation.fit.minimumDepth,
      minimumOpening,
    },
    mounting: fitIssue ? null : mounting,
    fitIssue,
    bodyDepth,
    bottomRecess: 0,
    frontClearance,
    softMove: null,
    linkage: null,
    openBase: false,
    boxRise: 0,
    system: {
      ...system,
      slug,
      bottomWidth: bottom.width,
      bottomLength: bottom.height,
      backWidth: back.width,
      backHeight: back.height,
      frontMarks,
      galleryMarks,
      backMarks,
      minHeight: minimumOpening,
    },
    x: thickness + clearance,
    z: frontZ - sideLength + frontClearance,
    construction: definition.construction,
    limitations: limits,
    productionReady: false as const,
  });
}
export type ResolvedSystemDrawer = ReturnType<typeof resolveSystemDrawer>;
export type ResolvedDrawer = ReturnType<typeof resolveDrawer> | ResolvedSystemDrawer;

/** A module of the one Cabinet generator. Never a replacement Cabinet or a separate mesh source. */
export function generateDrawerParts(cabinet: ResolvedCabinet, drawer: ResolvedDrawer): Part[] {
  if (drawer.cabinetId !== cabinet.id) throw new Error("Szuflada należy do innej szafki.");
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
  const part = (key: string, geometry: Pick<Part, "width" | "height" | "thickness" | "position" | "plane">) =>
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
    const backOnBottom = drawer.system.family === "Blum LEGRABOX";
    const generated = [
      part("bottom", {
        width: drawer.system.bottomWidth,
        height: drawer.system.bottomLength,
        thickness: 16,
        plane: "xz",
        position: [x + (outerWidth - drawer.system.bottomWidth) / 2, floorY, z + (backOnBottom ? 0 : 16)],
      }),
      part("back", {
        width: drawer.system.backWidth,
        height: drawer.system.backHeight,
        thickness: 16,
        plane: "xy",
        position: [x + (outerWidth - drawer.system.backWidth) / 2, floorY + (backOnBottom ? 16 : 0), z],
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
        position: [
          cabinet.effective.thickness + params.frontGap,
          floorY,
          cabinet.effective.backThickness + cabinet.metrics.bodyDepth + drawer.frontClearance,
        ],
        materialId: cabinet.effective.frontMaterialId,
        grainAxis: "height",
        edges: { top: "ABS 1 mm", bottom: "ABS 1 mm", left: "ABS 1 mm", right: "ABS 1 mm" },
      }),
    ];
    const motionId = `${cabinet.id}/drawers/${drawer.key}/slide`,
      assemblyId = `${cabinet.id}/drawers/${drawer.key}`,
      graph = [
        {
          id: motionId,
          kind: "slide" as const,
          max: railLength,
          pivot: [0, 0, 0] as [number, number, number],
          direction: 1 as const,
          partIds: generated.map((item) => item.id),
          approximate: true as const,
          driverId: assemblyId,
        },
      ];
    return generated.map((item) => ({ ...item, frontMotion: { assemblyId, motionId, graph } }));
  }
  const faceWidth = cabinet.metrics.innerWidth - 2 * params.frontGap;
  if (faceWidth <= 0) throw new Error("Front szuflady nie mieści się w korpusie.");
  const faceId = `${cabinet.id}/root/drawer/${drawer.key}/front`;
  const sideY = floorY + drawer.boxRise;
  const bottomY = sideY + drawer.bottomRecess;
  const rearStep = drawer.openBase ? 0 : bottom;
  const generated = [
    part("side-left", {
      width: railLength,
      height,
      thickness: wall,
      plane: "yz",
      position: [x, sideY, z],
    }),
    part("side-right", {
      width: railLength,
      height,
      thickness: wall,
      plane: "yz",
      position: [x + outerWidth - wall, sideY, z],
    }),
    part("back", {
      width: innerWidth,
      height: height - rearStep - drawer.bottomRecess,
      thickness: wall,
      plane: "xy",
      position: [x + wall, bottomY + rearStep, z],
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
      height: railLength - (drawer.openBase ? wall : 0),
      thickness: bottom,
      plane: "xz",
      position: [x + wall, bottomY, z + (drawer.openBase ? wall : 0)],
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
      position: [
        cabinet.effective.thickness + params.frontGap,
        floorY,
        cabinet.effective.backThickness + cabinet.metrics.bodyDepth + drawer.frontClearance,
      ],
      materialId: cabinet.effective.frontMaterialId,
      grainAxis: "height",
      edges: { top: "ABS 1 mm", bottom: "ABS 1 mm", left: "ABS 1 mm", right: "ABS 1 mm" },
    }),
  ];
  const motionId = `${cabinet.id}/drawers/${drawer.key}/slide`;
  const assemblyId = `${cabinet.id}/drawers/${drawer.key}`;
  const graph = [
    {
      id: motionId,
      kind: "slide" as const,
      max: railLength,
      pivot: [0, 0, 0] as [number, number, number],
      direction: 1 as const,
      partIds: generated.map((item) => item.id),
      approximate: true as const,
      driverId: assemblyId,
    },
  ];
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
  const standard = drawerCatalogue()
    .data.products.filter(supportsWoodenBoxRunner)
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
          p.variant.handedness.state === "known" && p.variant.handedness.value === "pair" ? 1 : null,
        wallRange:
          p.family === "slide.undermount" && p.profile.wallThickness.state === "known"
            ? p.profile.wallThickness.value
            : null,
      };
    });
  return [...standard, ...softMoveRunners].sort((a, b) => a.length - b.length || a.sku.localeCompare(b.sku));
}

export function drawerOpening(drawer: ResolvedDrawer) {
  return (
    drawer.system?.minimumOpening ??
    drawer.params.height + drawer.boxRise + (isBlumTandem560f(drawer.product) ? 7 : drawer.openBase ? 10 : 0)
  );
}

/** Deterministic fit-based selection. Manual references never fall back to another SKU. */
export function resolveDrawerAssemblies(
  cabinet: ResolvedCabinet,
  definitions: readonly DrawerAssembly[],
): ResolvedDrawer[] {
  const catalogue = drawerCatalogue();
  const products = catalogue.data.products.filter(supportsWoodenBoxRunner);
  const drawers = definitions.map((definition) => {
    if ("construction" in definition && definition.construction !== "wooden-box@1")
      return resolveSystemDrawer(cabinet, definition);
    const manualRef = definition.slide.mode === "manual" ? definition.slide : undefined;
    const push = "pushToOpen" in definition && definition.pushToOpen === true;
    const soft = "runnerFamily" in definition && definition.runnerFamily === "gtv-soft-move@1";
    const candidates = manualRef
      ? [...products, ...softMoveRunners].filter(
          (p) =>
            p.manufacturer === manualRef.manufacturer &&
            p.sku === manualRef.sku &&
            p.version === manualRef.version,
        )
      : soft ? softMoveRunners.slice().sort((a,b) => b.length - a.length)
      : products
          .filter((product) => push ? isBlumTandemTipOn(product) : !isPushToOpenRunner(product))
          .slice()
          .sort((a, b) => {
            const familyRank = (p: CatalogueProduct) => (p.family === "slide.undermount" ? 0 : 1);
            const preferredBrand = (p: CatalogueProduct) => (p.manufacturer === "GTV" ? 0 : 1);
            const length = (p: CatalogueProduct) => catalogue.get(p).index.length ?? 0;
            return (
              familyRank(a) - familyRank(b) ||
              preferredBrand(a) - preferredBrand(b) ||
              length(b) - length(a) ||
              a.sku.localeCompare(b.sku)
            );
          });
    if (manualRef && candidates.length === 0)
      throw new Error(
        `Nie znaleziono prowadnicy ${manualRef.manufacturer}/${manualRef.sku}@${manualRef.version}.`,
      );
    let lastError: unknown;
    let previewFallback: ResolvedDrawer | undefined;
    for (const product of candidates) {
      const slide = product.family === "slide.ball" ? catalogue.get(product).legacy : product;
      if (!slide) continue;
      try {
        const drawer = resolveDrawer(
          cabinet,
          {
            key: definition.id,
            floorY: definition.floorY,
            height: definition.height,
            wall: definition.wall,
            bottom: definition.bottom,
            frontSetback: definition.frontSetback,
            frontHeight: definition.frontHeight,
            frontGap: cabinet.effective.gap,
          },
          slide,
          "woodenProfile" in definition && definition.woodenProfile === "open-rear@1",
        );
        if (manualRef || !drawer.fitIssue) return drawer;
        previewFallback ??= drawer;
      } catch (error) {
        lastError = error;
        if (manualRef) throw error;
      }
    }
    if (previewFallback) return previewFallback;
    if (push) throw new Error("Brak pasującej prowadnicy na nacisk. Sprawdź głębokość i grubość boku skrzynki.");
    throw new Error(
      lastError instanceof Error ? lastError.message : "Brak kompatybilnej prowadnicy w wybranym katalogu.",
    );
  });

  const ordered = drawers.slice().sort((a, b) => a.params.floorY - b.params.floorY);
  for (const [i, drawer] of ordered.entries()) {
    const next = ordered[i + 1];
    const required = drawerOpening(drawer);
    const space =
      (next?.params.floorY ?? cabinet.effective.height - cabinet.effective.thickness) - drawer.params.floorY;
    if (required <= space + 1e-6) continue;
    const message = `Kolizja szuflady ${drawer.key} z ${next ? "szufladą " + next.key : "wieńcem"}. Brakuje ${Math.ceil(required - space)} mm wysokości.`;
    // Old wooden boxes could leave too little air above a side without a board intersection.
    // Keep those projects editable while withholding the unsafe cut list and mounting plan.
    const index = drawers.indexOf(drawer),
      definition = definitions[index];
    if (drawer.system || ("woodenProfile" in definition && definition.woodenProfile)) throw Error(message);
    drawers[index] = freezeDeep({ ...drawer, fitIssue: message, mounting: null });
  }
  return drawers;
}
