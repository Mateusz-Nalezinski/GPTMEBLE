import { mkdirSync, writeFileSync } from "node:fs";
import { z } from "zod";
import {
  librarySchema,
  hardwarePlanSchema,
  operationSchema,
  mountingPointSchema,
  mountingPlaneSchema,
  familyModelSchema,
  type Fact,
} from "../src/hardware/schema";
import { gtvLibrary } from "../src/hardware/gtv";
import { hardwareFamilies } from "../src/hardware/catalog";
import { hardwareExample, demoCabinetInput } from "../src/hardware/examples";
import { catalogueArtifacts } from "./catalogue-artifacts";
function facts(
  value: unknown,
  path = "",
): Array<{ path: string; fact: Fact<unknown> }> {
  if (!value || typeof value !== "object") return [];
  if ("state" in value && "sources" in value) {
    const f = value as Fact<unknown>;
    return [
      { path, fact: f },
      ...(f.state === "known" ? facts(f.value, path + ".value") : []),
    ];
  }
  return Object.entries(value).flatMap(([key, v]) =>
    facts(v, path ? `${path}.${key}` : key),
  );
}
export function hardwareArtifacts() {
  const schemas = {
    "library.v1.schema.json": librarySchema,
    "model.v1.schema.json": familyModelSchema,
    "plan.v1.schema.json": hardwarePlanSchema,
    "operation.v1.schema.json": operationSchema,
    "mount-point.v1.schema.json": mountingPointSchema,
    "mount-plane.v1.schema.json": mountingPlaneSchema,
  };
  const result: Record<string, string> = {},
    json = (v: unknown) => JSON.stringify(v, null, 2) + "\n";
  for (const [name, schema] of Object.entries(schemas))
    result[`public/hardware/${name}`] = json(
      z.toJSONSchema(schema, { reused: "ref" }),
    );
  result["public/hardware/gtv.v1.json"] = json(gtvLibrary);
  result["public/hardware/families.v1.json"] = json(hardwareFamilies);
  result["examples/hardware/cabinet.p1.json"] = json(demoCabinetInput);
  for (const mode of ["front", "drawer"] as const)
    result[`examples/hardware/${mode}.plan.v1.json`] = json(
      hardwareExample(mode).plan,
    );
  let guide =
    "# GPTMEBLE — wewnętrzny kontrakt okuć v1\n\nGenerowane przez `npm run schema` z rzeczywistych definicji. Nie jest to rozszerzenie publicznego JSON projektu v1. Używaj osobnego planu hardwareSchemaVersion: 1 w laboratorium `?hardwareLab=1` lub wewnętrznym API resolveHardware. Nie dodawaj okuć do publicznego projektu v1.\n\n";
  guide +=
    "## Reguły\n\nJednostki mm, kąty stopnie, obciążenie kg. Układ prawoskrętny: X szerokość, Y do góry, Z front. Płyty mają lokalny początek w dolnym tylnym narożniku. UV: XY→X,Y; YZ→Z,Y; XZ→X,Z; N jest osią grubości. Nazwy front/back operacji oznaczają +N/−N lokalnej płyty, a nie globalny front mebla. Krawędzie left/right oraz bottom/top odnoszą się do U/V. Współrzędne operacji są lokalne dla płyty, bez powtórnego obrotu/przesunięcia szafki.\n\nKażdy parametr produkcyjny to fact: known {value,verification,sources,note} albo unknown {reason,sources}. Brak danych nie jest zerem. Statusy: documented, cross-checked, measured, derived, approximate. Nie dopisuj domyślnych średnic, gwintów, obciążeń ani luzów. Montaż przyjmuje stabilne ID z bindings/parts, klucze zawiasów są jawne i nie zależą od kolejności tablicy. Wersja SKU i generatora jest przypięta. Jedyna bieżąca sekcja: root.\n\nSzafka pozostaje wynikiem jednego generatora P1; formatki nie są przerabiane przez JSON. Operacje to plan technologiczny, nie polecenia CSG/CNC. Geometria wizualna, kolizje i wiercenia są oddzielne. Ruch zawiasu i segmentów prowadnicy jest przybliżony; wynik nigdy nie certyfikuje braku kolizji rzeczywistego mechanizmu. Dane mocowań są wymaganiami BOM, a nie automatycznym doborem wkrętu.\n\n";
  guide +=
    "## Rodziny\n\n| ID | Rodzina | Stan | Zależności |\n|---|---|---|---|\n" +
    hardwareFamilies
      .map((f) => `| ${f.id} | ${f.label} | ${f.status} | ${f.dependsOn} |`)
      .join("\n") +
    "\n\n";
  guide +=
    "## Produkty i rzeczywiste parametry\n\nBrak niejawnych domyślnych parametrów produkcyjnych. Minimalny wybór AI: wersjonowany produkt, stabilne płyty oraz intencja. Poniżej wszystkie fakty z bieżącej biblioteki (zagnieżdżone fakty w tabelach zachowują własne statusy w JSON).\n\n";
  let missing =
    "# Brakujące dane GTV — raport generowany\n\nUnknown blokuje gotowość odpowiedniej operacji. To przegląd dokumentacji, nie pomiar fizyczny. Patrz również GTV_CATALOG_ANALYSIS.md oraz HARDWARE_ENGINE.md.\n\n";
  for (const p of gtvLibrary.products) {
    guide += `### ${p.manufacturer} ${p.sku} @ ${p.version}\n\n${p.label}, rodzina ${p.family}, generator ${p.generatorVersion}.\n\n| Pole | Wartość/status | Źródła |\n|---|---|---|\n`;
    const list = facts(p);
    guide +=
      list
        .map(
          ({ path, fact: f }) =>
            `| ${path} | ${f.state === "known" ? `${JSON.stringify(f.value).replaceAll("|", "/")} (${f.verification})` : `unknown: ${f.reason}`} | ${f.sources.join(", ")} |`,
        )
        .join("\n") + "\n\n";
    missing +=
      `## ${p.sku}\n\n` +
      list
        .filter((f) => f.fact.state === "unknown")
        .map(
          (f) =>
            `- ${f.path}: ${f.fact.state === "unknown" ? f.fact.reason : ""}`,
        )
        .join("\n") +
      "\n\n";
  }
  guide +=
    "## Źródła\n\n" +
    gtvLibrary.sources
      .map(
        (s) =>
          `- ${s.id}: [${s.title}](${s.url})${s.pdfPage ? `, PDF ${s.pdfPage}${s.printedPage ? `, druk ${s.printedPage}` : ""}` : ""}; sprawdzono ${s.checkedAt}.`,
      )
      .join("\n") +
    "\n\n";
  guide +=
    "## Tworzenie i modyfikacja\n\nPobierz plan bieżącej szafki. Zachowuj cabinetId, sectionId, partId/doorId/sideId i trwałe klucze mounts[].key. Modyfikuj wyłącznie żądaną intencję. Nie wyliczaj samodzielnie otworów ani nie zmieniaj wymiarów szafki, żeby dopasować SKU. Silnik wyliczy operacje i zgłosi sprzeczność. DCHCB H0 obsługuje wyłącznie udokumentowane pary NF/K: 17/3, 18/4, 19/5 dla frontu 16–18 mm; nie interpoluj. Typowa szafka v1 ze szczeliną 3 mm może nie pasować. PRESTIGE: nominalny wymiar zewnętrzny szuflady = światło − 2×12.7; szerokość nie większa od długości nominalnej 450. Tolerancja montażowa unknown.\n\nPrzykład działa z examples/hardware/cabinet.p1.json; przy innym projekcie użyj jego rzeczywistych ID:\n\n```json\n" +
    JSON.stringify(hardwareExample().plan, null, 2) +
    "\n```\n\nPełne zamknięte schematy:\n\n";
  for (const [name] of Object.entries(schemas))
    guide += `### ${name}\n\n\`\`\`json\n${result[`public/hardware/${name}`].trim()}\n\`\`\`\n\n`;
  result["public/hardware/AI_GUIDE.md"] = guide.trimEnd() + "\n";
  result["docs/hardware/MISSING_DATA.md"] = missing.trimEnd() + "\n";
  return { ...result, ...catalogueArtifacts() };
}
export function generateHardwareArtifacts() {
  for (const [path, value] of Object.entries(hardwareArtifacts())) {
    mkdirSync(path.slice(0, path.lastIndexOf("/")), { recursive: true });
    writeFileSync(path, value);
  }
}
