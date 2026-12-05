import { API_VERSION } from "../api";
import {
  getProjectSchema,
  MAX_IMPORT_BYTES,
  MAX_PARTS,
} from "../domain/schema";
import {
  cabinetConstraints,
  cabinetMetrics,
  deriveCabinet,
} from "../domain/cabinet";
import { exampleProject, listTypes } from "../library";
import { capabilities } from "../library/capabilities";

export function stableJson(value: unknown): string {
  if (Array.isArray(value)) return "[" + value.map(stableJson).join(",") + "]";
  if (value !== null && typeof value === "object")
    return (
      "{" +
      Object.entries(value)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([k, v]) => JSON.stringify(k) + ":" + stableJson(v))
        .join(",") +
      "}"
    );
  return JSON.stringify(value) ?? "null";
}
/** Non-security change identifier, stable in the browser and CLI; not a signature. */
export function fingerprint(value: unknown): string {
  let hash = 14695981039346656037n;
  for (const byte of new TextEncoder().encode(stableJson(value)))
    hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * 1099511628211n);
  return "fnv1a64:" + hash.toString(16).padStart(16, "0");
}
export function getAiContract() {
  return {
    documentationVersion: 2,
    apiVersion: API_VERSION,
    projectSchema: getProjectSchema(),
    types: listTypes(),
    coordinates: {
      units: "mm",
      x: "szerokość",
      y: "wysokość / góra",
      z: "głębokość, front +Z",
      origin: "lewy dolny tylny narożnik",
      rotation: "rotationYDeg: prawoskrętnie, 90°: [x,y,z] -> [z,y,-x]",
    },
    limits: { importBytes: MAX_IMPORT_BYTES, parts: MAX_PARTS },
    derived: Object.entries(cabinetMetrics).map(([id, definition]) => ({
      id,
      label: definition.label,
      dependsOn: definition.dependsOn,
      formula: definition.formula,
    })),
    constraints: cabinetConstraints.map(
      ({ id, path, description, condition }) => ({
        id,
        path,
        description,
        condition,
      }),
    ),
    capabilities,
    example: exampleProject(),
  };
}
export function contractFingerprint() {
  return fingerprint(getAiContract());
}
export function createAiDocumentation(): string {
  const contract = getAiContract();
  const demo = contract.example.objects.find((o) => o.type === "cabinet.basic");
  const summary =
    demo?.type === "cabinet.basic" ? deriveCabinet(demo.params) : null;
  const unsupported = contract.capabilities
    .filter((c) => !c.supported)
    .map((c) => c.id)
    .join(", ");
  const lines = [
    "# GPTMEBLE — kontrakt dla AI",
    "",
    `Wygenerowano z definicji aplikacji. API ${contract.apiVersion}, schemaVersion: 1. Identyfikator kontraktu: ${contractFingerprint()}.`,
    "",
    "## Zadanie modelu",
    "Na podstawie opisu lub obrazu przygotuj kompletny projekt JSON. Zwróć sam JSON, bez Markdown, komentarzy i skryptów. Bez skali najpierw poproś o podstawowe wymiary; jawne oszacowania zapisz w assumptions. Nie nazywaj oszacowań pomiarami.",
    "Rozwijamy jeden uniwersalny generator szafki. Używaj wyłącznie typów i parametrów rzeczywiście wymienionych poniżej. Plan architektury nie rozszerza bieżącego importera. Pomocniczy panel służy zgodności alfa, nie rozwojowi innych kategorii mebli.",
    'Jeżeli wymaganie jest niemożliwe konstrukcyjnie, zwróć {"status":"rejected","reason":"konkretna przyczyna"}. Jeżeli wymaga nieobsługiwanej funkcji, zwróć {"status":"unsupported","features":["id-z-listy-poniżej"],"reason":"konkretne ograniczenie"}. Te odpowiedzi są do oceny w AI Lab, nie do importu projektu. Nie pomijaj po cichu wymaganego elementu i nie dodawaj go jako dowolnego pola.',
    'Niepoprawne dane wejściowe lub żądanie pola zabronionego przez schemat również odrzuć jako rejected. Nie naprawiaj ich potajemnie. Gdy funkcja jest nieobsługiwana, rozpoznaj to przed pytaniem o brakujące wymiary. Dla obsługiwanego mebla bez niezbędnych danych lub przy sprzecznych wymaganiach zwróć {"status":"needs_clarification","missing":["width","height","depth"],"questions":["Pytanie o brakujące dane"],"reason":"co wymaga ustalenia"}. W missing podaj wyłącznie potrzebne pola: width, height, depth lub objectCount. Gabarytów domyślnych używaj tylko po wybraniu przykładu przez użytkownika; nie zgaduj ich dla zdjęcia bez skali. Pytanie nie jest projektem do importu.',
    "",
    "## Jednostki i układ współrzędnych",
    "```json",
    JSON.stringify(contract.coordinates, null, 2),
    "```",
    "Wymiary zewnętrzne szafki obejmują nakładane plecy i fronty. Boki mają pełną wysokość, wieńce i półki są między bokami. Półki mają jednakową głębokość i równe światła. Zawias lewego/jedynego frontu jest na lewej, prawego na prawej zewnętrznej krawędzi. Otwarcie jest stanem widoku 0–110°; nie zmienia formatek.",
    "Formatki: plane xy -> width=X,height=Y,thickness=Z; yz -> width=Z,height=Y,thickness=X; xz -> width=X,height=Z,thickness=Y. Krawędzie top/bottom/left/right są względem lokalnego prostokąta. Nominalne wymiary bez korekty na okleiny.",
    "",
    "## Dostępne typy i wartości domyślne",
    "Domyślne wartości służą do uzupełniania prostego opisu przez AI. Zapisany projekt v1 nadal wymaga wszystkich pól schematu. Nie musisz pytać użytkownika o każdą wartość domyślną; wskaż istotne założenia. Materiały wszystkich odwołań muszą istnieć w materials, również dla wyłączonych pleców/frontów.",
  ];
  for (const type of contract.types) {
    lines.push(
      "",
      `### ${type.typeId} · wersja ${type.version} · ${type.label}`,
      "",
      "| Parametr | Znaczenie | Domyślna wartość |",
      "|---|---|---|",
    );
    for (const field of type.fields)
      lines.push(
        `| ${field.key} | ${field.label} | \`${JSON.stringify((type.defaults as Record<string, unknown>)[field.key])}\` |`,
      );
    lines.push(
      "",
      "Pełny schemat parametrów i zakresy:",
      "```json",
      JSON.stringify(type.parameterSchema, null, 2),
      "```",
    );
  }
  lines.push(
    "",
    "## Zależności i reguły konstrukcyjne",
    "",
    "| Wynik | Zależności | Wzór |",
    "|---|---|---|",
  );
  for (const derived of contract.derived)
    lines.push(
      `| ${derived.id} | ${derived.dependsOn.join(", ")} | \`${derived.formula}\` |`,
    );
  for (const rule of contract.constraints)
    lines.push(
      `- ${rule.id}: wymagane ${rule.condition}; w razie naruszenia: ${rule.description}`,
    );
  lines.push("", "## Obsługiwane funkcje i ograniczenia");
  for (const feature of contract.capabilities)
    lines.push(
      `- ${feature.id}: **${feature.supported ? "obsługiwane" : "nieobsługiwane"}** — ${feature.description}`,
    );
  lines.push(
    "",
    `Import do ${contract.limits.importBytes} bajtów UTF-8, maksymalnie ${contract.limits.parts} części. Pozostałe granice, wymagane pola, ID i liczebności są w pełnym schemacie poniżej. JSON Schema opisuje strukturę; powyższe zależności i poprawne referencje sprawdza dodatkowo walidator domeny. Nie dodawaj nieznanych pól.`,
    "",
    "## Modyfikowanie istniejącego projektu",
    "1. Odczytaj cały przekazany projekt. Zwróć kompletny projekt, nie opis zmiany ani fragment params.",
    "2. Zachowaj schemaVersion, units, ID projektu, istniejących obiektów i materiałów. Zmień tylko parametry wskazane przez użytkownika; zachowaj pozostałe obiekty, położenie, obrót, materiały i assumptions.",
    "3. Nie przeliczaj i nie dopisuj wygenerowanych części do objects. Silnik wyliczy je z params. Dodawany obiekt musi mieć nowe unikalne ID.",
    "4. Sprawdź dodatnie wnętrze, światła i fronty po zmianie. Nie naprawiaj nieprawidłowego żądania przez cichą zmianę innych parametrów; zgłoś problem.",
    `5. Nie dodawaj pól dla nieobsługiwanych funkcji (${unsupported}); rozpoznaj ograniczenie według listy capabilities.`,
    "",
    "## Pełny schemat projektu JSON Schema 2020-12",
    "```json",
    JSON.stringify(contract.projectSchema, null, 2),
    "```",
    "",
    "## POPRAWNY PRZYKŁAD",
    "```json",
    JSON.stringify(contract.example, null, 2),
    "```",
    "",
    summary
      ? `Szafka referencyjna daje ${summary.partCount} części; głębokość korpusu ${summary.bodyDepth} mm; ${summary.doorWidth === null ? "bez frontów" : `front ${summary.doorWidth} × ${summary.doorHeight} mm`}. Wartości obliczono ze wspólnych definicji konstrukcyjnych. To projekt parametryczny, bez certyfikacji wykonawczej.`
      : "Przykład jest projektem parametrycznym, bez certyfikacji wykonawczej.",
  );
  return lines.join("\n") + "\n";
}
