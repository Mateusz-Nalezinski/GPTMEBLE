import { gtvLibrary, sourceCatalog } from "../gtv";
import { known as k, unknown as u } from "../schema";
import { migrateProductV1 } from "./adapters";
import { fasteningProfileDetails, type CatalogueProduct } from "./schema";
type Base = Omit<CatalogueProduct, "profile" | "family">;
type Authored = Base & {
  family: CatalogueProduct["family"];
  profile: Record<string, unknown>;
};
const sources = new Map(gtvLibrary.sources.map((s) => [s.id, { ...s }]));
function page(n: number) {
  const id = `catalog-${n}`;
  if (!sources.has(id))
    sources.set(id, {
      ...sourceCatalog,
      id,
      title: `GTV 2025 — druk ${n}`,
      pdfPage: n + 2,
      printedPage: n,
    });
  return id;
}
function external(id: string, title: string, url: string, sha256?: string) {
  sources.set(id, {
    id,
    title,
    url,
    kind: "technical-sheet",
    pdfPage: 1,
    checkedAt: "2026-12-05",
    ...(sha256 ? { sha256 } : {}),
  });
  return id;
}
const dowelSource = external(
  "dowel-card",
  "GTV KOL-DREW — karta 14.11.2024",
  "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/KOL-DREW.pdf",
  "5d08b72729e4b1ed5422a1988453799f45e7a782163822103ab26cb5c5019160",
);
external(
  "cam-card",
  "GTV WK-CAM / WK-DOW — karta produktu, druk154",
  "https://assets.gtv.com.pl/assets/attachments/karta_produktowa/Karta_produktowa_PL-EN-RU__2021_156.pdf",
  "ef07f2728ee0a6e1d6f701156f7283e86fafb8e7c3f87def05564046fbd20d5e",
);
const underSource = external(
  "under-card",
  "GTV Modern Slide PRO — karta planowania",
  "https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/PB-3D0SHX18PRO_H_karta%20techniczna_PL_EN_RU.pdf",
  "1183574137c8b3cccaa28a9724b0d98f35bd72ce3e2dcc004a9ce220edb545ff",
);
sources.set("under-planning", {
  ...sources.get(underSource)!,
  id: "under-planning",
  pdfPage: 2,
  printedPage: 3,
});
function web(id: string, sku: string) {
  sources.set(id, {
    id,
    title: `GTV ${sku} — strona produktu`,
    kind: "product-page",
    url: `https://gtv.com.pl/produkt/${sku}/`,
    checkedAt: "2026-12-05",
  });
  return id;
}
const blankProfiles: Record<
  CatalogueProduct["family"],
  Record<string, unknown>
> = {
  "hinge.cup": {
    cupDiameter: u(),
    cupDepth: u(),
    cupPitch: u(),
    cupScrewOffset: u(),
    plateHeight: u(),
    plateSetback: u(),
    platePitch: u(),
    overlayTable: u(),
    maxAngle: u(),
    linkage: u(),
  },
  "slide.ball": {
    segments: u(),
    sideClearance: u(),
    clearanceTolerance: u(),
    extensionLoss: u(),
    rearClearance: u(),
    maxWidthToLength: u(),
    fixedHoleOffsets: u(),
    movingHoleOffsets: u(),
  },
  "handle.bar": { pitch: u(), holeDiameter: u(), threadEngagement: u() },
  "fastener.screw": {
    diameter: u(),
    length: u(),
    headDiameter: u(),
    headHeight: u(),
    thread: u(),
    pilotDiameter: u(),
    pilotDepth: u(),
    countersinkAngle: u(),
  },
  "fastener.confirmat": {
    diameter: u(),
    length: u(),
    headDiameter: u(),
    headHeight: u(),
    thread: u(),
    pilotDiameter: u(),
    pilotDepth: u(),
    countersinkAngle: u(),
  },
  "hinge.plate": {
    height: u(),
    pattern: u(),
    hardwareHoleDiameter: u(),
    pilotDiameter: u(),
    pilotDepth: u(),
    compatibleHinges: u(),
  },
  "slide.undermount": {
    nominalLength: u(),
    insideWidthReduction: u(),
    drawerLengthReduction: u(),
    extensionLoss: u(),
    rearClearance: u(),
    wallThickness: u(),
    fixedOffsets: u(),
    verticalHoleDatum: u(),
    pilotDiameter: u(),
    pilotDepth: u(),
    rearPinDiameter: u(),
    rearPinDepth: u(),
    rearPinOffset: u(),
    rearNotch: u(),
    lockRequirements: u(),
  },
  knob: {
    diameter: u(),
    height: u(),
    holeDiameter: u(),
    threadEngagement: u(),
    thread: u(),
  },
  "joint.dowel": {
    diameter: u(),
    length: u(),
    boreDiameter: u(),
    boreDepthA: u(),
    boreDepthB: u(),
    fit: u(),
  },
  "joint.cam": {
    diameter: u(),
    height: u(),
    boreDiameter: u(),
    boreDepth: u(),
    axisDepth: u(),
    edgeSetback: u(),
    boltBoreDiameter: u(),
    compatibleBolts: u(),
  },
  "joint.cam-bolt": {
    diameter: u(),
    drawingThreadDiameter: u(),
    collarDiameter: u(),
    length: u(),
    threadLength: u(),
    headDiameter: u(),
    pilotDiameter: u(),
    pilotDepth: u(),
    thread: u(),
  },
  "support.shelf": {
    style: "pin",
    pinDiameter: u(),
    insertion: u(),
    contactHeight: u(),
    boreDiameter: u(),
    boreDepth: u(),
    body: { length: u(), width: u(), height: u() },
    pattern: u(),
  },
  "leg.adjustable": {
    heightRange: u(),
    plateSize: u(),
    legDiameter: u(),
    pattern: u(),
    hardwareHoleDiameter: u(),
    pilotDiameter: u(),
    pilotDepth: u(),
  },
  hanger: {
    body: { length: u(), width: u(), height: u() },
    pattern: u(),
    hardwareHoleDiameter: u(),
    pilotDiameter: u(),
    pilotDepth: u(),
    wallRail: u(),
    wallFixing: u(),
  },
  push: {
    bodyLength: u(),
    bodyDiameter: u(),
    stroke: u(),
    frontGap: u(),
    boreDiameter: u(),
    boreDepth: u(),
    pattern: u(),
    pilotDiameter: u(),
    pilotDepth: u(),
    counterpart: u(),
    compatibleHinges: u(),
  },
};
const dims = (s: string, length?: number, width?: number, height?: number) => ({
  length: length === undefined ? u() : k(length, s),
  width: width === undefined ? u() : k(width, s),
  height: height === undefined ? u() : k(height, s),
});
const requirements = (
  role: string,
  s: string,
  quantity?: number,
  kind: CatalogueProduct["fastenings"][number]["kind"] = "wood-screw",
): CatalogueProduct["fastenings"][number] => ({
  role,
  kind,
  quantity:
    quantity === undefined
      ? u("Liczba wymaga potwierdzenia.", [s])
      : k(quantity, s),
  diameter: u(),
  length: u(),
  thread: u(),
  headDiameter: u(),
  product: u(),
  included: u(),
  headType: u(),
  hardwareThickness: u(),
  seatingDepth: u(),
  minimumAnchorage: u(),
  pilotDiameter: u(),
  pilotDepth: u(),
  targetMaterial: u(),
  authority: "manufacturer",
});
const products: Array<CatalogueProduct | Authored> =
  gtvLibrary.products.map(migrateProductV1);
function make(
  sku: string,
  label: string,
  family: CatalogueProduct["family"],
  source: string,
  mode: Base["mounting"]["mode"],
  profile: Record<string, unknown> = {},
): Authored {
  const p: Authored = {
    schemaVersion: 2,
    units: "mm",
    manufacturer: "GTV",
    sku,
    version: 1,
    generatorVersion: 1,
    family,
    label,
    variant: {
      finish: u(
        "Wariant wykończenia nieprzepisany automatycznie z końcówki SKU.",
        [source],
      ),
      handedness: u(),
    },
    dimensions: {
      nominal: dims(source),
      drawing: dims(source),
      measured: dims(source),
    },
    frame: "RH-mm:X-width,Y-up,Z-front;origin-mount",
    boardThicknessScope: "unknown",
    boardThickness: u(),
    minimumGap: u(),
    load: u(),
    features: u(),
    mounting: {
      boardRole: "unknown",
      mode,
      minimumEdgeDistance: u(),
      minimumRemaining: u(),
      seatingDepth: u(),
      clearanceTolerance: u(),
      adjustment: u(),
    },
    fastenings: [],
    notes: [],
    conflicts: [],
    profile: {
      ...structuredClone(blankProfiles[family]),
      ...(family.startsWith("fastener.")
        ? Object.fromEntries(
            Object.keys(fasteningProfileDetails).map((k) => [k, u()]),
          )
        : {}),
      ...profile,
    },
  };
  products.push(p);
  return p;
}
// Batch 1: complete documented envelopes and pitch, one finish per actual dimension/SKU row.
for (const [sku, pitch, length, width, height, n] of [
  ["UZ-G1-160-05", 160, 174, 22, 26, 482],
  ["UZ-G1-192-05", 192, 206, 22, 26, 482],
  ["UZ-G1-256-05", 256, 270, 22, 26, 482],
  ["UZ-G1-416-05", 416, 430, 22, 26, 482],
  ["UA-00-347128", 128, 136, 25, 30, 483],
  ["UA-00-347160", 160, 168, 25, 30, 483],
  ["UA-00-347192", 192, 200, 25, 30, 483],
  ["UZ-GENUA128-05", 128, 148, 19, 25, 483],
  ["UZ-GENUA160-05", 160, 180, 19, 25, 483],
  ["UZ-01-096-05", 96, 121, 10.5, 22, 484],
  ["UZ-01-128-05", 128, 158, 10.5, 22, 484],
  ["UZ-05-096-05", 96, 132, 14, 25, 484],
  ["UZ-05-128-05", 128, 164, 14, 25, 484],
  ["UZ-06-128-05", 128, 164, 9, 26, 484],
  ["UZ-07-096-05", 96, 111, 9.5, 25, 485],
  ["UZ-Z10096-05", 96, 138, 23, 23, 485],
  ["UZ-Z10128-05", 128, 179, 23, 23, 485],
  ["UZ-13-096-05", 96, 140, 12, 22.5, 485],
  ["RS-156096-05", 96, 156, 12, 31, 486],
  ["RS-188128-05", 128, 188, 12, 31, 486],
  ["RS-220160-05", 160, 220, 12, 31, 486],
  ["RS-272192-05", 192, 272, 12, 31, 486],
  ["RS-304224-05", 224, 304, 12, 31, 486],
  ["RS-400320-05", 320, 400, 12, 31, 486],
] as const) {
  const s = page(n),
    p = make(
      sku,
      sku.startsWith("RS-") ? "Reling RS" : sku,
      "handle.bar",
      s,
      "face",
      { pitch: k(pitch, s) },
    );
  p.dimensions.drawing = dims(s, length, width, height);
  p.dimensions.nominal = dims(s, length, width, height);
  p.mounting.boardRole = "front";
  p.fastenings = [requirements("handle", s, 2, "machine-screw")];
}
for (const [sku, diameter, height, n] of [
  ["GZ-CRPB20-01", 20, 26, 505],
  ["GZ-CRPB25-01", 25, 28, 505],
  ["GZ-CRPB30-01", 30, 30, 505],
  ["GZ-CRPB40-01", 40, 38, 505],
  ["GZ-ZH-011-01", 23.5, 19.5, 486],
] as const) {
  const s = page(n),
    p = make(sku, sku, "knob", s, "face", {
      diameter: k(diameter, s),
      height: k(height, s),
    });
  p.dimensions.drawing = dims(s, diameter, diameter, height);
  p.mounting.boardRole = "front";
  p.fastenings = [requirements("knob", s, 1, "machine-screw")];
}
// Batch 2: only SKU rows actually listed; no inferred -650/-750 products.
for (const length of [250, 300, 350, 400, 500, 550, 600, 700]) {
  const s = page(145),
    p = make(
      `PK-0-H45-${length}`,
      `PRESTIGE H45 L${length}`,
      "slide.ball",
      s,
      "side",
      {
        segments: k(3, "slides-folder"),
        sideClearance: k(
          12.7,
          s,
          "Nominalna rezerwa, tolerancja unknown.",
          "derived",
        ),
        extensionLoss: k(
          0,
          s,
          "Nominalne przybliżenie pełnego wysuwu; dokładny skok unknown.",
          "approximate",
        ),
        maxWidthToLength: k(true, s),
      },
    );
  p.dimensions.nominal = dims(s, length, undefined, 45);
  p.dimensions.drawing = dims(s, length, 12.7, 44.5);
  p.features = k(["full-extension", "paired"], s);
  p.mounting.boardRole = "carcass";
  p.load = k(
    { kg: 35, basis: u(), conditions: u("Brak pełnych warunków certyfikatu.") },
    s,
  );
  p.fastenings = [requirements("cabinet-and-drawer", s)];
  p.notes.push("Wzory otworów innych długości nie zostały skopiowane z L450.");
}
for (const length of [300, 350, 400, 450, 500, 550]) {
  const s = underSource,
    p = make(
      `PB-3D0SHX18-${length}-PRO`,
      `MODERN SLIDE PRO L${length}`,
      "slide.undermount",
      s,
      "under",
      {
        nominalLength: k(length, s),
        insideWidthReduction: k(
          49,
          "under-planning",
          "SKW pomiędzy wewnętrznymi powierzchniami boków szuflady, nie szerokość zewnętrzna.",
        ),
        drawerLengthReduction: k(10, "under-planning"),
        extensionLoss: k(30, s),
        rearClearance: k(
          10,
          "under-planning",
          "Minimum głębokości korpusu NL+10 dla szuflady standardowej.",
        ),
        wallThickness: k({ min: 16, max: 19 }, "under-page"),
        rearPinDiameter: k(6, "under-planning"),
        rearPinDepth: k(10, "under-planning"),
        rearPinOffset: u(
          "Baza odniesienia do rzeczywistych płyt szuflady musi być potwierdzona.",
          ["under-planning"],
        ),
        rearNotch: u(
          "Rysunek podaje minima33/75; brak płyt szuflady w cabinet.",
          ["under-planning"],
        ),
        lockRequirements: k(
          "Para sprzęgieł L/P w komplecie; mocowanie do rzeczywistej skrzynki.",
          "under-page",
        ),
      },
    );
  p.dimensions.nominal = dims(s, length);
  p.features = k(
    ["soft-close", "full-extension", "3d-adjustment", "paired"],
    s,
  );
  p.mounting.boardRole = "drawer-wall";
  p.boardThickness = k({ min: 16, max: 19 }, "under-page");
  p.load = u("Sprzeczność: karta35 kg, bieżąca strona30 kg.", [
    s,
    "under-page",
  ]);
  p.mounting.adjustment = u("Sprzeczny zakres głębokości:0–5 /0–2,5.", [
    s,
    "under-page",
  ]);
  p.conflicts = [
    {
      field: "load",
      reason: "Karta techniczna35 kg; bieżąca strona SKU30 kg.",
      sources: [s, "under-page"],
    },
    {
      field: "mounting.adjustment",
      reason: "Karta:0–5 mm w głębokości; strona:0–2,5 mm.",
      sources: [s, "under-page"],
    },
  ];
  p.fastenings = [requirements("cabinet", s), requirements("locks", s)];
  p.notes.push(
    "Wiercenia skrzynki pozostają wymaganiami do nieistniejących jeszcze płyt, bez tworzenia fikcyjnej szuflady.",
  );
}
web("under-page", "PB-3D0SHX18-450-PRO");
// Batch 3: real wooden dowels from the official dated card, not cam bolts named DOW.
for (const [sku, diameter, length] of [
  ["KOL-DREW-6X20", 6, 20],
  ["KOL-DREW-KG15-8X30", 8, 30],
  ["KOL-DREW-KG15-8X35", 8, 35],
  ["KOL-DREW-KG-8X40", 8, 40],
  ["KOL-DREW-8X50", 8, 50],
] as const) {
  const p = make(
    sku,
    `Kołek drewniany ${diameter}×${length}`,
    "joint.dowel",
    dowelSource,
    "joint",
    { diameter: k(diameter, dowelSource), length: k(length, dowelSource) },
  );
  p.dimensions.nominal = dims(dowelSource, length, diameter, diameter);
  p.features = k(["wood"], dowelSource);
  p.mounting.boardRole = "joined";
  p.notes.push(
    "Średnica nominalna kołka nie jest potwierdzeniem tolerancji, średnicy ani głębokości otworu.",
  );
}
// Batch 4: nominal fixings are not automatically approved as the required mounting screws.
for (const [sku, diameter, length] of [
  ["WK-D0320-001", 3, 20],
  ["WK-D0325-001", 3, 25],
  ["WK-D0330-001", 3, 30],
  ["WK-D0425-001", 4, 25],
] as const) {
  const s = page(270),
    p = make(sku, `Wkręt ${diameter}×${length}`, "fastener.screw", s, "joint", {
      diameter: k(diameter, s),
      length: k(length, s),
    });
  p.dimensions.nominal = dims(s, length, diameter);
  p.features = k(["wood"], s);
  p.notes.push(
    "Na indywidualne zamówienie; brak potwierdzonego pilota, łba i zakotwienia.",
  );
}
{
  const s = page(272),
    p = make(
      "WK-CF6450-01",
      "Konfirmat6,4×50",
      "fastener.confirmat",
      s,
      "joint",
      { diameter: k(6.4, s), length: k(50, s), headDiameter: k(9.5, s) },
    );
  p.dimensions.nominal = dims(s, 50, 6.4);
  p.mounting.boardRole = "joined";
}
const boltRefs = [
  "WK-DOW63X45B-D",
  "WK-DOW63X39-D",
  "WK-DOW63X35B-D",
  "WK-DOW63X31G-D",
].map((sku) => ({ manufacturer: "GTV", sku, version: 1 }));
web("cam-page", "WK-CAM-15-12-D");
for (const [sku, diameter, nominalHeight, drawingHeight, axisDepth, boardT] of [
  ["WK-CAM-12-10", 12, 10, 10, 6, 12],
  ["WK-CAM-15-12-D", 15, 12, 11.5, 7.5, 16],
  ["WK-CAM-15-13-D", 15, 13, 13, 9, 18],
] as const) {
  const s = page(270),
    p = make(
      sku,
      `Mimośród Ø${diameter}×${nominalHeight}`,
      "joint.cam",
      s,
      "joint",
      {
        diameter: k(
          diameter,
          s,
          "Wymiar nominalny elementu, nie tolerancja otworu.",
        ),
        height: k(drawingHeight, s),
        axisDepth: k(
          axisDepth,
          s,
          "Oś w samym mimośrodzie względem jego górnej krawędzi. Osadzenie w płycie unknown.",
        ),
        compatibleBolts:
          sku === "WK-CAM-15-12-D"
            ? k(boltRefs, "cam-page")
            : u("Nie przenosimy zgodności innego mimośrodu."),
      },
    );
  p.dimensions.nominal = dims(s, diameter, diameter, nominalHeight);
  p.dimensions.drawing = dims(s, undefined, undefined, drawingHeight);
  p.boardThickness = k(
    { min: boardT, max: boardT },
    s,
    "Przeznaczenie pokazane ikoną grubości płyty w katalogu.",
  );
  p.mounting.boardRole = "joined";
  p.fastenings = [requirements("cam-bolt", s, 1, "unknown")];
  p.notes.push(
    "Średnica nominalna i wysokość elementu nie są zatwierdzonymi wymiarami wiercenia.",
  );
}
for (const [sku, length] of [
  ["WK-DOW63X45B-D", 45],
  ["WK-DOW63X39-D", 39],
  ["WK-DOW63X35B-D", 35],
  ["WK-DOW63X31G-D", 31],
] as const) {
  const s = page(271),
    p = make(
      sku,
      `Trzpień mimośrodu6,3×${length}`,
      "joint.cam-bolt",
      s,
      "joint",
      {
        diameter: k(6.3, s, "Nominał z tabeli SKU; nie średnica pilota."),
        drawingThreadDiameter: k(6.2, s, "Rysunek opisuje gwint M6,2."),
        collarDiameter: k(7.5, s),
        length: k(length, s),
        threadLength: k(11, s),
      },
    );
  p.dimensions.nominal = dims(s, length, 6.3);
  p.notes.push(
    "Kołnierz Ø7,5 nie jest potwierdzeniem średnicy łba; nie wyprowadzamy zakotwienia ze zdjęcia.",
  );
}
// Batch 5: pins/supports and adjustment legs. Hardware apertures are NOT timber pilot bores.
for (const [sku, pin, insertion, length, width, height, n] of [
  ["PP-GL-DR5-01", 5, 7.2, 20.7, 11.3, 19.5, 255],
  ["PP-SPL001-01", 5, 8, 18, 10, 16, 255],
  ["MR-TDL011-01", 5, 7.7, 16, 7.5, 7.5, 256],
  ["MR-ZSL011-01", 5, 7.7, 16, undefined, undefined, 256],
] as const) {
  const s = page(n),
    p = make(sku, sku, "support.shelf", s, "pin", {
      pinDiameter: k(pin, s),
      insertion: k(
        insertion,
        s,
        "Długość wystającego trzpienia, nie głębokość otworu.",
      ),
      contactHeight: u(
        "Niepotwierdzona baza osi otworu względem płaszczyzny podparcia półki.",
      ),
      body: dims(s, length, width, height),
    });
  p.dimensions.drawing = dims(s, length, width, height);
  p.mounting.boardRole = "shelf";
  p.notes.push(
    "Otwór pod trzpień i wymagany luz są niepotwierdzone; pozycje rzędów są intencją rozmieszczenia, nie zaleceniem GTV.",
  );
  if (sku === "PP-GL-DR5-01")
    p.dimensions.drawing.length = k(
      20.7,
      s,
      "Suma odcinków7,2+13,5 z rysunku.",
      "derived",
    );
  if (sku === "PP-SPL001-01")
    p.dimensions.drawing.length = k(
      18,
      s,
      "Suma odcinków10+8 z rysunku.",
      "derived",
    );
  if (sku === "PP-GL-DR5-01")
    p.dimensions.drawing.height = k(
      19.5,
      s,
      "Suma odcinków13,5+6 z rysunku.",
      "derived",
    );
  p.profile.body = p.dimensions.drawing;
}
{
  const s = page(256),
    p = make(
      "PP-SMART-000",
      "SMART — wspornik półki",
      "support.shelf",
      s,
      "bracket",
      { style: "bracket", body: dims(s, 112, 19, 76) },
    );
  p.dimensions.drawing = dims(s, 112, 19, 76);
  p.mounting.boardRole = "shelf";
  p.fastenings = [requirements("support", s)];
  p.notes.push(
    "Szczeliny metalowej płytki6,5×14,5 nie określają pilotów w płycie.",
  );
}
for (const [sku, min, max, n] of [
  ["NM-MLA-50-75", 50, 75, 573],
  ["NM-MLA-65-85", 65, 85, 573],
  ["NM-MLA-85-125", 85, 125, 574],
  ["NM-MLA-95-145", 95, 145, 574],
  ["NM-MLA-125-195", 125, 195, 575],
] as const) {
  const s = page(n),
    p = make(sku, `MLA ${min}–${max}`, "leg.adjustable", s, "bottom", {
      heightRange: k({ min, max }, s),
      legDiameter: k(80, s),
      hardwareHoleDiameter: k(
        5,
        s,
        "Cztery otwory w płytce nogi, nie średnica pilota w drewnie.",
      ),
    });
  p.dimensions.nominal = dims(s, 92, 80, min);
  p.dimensions.drawing = dims(s, 92, 80, undefined);
  p.features = k(["adjustable"], s);
  p.mounting.boardRole = "carcass";
  p.load = k(
    {
      kg: 450,
      basis: u(),
      conditions: u("Brak pełnych warunków obciążenia i mocowania."),
    },
    s,
  );
  p.fastenings = [requirements("leg", s, 4)];
  p.notes.push(
    "80×92 to gabaryt płytki, nie rozstaw osi czterech otworów. Współrzędne otworów unknown.",
  );
  if (sku === "NM-MLA-85-125") {
    web("mla85-page", sku);
    p.conflicts.push({
      field: "profile.heightRange",
      reason:
        "Katalog i tabela strony85–125 (40 mm), opis strony podaje regulację55 mm.",
      sources: [s, "mla85-page"],
    });
  }
}
for (const [sku, l, w, h, n] of [
  ["ZK-ZAW-R0-10", 57.2, 17.4, 37.5, 266],
  ["ZK-R1-KPL-10", 60, 30, 44, 266],
  ["ZK-FORZA-ZAW-KPL", 55, 22, 47, 267],
] as const) {
  const s = page(n),
    p = make(sku, sku, "hanger", s, "wall", { body: dims(s, l, w, h) });
  p.dimensions.drawing = dims(s, l, w, h);
  p.mounting.boardRole = "carcass";
  p.fastenings = [requirements("carcass", s), requirements("wall", s)];
  p.notes.push(
    "Ściana, szyna i mocowania do podłoża wymagają osobnego sprawdzenia; deklaracja pary nie certyfikuje szafki.",
  );
  if (sku === "ZK-ZAW-R0-10") {
    p.profile.pattern = k(
      [
        [6.2, 9.5],
        [38.2, 9.5],
      ],
      s,
      "X2=57,2−19; X1=X2−32; Y=37,5−28, od narożnika korpusu zawieszki.",
      "derived",
    );
    p.profile.hardwareHoleDiameter = k(
      4.1,
      s,
      "Otwór metalowy nie jest pilotem w płycie.",
    );
    p.fastenings[0].quantity = k(2, s);
  }
  if (sku === "ZK-R1-KPL-10") {
    p.profile.pattern = k(
      [
        [13.5, 12],
        [45.5, 12],
      ],
      s,
      "Y=44−32; drugi X=13,5+32. Od narożnika rysunku.",
      "derived",
    );
    p.fastenings[0].quantity = k(2, s);
  }
}
for (const [sku, length, tip] of [
  ["AM-SVW-KR-MG-10", 50.3, "magnetic"],
  ["AM-SVW-DL-MG-10", 69, "magnetic"],
  ["AM-SVW-KR-GM-10", 50.3, "rubber"],
] as const) {
  const s = page(107),
    p = make(sku, "SALTO NOVA", "push", s, "push-recessed", {
      bodyLength: k(
        length,
        s,
        "Wymiar korpusu na rysunku; głębokość otworu unknown.",
      ),
      bodyDiameter: k(9.8, s),
      frontGap: k(2.5, s),
      counterpart:
        tip === "magnetic"
          ? u("Do potwierdzenia sposób i pozycja mocowania płytki na froncie.")
          : k("Końcówka kauczukowa.", s),
      stroke: u(
        "Wysięg końcówki z rysunku nie jest potwierdzeniem skoku aktywacji.",
        [s],
      ),
    });
  p.minimumGap = k(2.5, s);
  p.features = k(["push-to-open"], s);
  p.dimensions.nominal = dims(s, length, 9.8, 9.8);
  p.mounting.boardRole = "carcass";
}
// Batch 6: documented hinge identities and their own cup pitch; no transplanted DCHCB NF/K.
for (const [sku, label, mode, n] of [
  ["ZM-DCHC09-3DBEO", "SOLID PLUS nakładany", "overlay", 62],
  ["ZM-DCHC08-3DBEO", "SOLID PLUS bliźniaczy", "half-overlay", 62],
  ["ZM-DCHC07-3DBEO", "SOLID PLUS wpuszczany", "inset", 63],
  ["ZM-FCHC09BEO", "FCHC nakładany", "overlay", 70],
  ["ZM-FCHC08BEO", "FCHC bliźniaczy", "half-overlay", 70],
  ["ZM-FCHC07BEO", "FCHC wpuszczany", "inset", 71],
  ["ZP-CONL09-BE", "CONL nakładany", "overlay", 80],
  ["ZP-CONL08-BE", "CONL bliźniaczy", "half-overlay", 81],
  ["ZP-CONL07-BE", "CONL wpuszczany", "inset", 81],
] as const) {
  const s = page(n),
    p = make(sku, label, "hinge.cup", s, mode, {
      cupDiameter: k(35, s),
      cupPitch: k(
        45,
        s,
        "Wariant standardowy;48 mm nie jest równoczesnym wzorem.",
      ),
      plateHeight: k(0, s),
    });
  p.mounting.boardRole = "front";
  p.fastenings = [requirements("cup", s), requirements("plate", s)];
  p.notes.push(
    "Kąt ilustracji nie jest automatycznie uniwersalnym maksymalnym kątem. Brak pełnego NF/K i karty wiercenia; dane DCHCB nie są kopiowane.",
  );
}
for (const [sku, label] of [
  ["PZ-HCSL-H0-BEO", "SILENTO PRO H0 krzyżowy"],
  ["PZ-HCSL-H0-ZEO", "SILENTO PRO H0 z wkrętami"],
  ["PZ-HCSL3D-H0-BEO", "SILENTO PRO H0 regulowany"],
  ["PZ-HCSL3D-H0-M5", "SILENTO PRO H0 regulowany + mufy"],
  ["PZ-HCSL-H0-M5", "SILENTO PRO H0 + mufy"],
] as const) {
  const s = page(61),
    p = make(sku, label, "hinge.plate", s, "cross-plate", { height: k(0, s) });
  p.mounting.boardRole = "carcass";
  p.fastenings = [requirements("plate", s)];
  p.notes.push(
    "Brak jednoznacznego rozstawu i pilota tej wersji w katalogu; nie przenosimy32 mm z prostego prowadnika DCHCB.",
  );
}
// Blum TANDEM 560F: shared concealed-runner family data; no product-specific generator.
for (const [id,title,url,printedPage] of [
  ["blum-560f-order","Blum 2027/28 catalogue — TANDEM 560F order data","https://publications.blum.com/2026/catalogue/pl/454/",454],
  ["blum-560f-planning","Blum 2027/28 catalogue — TANDEM 560F planning","https://publications.blum.com/2026/catalogue/pl/455/",455],
  ["blum-560f-fixing","Blum 2027/28 catalogue — TANDEM runner fixing stations","https://publications.blum.com/2026/catalogue/pl/477/",477],
] as const) sources.set(id,{id,title,url,kind:"catalog",pdfPage:printedPage+4,printedPage,checkedAt:"2026-12-14"});
for(const length of [250,270,300,350,400,450,500,550,600]) {
  const s="blum-560f-planning", p=make(
    "560F"+length+"0B",
    "TANDEM 560F BLUMOTION L"+length+" — para",
    "slide.undermount",s,"under",{
      nominalLength:k(length,s),
      insideWidthReduction:k(49,s,"SKW=LW−49; podana tolerancja +0/−1,5 pozostaje bez stałego uproszczenia.","documented"),
      drawerLengthReduction:k(10,s),
      extensionLoss:u("Katalog potwierdza pełny wysuw, lecz nie wymiar skoku."),
      rearClearance:k(3,s,"Minimalna rezerwa D≥NL+3."),
      wallThickness:k({min:17,max:19},s),
      lockRequirements:k("Zestaw prowadnic lewa/prawa; wymagane sprzęgła T51.1700.04.","blum-560f-order"),
    });
  p.manufacturer="Blum";
  p.variant.handedness=k("pair","blum-560f-order");
  p.dimensions.nominal=dims(s,length);
  p.dimensions.drawing=dims(s,length);
  p.boardThicknessScope="unknown";
  p.boardThickness=k({min:17,max:19},s);
  p.features=k(["full-extension","soft-close","paired"],"blum-560f-order");
  p.mounting.boardRole="drawer-wall";
  p.load=k({kg:30,basis:k("pair","blum-560f-order"),conditions:u("Nośność dynamiczna podana przez producenta; warunki klasyfikacji pominięte.")},"blum-560f-order");
  p.fastenings=[requirements("cabinet", "blum-560f-fixing"),requirements("drawer-locks","blum-560f-order")];
  p.notes.push("SKU katalogowe pełnego wysuwu z BLUMOTION; wspólna para lewa/prawa. Wkręty do boku korpusu Ø4×15 albo systemowe Ø6×14.5 nr 661.1450.HG; dokładne współrzędne otworów, wariant mocowania i otwory skrzynki pozostają osobnym wyborem/unknown.");
}
// TIP-ON variant uses the same cabinet runner family and drawer fit equations.
for (const [id,title,url,printedPage] of [
  ["blum-560f-tipon-order","Blum 2027/28 catalogue — TANDEM 560F TIP-ON order data","https://publications.blum.com/2026/catalogue/pl/536/",536],
  ["blum-560f-tipon-planning","Blum 2027/28 catalogue — TANDEM 560F TIP-ON planning","https://publications.blum.com/2026/catalogue/pl/537/",537],
] as const) sources.set(id,{id,title,url,kind:"catalog",pdfPage:printedPage+4,printedPage,checkedAt:"2026-12-14"});
for(const length of [250,270,300,350,400,450,500,550,600]) {
  const base=products.find(product=>product.manufacturer==="Blum"&&product.sku==="560F"+length+"0B");
  if(!base) throw new Error("Brak bazowej konfiguracji TANDEM 560F BLUMOTION.");
  const p=structuredClone(base) as Extract<CatalogueProduct,{family:"slide.undermount"}>;
  p.sku="560F"+length+"0T";
  p.label="TANDEM 560F TIP-ON L"+length+" — para";
  p.profile.nominalLength=k(length,"blum-560f-tipon-planning");
  p.profile.insideWidthReduction=k(49,"blum-560f-tipon-planning","SKW=LW−49; podana tolerancja +0/−1,5 pozostaje bez stałego uproszczenia.");
  p.profile.drawerLengthReduction=k(10,"blum-560f-tipon-planning");
  p.profile.rearClearance=k(3,"blum-560f-tipon-planning","Minimalna rezerwa D≥NL+3.");
  p.profile.wallThickness=k({min:17,max:19},"blum-560f-tipon-planning");
  p.profile.lockRequirements=k("Para prowadnic z TIP-ON i sprzęgłami T51.1700.04; synchronizacja T57.1140S zalecana i ograniczona do LW≤1179 mm.","blum-560f-tipon-order");
  p.dimensions.nominal=dims("blum-560f-tipon-planning",length);
  p.dimensions.drawing=dims("blum-560f-tipon-planning",length);
  p.features=k(["full-extension","paired","push-to-open"],"blum-560f-tipon-order");
  p.fastenings=[requirements("cabinet","blum-560f-fixing"),requirements("drawer-locks","blum-560f-tipon-order")];
  p.notes.push("Wersja TIP-ON pełnego wysuwu; nie BLUMOTION. Synchronizacja T57.1140S jest zalecana, docinana do LW−39 i wymaga LW≤1179 mm. Mocowanie, BOM sprzęgła i synchronizatora wymagają jawnego wariantu projektu.");
  products.push(p);
}
export const gtvCatalogueInput = () =>
  structuredClone({
    catalogueSchemaVersion: 2,
    version: "2.0.0",
    sources: [...sources.values()].filter((source) => !source.id.startsWith("blum-560f-")),
    products: products.filter((product) => product.manufacturer === "GTV"),
  });

/** Combined selected-brand data for the existing shared hardware catalogue; GTV v2.0.0 remains pinned. */
export const selectedHardwareCatalogueInput = () =>
  structuredClone({
    catalogueSchemaVersion: 2,
    version: "2.1.0",
    sources: [...sources.values()],
    products,
  });
