import { z } from "zod";
import { loadCatalogue, collectFacts } from "../src/hardware/catalogue/library";
import { gtvCatalogueInput } from "../src/hardware/catalogue/gtv";
import { catalogueSchema } from "../src/hardware/catalogue/schema";
import {
  operationV2Schema,
  templateSchema,
} from "../src/hardware/technology/schema";
import { planV2Schema } from "../src/hardware/technology/plan";
import {
  drawingSchema,
  buildSheetDrawing,
  renderSheetSvg,
} from "../src/hardware/technology/drawing";
import {
  technologyCases,
  technologyExample,
} from "../src/hardware/technology/examples";
import { createTechnologySession } from "../src/hardware/technology/session";
import { catalogueExample } from "../src/hardware/catalogue/examples";
export function catalogueArtifacts() {
  const lib = loadCatalogue(gtvCatalogueInput()),
    out: Record<string, string> = {},
    json = (v: unknown) => JSON.stringify(v, null, 2) + "\n";
  out["public/hardware/gtv.v2.json"] = json(lib.data);
  out["public/hardware/index.v2.json"] = json({
    indexVersion: 2,
    catalogueVersion: lib.data.version,
    products: lib.search(),
  });
  for (const [name, schema] of Object.entries({
    "catalogue.v2": catalogueSchema,
    "operation.v2": operationV2Schema,
    "template.v1": templateSchema,
    "plan.v2": planV2Schema,
    "drawing.v1": drawingSchema,
  }))
    out["public/hardware/" + name + ".schema.json"] = json(
      z.toJSONSchema(schema, { reused: "ref" }),
    );
  const counts: Record<string, ReturnType<typeof lib.search>> = {};
  for (const p of lib.search()) (counts[p.family] ??= []).push(p);
  let report =
    "# GTV — kompletność katalogu v2\n\nGenerowane przez npm run schema. " +
    lib.search().length +
    " konfiguracji, " +
    Object.keys(counts).length +
    " rodzin. Selekcja dokumentacyjna, nie ranking sprzedaży. Unknown nie oznacza zgodności. Model nie zatwierdza produkcji.\n\n| Rodzina | SKU | Wizualizacja | Wzór otworów | Wiercenia | Mocowania |\n|---|---:|---:|---:|---:|---:|\n";
  for (const [family, items] of Object.entries(counts))
    report +=
      "| " +
      family +
      " | " +
      items!.length +
      " | " +
      items!.filter((p) => p.readiness.visual).length +
      " | " +
      items!.filter((p) => p.readiness.coordinates).length +
      " | " +
      items!.filter((p) => p.readiness.drilling).length +
      " | " +
      items!.filter((p) => p.readiness.fastenings).length +
      " |\n";
  report +=
    "\nWzór: kompletna rodzinna baza współrzędnych szablonu. Zawias DCHCB wymaga resolvera montażu v1 (NF/K), dlatego jego szablon ogólny ma unknown, mimo obsługi określonej aplikacji. Placement w indeksie jest konserwatywnym skrótem gotowości wzoru; wynik konkretnego montażu oblicza resolver. Brak bryły oznacza brak pełnych wymiarów potrzebnych do reprezentacji, nie brak SKU.\n";
  for (const index of lib.search()) {
    const e = lib.get(index);
    report +=
      "\n## " +
      index.sku +
      " @" +
      index.version +
      " — " +
      index.family +
      "\n\nStatus: " +
      Object.entries(e.readiness)
        .map(([k, v]) => k + "=" + v)
        .join(", ") +
      ".\n\n";
    for (const c of e.product.conflicts)
      report +=
        "- Konflikt " +
        c.field +
        ": " +
        c.reason +
        " [" +
        c.sources.join(", ") +
        "].\n";
    report += "\nBraki:\n\n";
    for (const { path, fact } of collectFacts(e.product).filter(
      (x) => x.fact.state === "unknown",
    ))
      report +=
        "- " +
        path +
        ": " +
        (fact.state === "unknown" ? fact.reason : "") +
        "\n";
    report +=
      "\nŹródła parametrów: " +
      [...new Set(collectFacts(e.product).flatMap((x) => x.fact.sources))].join(
        ", ",
      ) +
      ". Pełne wartości/statusy i strony: public/hardware/gtv.v2.json.\n";
  }
  out["docs/hardware/CATALOGUE_COMPLETENESS.md"] = report.trimEnd() + "\n";
  for (const [key] of technologyCases) {
    const e = technologyExample(key),
      result = createTechnologySession(e.cabinet, e.plan, lib).result;
    out["examples/hardware/v2/" + key + ".json"] = json({
      exampleVersion: 1,
      cabinet: e.cabinet,
      plan: e.plan,
    });
    const target =
      result.scene.parts.find((p) =>
        key === "edge-drill"
          ? p.role === "bottom"
          : p.id === result.operations[0]?.partId,
      ) ?? result.scene.parts[0];
    out["examples/hardware/drawings/" + key + ".svg"] =
      renderSheetSvg(
        buildSheetDrawing(target, result.operations, result.scene.world),
      ) + "\n";
  }
  for (const family of Object.keys(counts)) {
    const rows = lib.search({
      family: family as (typeof lib.data.products)[number]["family"],
    });
    const first = lib.get(rows[0]);
    const familyExample = catalogueExample(first.product);
    let guide =
      "# GPTMEBLE — AI: " +
      family +
      "\n\nGenerowane z katalogu " +
      lib.data.version +
      ". To osobny kontrakt hardware v2, nie pola publicznego projektu v1. Wybieraj SKU i rolę istniejącej płyty, nie wpisuj każdego otworu. mm, stopnie; X szerokość, Y do góry, Z front. Płyta: prawoskrętne UVN, N=U×V, A=N=T, B=N=0; krawędzie U0/U1/V0/V1. Fizyczne UV nie są lustrzane. Dokładna migracja: docs/hardware/TECHNOLOGY_V2.md.\n\nZachowuj ID części i montażu oraz przypięte wersje. Nie zmieniaj projektu, aby ukryć brak zgodności. Nie wymyślaj pilotów, śrub ani tolerancji. Brak danych = unknown. Politykę warsztatową deklaruj oddzielnie (authority workshop). Brak drawer-side/drawer-back/drawer-bottom oznacza wymaganie, nie nową formatkę. Ruch jest przybliżony. Gotowość produkcyjna wynika z konkretnego montażu; sam model 3D jej nie potwierdza.\n\n";
    guide +=
      "## Dostępne konfiguracje tej rodziny\n\n| SKU | Wersja | Montaż | Długość | Rozstaw | Kąt |\n|---|---:|---|---:|---:|---:|\n";
    for (const r of rows)
      guide +=
        "| " +
        r.sku +
        " | " +
        r.version +
        " | " +
        r.mounting +
        " | " +
        (r.length ?? "unknown") +
        " | " +
        (r.pitch ?? "unknown") +
        " | " +
        (r.angle ?? "unknown") +
        " |\n";
    guide +=
      "\n## Reguły rodziny\n\n" +
      first.product.notes.map((n) => "- " + n).join("\n") +
      "\n\nSzablony (rola → typ → powierzchnia; pozycje i parametry oblicza silnik):\n\n";
    guide +=
      first.templates
        .map(
          (t) =>
            "- " +
            t.key +
            ": " +
            t.targetRole +
            " → " +
            t.kind +
            " → " +
            t.face,
        )
        .join("\n") + "\n\n";
    guide +=
      "## Kontrakt intencji\n\nPlan: {hardwareSchemaVersion:2,cabinetId,legacyIntents:[],mounts:[],workshopOperations:[]}. legacyIntents zachowuje kontrakt v1 (hinge,handle,slide). mounts ma cztery warianty:\n\n";
    guide +=
      "- attach: id, product {manufacturer,sku,version}, kind attach, bindings {rola:partId}, face A/B/U0/U1/V0/V1, anchor [0..1,0..1], offset [mm,mm], angle 0/90/180/270. Kotwica liczona w fizycznej płaszczyźnie wskazanej części. Wzór zewnętrznego widoku jest mapowany raz; uchwyt znajduje się po stronie przeciwnej do wejścia śruby.\n- row: id,product,kind row,partId,face,start,pitch,count 1..100,columns [mm]. Tylko support.shelf. Rozstaw rzędu jest intencją warsztatową.\n- joint: id,product,kind joint,sideId,crossId,stations [mm wzdłuż Z]. Tylko confirmat/dowel/cam, stykający bok YZ i płyta XZ. Brak baz mimośrodu pozostawia UV unknown.\n- undermount: id,product,kind undermount,leftId,rightId,drawerWall,height,frontSetback. SKW=światło−49 oznacza wnętrze szuflady; zewnętrzna=SKW+2×drawerWall. Długość=NL−10, minimalna głębokość=NL+10+frontSetback. Brak rzeczywistych płyt skrzynki jest raportowany.\n\nworkshopOperations to opcjonalne operacje v2, wyłącznie authority workshop. Zwykła odpowiedź AI powinna użyć mounts, bez samodzielnego generowania operacji.\n\n";
    guide +=
      "## Przykład struktury i modyfikacja\n\nPoniższy przykład to działający scenariusz tej rodziny; dla zawiasów używa wyłącznie zweryfikowanego DCHCB H0. Dla nowego SKU zastosuj rolę i szablony powyżej, pobierz aktualny plan z aplikacji i zachowaj jego ID. Nie obiecuj nieobsługiwanej mechaniki. Odpowiedz samym JSON planu.\n\n```json\n" +
      JSON.stringify(familyExample.plan, null, 2) +
      "\n```\n\nPełne schematy: public/hardware/plan.v2.schema.json, catalogue.v2.schema.json, operation.v2.schema.json. Mały indeks wszystkich produktów: public/hardware/index.v2.json; pełnych danych wszystkich rodzin nie trzeba wklejać w każdy prompt.\n";
    out["public/hardware/ai/" + family + ".md"] = guide;
  }
  return out;
}
