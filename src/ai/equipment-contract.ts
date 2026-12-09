import { z } from "zod";
import { projectV2Schema } from "../domain/schema";
import {
  cabinetEquipmentSchema,
  resolveDoorSettings,
} from "../domain/equipment";
import { equipmentCatalogue } from "../engine/cabinet/equipment";
import { fingerprint } from "./contract";
import { BASIC_DOOR_POLICY } from "../domain/equipment-policy";
import { cabinetConstraints, cabinetMetrics } from "../domain/cabinet";
import { CABINET_CORE_POLICY } from "../domain/construction-policy";
import { coreEquipmentCatalogue } from "../engine/cabinet/equipment";

export const equipmentProjectExample = {
  schemaVersion: 2,
  objects: [
    {
      id: "cabinet",
      type: "cabinet.basic",
      params: {
        width: 600,
        height: 720,
        depth: 560,
        shelfCount: 1,
        doorCount: 1,
      },
    },
  ],
  equipment: [{ cabinetId: "cabinet" }],
};
export const coreEquipmentProjectExamples = ["adjustable", "fixed"].map(
  (kind) => ({
    ...structuredClone(equipmentProjectExample),
    equipment: [
      {
        cabinetId: "cabinet",
        policy: CABINET_CORE_POLICY.id,
        catalogueVersion: "2.1.0",
        shelves: { kind },
        carcass: { system: "confirmat" },
      },
    ],
  }),
);
/** Short consumer prompt is generated from the same real defaults, policy and valid example. */
export function createQuickStart() {
  const defaults = projectV2Schema.parse(coreEquipmentProjectExamples[0]);
  const cabinet = defaults.objects[0];
  return (
    [
      "# GPTMEBLE — Quick Start dla ChatGPT",
      "Zwróć sam JSON jak w przykładzie. Zmieniaj gabaryty i intencję, nie licz współrzędnych okuć ani wierceń.",
      "Obsługiwane: jeden cabinet.basic (typeVersion:1), drzwi nakładane 1–2, otwieranie zawiasowe z uchwytem, półki stałe/regulowane, połączenia confirmat/dowel/cam/none. Nie dodawaj szuflad, podstaw ani sekcji — nie są jeszcze publicznie wdrożone.",
      "Wymiary mm; X=szerokość, Y=wysokość, Z=głębokość, front +Z. Zdjęcie bez skali wymaga pytania o wymiary, założenia zapisz w assumptions.",
      `Domyślne parametry z aktualnej definicji: ${JSON.stringify(cabinet.params)}. Materiały: ${defaults.materials.map((m) => m.id).join(", ")}.`,
      `Reguła ${CABINET_CORE_POLICY.id}, katalog2.1.0. Domyślne wyposażenie drzwi: ${JSON.stringify(resolveDoorSettings(defaults.equipment[0], "cabinet/door/0"))}.`,
      "shelves.kind: fixed lub adjustable. Regulowana otrzymuje automatycznie cztery podpórki i rzędy otworów, luz1 mm/stronę, siatkę32 mm (reguły warsztatowe, nie normy producenta). carcass.system: confirmat, dowel, cam lub none. Cam ma niepotwierdzony trzpień i osadzenie.",
      'Auto nie wymaga SKU. Opcjonalny wybór support/connector/doors.hinges/doors.handle: {"mode":"auto"}, {"mode":"manual","product":{"manufacturer":"GTV","sku":"…","version":1}}, {"mode":"generic"} lub {"mode":"none"}. Manual nigdy nie jest cicho zastępowany.',
      "Dla18 mm/szczeliny3 jest zestaw FCHC090 H0 NF15/K4. Nie zmieniaj szczelin, by dopasować inne okucie. Ruch przybliżony; niepełne piloty, mocowania i tolerancje blokują zatwierdzenie produkcyjne. Nie dodawaj własnych otworów, productionReady ani skryptów.",
      "Przy modyfikacji zachowaj istniejące ID, policy, catalogueVersion i pozostałe pola. Nie zmieniaj wersji dawnego projektu bez jawnego polecenia. Pełny schemat: AI_CONTRACT_V2.md.",
      "```json",
      JSON.stringify(coreEquipmentProjectExamples[0], null, 2),
      "```",
      "",
    ]
      .join("\n\n")
      .trimEnd() + "\n"
  );
}
export function getEquipmentContract() {
  const parsed = cabinetEquipmentSchema.parse({ cabinetId: "cabinet" });
  return {
    version: "2.1.0-alpha",
    layoutPolicy: BASIC_DOOR_POLICY,
    corePolicy: CABINET_CORE_POLICY,
    constructionRules: cabinetConstraints.map(
      ({ id, path, description, condition }) => ({
        id,
        path,
        description,
        condition,
      }),
    ),
    dependencies: Object.entries(cabinetMetrics).map(([id, rule]) => ({
      id,
      label: rule.label,
      dependsOn: rule.dependsOn,
      formula: rule.formula,
    })),
    projectSchema: z.toJSONSchema(projectV2Schema, { io: "input" }),
    equipmentDefaults: resolveDoorSettings(parsed, "cabinet/door/0"),
    products: equipmentCatalogue()
      .search()
      .filter((p) => ["hinge.cup", "handle.bar"].includes(p.family))
      .map(({ manufacturer, sku, version, family, pitch }) => ({
        manufacturer,
        sku,
        version,
        family,
        ...(pitch === undefined ? {} : { pitch }),
      })),
    example: equipmentProjectExample,
  };
}
/** A separate explicit v2 guide: historic v1 prompts and benchmark fingerprints stay intact. */
export function createEquipmentInstructions() {
  const contract = getEquipmentContract();
  return (
    [
      "# GPTMEBLE — projekt v2 i intencja wyposażenia",
      `Wygenerowano z definicji aplikacji. Kontrakt ${contract.version}; fingerprint ${fingerprint(contract)}.`,
      "Zwróć sam JSON projektu (ewentualnie blok json). Wszystko działa lokalnie; nie potrzebujesz klucza API.",
      "Projekt v1 nadal jest obsługiwany. Nowe wyposażenie wymaga schemaVersion:2. Obiekt cabinet.basic pozostaje typeVersion:1: jeden generator i zachowane ID płyt. panel.rect v1 służy zgodności; nie zastępuj nim szafki.",
      "Jednostki mm; X szerokość, Y wysokość, Z głębokość; front +Z, lokalny początek lewy dolny tylny narożnik. position i rotationYDeg są transformacją obiektu.",
      "Podawaj gabaryty i intencję. Pominięte pola otrzymują jawne wartości domyślne ze schematu. Nie obliczaj współrzędnych płyt, śrub ani otworów. Wymiary są nominalne, bez korekty oklein. Bez skali zdjęcia oznacz założenia w assumptions.",
      "Dziedziczenie drzwi: basic-door@1 → equipment.doors → equipment.doorOverrides po stabilnym partId. Brak pola w nadpisaniu przywraca dziedziczenie; none wyłącza jawnie. auto dobiera tylko spośród profili sprawdzonych względem rzeczywistej geometrii; manual zachowuje wskazaną wersję produktu także po utracie kompatybilności; generic pozostawia wymaganie unknown, bez wymyślonych wierceń.",
      "Modyfikacja: pobierz aktualny JSON, zachowaj id szafki, wersje produktów i niezmieniane pola. Zmień tylko żądane params lub intencję. Drzwi mają ID <cabinetId>/door/0 i /door/1. Nadpisania nieaktywnych drzwi są zachowywane. To root i maksymalnie dwoje drzwi; pełne sekcje, szuflady i podstawy nie są jeszcze częścią tego kontraktu.",
      "Nie zmieniaj szczeliny ani grubości, aby ukryć brak zgodnego zawiasu. basic-door@1/katalog2.0.0 nadal nie potwierdza NF15/K. Jawne cabinet-core@1/katalog2.1.0 dodaje FCHC090BEO H0 NF15/K4 (front16–18). To nie jest alias FCHC09BEO. Nie przenoś tabel lub pilotów pomiędzy SKU. Nieznane wymiary, nośność i śruby pozostają unknown. Nie dodawaj productionReady.",
      "cabinet-core@1 obsługuje shelves.kind fixed/adjustable, support auto/manual/generic/none, clearance domyślnie1 mm/stronę, gridPitch32 mm. carcass.system confirmat/dowel/cam/none i connector auto/manual/generic/none. Brak shelves oznacza półki stałe; brak carcass oznacza niewybrane połączenia. Reguła32/37/50 mm jest warsztatowa. Cam wymaga nadal potwierdzonego trzpienia i osadzenia. Formatki i operacje oblicza jeden silnik. Partycje nie istnieją — nie wymyślaj ich ID.",
      "Rozmieszczenie 2–6 zawiasów jest regułą poglądową, nie obliczeniem nośności. Ruch wieloczłonowy jest przybliżony. SVG może zawierać nieznane średnice/głębokości: nie jest zatwierdzonym plikiem CNC. Krótka instrukcja: CHATGPT_QUICK_START.md.",
      "## Nowa intencja konstrukcyjna",
      JSON.stringify(
        {
          policy: CABINET_CORE_POLICY,
          examples: coreEquipmentProjectExamples,
          products: coreEquipmentCatalogue()
            .search()
            .filter((p) => p.version === 2 || p.sku === "ZM-FCHC090BEO"),
        },
        null,
        2,
      ),
      "## Projekt z aktualną intencją konstrukcyjną (domyślna szczelina3 mm)",
      "```json",
      JSON.stringify(coreEquipmentProjectExamples[0], null, 2),
      "```",
      "## Przykład zgodności z poprzednim basic-door@1 (NF15 pozostaje nierozwiązane)",
      "```json",
      JSON.stringify(contract.example, null, 2),
      "```",
      "## Domyślne wyposażenie drzwi",
      "```json",
      JSON.stringify(contract.equipmentDefaults, null, 2),
      "```",
      "## Jawna reguła poglądowego rozmieszczenia (nie dane producenta)",
      JSON.stringify(contract.layoutPolicy, null, 2),
      "## Reguły konstrukcyjne i zależności z definicji silnika",
      "```json",
      JSON.stringify(
        {
          rules: contract.constructionRules,
          dependencies: contract.dependencies,
        },
        null,
        2,
      ),
      "```",
      "## Istniejące profile — dostępność nie oznacza zgodności konkretnego zastosowania",
      "```json",
      JSON.stringify(contract.products, null, 2),
      "```",
      "## Aktualny schemat wejścia projektu",
      "```json",
      JSON.stringify(contract.projectSchema, null, 2),
      "```",
      "",
    ]
      .join("\n\n")
      .trimEnd() + "\n"
  );
}
