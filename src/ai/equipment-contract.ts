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
export function getEquipmentContract() {
  const parsed = cabinetEquipmentSchema.parse({ cabinetId: "cabinet" });
  return {
    version: "2.0.0-alpha",
    layoutPolicy: BASIC_DOOR_POLICY,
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
      "Nie zmieniaj szczeliny ani grubości, aby ukryć brak zgodnego zawiasu. Dla boku18/szczeliny3 obecna biblioteka nie potwierdza NF15/K; program pokaże blokadę. Nie przenoś tabel lub pilotów pomiędzy SKU. Nieznane wymiary, nośność i śruby pozostają unknown w wyniku. Nie dodawaj pola productionReady do projektu.",
      "Rozmieszczenie 2–6 zawiasów jest regułą poglądowego układu, nie obliczeniem nośności. Ruch wieloczłonowy jest przybliżony. Podparcie półek i połączenia korpusu są nierozwiązanymi wymaganiami. SVG może zawierać nieznane średnice/głębokości: nie jest zatwierdzonym plikiem CNC.",
      "## Minimalny poprawny projekt (szczelina domyślna 3 mm; zgodność okuć wymaga oceny)",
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
