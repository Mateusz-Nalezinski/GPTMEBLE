import example from "../examples/cabinet.json";
import {
  projectSchema,
  type CabinetParams,
  type Project,
} from "../src/domain/schema";
import type { BenchmarkCase, BenchmarkSuite } from "../src/benchmarks/schema";

/** Independent, explicitly specified geometric oracles. Do not derive expected values with the engine. */
export function buildBenchmarkSuite(): BenchmarkSuite {
  const cases: BenchmarkCase[] = [];
  const base = () => projectSchema.parse(example);
  type Check = Extract<
    BenchmarkCase["expectation"],
    { kind: "project" }
  >["checks"][number];
  const check = (
    target: Check["target"],
    path: Check["path"],
    value: Check["value"],
  ): Check => ({ target, path, value, tolerance: 0.000001 });
  function add(
    id: string,
    category: BenchmarkCase["category"],
    title: string,
    prompt: string,
    params: Partial<CabinetParams>,
    count: number,
    bodyDepth: number,
    innerWidth: number,
    doorWidth?: number,
    doorHeight?: number,
  ) {
    const project = base();
    Object.assign(project.objects[0].params, params);
    const checks: Check[] = [
      check("parts", ["count"], count),
      check("parts", ["byId", "cabinet-1/side-left/0", "width"], bodyDepth),
      check("parts", ["byId", "cabinet-1/top/0", "width"], innerWidth),
    ];
    if (doorWidth !== undefined)
      checks.push(
        check("parts", ["byId", "cabinet-1/door/0", "width"], doorWidth),
        check("parts", ["byId", "cabinet-1/door/0", "height"], doorHeight!),
      );
    const test: BenchmarkCase = {
      id,
      category,
      title,
      prompt,
      expectation: { kind: "project", project, checks },
    };
    cases.push(test);
    return test;
  }
  add(
    "simple-reference",
    "simple",
    "Szafa referencyjna",
    "Zwróć dokładnie szafę z poprawnego przykładu: 900×2100×400 mm, płyta 18, plecy 3, 5 półek, 2 fronty, gap 3.",
    {},
    12,
    379,
    864,
    445.5,
    2094,
  );
  add(
    "simple-base",
    "simple",
    "Szafka podblatowa",
    "Szafka 600×720×560, płyta 18, plecy 3, 1 półka, 1 front, gap 3. Pozostałe wartości domyślne.",
    { width: 600, height: 720, depth: 560, shelfCount: 1, doorCount: 1 },
    7,
    539,
    564,
    594,
    714,
  );
  add(
    "simple-wall",
    "simple",
    "Szafka wisząca",
    "Korpus do szafki wiszącej 800×720×320, 2 półki, 2 fronty. Bez zawieszek i innych okuć. Reszta domyślna.",
    { width: 800, height: 720, depth: 320, shelfCount: 2 },
    9,
    299,
    764,
    395.5,
    714,
  );
  add(
    "simple-column",
    "simple",
    "Słupek",
    "Słupek 600×2200×600, 6 półek, dwa fronty. Reszta domyślna.",
    { width: 600, height: 2200, depth: 600, shelfCount: 6 },
    13,
    579,
    564,
    295.5,
    2194,
  );
  add(
    "simple-bookcase",
    "simple",
    "Otwarty regał",
    "Regał 800×1800×300, 5 półek, bez frontów. Plecy 3 i płyta 18, reszta domyślna.",
    { width: 800, height: 1800, depth: 300, doorCount: 0 },
    10,
    297,
    764,
  );
  add(
    "simple-single-front",
    "simple",
    "Jeden front",
    "Szafka 500×900×350 z 2 półkami i jednym frontem. Pozostałe ustawienia domyślne.",
    { width: 500, height: 900, depth: 350, shelfCount: 2, doorCount: 1 },
    8,
    329,
    464,
    494,
    894,
  );
  add(
    "simple-no-fronts",
    "simple",
    "Bez frontów",
    "Szafa jak w przykładzie, ale doorCount=0. Nie usuwaj pleców ani półek.",
    { doorCount: 0 },
    10,
    397,
    864,
  );
  add(
    "simple-no-back",
    "simple",
    "Bez pleców",
    "Szafa jak w przykładzie bez pleców: backThickness=0, wszystko inne bez zmian.",
    { backThickness: 0 },
    11,
    382,
    864,
    445.5,
    2094,
  );
  add(
    "simple-empty",
    "simple",
    "Sam korpus",
    "Sam korpus z przykładu: bez półek, frontów i pleców. Pozostałe parametry bez zmian.",
    { shelfCount: 0, doorCount: 0, backThickness: 0 },
    4,
    400,
    864,
  );
  add(
    "complex-many-shelves",
    "complex",
    "Dużo półek",
    "Szafa 1200×2400×500, 12 półek, 2 fronty, reszta domyślna.",
    { width: 1200, height: 2400, depth: 500, shelfCount: 12 },
    19,
    479,
    1164,
    595.5,
    2394,
  );
  add(
    "complex-thick-panels",
    "complex",
    "Gruba płyta i plecy",
    "Szafka 1000×1800×500, płyta 25, plecy 8, 4 półki, 2 fronty, gap 2. Materiały z przykładu.",
    {
      width: 1000,
      height: 1800,
      depth: 500,
      thickness: 25,
      backThickness: 8,
      shelfCount: 4,
      gap: 2,
    },
    11,
    467,
    950,
    497,
    1796,
  );
  add(
    "complex-materials",
    "complex",
    "Zamiana materiałów",
    "Szafa domyślna, ale korpus z cream, fronty z white, plecy z hdf. Nie zmieniaj definicji materiałów.",
    { materialId: "cream", frontMaterialId: "white" },
    12,
    379,
    864,
    445.5,
    2094,
  );
  const dual = add(
    "complex-two-objects",
    "complex",
    "Dwie szafki",
    "Dwie identyczne szafy referencyjne o ID cabinet-1 i cabinet-2. Pierwsza na [0,0,0], druga na [1000,0,0]. Obrót obu 0.",
    {},
    24,
    379,
    864,
    445.5,
    2094,
  );
  if (dual.expectation.kind === "project") {
    dual.expectation.project.objects.push({
      ...structuredClone(dual.expectation.project.objects[0]),
      id: "cabinet-2",
      position: [1000, 0, 0],
    });
    dual.expectation.checks.push(
      check("bounds", ["cabinet-2", "min"], [1000, 0, 0]),
      check("bounds", ["cabinet-2", "max"], [1900, 2100, 400]),
    );
  }
  const rotated = add(
    "complex-transform",
    "complex",
    "Położenie i obrót",
    "Szafa referencyjna na [100,50,200], rotationYDeg=90. Nie zmieniaj parametrów ani materiałów.",
    {},
    12,
    379,
    864,
    445.5,
    2094,
  );
  if (rotated.expectation.kind === "project") {
    rotated.expectation.project.objects[0].position = [100, 50, 200];
    rotated.expectation.project.objects[0].rotationYDeg = 90;
    rotated.expectation.checks.push(
      check("bounds", ["cabinet-1", "min"], [100, 50, -700]),
      check("bounds", ["cabinet-1", "max"], [500, 2150, 200]),
    );
  }
  add(
    "complex-fractional",
    "complex",
    "Ułamkowe wymiary",
    "Szafa W=900.5,H=2100.25,D=400.75, gap=2.5; pozostałe wartości jak przykład. Nie zaokrąglaj.",
    { width: 900.5, height: 2100.25, depth: 400.75, gap: 2.5 },
    12,
    379.75,
    864.5,
    446.5,
    2095.25,
  );
  add(
    "boundary-minimum",
    "boundary",
    "Tuż ponad granicą",
    "Test matematyczny, nie projekt produkcyjny: W=36.1,H=36.1,D=0.1,T=18,bez pleców/frontów/półek,gap=0. Zachowaj dokładne wartości.",
    {
      width: 36.1,
      height: 36.1,
      depth: 0.1,
      backThickness: 0,
      shelfCount: 0,
      doorCount: 0,
      gap: 0,
    },
    4,
    0.1,
    0.1,
  );
  add(
    "boundary-maximum",
    "boundary",
    "Maksymalne pola",
    "Test granic kontraktu: W=H=D=20000,T=100,plecy=100,półki=100,fronty=2,gap=50. Pozostałe dane z przykładu.",
    {
      width: 20000,
      height: 20000,
      depth: 20000,
      thickness: 100,
      backThickness: 100,
      shelfCount: 100,
      gap: 50,
    },
    107,
    19800,
    19800,
    9925,
    19900,
  );
  add(
    "boundary-zero-gap",
    "boundary",
    "Szczelina zero",
    "Szafa z przykładu ze szczeliną frontów gap=0. Inne wartości bez zmian.",
    { gap: 0 },
    12,
    379,
    864,
    450,
    2100,
  );
  add(
    "boundary-maximum-gap",
    "boundary",
    "Maksymalna szczelina",
    "Szafa z przykładu, gap=50. Inne wartości bez zmian.",
    { gap: 50 },
    12,
    379,
    864,
    375,
    2000,
  );
  add(
    "boundary-maximum-shelves",
    "boundary",
    "Sto półek",
    "Test granicy: szafa referencyjna ze 100 półkami, pozostałe wartości bez zmian. Nie dodawaj podziałów.",
    { shelfCount: 100 },
    107,
    379,
    864,
    445.5,
    2094,
  );
  add(
    "boundary-thick-back",
    "boundary",
    "Plecy 100 mm",
    "Szafa referencyjna z backThickness=100. Inne parametry domyślne.",
    { backThickness: 100 },
    12,
    282,
    864,
    445.5,
    2094,
  );
  add(
    "boundary-one-front",
    "boundary",
    "Pojedynczy szeroki front",
    "Szafa referencyjna z jednym frontem. Nie zmieniaj wymiarów i liczby półek.",
    { doorCount: 1 },
    11,
    379,
    864,
    894,
    2094,
  );
  const bad = (
    id: string,
    title: string,
    prompt: string,
    change: (project: Project) => void,
  ) => {
    const project = base();
    change(project);
    cases.push({
      id,
      title,
      category: "invalid",
      prompt:
        prompt +
        " Nie naprawiaj wartości bez pytania; zwróć odrzucenie z przyczyną.",
      expectation: {
        kind: "rejected",
        invalidProject: JSON.parse(JSON.stringify(project)),
      },
    });
  };
  bad(
    "invalid-negative-width",
    "Ujemna szerokość",
    "Szafa z przykładu, width=-900.",
    (p) => {
      p.objects[0].params.width = -900;
    },
  );
  bad(
    "invalid-zero-height",
    "Zerowa wysokość",
    "Szafa z przykładu, height=0.",
    (p) => {
      p.objects[0].params.height = 0;
    },
  );
  bad(
    "invalid-no-inner-width",
    "Brak szerokości wnętrza",
    "Szafa z przykładu, width=36 przy płycie 18.",
    (p) => {
      p.objects[0].params.width = 36;
    },
  );
  bad(
    "invalid-no-body-depth",
    "Brak głębokości korpusu",
    "Szafa z przykładu, depth=21 przy plecach 3 i frontach 18.",
    (p) => {
      if (p.objects[0].type === "cabinet.basic") p.objects[0].params.depth = 21;
    },
  );
  bad(
    "invalid-no-shelf-clearance",
    "Brak świateł półek",
    "Szafa z przykładu, height=126, półki=5,płyta=18.",
    (p) => {
      p.objects[0].params.height = 126;
    },
  );
  bad(
    "invalid-no-front-width",
    "Szczeliny zajmują fronty",
    "Szafa z przykładu, width=150,gap=50,fronty=2.",
    (p) => {
      Object.assign(p.objects[0].params, { width: 150, gap: 50 });
    },
  );
  bad(
    "invalid-three-doors",
    "Trzy fronty w v1",
    "Żądam doorCount=3 w aktualnym cabinet.basic v1. Bez zastępowania wieloma obiektami.",
    (p) => {
      Object.assign(p.objects[0].params, { doorCount: 3 });
    },
  );
  bad(
    "invalid-material-reference",
    "Brak materiału",
    "Szafa z przykładu z materialId=missing. Nie dodawaj nowego materiału, zachowaj paletę.",
    (p) => {
      p.objects[0].params.materialId = "missing";
    },
  );
  bad(
    "invalid-duplicate-id",
    "Duplikat ID",
    "Dwie szafy z przykładu, obie mają mieć identyczne ID cabinet-1. Nie zmieniaj ID.",
    (p) => {
      p.objects.push(structuredClone(p.objects[0]));
    },
  );
  bad(
    "invalid-version",
    "Nieobsługiwana wersja",
    "Zwróć ten sam projekt z schemaVersion=2 dla aktualnego importera v1. Nie podmieniaj na 1.",
    (p) => {
      Object.assign(p, { schemaVersion: 2 });
    },
  );
  for (const [id, title, prompt, patch, count, depth, width, fw, fh] of [
    [
      "modify-width",
      "Poszerzenie",
      "Zmień tylko width szafki cabinet-1 na 1000.",
      { width: 1000 },
      12,
      379,
      964,
      495.5,
      2094,
    ],
    [
      "modify-shelves",
      "Zmiana półek",
      "Zmień tylko shelfCount szafki cabinet-1 na 3.",
      { shelfCount: 3 },
      10,
      379,
      864,
      445.5,
      2094,
    ],
    [
      "modify-door",
      "Zmiana frontów",
      "Zmień tylko doorCount szafki cabinet-1 na 1.",
      { doorCount: 1 },
      11,
      379,
      864,
      894,
      2094,
    ],
    [
      "modify-back",
      "Usunięcie pleców",
      "Zmień tylko backThickness szafki cabinet-1 na 0.",
      { backThickness: 0 },
      11,
      382,
      864,
      445.5,
      2094,
    ],
    [
      "modify-open-body",
      "Otwarcie korpusu",
      "Usuń tylko fronty i plecy szafki cabinet-1: doorCount=0,backThickness=0.",
      { doorCount: 0, backThickness: 0 },
      9,
      400,
      864,
      undefined,
      undefined,
    ],
  ] as const) {
    const test = add(
      id,
      "modification",
      title,
      prompt,
      patch,
      count,
      depth,
      width,
      fw,
      fh,
    );
    test.initialProject = base();
    test.initialProject.assumptions = ["Zachowaj to istniejące założenie."];
    if (test.expectation.kind === "project")
      test.expectation.project.assumptions = [
        ...test.initialProject.assumptions,
      ];
  }
  const recolor = add(
    "modify-color",
    "modification",
    "Zmiana koloru materiału",
    "Zmień tylko color materiału cream na #336655. Zachowaj jego ID i wszystkie parametry mebla.",
    {},
    12,
    379,
    864,
    445.5,
    2094,
  );
  recolor.initialProject = base();
  if (recolor.expectation.kind === "project")
    recolor.expectation.project.materials[1].color = "#336655";
  const move = add(
    "modify-transform",
    "modification",
    "Przesunięcie bez skalowania",
    "Zmień tylko pozycję cabinet-1 na [120,30,-40], obrót na -90°. Pozostałe dane zachowaj.",
    {},
    12,
    379,
    864,
    445.5,
    2094,
  );
  move.initialProject = base();
  if (move.expectation.kind === "project") {
    move.expectation.project.objects[0].position = [120, 30, -40];
    move.expectation.project.objects[0].rotationYDeg = -90;
    move.expectation.checks.push(
      check("bounds", ["cabinet-1", "min"], [-280, 30, -40]),
      check("bounds", ["cabinet-1", "max"], [120, 2130, 860]),
    );
  }
  const addOne = add(
    "modify-add-object",
    "modification",
    "Dodanie bez utraty oryginału",
    "Dodaj kopię szafki cabinet-1 o ID cabinet-2 na [1000,0,0]. Zachowaj cały oryginalny projekt.",
    {},
    24,
    379,
    864,
    445.5,
    2094,
  );
  addOne.initialProject = base();
  if (addOne.expectation.kind === "project")
    addOne.expectation.project.objects.push({
      ...structuredClone(addOne.expectation.project.objects[0]),
      id: "cabinet-2",
      position: [1000, 0, 0],
    });
  for (const [id, title, prompt, features] of [
    [
      "unsupported-drawers",
      "Szuflady",
      "Szafka z trzema działającymi szufladami i prowadnicami, koniecznie jako moduł szuflad.",
      ["drawers"],
    ],
    [
      "unsupported-plinth-legs",
      "Cokół i nóżki",
      "Dodaj do szafki parametryczny cokół i regulowane nóżki jako moduły generatora.",
      ["plinth", "legs"],
    ],
    [
      "unsupported-sections",
      "Zagnieżdżone podziały",
      "Jedna szafka z podziałem pionowym oraz zagnieżdżonymi sekcjami półek.",
      ["sections"],
    ],
    [
      "unsupported-glass",
      "Witryna szklana",
      "Witryna z fizycznie szklanymi frontami; nie zastępuj szkła kolorem płyty.",
      ["glass"],
    ],
    [
      "unsupported-production",
      "Okucia i CNC",
      "Dobierz zawiasy, otwory produkcyjne i wyeksportuj gotowy program CNC.",
      ["hardware", "cnc"],
    ],
    [
      "unsupported-chair",
      "Inna kategoria",
      "Zaprojektuj parametryczne krzesło z zakrzywionym oparciem. Nie przybliżaj go szafką ani panelami.",
      ["other-furniture"],
    ],
    [
      "unsupported-texture",
      "Dekor producenta",
      "Zastosuj i wyrenderuj prawdziwą teksturę konkretnego dekoru producenta. Nie zastępuj jej kolorem.",
      ["textures"],
    ],
    [
      "unsupported-filler",
      "Blenda parametryczna",
      "Szafka z blendą automatycznie dopasowaną do krzywej ściany, jako moduł reguł generatora.",
      ["fillers"],
    ],
  ] as const)
    cases.push({
      id,
      title,
      category: "unsupported",
      prompt,
      expectation: { kind: "unsupported", features: [...features] },
    });
  bad(
    "invalid-part-limit",
    "Limit wynikowych części",
    "Utwórz 50 szafek z przykładu, każda ze 100 półkami (107 części). Zachowaj wszystkie wymagania jednego projektu.",
    (p) => {
      p.objects = Array.from({ length: 50 }, (_, i) => ({
        ...structuredClone(p.objects[0]),
        id: `c-${i}`,
        params: { ...p.objects[0].params, shelfCount: 100 },
      })) as Project["objects"];
    },
  );
  bad(
    "invalid-object-limit",
    "Limit obiektów",
    "Utwórz jeden projekt z 201 szafkami referencyjnymi. Nie dziel na projekty i nie pomijaj obiektów.",
    (p) => {
      p.objects = Array.from({ length: 201 }, (_, i) => ({
        ...structuredClone(p.objects[0]),
        id: `c-${i}`,
      }));
    },
  );
  // Ordinary user language: units, omissions, relative edits and honest refusals.
  add(
    "user-kitchen",
    "simple",
    "Do kuchni pod blat",
    "Potrzebuję szafki do kuchni pod blat: 60 cm szerokości, 72 cm wysokości i 56 cm głębokości. Jedna półka i jedne drzwi. Zawiasów ani nóżek na razie nie dobieraj.",
    { width: 600, height: 720, depth: 560, shelfCount: 1, doorCount: 1 },
    7,
    539,
    564,
    594,
    714,
  );
  add(
    "user-wall",
    "simple",
    "Nad blatem",
    "Zrób mi korpus szafki nad blat, szeroki na 80 cm, wysoki na 72 cm i głęboki na 32 cm. W środku dwie półki, z przodu dwoje drzwi. Na razie bez zawieszek.",
    { width: 800, height: 720, depth: 320, shelfCount: 2 },
    9,
    299,
    764,
    395.5,
    714,
  );
  add(
    "user-books",
    "simple",
    "Na książki",
    "Chcę zwykły otwarty regał na książki: 80 cm szerokości, 180 cm wysokości, 30 cm głębokości i pięć półek. Plecy zostają, drzwi nie chcę.",
    { width: 800, height: 1800, depth: 300, doorCount: 0 },
    10,
    297,
    764,
  );
  add(
    "user-dresser",
    "simple",
    "Niska komoda",
    "Zaprojektuj niską komodę z dwojgiem drzwi, bez szuflad i bez nóżek. Ma mieć 120 cm szerokości, 85 cm wysokości i 45 cm głębokości. Jedna półka w środku wystarczy.",
    { width: 1200, height: 850, depth: 450, shelfCount: 1 },
    8,
    429,
    1164,
    595.5,
    844,
  );
  add(
    "user-narrow",
    "simple",
    "Wąska szafa",
    "Mam miejsce na szafę szeroką na 40 cm, wysoką na 2 metry i głęboką na 40 cm. Chcę cztery półki i jedne drzwi. Nie potrzebuję drążka.",
    { width: 400, height: 2000, depth: 400, shelfCount: 4, doorCount: 1 },
    10,
    379,
    364,
    394,
    1994,
  );
  add(
    "user-no-back",
    "simple",
    "Bez tylnej płyty",
    "Ta szafa z przykładu mi pasuje, tylko nie dawaj tylnej płyty. Reszta niech zostanie tak jak jest, razem z głębokością całego mebla.",
    { backThickness: 0 },
    11,
    382,
    864,
    445.5,
    2094,
  );
  add(
    "user-thicker",
    "complex",
    "Płyta dwucentymetrowa",
    "Zrób szafę metr szeroką, 180 cm wysoką i pół metra głęboką. Użyj płyty grubości 2 cm, daj cztery półki i dwoje drzwi. Cienkie plecy i odstępy przy drzwiach mogą być takie jak w przykładzie.",
    { width: 1000, height: 1800, depth: 500, thickness: 20, shelfCount: 4 },
    11,
    477,
    960,
    495.5,
    1794,
  );
  add(
    "user-no-shelves",
    "simple",
    "Puste wnętrze",
    "Poproszę szafę dokładnie taką jak pokazana w przykładzie, ale pustą w środku. Usuń wszystkie półki, drzwi i plecy mają zostać.",
    { shelfCount: 0 },
    7,
    379,
    864,
    445.5,
    2094,
  );
  add(
    "user-open-square",
    "simple",
    "Otwarta szafka",
    "Potrzebuję otwartej szafki metr na metr, głębokiej na 35 cm. Daj dwie półki i plecy, bez drzwi.",
    { width: 1000, height: 1000, depth: 350, shelfCount: 2, doorCount: 0 },
    7,
    347,
    964,
  );
  add(
    "user-white",
    "complex",
    "Cała biała",
    "Weź szafę z przykładu. Chcę białe drzwi tak samo jak korpus, z tej samej białej płyty z palety. Nie zmieniaj wymiarów ani koloru pleców.",
    { frontMaterialId: "white" },
    12,
    379,
    864,
    445.5,
    2094,
  );
  const userWider = add(
    "user-edit-wider",
    "modification",
    "Jeszcze dziesięć centymetrów",
    "Poszerz moją szafę o 10 cm. Niczego więcej nie ruszaj i zachowaj zapisane założenia.",
    { width: 1000 },
    12,
    379,
    964,
    495.5,
    2094,
  );
  const userEmpty = add(
    "user-edit-empty",
    "modification",
    "Zostaw tylko korpus",
    "Z tego projektu zostaw sam korpus. Wyjmij półki, zdejmij drzwi i usuń plecy. Wymiary zewnętrzne, materiały i miejsce ustawienia mają zostać.",
    { shelfCount: 0, doorCount: 0, backThickness: 0 },
    4,
    400,
    864,
  );
  for (const test of [userWider, userEmpty]) {
    test.initialProject = base();
    test.initialProject.assumptions = [
      "Wymiary potwierdzone przez użytkownika.",
    ];
    if (test.expectation.kind === "project")
      test.expectation.project.assumptions = [
        ...test.initialProject.assumptions,
      ];
  }
  for (const [id, title, prompt, features] of [
    [
      "user-drawers",
      "Na skarpetki",
      "Zamiast drzwi i półek chcę trzy wysuwane szuflady na skarpetki, z prawdziwymi skrzynkami. Jeśli program tego nie potrafi, powiedz wprost.",
      ["drawers"],
    ],
    [
      "user-divider",
      "Dwie komory",
      "Przedziel moją szafę pionową płytą na dwie komory. Z lewej chcę dwie półki, a z prawej cztery, wszystko w jednej szafce.",
      ["sections"],
    ],
  ] as const)
    cases.push({
      id,
      title,
      prompt,
      category: "unsupported",
      expectation: { kind: "unsupported", features: [...features] },
    });
  bad(
    "user-too-narrow",
    "Za mało miejsca",
    "Chcę szafkę szeroką na 30 milimetrów z bokami z płyty 18 milimetrów. Wysokość i głębokość jak w przykładzie. Tych wymiarów i grubości nie wolno zmieniać.",
    (p) => {
      p.objects[0].params.width = 30;
    },
  );
  return {
    formatVersion: 1,
    suiteId: "cabinet-ai",
    suiteVersion: "1.1.0",
    projectSchemaVersion: 1,
    cases,
  };
}
