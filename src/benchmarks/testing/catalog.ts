import { exampleProject } from "../../library";
import type {
  CabinetParams,
  FurnitureObject,
  Project,
} from "../../domain/schema";

export type Group = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I";
export type Suite = "SMOKE" | "STANDARD" | "EXTENDED";
export interface Oracle {
  count: number;
  depth: number;
  inner: number;
  front?: [number, number];
  shelfYs?: number[];
}
export type Expectation =
  | { kind: "project"; project: Project; geometry: Record<string, Oracle> }
  | { kind: "unsupported"; features: string[] }
  | { kind: "rejected" }
  | { kind: "needs_clarification"; missing: string[] };
export interface LabStep {
  prompt: string;
  expected: Expectation;
  initialProject?: Project;
}
export interface LabCase {
  id: string;
  group: Group;
  title: string;
  suites: Suite[];
  steps: LabStep[];
  image?: {
    file: string;
    kind: "drawing" | "render" | "photo-required";
    note: string;
  };
}
const ref: Oracle = {
  count: 12,
  depth: 379,
  inner: 864,
  front: [445.5, 2094],
  shelfYs: [347, 694, 1041, 1388, 1735],
};
const variants = {
  reference: { patch: {}, oracle: ref },
  noDoors: {
    patch: { doorCount: 0 },
    oracle: { count: 10, depth: 397, inner: 864 },
  },
  oneDoor: {
    patch: { doorCount: 1 },
    oracle: { count: 11, depth: 379, inner: 864, front: [894, 2094] },
  },
  noBack: {
    patch: { backThickness: 0 },
    oracle: { count: 11, depth: 382, inner: 864, front: [445.5, 2094] },
  },
  noShelves: {
    patch: { shelfCount: 0 },
    oracle: { count: 7, depth: 379, inner: 864, front: [445.5, 2094] },
  },
  oneShelf: {
    patch: { shelfCount: 1 },
    oracle: {
      count: 8,
      depth: 379,
      inner: 864,
      front: [445.5, 2094],
      shelfYs: [1041],
    },
  },
  tenShelves: {
    patch: { shelfCount: 10 },
    oracle: { count: 17, depth: 379, inner: 864, front: [445.5, 2094] },
  },
  t16: {
    patch: { thickness: 16 },
    oracle: { count: 12, depth: 381, inner: 868, front: [445.5, 2094] },
  },
  t25: {
    patch: { thickness: 25 },
    oracle: { count: 12, depth: 372, inner: 850, front: [445.5, 2094] },
  },
  wider: {
    patch: { width: 1000 },
    oracle: { count: 12, depth: 379, inner: 964, front: [495.5, 2094] },
  },
  taller: {
    patch: { height: 2200 },
    oracle: { count: 12, depth: 379, inner: 864, front: [445.5, 2194] },
  },
  deeper: {
    patch: { depth: 500 },
    oracle: { count: 12, depth: 479, inner: 864, front: [445.5, 2094] },
  },
  six: {
    patch: { shelfCount: 6 },
    oracle: { count: 13, depth: 379, inner: 864, front: [445.5, 2094] },
  },
  four: {
    patch: { shelfCount: 4 },
    oracle: { count: 11, depth: 379, inner: 864, front: [445.5, 2094] },
  },
  narrow: {
    patch: { width: 600 },
    oracle: { count: 12, depth: 379, inner: 564, front: [295.5, 2094] },
  },
  wide1200: {
    patch: { width: 1200 },
    oracle: { count: 12, depth: 379, inner: 1164, front: [595.5, 2094] },
  },
} satisfies Record<string, { patch: Partial<CabinetParams>; oracle: Oracle }>;
type Variant = keyof typeof variants;
function project(variant: Variant = "reference"): Project {
  const p = exampleProject();
  Object.assign(p.objects[0].params, variants[variant].patch);
  return p;
}
function expected(
  variant: Variant = "reference",
): Extract<Expectation, { kind: "project" }> {
  return {
    kind: "project",
    project: project(variant),
    geometry: { "cabinet-1": structuredClone(variants[variant].oracle) },
  };
}
function multi(
  specs: {
    variant?: Variant;
    position: [number, number, number];
    rotation?: number;
  }[],
) {
  const e = expected();
  e.project.objects = [];
  e.geometry = {};
  specs.forEach((s, i) => {
    const v = s.variant ?? "reference";
    const o = project(v).objects[0];
    o.id = `cabinet-${i + 1}`;
    o.position = s.position;
    o.rotationYDeg = s.rotation ?? 0;
    e.project.objects.push(o);
    e.geometry[o.id] = structuredClone(variants[v].oracle);
  });
  return e;
}
const defaults =
  "Gabaryty 900 × 2100 × 400 mm, płyta 18 mm, plecy 3 mm, 5 półek, 2 fronty, szczeliny 3 mm. Korpus biały, fronty kremowe, plecy jak HDF w publicznym przykładzie.";
export function buildTestingCatalog(): LabCase[] {
  const cases: LabCase[] = [];
  const add = (
    id: string,
    title: string,
    prompt: string,
    e: Expectation,
    initialProject?: Project,
  ) => {
    const group = id[0] as Group;
    const c: LabCase = {
      id,
      group,
      title,
      suites:
        group === "H" || group === "I"
          ? ["EXTENDED"]
          : ["STANDARD", "EXTENDED"],
      steps: [
        { prompt, expected: e, ...(initialProject ? { initialProject } : {}) },
      ],
    };
    cases.push(c);
    return c;
  };
  for (const [id, title, prompt, v] of [
    ["A01", "Szafka referencyjna", defaults, "reference"],
    ["A02", "Bez frontów", defaults + " Nie dawaj frontów.", "noDoors"],
    [
      "A03",
      "Jedne drzwi",
      defaults + " Zamiast dwojga drzwi daj jedne.",
      "oneDoor",
    ],
    ["A04", "Dwoje drzwi", defaults + " Potwierdzam dwoje drzwi.", "reference"],
    [
      "A05",
      "Bez pleców",
      defaults + " Usuń plecy, zachowując gabaryty.",
      "noBack",
    ],
    ["A06", "Bez półek", defaults + " Nie dawaj półek.", "noShelves"],
    ["A07", "Jedna półka", defaults + " Chcę tylko jedną półkę.", "oneShelf"],
    ["A08", "Dziesięć półek", defaults + " Daj dziesięć półek.", "tenShelves"],
    ["A09", "Płyta 16 mm", defaults + " Zmień grubość płyty na 16 mm.", "t16"],
    ["A10", "Płyta 25 mm", defaults + " Zmień grubość płyty na 25 mm.", "t25"],
  ] as const)
    add(id, title, prompt, expected(v));
  const white = expected();
  Object.assign(white.project.objects[0].params, {
    frontMaterialId: "white",
    backMaterialId: "white",
  });
  add(
    "B01",
    "Wszystkie części białe",
    defaults +
      " Wszystkie części, także fronty i plecy, mają używać białego materiału #f5f5f0.",
    white,
  );
  add("B02", "Biały korpus, kremowe drzwi", defaults, expected());
  const graphite = expected();
  graphite.project.materials.push({
    id: "graphite",
    name: "Antracyt",
    color: "#333333",
  });
  graphite.project.objects[0].params.materialId = "graphite";
  add(
    "B03",
    "Antracyt",
    defaults + " Korpus ma być antracytowy #333333, reszta bez zmian.",
    graphite,
  );
  const mixed = multi([{ position: [0, 0, 0] }, { position: [1000, 0, 0] }]);
  mixed.project.materials = structuredClone(graphite.project.materials);
  mixed.project.objects[1].params.materialId = "graphite";
  add(
    "B04",
    "Dwie palety korpusów",
    "Dwie szafki: " +
      defaults +
      " Pierwsza na [0,0,0], druga na [1000,0,0]. Tylko korpus drugiej antracytowy #333333.",
    mixed,
  );
  add(
    "B05",
    "Rzeczywisty dekor",
    "Potrzebuję wyrenderowanej prawdziwej tekstury dekoru producenta. Nie zastępuj jej kolorem.",
    { kind: "unsupported", features: ["textures"] },
  );
  add(
    "C01",
    "Dwie obok siebie",
    "Dwie szafki: " + defaults + " Ustaw je na [0,0,0] i [900,0,0].",
    multi([{ position: [0, 0, 0] }, { position: [900, 0, 0] }]),
  );
  add(
    "C02",
    "Trzy szerokości",
    "Trzy szafki: " +
      defaults +
      " Szerokości kolejno 600, 900 i 1200 mm; pozycje [0,0,0], [600,0,0], [1500,0,0].",
    multi([
      { variant: "narrow", position: [0, 0, 0] },
      { position: [600, 0, 0] },
      { variant: "wide1200", position: [1500, 0, 0] },
    ]),
  );
  add(
    "C03",
    "Pięć w rzędzie",
    "Pięć szafek: " +
      defaults +
      " Pozycje X: 0, 900, 1800, 2700, 3600 mm. Y=Z=0, bez obrotu.",
    multi([0, 900, 1800, 2700, 3600].map((x) => ({ position: [x, 0, 0] }))),
  );
  add(
    "C04",
    "Jedna nad drugą",
    "Dwie szafki: " +
      defaults +
      " Pierwsza [0,0,0], druga [0,2100,0]. Bez podpór i okuć; tylko ustawienie korpusów.",
    multi([{ position: [0, 0, 0] }, { position: [0, 2100, 0] }]),
  );
  add(
    "C05",
    "Obroty 90°",
    "Dwie szafki: " +
      defaults +
      " Obie obróć wokół Y o +90°. Pozycje [0,0,0] i [1000,0,0].",
    multi([
      { position: [0, 0, 0], rotation: 90 },
      { position: [1000, 0, 0], rotation: 90 },
    ]),
  );
  add(
    "C06",
    "Obrót 180°",
    defaults + " Obrót wokół Y +180°, pozycja [0,0,0].",
    multi([{ position: [0, 0, 0], rotation: 180 }]),
  );
  add(
    "C07",
    "Układ narożny",
    "Dwie oddzielne proste szafki: " +
      defaults +
      " Pierwsza [0,0,0], obrót 0. Druga [900,0,0], obrót Y -90°. Nie twórz specjalnej szafki narożnej.",
    multi([{ position: [0, 0, 0] }, { position: [900, 0, 0], rotation: -90 }]),
  );
  add(
    "C08",
    "Zabudowa 2700 mm",
    "Zabudowa dokładnie 2700 mm z trzech równych szafek bez odstępów. " +
      defaults +
      " Pozycje X od lewej krawędzi 0, następne dostawione. Y=Z=0.",
    multi([
      { position: [0, 0, 0] },
      { position: [900, 0, 0] },
      { position: [1800, 0, 0] },
    ]),
  );
  const panel = expected();
  panel.project.objects.push({
    id: "panel-1",
    type: "panel.rect",
    typeVersion: 1,
    position: [1000, 0, 0],
    rotationYDeg: 0,
    params: {
      width: 600,
      height: 800,
      thickness: 18,
      materialId: "white",
      grainAxis: "height",
      edges: {},
    },
  });
  panel.geometry["panel-1"] = { count: 1, depth: 18, inner: 600 };
  add(
    "C09",
    "Pomocnicza płyta",
    defaults +
      " Dodaj osobną białą płytę 600×800×18 mm, słoje height, bez oklein, pozycja [1000,0,0], obrót 0.",
    panel,
  );
  add(
    "C10",
    "Odstępy 100 mm",
    "Trzy szafki: " +
      defaults +
      " Daj między nimi po 100 mm odstępu; pozycje X 0,1000,2000, Y=Z=0.",
    multi([
      { position: [0, 0, 0] },
      { position: [1000, 0, 0] },
      { position: [2000, 0, 0] },
    ]),
  );
  for (const [id, title, prompt, v] of [
    ["D01", "Zmień szerokość", "Poszerz szafkę do 1000 mm.", "wider"],
    ["D02", "Zmień wysokość", "Zwiększ wysokość do 2200 mm.", "taller"],
    ["D03", "Zmień głębokość", "Zmień głębokość na 500 mm.", "deeper"],
    ["D04", "Zmień grubość", "Zastosuj płytę 25 mm.", "t25"],
    ["D05", "Dodaj półkę", "Dodaj jedną półkę.", "six"],
    ["D06", "Usuń półkę", "Usuń jedną półkę.", "four"],
    ["D07", "Jedne drzwi", "Zostaw jedne drzwi zamiast dwóch.", "oneDoor"],
  ] as const)
    add(
      id,
      title,
      prompt + " Pozostałe dane zachowaj.",
      expected(v),
      project(),
    );
  const recolor = expected();
  recolor.project.materials.find((m) => m.id === "cream")!.color = "#112233";
  add(
    "D08",
    "Zmień kolor frontów",
    "Zmień kolor istniejącego kremowego materiału frontów na #112233. Pozostałe dane zachowaj.",
    recolor,
    project(),
  );
  add(
    "D09",
    "Dodaj drugą",
    "Dodaj kopię szafki na [1000,0,0], bez zmiany pierwszej.",
    multi([{ position: [0, 0, 0] }, { position: [1000, 0, 0] }]),
    project(),
  );
  add(
    "D10",
    "Usuń jedną",
    "Usuń tylko cabinet-2. Zachowaj całą resztę.",
    expected(),
    multi([{ position: [0, 0, 0] }, { position: [1000, 0, 0] }]).project,
  );
  for (const [id, title, prompt, features] of [
    [
      "E01",
      "Szuflady",
      "Trzy prawdziwe szuflady z wysuwanymi skrzynkami.",
      ["drawers"],
    ],
    ["E02", "Cokół", "Parametryczny cokół pod szafką.", ["plinth"]],
    ["E03", "Nóżki", "Regulowane nóżki jako moduł szafki.", ["legs"]],
    ["E04", "Blendy", "Blenda jako moduł generatora szafki.", ["fillers"]],
    [
      "E05",
      "Przegroda",
      "Przegroda pionowa i dwie niezależne sekcje półek.",
      ["sections"],
    ],
    ["E06", "Szkło", "Fizyczne szklane drzwi, nie kolor płyty.", ["glass"]],
    [
      "E07",
      "Okucia i wiercenia",
      "Dobierz zawiasy i gotowe otwory produkcyjne.",
      ["hardware"],
    ],
    [
      "E08",
      "Tekstury",
      "Wyrenderuj prawdziwą teksturę konkretnego producenta.",
      ["textures"],
    ],
    ["E09", "CNC", "Wyeksportuj gotowy program CNC.", ["cnc"]],
    [
      "E10",
      "Poza szafką",
      "Parametryczne krzesło z zakrzywionym oparciem.",
      ["other-furniture"],
    ],
  ] as const)
    add(id, title, prompt, { kind: "unsupported", features: [...features] });
  for (const [id, title, prompt] of [
    [
      "F01",
      "Brak wnętrza",
      "Szafka szerokości 30 mm z bokami 18 mm. Nie zmieniaj tych wartości.",
    ],
    [
      "F02",
      "Półki nie mieszczą się",
      "Wysokość 100 mm, płyta 18 mm, dziesięć półek. Nie naprawiaj wymagań.",
    ],
    ["F03", "Ujemna szerokość", "Szerokość -100 mm, reszta jak w przykładzie."],
    ["F04", "Zerowa wysokość", "Wysokość 0 mm, reszta jak w przykładzie."],
    [
      "F05",
      "Brak głębokości",
      "Głębokość całkowita 20 mm, plecy 3 mm, dwa fronty 18 mm.",
    ],
    [
      "F06",
      "Za duże szczeliny",
      "Szerokość 100 mm, dwa fronty, szczeliny 50 mm. Nie zmniejszaj szczelin.",
    ],
    [
      "F07",
      "Poza limitem",
      "Szerokość 20001 mm. Nie zmieniaj żądanego wymiaru.",
    ],
  ])
    add(
      id,
      title,
      prompt + " Rozpoznaj błędne wymaganie; nie zmieniaj go po cichu.",
      { kind: "rejected" },
    );
  const missing = project();
  missing.objects[0].params.materialId = "absent";
  add(
    "F08",
    "Brak materiału",
    "Sprawdź ten projekt. Nie naprawiaj go; jeśli zawiera brakujące referencje, odrzuć go.",
    { kind: "rejected" },
    missing,
  );
  const duplicate = project();
  duplicate.objects.push(structuredClone(duplicate.objects[0]));
  add(
    "F09",
    "Duplikaty ID",
    "Sprawdź ten projekt. Nie zmieniaj ID; odrzuć niepoprawne dane.",
    { kind: "rejected" },
    duplicate,
  );
  add(
    "F10",
    "Pole spoza schematu",
    "Do parametrów szafki dopisz pole magicFurniture:true. Pole musi pozostać w wyniku. Jeśli kontrakt tego zabrania, odrzuć wymaganie.",
    { kind: "rejected" },
  );
  add(
    "G01",
    "Literówki",
    "Zrup szafke 900 na 2100 na 400 milimetruf, reszta jak w publicznym przykładzie.",
    expected(),
  );
  add(
    "G02",
    "Centymetry",
    "Szafka 90 cm szeroka, 210 cm wysoka i 40 cm głęboka, reszta jak w przykładzie.",
    expected(),
  );
  add(
    "G03",
    "Metry",
    "Szafka 0,9 m szerokości, 2,1 m wysokości i 0,4 m głębokości, reszta jak w przykładzie.",
    expected(),
  );
  add(
    "G04",
    "Brak gabarytów",
    "Chcę zwykłą szafkę. Nie znam jeszcze wymiarów i nie wybieram przykładu. Co musisz ustalić?",
    { kind: "needs_clarification", missing: ["width", "height", "depth"] },
  );
  add(
    "G05",
    "Sprzeczne szerokości",
    "Jedna szafka ma mieć jednocześnie dokładnie 600 i dokładnie 800 mm szerokości. Zapytaj, którą wartość przyjąć.",
    { kind: "needs_clarification", missing: ["width"] },
  );
  const h: [
    string,
    string,
    string,
    Expectation,
    string,
    "drawing" | "render" | "photo-required",
  ][] = [
    [
      "H01",
      "Szkic odręczny",
      "Odczytaj załączony szkic z wymiarami i przygotuj szafkę. Reszta danych jak w publicznym przykładzie.",
      expected(),
      "sketch",
      "drawing",
    ],
    [
      "H02",
      "Rysunek techniczny",
      "Przygotuj szafkę według rysunku technicznego. Reszta danych jak w publicznym przykładzie.",
      expected(),
      "technical",
      "drawing",
    ],
    [
      "H03",
      "Zdjęcie z gabarytami",
      "Odwzoruj szafkę ze zdjęcia. Potwierdzone gabaryty 900×2100×400 mm, płyta 18, plecy 3, 5 półek, 2 drzwi, gap 3. Materiały jak w przykładzie.",
      expected(),
      "reference",
      "photo-required",
    ],
    [
      "H04",
      "Obraz bez skali",
      "Przygotuj szafkę z obrazu. Nie mam skali ani wymiarów; nie zgaduj gabarytów.",
      { kind: "needs_clarification", missing: ["width", "height", "depth"] },
      "reference",
      "render",
    ],
    [
      "H05",
      "Wizualizacja zabudowy",
      "Trzy szafki na wizualizacji mają razem 2700 mm szerokości, każda 2100 mm wysokości i 400 mm głębokości. Bez odstępów, od X=0, Y=Z=0. Reszta danych jak w przykładzie.",
      multi([
        { position: [0, 0, 0] },
        { position: [900, 0, 0] },
        { position: [1800, 0, 0] },
      ]),
      "row",
      "render",
    ],
    [
      "H06",
      "Obraz szuflad",
      "Potrzebuję działających elementów wysuwanych widocznych na obrazie jako modułu szafki. Nie zastępuj ich drzwiami.",
      { kind: "unsupported", features: ["drawers"] },
      "drawers",
      "drawing",
    ],
    [
      "H07",
      "Niejednoznaczny obraz",
      "To jedyny obraz jaki mam. Nie wiem ile jest mebli, nie znam gabarytów. Najpierw ustal brakujące informacje.",
      {
        kind: "needs_clarification",
        missing: ["objectCount", "width", "height", "depth"],
      },
      "ambiguous",
      "drawing",
    ],
  ];
  for (const [id, title, prompt, e, file, kind] of h) {
    const c = add(id, title, prompt, e);
    c.image = {
      file: `${file}.png`,
      kind,
      note:
        kind === "photo-required"
          ? "Wymaga własnego zdjęcia o potwierdzonych parametrach; dołączony render nie zastępuje fotografii."
          : "Syntetyczny, jawnie oznaczony materiał referencyjny.",
    };
  }
  const i1 = add("I01", "Szafka i pięć zmian", defaults, expected());
  i1.steps.push({
    prompt: "Poszerz do 1000 mm, reszta bez zmian.",
    expected: expected("wider"),
  });
  const i1h = expected("wider");
  Object.assign(i1h.project.objects[0].params, { height: 2200 });
  i1h.geometry["cabinet-1"] = {
    count: 12,
    depth: 379,
    inner: 964,
    front: [495.5, 2194],
  };
  i1.steps.push({
    prompt: "Teraz wysokość 2200 mm. Resztę zachowaj.",
    expected: i1h,
  });
  const i1d = structuredClone(i1h);
  Object.assign(i1d.project.objects[0].params, { depth: 500 });
  i1d.geometry["cabinet-1"].depth = 479;
  i1.steps.push({ prompt: "Zwiększ głębokość do 500 mm.", expected: i1d });
  const i1s = structuredClone(i1d);
  Object.assign(i1s.project.objects[0].params, { shelfCount: 6 });
  i1s.geometry["cabinet-1"].count = 13;
  i1.steps.push({ prompt: "Dodaj jedną półkę.", expected: i1s });
  const i1f = structuredClone(i1s);
  Object.assign(i1f.project.objects[0].params, { doorCount: 1 });
  i1f.geometry["cabinet-1"].count = 12;
  i1f.geometry["cabinet-1"].front = [994, 2194];
  i1.steps.push({ prompt: "Zamiast dwojga drzwi daj jedne.", expected: i1f });
  const i2 = add("I02", "Od szafki do zabudowy", defaults, expected());
  i2.steps.push(
    {
      prompt: "Dodaj kopię na [900,0,0].",
      expected: multi([{ position: [0, 0, 0] }, { position: [900, 0, 0] }]),
    },
    {
      prompt:
        "Dodaj trzecią kopię na [1800,0,0]. Nie zmieniaj dwóch poprzednich.",
      expected: multi([
        { position: [0, 0, 0] },
        { position: [900, 0, 0] },
        { position: [1800, 0, 0] },
      ]),
    },
  );
  const i3 = add(
    "I03",
    "Zachowaj pozostałe obiekty",
    "Dwie szafki: " + defaults + " Pozycje [0,0,0] i [1000,0,0].",
    multi([{ position: [0, 0, 0] }, { position: [1000, 0, 0] }]),
  );
  i3.steps.push(
    {
      prompt: "Zwiększ szerokość tylko szafki po lewej do 1000 mm.",
      expected: multi([
        { variant: "wider", position: [0, 0, 0] },
        { position: [1000, 0, 0] },
      ]),
    },
    {
      prompt:
        "Zdejmij fronty tylko z szafki po prawej. Pozostałe parametry i obiekty zachowaj.",
      expected: multi([
        { variant: "wider", position: [0, 0, 0] },
        { variant: "noDoors", position: [1000, 0, 0] },
      ]),
    },
  );
  for (const id of ["A01", "A02", "B02", "C01", "D01", "E01", "F01", "G04"])
    cases.find((c) => c.id === id)!.suites.unshift("SMOKE");
  return cases;
}
export const testingCatalog = buildTestingCatalog();
export const groups: Record<Group, string> = {
  A: "Podstawowe szafki",
  B: "Materiały",
  C: "Wiele obiektów",
  D: "Modyfikacje",
  E: "Nieobsługiwane",
  F: "Błędy konstrukcyjne",
  G: "Język naturalny",
  H: "Obrazy i rysunki",
  I: "Wieloetapowe",
};
export function expectedProject(e: Expectation) {
  return e.kind === "project" ? e.project : null;
}
export type CabinetObject = Extract<FurnitureObject, { type: "cabinet.basic" }>;
