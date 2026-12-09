# GPTMEBLE — projekt v2 i intencja wyposażenia

Wygenerowano z definicji aplikacji. Kontrakt 2.1.0-alpha; fingerprint fnv1a64:6d680c676d39e15d.

Zwróć sam JSON projektu (ewentualnie blok json). Wszystko działa lokalnie; nie potrzebujesz klucza API.

Projekt v1 nadal jest obsługiwany. Nowe wyposażenie wymaga schemaVersion:2. Obiekt cabinet.basic pozostaje typeVersion:1: jeden generator i zachowane ID płyt. panel.rect v1 służy zgodności; nie zastępuj nim szafki.

Jednostki mm; X szerokość, Y wysokość, Z głębokość; front +Z, lokalny początek lewy dolny tylny narożnik. position i rotationYDeg są transformacją obiektu.

Podawaj gabaryty i intencję. Pominięte pola otrzymują jawne wartości domyślne ze schematu. Nie obliczaj współrzędnych płyt, śrub ani otworów. Wymiary są nominalne, bez korekty oklein. Bez skali zdjęcia oznacz założenia w assumptions.

Dziedziczenie drzwi: basic-door@1 → equipment.doors → equipment.doorOverrides po stabilnym partId. Brak pola w nadpisaniu przywraca dziedziczenie; none wyłącza jawnie. auto dobiera tylko spośród profili sprawdzonych względem rzeczywistej geometrii; manual zachowuje wskazaną wersję produktu także po utracie kompatybilności; generic pozostawia wymaganie unknown, bez wymyślonych wierceń.

Modyfikacja: pobierz aktualny JSON, zachowaj id szafki, wersje produktów i niezmieniane pola. Zmień tylko żądane params lub intencję. Drzwi mają ID <cabinetId>/door/0 i /door/1. Nadpisania nieaktywnych drzwi są zachowywane. To root i maksymalnie dwoje drzwi; pełne sekcje, szuflady i podstawy nie są jeszcze częścią tego kontraktu.

Nie zmieniaj szczeliny ani grubości, aby ukryć brak zgodnego zawiasu. basic-door@1/katalog2.0.0 nadal nie potwierdza NF15/K. Jawne cabinet-core@1/katalog2.1.0 dodaje FCHC090BEO H0 NF15/K4 (front16–18). To nie jest alias FCHC09BEO. Nie przenoś tabel lub pilotów pomiędzy SKU. Nieznane wymiary, nośność i śruby pozostają unknown. Nie dodawaj productionReady.

cabinet-core@1 obsługuje shelves.kind fixed/adjustable, support auto/manual/generic/none, clearance domyślnie1 mm/stronę, gridPitch32 mm. carcass.system confirmat/dowel/cam/none i connector auto/manual/generic/none. Brak shelves oznacza półki stałe; brak carcass oznacza niewybrane połączenia. Reguła32/37/50 mm jest warsztatowa. Cam wymaga nadal potwierdzonego trzpienia i osadzenia. Formatki i operacje oblicza jeden silnik. Partycje nie istnieją — nie wymyślaj ich ID.

Rozmieszczenie 2–6 zawiasów jest regułą poglądową, nie obliczeniem nośności. Ruch wieloczłonowy jest przybliżony. SVG może zawierać nieznane średnice/głębokości: nie jest zatwierdzonym plikiem CNC. Krótka instrukcja: CHATGPT_QUICK_START.md.

## Nowa intencja konstrukcyjna

{
  "policy": {
    "id": "cabinet-core@1",
    "sourceId": "workshop-cabinet-core-v1",
    "authority": "workshop",
    "shelfKind": "fixed",
    "shelfClearanceMm": 1,
    "gridPitchMm": 32,
    "gridRadius": 2,
    "depthInsetMm": 37,
    "jointInsetMm": 50,
    "selection": "requirements-rank@1",
    "boreReviewRadiusMm": 8,
    "scope": "Root; dwa boki YZ, wieńce i półki XZ. Bez kwalifikacji materiału, nośności i CNC."
  },
  "examples": [
    {
      "schemaVersion": 2,
      "objects": [
        {
          "id": "cabinet",
          "type": "cabinet.basic",
          "params": {
            "width": 600,
            "height": 720,
            "depth": 560,
            "shelfCount": 1,
            "doorCount": 1
          }
        }
      ],
      "equipment": [
        {
          "cabinetId": "cabinet",
          "policy": "cabinet-core@1",
          "catalogueVersion": "2.1.0",
          "shelves": {
            "kind": "adjustable"
          },
          "carcass": {
            "system": "confirmat"
          }
        }
      ]
    },
    {
      "schemaVersion": 2,
      "objects": [
        {
          "id": "cabinet",
          "type": "cabinet.basic",
          "params": {
            "width": 600,
            "height": 720,
            "depth": 560,
            "shelfCount": 1,
            "doorCount": 1
          }
        }
      ],
      "equipment": [
        {
          "cabinetId": "cabinet",
          "policy": "cabinet-core@1",
          "catalogueVersion": "2.1.0",
          "shelves": {
            "kind": "fixed"
          },
          "carcass": {
            "system": "confirmat"
          }
        }
      ]
    }
  ],
  "products": [
    {
      "manufacturer": "GTV",
      "sku": "ZM-FCHC090BEO",
      "version": 1,
      "family": "hinge.cup",
      "label": "FCHC090 H0 — nakładany, cichy domyk",
      "mounting": "overlay",
      "boardThickness": {
        "min": 16,
        "max": 18
      },
      "angle": 96,
      "features": [
        "soft-close",
        "clip-on",
        "3d-adjustment"
      ],
      "readiness": {
        "visual": true,
        "placement": false,
        "coordinates": false,
        "drilling": false,
        "fastenings": false,
        "mechanics": false
      },
      "conflicts": 0,
      "missingCount": 38
    },
    {
      "manufacturer": "GTV",
      "sku": "MR-TDL011-01",
      "version": 2,
      "family": "support.shelf",
      "label": "MR-TDL011-01",
      "mounting": "pin",
      "features": [],
      "readiness": {
        "visual": true,
        "placement": true,
        "coordinates": true,
        "drilling": false,
        "fastenings": false,
        "mechanics": true
      },
      "conflicts": 0,
      "missingCount": 20
    }
  ]
}

## Projekt z aktualną intencją konstrukcyjną (domyślna szczelina3 mm)

```json

{
  "schemaVersion": 2,
  "objects": [
    {
      "id": "cabinet",
      "type": "cabinet.basic",
      "params": {
        "width": 600,
        "height": 720,
        "depth": 560,
        "shelfCount": 1,
        "doorCount": 1
      }
    }
  ],
  "equipment": [
    {
      "cabinetId": "cabinet",
      "policy": "cabinet-core@1",
      "catalogueVersion": "2.1.0",
      "shelves": {
        "kind": "adjustable"
      },
      "carcass": {
        "system": "confirmat"
      }
    }
  ]
}

```

## Przykład zgodności z poprzednim basic-door@1 (NF15 pozostaje nierozwiązane)

```json

{
  "schemaVersion": 2,
  "objects": [
    {
      "id": "cabinet",
      "type": "cabinet.basic",
      "params": {
        "width": 600,
        "height": 720,
        "depth": 560,
        "shelfCount": 1,
        "doorCount": 1
      }
    }
  ],
  "equipment": [
    {
      "cabinetId": "cabinet"
    }
  ]
}

```

## Domyślne wyposażenie drzwi

```json

{
  "hinges": {
    "mode": "auto"
  },
  "handle": {
    "mode": "auto"
  },
  "hingeCount": 2,
  "provenance": {
    "hinges": "basic-door@1",
    "handle": "basic-door@1",
    "hingeCount": "basic-door@1"
  }
}

```

## Jawna reguła poglądowego rozmieszczenia (nie dane producenta)

{
  "id": "basic-door@1",
  "sourceId": "workshop-basic-door-v1",
  "authority": "workshop",
  "scope": "Poglądowy układ root, front płytowy; brak kwalifikacji materiału i obciążenia.",
  "defaultHingeCount": 2,
  "hingeEndInsetMm": 100,
  "shortDoorInsetFraction": 0.25,
  "handleEdgeInsetMm": 30,
  "description": "Zawiasy równomiernie pomiędzy odsunięciami min(100 mm, wysokość frontu/4); pionowy uchwyt w połowie wysokości, 30 mm od wolnej krawędzi. Nie określa wymaganej nośności, mocowań, pilotów ani odstępów wytrzymałościowych."
}

## Reguły konstrukcyjne i zależności z definicji silnika

```json

{
  "rules": [
    {
      "id": "inner-width",
      "path": "width",
      "description": "Szerokość musi przekraczać dwie grubości boku.",
      "condition": "innerWidth > 0"
    },
    {
      "id": "shelf-clearance",
      "path": "shelfCount",
      "description": "Półki nie mieszczą się w wysokości korpusu.",
      "condition": "shelfClearance > 0"
    },
    {
      "id": "body-depth",
      "path": "depth",
      "description": "Brak dodatniej głębokości korpusu.",
      "condition": "bodyDepth > 0"
    },
    {
      "id": "front-clearance",
      "path": "gap",
      "description": "Szczeliny nie pozostawiają miejsca na fronty.",
      "condition": "doorCount = 0 lub (doorWidth > 0 i doorHeight > 0)"
    }
  ],
  "dependencies": [
    {
      "id": "innerWidth",
      "label": "Szerokość wnętrza",
      "dependsOn": [
        "width",
        "thickness"
      ],
      "formula": "width - 2 * thickness"
    },
    {
      "id": "bodyDepth",
      "label": "Głębokość korpusu",
      "dependsOn": [
        "depth",
        "backThickness",
        "doorCount",
        "thickness"
      ],
      "formula": "depth - backThickness - (doorCount > 0 ? thickness : 0)"
    },
    {
      "id": "shelfClearance",
      "label": "Światło między półkami",
      "dependsOn": [
        "height",
        "shelfCount",
        "thickness"
      ],
      "formula": "(height - (shelfCount + 2) * thickness) / (shelfCount + 1)"
    },
    {
      "id": "doorWidth",
      "label": "Szerokość frontu",
      "dependsOn": [
        "width",
        "doorCount",
        "gap"
      ],
      "formula": "doorCount > 0 ? (width - (doorCount + 1) * gap) / doorCount : null"
    },
    {
      "id": "doorHeight",
      "label": "Wysokość frontu",
      "dependsOn": [
        "height",
        "doorCount",
        "gap"
      ],
      "formula": "doorCount > 0 ? height - 2 * gap : null"
    },
    {
      "id": "partCount",
      "label": "Liczba części",
      "dependsOn": [
        "shelfCount",
        "doorCount",
        "backThickness"
      ],
      "formula": "4 + shelfCount + doorCount + (backThickness > 0 ? 1 : 0)"
    }
  ]
}

```

## Istniejące profile — dostępność nie oznacza zgodności konkretnego zastosowania

```json

[
  {
    "manufacturer": "GTV",
    "sku": "ZM-DCHCB09-3DBEO",
    "version": 1,
    "family": "hinge.cup"
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-G1-128-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 128
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-G1-160-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 160
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-G1-192-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 192
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-G1-256-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 256
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-G1-416-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 416
  },
  {
    "manufacturer": "GTV",
    "sku": "UA-00-347128",
    "version": 1,
    "family": "handle.bar",
    "pitch": 128
  },
  {
    "manufacturer": "GTV",
    "sku": "UA-00-347160",
    "version": 1,
    "family": "handle.bar",
    "pitch": 160
  },
  {
    "manufacturer": "GTV",
    "sku": "UA-00-347192",
    "version": 1,
    "family": "handle.bar",
    "pitch": 192
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-GENUA128-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 128
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-GENUA160-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 160
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-01-096-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 96
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-01-128-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 128
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-05-096-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 96
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-05-128-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 128
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-06-128-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 128
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-07-096-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 96
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-Z10096-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 96
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-Z10128-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 128
  },
  {
    "manufacturer": "GTV",
    "sku": "UZ-13-096-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 96
  },
  {
    "manufacturer": "GTV",
    "sku": "RS-156096-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 96
  },
  {
    "manufacturer": "GTV",
    "sku": "RS-188128-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 128
  },
  {
    "manufacturer": "GTV",
    "sku": "RS-220160-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 160
  },
  {
    "manufacturer": "GTV",
    "sku": "RS-272192-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 192
  },
  {
    "manufacturer": "GTV",
    "sku": "RS-304224-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 224
  },
  {
    "manufacturer": "GTV",
    "sku": "RS-400320-05",
    "version": 1,
    "family": "handle.bar",
    "pitch": 320
  },
  {
    "manufacturer": "GTV",
    "sku": "ZM-DCHC09-3DBEO",
    "version": 1,
    "family": "hinge.cup"
  },
  {
    "manufacturer": "GTV",
    "sku": "ZM-DCHC08-3DBEO",
    "version": 1,
    "family": "hinge.cup"
  },
  {
    "manufacturer": "GTV",
    "sku": "ZM-DCHC07-3DBEO",
    "version": 1,
    "family": "hinge.cup"
  },
  {
    "manufacturer": "GTV",
    "sku": "ZM-FCHC09BEO",
    "version": 1,
    "family": "hinge.cup"
  },
  {
    "manufacturer": "GTV",
    "sku": "ZM-FCHC08BEO",
    "version": 1,
    "family": "hinge.cup"
  },
  {
    "manufacturer": "GTV",
    "sku": "ZM-FCHC07BEO",
    "version": 1,
    "family": "hinge.cup"
  },
  {
    "manufacturer": "GTV",
    "sku": "ZP-CONL09-BE",
    "version": 1,
    "family": "hinge.cup"
  },
  {
    "manufacturer": "GTV",
    "sku": "ZP-CONL08-BE",
    "version": 1,
    "family": "hinge.cup"
  },
  {
    "manufacturer": "GTV",
    "sku": "ZP-CONL07-BE",
    "version": 1,
    "family": "hinge.cup"
  }
]

```

## Aktualny schemat wejścia projektu

```json

{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "schemaVersion": {
      "type": "number",
      "const": 2
    },
    "units": {
      "default": "mm",
      "type": "string",
      "const": "mm"
    },
    "id": {
      "default": "project",
      "type": "string",
      "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
    },
    "name": {
      "default": "Projekt szafki",
      "type": "string",
      "minLength": 1,
      "maxLength": 150
    },
    "materials": {
      "default": [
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
        },
        {
          "id": "oak",
          "name": "Dąb przykładowy",
          "color": "#b88a55"
        }
      ],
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
                "default": 1,
                "type": "number",
                "const": 1
              },
              "position": {
                "default": [
                  0,
                  0,
                  0
                ],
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
                "default": 0,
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
                    "default": 900,
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 20000
                  },
                  "height": {
                    "default": 2100,
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 20000
                  },
                  "depth": {
                    "default": 400,
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 20000
                  },
                  "thickness": {
                    "default": 18,
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 100
                  },
                  "backThickness": {
                    "default": 3,
                    "type": "number",
                    "minimum": 0,
                    "maximum": 100
                  },
                  "shelfCount": {
                    "default": 5,
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 100
                  },
                  "doorCount": {
                    "default": 2,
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
                    "default": 3,
                    "type": "number",
                    "minimum": 0,
                    "maximum": 50
                  },
                  "materialId": {
                    "default": "white",
                    "type": "string",
                    "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                  },
                  "frontMaterialId": {
                    "default": "cream",
                    "type": "string",
                    "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                  },
                  "backMaterialId": {
                    "default": "hdf",
                    "type": "string",
                    "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
                  }
                },
                "additionalProperties": false
              }
            },
            "required": [
              "id",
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
      "default": [],
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "string",
        "maxLength": 1000
      }
    },
    "equipment": {
      "default": [],
      "maxItems": 200,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "cabinetId": {
            "type": "string",
            "pattern": "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$"
          },
          "policy": {
            "default": "basic-door@1",
            "type": "string",
            "enum": [
              "basic-door@1",
              "cabinet-core@1"
            ]
          },
          "catalogueVersion": {
            "default": "2.0.0",
            "type": "string",
            "enum": [
              "2.0.0",
              "2.1.0"
            ]
          },
          "shelves": {
            "type": "object",
            "properties": {
              "kind": {
                "type": "string",
                "enum": [
                  "fixed",
                  "adjustable"
                ]
              },
              "support": {
                "oneOf": [
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "auto"
                      },
                      "preferred": {
                        "maxItems": 10,
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "manufacturer": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "sku": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "version": {
                              "type": "integer",
                              "exclusiveMinimum": 0,
                              "maximum": 9007199254740991
                            }
                          },
                          "required": [
                            "manufacturer",
                            "sku",
                            "version"
                          ],
                          "additionalProperties": false
                        }
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "manual"
                      },
                      "product": {
                        "type": "object",
                        "properties": {
                          "manufacturer": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
                          },
                          "sku": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
                          },
                          "version": {
                            "type": "integer",
                            "exclusiveMinimum": 0,
                            "maximum": 9007199254740991
                          }
                        },
                        "required": [
                          "manufacturer",
                          "sku",
                          "version"
                        ],
                        "additionalProperties": false
                      }
                    },
                    "required": [
                      "mode",
                      "product"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "generic"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "none"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  }
                ]
              },
              "clearance": {
                "default": 1,
                "type": "number",
                "minimum": 0,
                "maximum": 3
              },
              "gridPitch": {
                "default": 32,
                "type": "number",
                "minimum": 16,
                "maximum": 64
              }
            },
            "required": [
              "kind"
            ],
            "additionalProperties": false
          },
          "carcass": {
            "type": "object",
            "properties": {
              "system": {
                "type": "string",
                "enum": [
                  "confirmat",
                  "dowel",
                  "cam",
                  "none"
                ]
              },
              "connector": {
                "oneOf": [
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "auto"
                      },
                      "preferred": {
                        "maxItems": 10,
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "manufacturer": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "sku": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "version": {
                              "type": "integer",
                              "exclusiveMinimum": 0,
                              "maximum": 9007199254740991
                            }
                          },
                          "required": [
                            "manufacturer",
                            "sku",
                            "version"
                          ],
                          "additionalProperties": false
                        }
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "manual"
                      },
                      "product": {
                        "type": "object",
                        "properties": {
                          "manufacturer": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
                          },
                          "sku": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
                          },
                          "version": {
                            "type": "integer",
                            "exclusiveMinimum": 0,
                            "maximum": 9007199254740991
                          }
                        },
                        "required": [
                          "manufacturer",
                          "sku",
                          "version"
                        ],
                        "additionalProperties": false
                      }
                    },
                    "required": [
                      "mode",
                      "product"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "generic"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "none"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  }
                ]
              }
            },
            "required": [
              "system"
            ],
            "additionalProperties": false
          },
          "doors": {
            "default": {},
            "type": "object",
            "properties": {
              "hinges": {
                "oneOf": [
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "auto"
                      },
                      "preferred": {
                        "maxItems": 10,
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "manufacturer": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "sku": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "version": {
                              "type": "integer",
                              "exclusiveMinimum": 0,
                              "maximum": 9007199254740991
                            }
                          },
                          "required": [
                            "manufacturer",
                            "sku",
                            "version"
                          ],
                          "additionalProperties": false
                        }
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "manual"
                      },
                      "product": {
                        "type": "object",
                        "properties": {
                          "manufacturer": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
                          },
                          "sku": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
                          },
                          "version": {
                            "type": "integer",
                            "exclusiveMinimum": 0,
                            "maximum": 9007199254740991
                          }
                        },
                        "required": [
                          "manufacturer",
                          "sku",
                          "version"
                        ],
                        "additionalProperties": false
                      }
                    },
                    "required": [
                      "mode",
                      "product"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "generic"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "none"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  }
                ]
              },
              "handle": {
                "oneOf": [
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "auto"
                      },
                      "preferred": {
                        "maxItems": 10,
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "manufacturer": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "sku": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "version": {
                              "type": "integer",
                              "exclusiveMinimum": 0,
                              "maximum": 9007199254740991
                            }
                          },
                          "required": [
                            "manufacturer",
                            "sku",
                            "version"
                          ],
                          "additionalProperties": false
                        }
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "manual"
                      },
                      "product": {
                        "type": "object",
                        "properties": {
                          "manufacturer": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
                          },
                          "sku": {
                            "type": "string",
                            "minLength": 1,
                            "maxLength": 80
                          },
                          "version": {
                            "type": "integer",
                            "exclusiveMinimum": 0,
                            "maximum": 9007199254740991
                          }
                        },
                        "required": [
                          "manufacturer",
                          "sku",
                          "version"
                        ],
                        "additionalProperties": false
                      }
                    },
                    "required": [
                      "mode",
                      "product"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "generic"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  },
                  {
                    "type": "object",
                    "properties": {
                      "mode": {
                        "type": "string",
                        "const": "none"
                      }
                    },
                    "required": [
                      "mode"
                    ],
                    "additionalProperties": false
                  }
                ]
              },
              "hingeCount": {
                "type": "integer",
                "minimum": 2,
                "maximum": 6
              }
            },
            "additionalProperties": false
          },
          "doorOverrides": {
            "default": [],
            "maxItems": 2,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "partId": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 200
                },
                "hinges": {
                  "oneOf": [
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "auto"
                        },
                        "preferred": {
                          "maxItems": 10,
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "manufacturer": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
                              },
                              "sku": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
                              },
                              "version": {
                                "type": "integer",
                                "exclusiveMinimum": 0,
                                "maximum": 9007199254740991
                              }
                            },
                            "required": [
                              "manufacturer",
                              "sku",
                              "version"
                            ],
                            "additionalProperties": false
                          }
                        }
                      },
                      "required": [
                        "mode"
                      ],
                      "additionalProperties": false
                    },
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "manual"
                        },
                        "product": {
                          "type": "object",
                          "properties": {
                            "manufacturer": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "sku": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "version": {
                              "type": "integer",
                              "exclusiveMinimum": 0,
                              "maximum": 9007199254740991
                            }
                          },
                          "required": [
                            "manufacturer",
                            "sku",
                            "version"
                          ],
                          "additionalProperties": false
                        }
                      },
                      "required": [
                        "mode",
                        "product"
                      ],
                      "additionalProperties": false
                    },
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "generic"
                        }
                      },
                      "required": [
                        "mode"
                      ],
                      "additionalProperties": false
                    },
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "none"
                        }
                      },
                      "required": [
                        "mode"
                      ],
                      "additionalProperties": false
                    }
                  ]
                },
                "handle": {
                  "oneOf": [
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "auto"
                        },
                        "preferred": {
                          "maxItems": 10,
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "manufacturer": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
                              },
                              "sku": {
                                "type": "string",
                                "minLength": 1,
                                "maxLength": 80
                              },
                              "version": {
                                "type": "integer",
                                "exclusiveMinimum": 0,
                                "maximum": 9007199254740991
                              }
                            },
                            "required": [
                              "manufacturer",
                              "sku",
                              "version"
                            ],
                            "additionalProperties": false
                          }
                        }
                      },
                      "required": [
                        "mode"
                      ],
                      "additionalProperties": false
                    },
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "manual"
                        },
                        "product": {
                          "type": "object",
                          "properties": {
                            "manufacturer": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "sku": {
                              "type": "string",
                              "minLength": 1,
                              "maxLength": 80
                            },
                            "version": {
                              "type": "integer",
                              "exclusiveMinimum": 0,
                              "maximum": 9007199254740991
                            }
                          },
                          "required": [
                            "manufacturer",
                            "sku",
                            "version"
                          ],
                          "additionalProperties": false
                        }
                      },
                      "required": [
                        "mode",
                        "product"
                      ],
                      "additionalProperties": false
                    },
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "generic"
                        }
                      },
                      "required": [
                        "mode"
                      ],
                      "additionalProperties": false
                    },
                    {
                      "type": "object",
                      "properties": {
                        "mode": {
                          "type": "string",
                          "const": "none"
                        }
                      },
                      "required": [
                        "mode"
                      ],
                      "additionalProperties": false
                    }
                  ]
                },
                "hingeCount": {
                  "type": "integer",
                  "minimum": 2,
                  "maximum": 6
                }
              },
              "required": [
                "partId"
              ],
              "additionalProperties": false
            }
          }
        },
        "required": [
          "cabinetId"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "schemaVersion",
    "objects"
  ],
  "additionalProperties": false
}

```
