# GPTMEBLE — kontrakt dla AI

Wygenerowano z definicji aplikacji. API 1.0.0, schemaVersion: 1. Identyfikator kontraktu: fnv1a64:1fa7a34c08c8b5c7.

## Zadanie modelu
Na podstawie opisu lub obrazu przygotuj kompletny projekt JSON. Zwróć sam JSON, bez Markdown, komentarzy i skryptów. Bez skali najpierw poproś o podstawowe wymiary; jawne oszacowania zapisz w assumptions. Nie nazywaj oszacowań pomiarami.
Rozwijamy jeden uniwersalny generator szafki. Używaj wyłącznie typów i parametrów rzeczywiście wymienionych poniżej. Plan architektury nie rozszerza bieżącego importera. Pomocniczy panel służy zgodności alfa, nie rozwojowi innych kategorii mebli.
Jeżeli wymaganie jest niemożliwe konstrukcyjnie, zwróć {"status":"rejected","reason":"konkretna przyczyna"}. Jeżeli wymaga nieobsługiwanej funkcji, zwróć {"status":"unsupported","features":["id-z-listy-poniżej"],"reason":"konkretne ograniczenie"}. Te odpowiedzi są do oceny w AI Lab, nie do importu projektu. Nie pomijaj po cichu wymaganego elementu i nie dodawaj go jako dowolnego pola.
Niepoprawne dane wejściowe lub żądanie pola zabronionego przez schemat również odrzuć jako rejected. Nie naprawiaj ich potajemnie. Gdy funkcja jest nieobsługiwana, rozpoznaj to przed pytaniem o brakujące wymiary. Dla obsługiwanego mebla bez niezbędnych danych lub przy sprzecznych wymaganiach zwróć {"status":"needs_clarification","missing":["width","height","depth"],"questions":["Pytanie o brakujące dane"],"reason":"co wymaga ustalenia"}. W missing podaj wyłącznie potrzebne pola: width, height, depth lub objectCount. Gabarytów domyślnych używaj tylko po wybraniu przykładu przez użytkownika; nie zgaduj ich dla zdjęcia bez skali. Pytanie nie jest projektem do importu.

## Jednostki i układ współrzędnych
```json
{
  "units": "mm",
  "x": "szerokość",
  "y": "wysokość / góra",
  "z": "głębokość, front +Z",
  "origin": "lewy dolny tylny narożnik",
  "rotation": "rotationYDeg: prawoskrętnie, 90°: [x,y,z] -> [z,y,-x]"
}
```
Wymiary zewnętrzne szafki obejmują nakładane plecy i fronty. Boki mają pełną wysokość, wieńce i półki są między bokami. Półki mają jednakową głębokość i równe światła. Zawias lewego/jedynego frontu jest na lewej, prawego na prawej zewnętrznej krawędzi. Otwarcie jest stanem widoku 0–110°; nie zmienia formatek.
Formatki: plane xy -> width=X,height=Y,thickness=Z; yz -> width=Z,height=Y,thickness=X; xz -> width=X,height=Z,thickness=Y. Krawędzie top/bottom/left/right są względem lokalnego prostokąta. Nominalne wymiary bez korekty na okleiny.

## Dostępne typy i wartości domyślne
Domyślne wartości służą do uzupełniania prostego opisu przez AI. Zapisany projekt v1 nadal wymaga wszystkich pól schematu. Nie musisz pytać użytkownika o każdą wartość domyślną; wskaż istotne założenia. Materiały wszystkich odwołań muszą istnieć w materials, również dla wyłączonych pleców/frontów.

### cabinet.basic · wersja 1 · Szafka parametryczna

| Parametr | Znaczenie | Domyślna wartość |
|---|---|---|
| width | Szerokość | `900` |
| height | Wysokość | `2100` |
| depth | Głębokość | `400` |
| thickness | Grubość płyty | `18` |
| backThickness | Grubość pleców | `3` |
| shelfCount | Liczba półek | `5` |
| doorCount | Liczba frontów | `2` |
| gap | Szczelina frontów | `3` |
| materialId | Materiał korpusu | `"white"` |
| frontMaterialId | Materiał frontów | `"cream"` |
| backMaterialId | Materiał pleców | `"hdf"` |

Pełny schemat parametrów i zakresy:
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "width": {
      "type": "number",
      "exclusiveMinimum": 0,
      "maximum": 20000
    },
    "height": {
      "type": "number",
      "exclusiveMinimum": 0,
      "maximum": 20000
    },
    "depth": {
      "type": "number",
      "exclusiveMinimum": 0,
      "maximum": 20000
    },
    "thickness": {
      "type": "number",
      "exclusiveMinimum": 0,
      "maximum": 100
    },
    "backThickness": {
      "type": "number",
      "minimum": 0,
      "maximum": 100
    },
    "shelfCount": {
      "type": "integer",
      "minimum": 0,
      "maximum": 100
    },
    "doorCount": {
      "anyOf": [
        {
          "type": "number",
          "const": 0
        },
        {
          "type": "number",
          "const": 1
        },
        {
          "type": "number",
          "const": 2
        }
      ]
    },
    "gap": {
      "type": "number",
      "minimum": 0,
      "maximum": 50
    },
    "materialId": {
      "type": "string",
      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
    },
    "frontMaterialId": {
      "type": "string",
      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
    },
    "backMaterialId": {
      "type": "string",
      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
    }
  },
  "required": [
    "width",
    "height",
    "depth",
    "thickness",
    "backThickness",
    "shelfCount",
    "doorCount",
    "gap",
    "materialId",
    "frontMaterialId",
    "backMaterialId"
  ],
  "additionalProperties": false
}
```

### panel.rect · wersja 1 · Płyta prostokątna

| Parametr | Znaczenie | Domyślna wartość |
|---|---|---|
| width | Szerokość | `600` |
| height | Wysokość | `800` |
| thickness | Grubość płyty | `18` |
| materialId | Materiał płyty | `"white"` |
| grainAxis | Kierunek słojów | `"height"` |
| edges | Okleiny | `{}` |

Pełny schemat parametrów i zakresy:
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "width": {
      "type": "number",
      "exclusiveMinimum": 0,
      "maximum": 20000
    },
    "height": {
      "type": "number",
      "exclusiveMinimum": 0,
      "maximum": 20000
    },
    "thickness": {
      "type": "number",
      "exclusiveMinimum": 0,
      "maximum": 100
    },
    "materialId": {
      "type": "string",
      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
    },
    "grainAxis": {
      "type": "string",
      "enum": [
        "width",
        "height",
        "none"
      ]
    },
    "edges": {
      "type": "object",
      "properties": {
        "top": {
          "type": "string",
          "maxLength": 80
        },
        "bottom": {
          "type": "string",
          "maxLength": 80
        },
        "left": {
          "type": "string",
          "maxLength": 80
        },
        "right": {
          "type": "string",
          "maxLength": 80
        }
      },
      "additionalProperties": false
    }
  },
  "required": [
    "width",
    "height",
    "thickness",
    "materialId",
    "grainAxis",
    "edges"
  ],
  "additionalProperties": false
}
```

## Zależności i reguły konstrukcyjne

| Wynik | Zależności | Wzór |
|---|---|---|
| innerWidth | width, thickness | `width - 2 * thickness` |
| bodyDepth | depth, backThickness, doorCount, thickness | `depth - backThickness - (doorCount > 0 ? thickness : 0)` |
| shelfClearance | height, shelfCount, thickness | `(height - (shelfCount + 2) * thickness) / (shelfCount + 1)` |
| doorWidth | width, doorCount, gap | `doorCount > 0 ? (width - (doorCount + 1) * gap) / doorCount : null` |
| doorHeight | height, doorCount, gap | `doorCount > 0 ? height - 2 * gap : null` |
| partCount | shelfCount, doorCount, backThickness | `4 + shelfCount + doorCount + (backThickness > 0 ? 1 : 0)` |
- inner-width: wymagane innerWidth > 0; w razie naruszenia: Szerokość musi przekraczać dwie grubości boku.
- shelf-clearance: wymagane shelfClearance > 0; w razie naruszenia: Półki nie mieszczą się w wysokości korpusu.
- body-depth: wymagane bodyDepth > 0; w razie naruszenia: Brak dodatniej głębokości korpusu.
- front-clearance: wymagane doorCount = 0 lub (doorWidth > 0 i doorHeight > 0); w razie naruszenia: Szczeliny nie pozostawiają miejsca na fronty.

## Obsługiwane funkcje i ograniczenia
- cabinet: **obsługiwane** — Jeden generator cabinet.basic: gabaryty, korpus, nakładane plecy, wieńce, równo rozłożone półki, 0/1/2 fronty nakładane.
- materials: **obsługiwane** — Kolory materiałów; słoje i okleiny jako dane produkcyjne. Własne okleiny/słoje panel.rect, domyślne generatora szafki.
- panel: **obsługiwane** — Istniejący panel.rect jest pomocniczym elementem dla zgodności alfa; nie rozwijamy nowych kategorii mebli.
- drawers: **nieobsługiwane** — Szuflady, prowadnice i ich ruch.
- sections: **nieobsługiwane** — Podziały pionowe/poziome i zagnieżdżone sekcje.
- plinth: **nieobsługiwane** — Cokoły.
- legs: **nieobsługiwane** — Nóżki i regulatory wysokości.
- fillers: **nieobsługiwane** — Parametryczne blendy i reguły ich dopasowania.
- glass: **nieobsługiwane** — Szklane fronty, ramki i fizyczne materiały szkła.
- hardware: **nieobsługiwane** — Dobór okuć, zawiasów produkcyjnych i wiercenia.
- textures: **nieobsługiwane** — Renderowanie tekstur/dekorów producentów; textureAsset zachowywany jedynie jako referencja.
- cnc: **nieobsługiwane** — CNC, rozkrój, korekty technologiczne, STEP/DXF/PDF i kontrola konstrukcyjna.
- other-furniture: **nieobsługiwane** — Stoły, krzesła, łóżka i inne kategorie poza zakresem generatora szafki.

Import do 2097152 bajtów UTF-8, maksymalnie 5000 części. Pozostałe granice, wymagane pola, ID i liczebności są w pełnym schemacie poniżej. JSON Schema opisuje strukturę; powyższe zależności i poprawne referencje sprawdza dodatkowo walidator domeny. Nie dodawaj nieznanych pól.

## Modyfikowanie istniejącego projektu
1. Odczytaj cały przekazany projekt. Zwróć kompletny projekt, nie opis zmiany ani fragment params.
2. Zachowaj schemaVersion, units, ID projektu, istniejących obiektów i materiałów. Zmień tylko parametry wskazane przez użytkownika; zachowaj pozostałe obiekty, położenie, obrót, materiały i assumptions.
3. Nie przeliczaj i nie dopisuj wygenerowanych części do objects. Silnik wyliczy je z params. Dodawany obiekt musi mieć nowe unikalne ID.
4. Sprawdź dodatnie wnętrze, światła i fronty po zmianie. Nie naprawiaj nieprawidłowego żądania przez cichą zmianę innych parametrów; zgłoś problem.
5. Nie dodawaj pól dla nieobsługiwanych funkcji (drawers, sections, plinth, legs, fillers, glass, hardware, textures, cnc, other-furniture); rozpoznaj ograniczenie według listy capabilities.

## Pełny schemat projektu JSON Schema 2020-12
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "schemaVersion": {
      "type": "number",
      "const": 1
    },
    "units": {
      "type": "string",
      "const": "mm"
    },
    "id": {
      "type": "string",
      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
    },
    "name": {
      "type": "string",
      "minLength": 1,
      "maxLength": 150
    },
    "materials": {
      "minItems": 1,
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
          },
          "name": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100
          },
          "color": {
            "type": "string",
            "pattern": "^#[0-9a-fA-F]{6}$"
          },
          "textureAsset": {
            "type": "string",
            "pattern": "^asset:[a-zA-Z0-9._-]{1,80}$"
          }
        },
        "required": [
          "id",
          "name",
          "color"
        ],
        "additionalProperties": false
      }
    },
    "objects": {
      "maxItems": 200,
      "type": "array",
      "items": {
        "oneOf": [
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
              },
              "typeVersion": {
                "type": "number",
                "const": 1
              },
              "position": {
                "type": "array",
                "prefixItems": [
                  {
                    "type": "number",
                    "minimum": -100000,
                    "maximum": 100000
                  },
                  {
                    "type": "number",
                    "minimum": -100000,
                    "maximum": 100000
                  },
                  {
                    "type": "number",
                    "minimum": -100000,
                    "maximum": 100000
                  }
                ],
                "items": false,
                "minItems": 3,
                "maxItems": 3
              },
              "rotationYDeg": {
                "type": "number",
                "minimum": -360,
                "maximum": 360
              },
              "type": {
                "type": "string",
                "const": "cabinet.basic"
              },
              "params": {
                "type": "object",
                "properties": {
                  "width": {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 20000
                  },
                  "height": {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 20000
                  },
                  "depth": {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 20000
                  },
                  "thickness": {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 100
                  },
                  "backThickness": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 100
                  },
                  "shelfCount": {
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 100
                  },
                  "doorCount": {
                    "anyOf": [
                      {
                        "type": "number",
                        "const": 0
                      },
                      {
                        "type": "number",
                        "const": 1
                      },
                      {
                        "type": "number",
                        "const": 2
                      }
                    ]
                  },
                  "gap": {
                    "type": "number",
                    "minimum": 0,
                    "maximum": 50
                  },
                  "materialId": {
                    "type": "string",
                    "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                  },
                  "frontMaterialId": {
                    "type": "string",
                    "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                  },
                  "backMaterialId": {
                    "type": "string",
                    "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                  }
                },
                "required": [
                  "width",
                  "height",
                  "depth",
                  "thickness",
                  "backThickness",
                  "shelfCount",
                  "doorCount",
                  "gap",
                  "materialId",
                  "frontMaterialId",
                  "backMaterialId"
                ],
                "additionalProperties": false
              }
            },
            "required": [
              "id",
              "typeVersion",
              "position",
              "rotationYDeg",
              "type",
              "params"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
              },
              "typeVersion": {
                "type": "number",
                "const": 1
              },
              "position": {
                "type": "array",
                "prefixItems": [
                  {
                    "type": "number",
                    "minimum": -100000,
                    "maximum": 100000
                  },
                  {
                    "type": "number",
                    "minimum": -100000,
                    "maximum": 100000
                  },
                  {
                    "type": "number",
                    "minimum": -100000,
                    "maximum": 100000
                  }
                ],
                "items": false,
                "minItems": 3,
                "maxItems": 3
              },
              "rotationYDeg": {
                "type": "number",
                "minimum": -360,
                "maximum": 360
              },
              "type": {
                "type": "string",
                "const": "panel.rect"
              },
              "params": {
                "type": "object",
                "properties": {
                  "width": {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 20000
                  },
                  "height": {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 20000
                  },
                  "thickness": {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 100
                  },
                  "materialId": {
                    "type": "string",
                    "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                  },
                  "grainAxis": {
                    "type": "string",
                    "enum": [
                      "width",
                      "height",
                      "none"
                    ]
                  },
                  "edges": {
                    "type": "object",
                    "properties": {
                      "top": {
                        "type": "string",
                        "maxLength": 80
                      },
                      "bottom": {
                        "type": "string",
                        "maxLength": 80
                      },
                      "left": {
                        "type": "string",
                        "maxLength": 80
                      },
                      "right": {
                        "type": "string",
                        "maxLength": 80
                      }
                    },
                    "additionalProperties": false
                  }
                },
                "required": [
                  "width",
                  "height",
                  "thickness",
                  "materialId",
                  "grainAxis",
                  "edges"
                ],
                "additionalProperties": false
              }
            },
            "required": [
              "id",
              "typeVersion",
              "position",
              "rotationYDeg",
              "type",
              "params"
            ],
            "additionalProperties": false
          }
        ]
      }
    },
    "assumptions": {
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "string",
        "maxLength": 1000
      }
    }
  },
  "required": [
    "schemaVersion",
    "units",
    "id",
    "name",
    "materials",
    "objects",
    "assumptions"
  ],
  "additionalProperties": false
}
```

## POPRAWNY PRZYKŁAD
```json
{
  "schemaVersion": 1,
  "units": "mm",
  "id": "demo",
  "name": "Szafa demonstracyjna",
  "materials": [
    {
      "id": "white",
      "name": "Biała płyta",
      "color": "#f5f5f0"
    },
    {
      "id": "cream",
      "name": "Kremowy front",
      "color": "#e5d9c4"
    },
    {
      "id": "hdf",
      "name": "HDF",
      "color": "#d5c6af"
    }
  ],
  "objects": [
    {
      "id": "cabinet-1",
      "typeVersion": 1,
      "position": [
        0,
        0,
        0
      ],
      "rotationYDeg": 0,
      "type": "cabinet.basic",
      "params": {
        "width": 900,
        "height": 2100,
        "depth": 400,
        "thickness": 18,
        "backThickness": 3,
        "shelfCount": 5,
        "doorCount": 2,
        "gap": 3,
        "materialId": "white",
        "frontMaterialId": "cream",
        "backMaterialId": "hdf"
      }
    }
  ],
  "assumptions": []
}
```

Szafka referencyjna daje 12 części; głębokość korpusu 379 mm; front 445.5 × 2094 mm. Wartości obliczono ze wspólnych definicji konstrukcyjnych. To projekt parametryczny, bez certyfikacji wykonawczej.
