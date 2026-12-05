import {
  librarySchema,
  known as k,
  unknown as u,
  type Fact,
  type Product,
} from "./schema";
const C = "gtv-2025";
const H = "dchcb-tech";
const G = "g1-page";
const S = "slides-folder";
export const sourceCatalog = {
  id: C,
  title: "GTV Furniture Accessories 2025",
  kind: "catalog" as const,
  url: "https://gtv.com.pl/wp-content/uploads/2025/07/Furniture-Accessories-2025-PL-EN-UA-HU-6.pdf",
  sha256: "237f8a12719d95be85086d4f0e2d26c703606ffe288440c904ba3e114676984d",
  checkedAt: "2026-12-05",
};
const atPage = (
  id: string,
  title: string,
  pdfPage: number,
  printedPage: number,
) => ({ ...sourceCatalog, id, title, pdfPage, printedPage });
const dims = (
  length: Fact<number> = u(),
  width: Fact<number> = u(),
  height: Fact<number> = u(),
) => ({ length, width, height });
function common(sku: string, label: string, source: string) {
  return {
    schemaVersion: 1 as const,
    manufacturer: "GTV",
    sku,
    version: 1,
    label,
    generatorVersion: 1 as const,
    variant: {
      finish: k("stal / nikiel", source),
      handedness: k("universal" as const, source),
    },
    dimensions: { nominal: dims(), drawing: dims(), measured: dims() },
    frame: "RH-mm:X-width,Y-up,Z-front;origin-mount" as const,
    boardThicknessScope: "unknown" as const,
    boardThickness: u(),
    minimumGap: u(),
    load: u(),
    fastenings: [] as Product["fastenings"],
    notes: [] as string[],
  };
}
const fastening = (
  role: string,
  quantity: Fact<number>,
  kind: "wood-screw" | "machine-screw",
  source: string,
  included: Fact<boolean> = u(),
) => ({
  role,
  quantity,
  kind,
  diameter: u("Średnica niepotwierdzona dla tego produktu.", [source]),
  length: u("Długość niepotwierdzona dla tego montażu.", [source]),
  thread: u(),
  headDiameter: u(),
  product: u("Brak potwierdzonego producenta, SKU i wersji mocowania."),
  included,
});
const hinge = {
  ...common("ZM-DCHCB09-3DBEO", "DCHCB 3D H0 — nakładany", H),
  family: "hinge.cup",
  variant: { finish: k("nikiel", H), handedness: k("universal", H) },
  boardThicknessScope: "front",
  boardThickness: k(
    { min: 16, max: 18 },
    H,
    "Zakres Gf dotyczy frontu, nie boku.",
  ),
  fastenings: [
    fastening(
      "cup",
      k(2, H),
      "wood-screw",
      H,
      u("Tabela produktu i opis przeczą sobie co do dołączonych wkrętów.", [
        "dchcb-page",
      ]),
    ),
    fastening(
      "plate",
      k(2, H),
      "wood-screw",
      H,
      u("Zawartość opakowania wymaga potwierdzenia.", ["dchcb-page"]),
    ),
  ],
  profile: {
    cupDiameter: k(35, H),
    cupDepth: k(12, H),
    cupPitch: k(45, H),
    cupScrewOffset: k(9.5, H, "Od linii wkrętów do środka puszki."),
    plateHeight: k(0, H),
    plateSetback: k(24, H),
    platePitch: k(32, H, "Prowadnik prosty: rozstaw wzdłuż głębokości boku."),
    overlayTable: k(
      [
        { overlay: 17, k: k(3, H) },
        { overlay: 18, k: k(4, H) },
        { overlay: 19, k: k(5, H) },
      ],
      H,
      "Puste komórki NF15 i NF16 nie uprawniają do interpolacji.",
    ),
    maxAngle: k(105, H),
    linkage: u("Brak długości i osi ogniw wieloczłonowych.", [H]),
  },
  notes: [
    "Osobny SKU DCHCB z karty technicznej, nie DCHC SOLID PLUS z katalogu 2025.",
    "Weryfikacja dokumentacyjna; brak pomiaru fizycznego. Ruch przybliżony, bez poświadczenia braku kolizji.",
  ],
};
const slide = {
  ...common("PK-0-H45-450", "PRESTIGE H45 L450", "cat-slide"),
  family: "slide.ball",
  variant: {
    finish: k("ocynk", "cat-slide"),
    handedness: k("pair", "cat-slide"),
  },
  dimensions: {
    nominal: dims(k(450, "cat-slide"), u(), k(45, "cat-slide")),
    drawing: dims(
      k(450, "cat-slide"),
      k(12.7, "cat-slide"),
      k(44.5, "cat-slide"),
    ),
    measured: dims(),
  },
  load: k(
    {
      kg: 35,
      basis: u(
        "Katalog podaje 35 kg bez pe?nej definicji jednostki obci??anej.",
      ),
      conditions: u(
        "Zakres warunków certyfikatu, rozkład obciążenia i mocowanie wymagają potwierdzenia.",
        ["cat-slide", S],
      ),
    },
    "cat-slide",
    "Deklaracja katalogowa dla rodziny; nie obliczenie nośności mebla.",
  ),
  fastenings: [
    fastening(
      "cabinet-and-drawer",
      u(
        "Liczba wymaganych wkrętów nie jest specyfikowana przez same zaznaczone otwory.",
      ),
      "wood-screw",
      "cat-slide",
      u(),
    ),
  ],
  profile: {
    segments: k(3, S, "Model trójsegmentowy widoczny na rysunku."),
    sideClearance: k(
      12.7,
      "cat-slide",
      "Nominalna rezerwa na stronę; tolerancja montażowa unknown.",
    ),
    clearanceTolerance: u(),
    extensionLoss: k(
      0,
      "cat-slide",
      "Symbol — w AV i pełny wysuw: brak nominalnej straty, nie tolerancja.",
    ),
    rearClearance: u("Brak pełnej instrukcji zabudowy tego SKU."),
    maxWidthToLength: k(
      true,
      "cat-slide",
      "Szerokość szuflady nie może przekraczać długości nominalnej prowadnicy.",
    ),
    fixedHoleOffsets: k(
      [37, 101, 261],
      "cat-slide",
      "Wybrane okrągłe otwory wzdłuż długości L450; pionowe odniesienie unknown.",
    ),
    movingHoleOffsets: k(
      [35, 195, 387],
      "cat-slide",
      "Wybrane otwory L450; nie obowiązkowa liczba wkrętów.",
    ),
  },
  notes: [
    "Brak potwierdzonej tolerancji, pionowego odniesienia wierceń, śrub i pełnych warunków nośności.",
    "Kształty segmentów i kolejność ich wysuwania są uproszczone.",
  ],
};
const handle = {
  ...common("UZ-G1-128-05", "G1 — uchwyt 128 mm", "cat-handle"),
  family: "handle.bar",
  variant: { finish: k("aluminium / ZnAl", G), handedness: k("universal", G) },
  dimensions: {
    nominal: dims(
      k(142, "cat-handle"),
      k(22, "cat-handle"),
      k(26, "cat-handle"),
    ),
    drawing: dims(
      k(142, "cat-handle"),
      k(22, "cat-handle"),
      k(26, "cat-handle"),
    ),
    measured: dims(),
  },
  fastenings: [
    fastening(
      "handle",
      k(2, "cat-handle", "Dwa punkty mocowania."),
      "machine-screw",
      G,
      k(true, G),
    ),
  ],
  profile: {
    pitch: k(128, "cat-handle"),
    holeDiameter: u("Brak średnicy wiercenia dla G1."),
    threadEngagement: u("Brak gwintu i wymaganej długości zazębienia."),
  },
  notes: [
    "Gabaryty i rozstaw zgodne między katalogiem 2025 i stroną SKU.",
    "Nie przyjmujemy domyślnie M4 ani otworu 5 mm.",
  ],
};
const fastener = (
  sku: string,
  label: string,
  family: "fastener.screw" | "fastener.confirmat",
  diameter: number,
  length: number,
  head?: number,
) => {
  const source =
    family === "fastener.confirmat" ? "cat-confirmat" : "cat-fastener";
  return {
    ...common(sku, label, source),
    family,
    variant: {
      finish: k("chrom / stal", source),
      handedness: k("universal", source),
    },
    dimensions: {
      nominal: dims(k(length, source), k(diameter, source), u()),
      drawing: dims(),
      measured: dims(),
    },
    profile: {
      diameter: k(diameter, source),
      length: k(length, source),
      headDiameter: head ? k(head, source) : u(),
      headHeight: u(),
      thread: u("Brak udokumentowanego skoku i parametrów gwintu."),
      pilotDiameter: u(),
      pilotDepth: u(),
      countersinkAngle: u(),
    },
    notes: [
      "Zweryfikowane wymiary nominalne; nie jest to automatyczne zatwierdzenie zgodności z zawiasem lub prowadnicą.",
    ],
  };
};
export const gtvLibrary = librarySchema.parse({
  schemaVersion: 1,
  version: "1.0.0",
  sources: [
    sourceCatalog,
    atPage("cat-slide", "GTV 2025 PRESTIGE", 147, 145),
    atPage("cat-handle", "GTV 2025 G1 — rysunek i tabela", 484, 482),
    atPage("cat-fastener", "GTV 2025 wkręty do drewna", 272, 270),
    atPage("cat-confirmat", "GTV 2025 konfirmaty", 274, 272),
    {
      id: H,
      title: "DCHCB 3D — planowanie, montaż, tabela NF/K",
      kind: "technical-sheet",
      url: "https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/ZM-DCHCB_9.pdf",
      pdfPage: 1,
      sha256:
        "564f9b9fc07af6f49ee4b5b310af2bde5ef92eb0c657260d18affe02e8d8b086",
      checkedAt: "2026-12-05",
    },
    {
      id: "dchcb-page",
      title: "GTV ZM-DCHCB09-3DBEO — dane produktu",
      kind: "product-page",
      url: "https://gtv.com.pl/produkt/ZM-DCHCB09-3DBEO/",
      checkedAt: "2026-12-05",
    },
    {
      id: G,
      title: "GTV UZ-G1-128-05",
      kind: "product-page",
      url: "https://gtv.com.pl/produkt/UZ-G1-128-05/",
      checkedAt: "2026-12-05",
    },
    {
      id: S,
      title: "GTV Prowadnice — PRESTIGE",
      kind: "technical-sheet",
      url: "https://gtv.com.pl/wp-content/uploads/2024/04/GTV-Prowadnice.pdf",
      pdfPage: 13,
      sha256:
        "df0dc718fda721ef371f9ecde6861cb131e3b9b86a02a026c9eab36e09fb8e57",
      printedPage: 13,
      checkedAt: "2026-12-05",
    },
  ],
  products: [
    hinge,
    slide,
    handle,
    fastener("WK-D0416-001", "Wkręt do drewna 4×16", "fastener.screw", 4, 16),
    fastener("WK-CF0750-01", "Konfirmat 7×50", "fastener.confirmat", 7, 50, 10),
  ],
});
function freeze<T>(value: T): T {
  if (value && typeof value === "object") {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}
freeze(gtvLibrary);
export function getProduct(
  ref: { manufacturer: string; sku: string; version: number },
  library = gtvLibrary,
): Product {
  const found = library.products.find(
    (p) =>
      p.manufacturer === ref.manufacturer &&
      p.sku === ref.sku &&
      p.version === ref.version,
  );
  if (!found) throw new Error("Nieznany produkt lub nieprzypięta wersja.");
  return structuredClone(found);
}
export const availableProducts = () =>
  gtvLibrary.products.map((p) => getProduct(p));
