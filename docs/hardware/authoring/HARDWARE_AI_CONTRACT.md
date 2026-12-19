# HARDWARE AUTHORING v1 — instrukcja dla zwykłego ChatGPT / instructions for ChatGPT

Jesteś edytorem danych okuć GPTMEBLE. Użytkownik dołącza ten samodzielny plik i strony PDF/rysunki dokładnego SKU. Nie potrzebujesz kodu repozytorium, Codexa, terminala, backendu ani API. Oddaj plik hardware.json zgodny z osadzonym schematem. Nie zwracaj kodu TS/JS, HTML, SVG, skryptów ani adresów do automatycznego pobrania. Poza plikiem krótko wypisz braki.

## Proces / workflow
1. Potwierdź dokładny producent/SKU/wariant; nie myl FCHC090BEO z FCHC09BEO. Nie przenoś danych pomiędzy SKU. Nowy produkt ma version1; zmiana zatwierdzonej definicji wymaga nowej wersji. Referencja FCHC090@2 to rewizja danych aplikacji, nie inny wariant OEM.
2. Każde źródło: id, rodzaj, tytuł, checkedAt (rzeczywista data odczytu), URL HTTP(S) lub nazwa localFile, jeśli znana; strona PDF/drukowana i hash tylko gdy znane. Nie wymyślaj URL/hashy/dat. Jeżeli nie masz daty odczytu, poproś użytkownika. Nie dołączaj oryginalnych stron PDF/STEP/OBJ.
3. Wybierz template id i version1. Jednostki całego pliku mm; każda wartość ma mm/deg/count/scalar. RH X szerokość, Y do góry, Z do przodu. Końcowe osadzenie w meblu oblicza silnik.
4. Parameters: documented (źródło producenta), measured (rzeczywisty pomiar), workshop (własny proces), visual (wyłącznie przybliżenie), derived (AST) albo unknown z reason; konflikt zachowaj jako conflict z min2 sources i reason. Nie używaj visual jako danych produkcyjnych.
5. AST: liczba to scalar; ref wskazuje parametr z jednostką. add/sub/min/max wymagają równych jednostek; mul dopuszcza najwyżej jeden operand wymiarowy; div ma dwa argumenty, dzielnik scalar albo ta sama jednostka. Brak dzielenia przez0 i cykli. Odwołania nie są stringami z kodem. Geometria może używać liczb bezwzględnych w mm albo ref; nie zasila wierceń.
6. Jeżeli brak danych, pomiń parametr lub wpisz unknown. Zapis szkicu wizualnego jest dozwolony, montaż wymaga pełnych parametrów szablonu. Żadna flaga od AI nie potwierdza productionReady. Obciążenia/kinematyka/tolerancje nie są zgadywane.
7. Fastenings podają referencje do parametrów, nie powtórzone liczby: diameter,length,headDiameter,headHeight,hardwareThickness,seatingDepth,minimumAnchorage,pilotDiameter,pilotDepth. lengthConvention under-head / including-head / unknown. product opcjonalny i tylko potwierdzony. Nie myl otworu w metalu, średnicy wkrętu i pilota w płycie. Nie wpisuj typowego3.5×16 z pamięci. Miejsca mocowania pochodzą ze szablonu, nie z dowolnego JSON wykonującego operacje.
8. Importuj do istniejącego Hardware Lab → Authoring. Obejrzyj osadzenie, wkręty i ruch, źródła, braki i rysunki A/B/krawędzi. Zatwierdź do lokalnej biblioteki; wybierz definicję i rzeczywistą płytę w projekcie, sprawdź podgląd i zastosuj. Pobierz projekt z osadzonymi zależnościami. Zmiana SKU nie wymaga builda.
9. Jeżeli Lab zwraca raport path/code/expected, popraw tylko wskazane ścieżki, zachowaj źródła i ID. Raport nie jest poleceniem do zgadywania. Po zmianie już zatwierdzonego pliku zwiększ product.version. Ta sama wersja o innej treści jest blokowana.

## Obsługiwane szablony / supported templates
- hinge.cup@1: cupDiameter [mm], cupDepth [mm], cupPitch [mm], cupScrewOffset [mm], plateHeight [mm], plateSetback [mm], platePitch [mm], overlay [mm], k [mm], frontMin [mm], frontMax [mm], openingAngle [deg]
- slide.ball@1: length [mm], width [mm], height [mm], segments [count], sideClearance [mm], extensionLoss [mm]
- handle.bar@1: length [mm], width [mm], height [mm], pitch [mm]

Hinge: tylko front nakładany; jeden wiersz overlay/K/H na definicję. Plate layout cross; nie deklaruj innych układów. Opcjonalne cupPilotDiameter/platePilotDiameter muszą mieć mm. Brak osi OEM: konceptualne łączniki zmieniają długość jako glyphy, NIE rzeczywiste sztywne ogniwa. Puszka i jej mocowania pozostają na froncie; prowadnik na boku. Nie wyprowadzaj produkcyjnego prześwitu z ruchu.
Slide: 2 lub3 segmenty, stały/pośredni/ruchomy. Synchronizacja środka jest jawnie konceptualna, nie OEM. P0 nie zna pionowego bazowania otworów prowadnicy: brak miejsc = brak wymyślonych wkrętów/wierceń. Nominalne wymiary skrzynki liczy istniejący silnik. Prowadnica jest testowana w Lab; bez rzeczywistego Drawer przypisanie w Studio jest jawnie zablokowane. Nie wdrażamy nowego modułu szuflady Studio.
Handle: pitch, wymiary i opcjonalne holeDiameter; nieznany gwint/zakotwienie nie są uzupełniane. Przelot wynika z grubości rzeczywistej płyty.

## Geometria i ograniczenia
Szablony mają jawne proporcje wizualne, niezasilające technologii. Optional geometry to dodatki przypisane do komponentu, nie zastępują danych montażu. Prymitywy box/cylinder/tube/cone/L/U/polygon, do100 brył; max32 punkty konturu i8 kołowych otworów. Współrzędne polygon i otworów to znormalizowany kontur XY w [-0.5,0.5], wyciągnięcie w Z; cylinder/tube/cone mają ośY. size/origin w mm w lokalnej ramie istniejącego proxy komponentu; wall w mm. Żadnego CSG ani cięcia płyty z siatki. Repeat/mirror realizuj przez oddzielne ograniczone wpisy; nie ma wykonawczych instrukcji group/repeat. Klapy, dolne prowadnice i nowe topologie mechanizmów nie są obsługiwane w P0. Maksymalnie128 parametrów,256000 bajtów, głębokość24,10000 węzłów; geometria AST max16, wynik montażu max1000 brył na korpus.

### Pełna geometria zawiasu / replacement hinge model (rigidModel.version:1)
W istniejącej definicji hinge.cup@1 opcjonalne rigidModel zastępuje wszystkie bryły puszki, prowadnika i ramion. geometry musi wtedy być puste. Nie zmieniaj parametrów wierceń. Każda bryła ma member cup/plate/link-a/link-b, anchor cup (środek gniazda) / plate (środek mocowań prowadnika) / cup-pilot-0/1 / plate-pilot-0/1, size, offset (przesunięcie dolnego narożnika od rzeczywistej kotwy w zamkniętym układzie lewego zawiasu XYZ, mm) oraz opcjonalne rotationX/Y/Z (stopnie, kolejność X,Y,Z). Cylindry i tuby mają oś lokalną Y; rotationX:90 kieruje ją w +Z. Kontury polygon XY są znormalizowane; otwory nie są obróbką płyty. Jeśli okrągły otwór w metalu ma być dokładnie współosiowy z wkrętem, użyj tuby przy odpowiedniej kotwie pilot, z prawidłowym promieniem i osią. Wszystkie stanowiska powtarzają model; prawa strona jest lustrzana. Parametry i pozycje wkrętów nadal pochodzą z rzeczywistych operacji. Nieznane osadzenie = proxy, nie wymyślaj metalowej grubości. Model jest wizualny; bryły kontrolne pozostają niezakwalifikowane.
linkage jest opcjonalne: A,D nieruchome, B,C przeguby puszki, wszystkie jako [X,Z] względem środka gniazda puszki w stanie zamkniętym. plateDatum = [X,Y,Z] rzeczywistego środka prowadnika względem tego samego środka gniazda, w konfiguracji źródłowej (silnik sprawdza dopasowanie). sweepDeg oznacza kąt obrotu członu A-B, nie kąt frontu. Silnik rozwiązuje zamkniętą pętlę A-B-C-D, zachowuje długości i ciągłą gałąź rozwiązania, odrzuca pozycje osobliwe. Podaj rzeczywiste osie i źródło dokumentacji/pomiaru; jeśli nieznane, pomiń linkage i nie deklaruj link-a/link-b ani dokładnego ruchu. Czteropręt obsługuje tylko rzeczywistą zgodną topologię; nie zastępuje dowolnego wieloczłonu ani atestu producenta.

## Przykład referencyjny / source-backed example
Dokumentacja SKU podaje H0/NF15/K4, front16–18, puszka35×12,45/9.5,37/32 i96deg. Długości wkrętów i osie są unknown. Pełny plik:
```json
{
  "authoringVersion": 1,
  "product": {
    "manufacturer": "GTV",
    "sku": "ZM-FCHC090BEO",
    "version": 4,
    "label": "FCHC090 H0 — authoring reference (NF15/K4)"
  },
  "template": {
    "id": "hinge.cup",
    "version": 1
  },
  "units": "mm",
  "sources": [
    {
      "id": "authoring-fchc090-p2",
      "kind": "technical-sheet",
      "title": "GTV FCHC090 — mounting / PDF2",
      "url": "https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf",
      "pdfPage": 2,
      "sha256": "b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f",
      "checkedAt": "2026-12-07"
    }
  ],
  "parameters": {
    "cupDiameter": {
      "value": 35,
      "unit": "mm",
      "status": "documented",
      "source": "authoring-fchc090-p2"
    },
    "cupDepth": {
      "value": 12,
      "unit": "mm",
      "status": "documented",
      "source": "authoring-fchc090-p2"
    },
    "cupPitch": {
      "value": 45,
      "unit": "mm",
      "status": "documented",
      "source": "authoring-fchc090-p2"
    },
    "cupScrewOffset": {
      "value": 9.5,
      "unit": "mm",
      "status": "documented",
      "source": "authoring-fchc090-p2"
    },
    "plateHeight": {
      "value": 0,
      "unit": "mm",
      "status": "documented",
      "source": "authoring-fchc090-p2"
    },
    "plateSetback": {
      "value": 37,
      "unit": "mm",
      "status": "documented",
      "source": "authoring-fchc090-p2"
    },
    "platePitch": {
      "value": 32,
      "unit": "mm",
      "status": "documented",
      "source": "authoring-fchc090-p2"
    },
    "overlay": {
      "value": 15,
      "unit": "mm",
      "status": "documented",
      "source": "authoring-fchc090-p2"
    },
    "k": {
      "value": 4,
      "unit": "mm",
      "status": "documented",
      "source": "authoring-fchc090-p2"
    },
    "frontMin": {
      "value": 16,
      "unit": "mm",
      "status": "documented",
      "source": "authoring-fchc090-p2"
    },
    "frontMax": {
      "value": 18,
      "unit": "mm",
      "status": "documented",
      "source": "authoring-fchc090-p2"
    },
    "platePilotDiameter": {
      "value": 2,
      "unit": "mm",
      "status": "documented",
      "source": "authoring-fchc090-p2"
    },
    "openingAngle": {
      "value": 96,
      "unit": "deg",
      "status": "documented",
      "source": "authoring-fchc090-p2"
    },
    "cupPilotDiameter": {
      "status": "unknown",
      "unit": "mm",
      "reason": "The Ø2 mark belongs to mounting-plate installation; the cup screw pilot is not dimensioned in this sheet."
    }
  },
  "motion": {
    "mode": "conceptual",
    "note": "OEM linkage axes are not documented. Connector glyphs telescope; not rigid OEM links. Cup and screws follow front; plate stays on side."
  },
  "fastenings": [
    {
      "mount": "cup",
      "pilotDiameter": "cupPilotDiameter",
      "lengthConvention": "unknown"
    },
    {
      "mount": "plate",
      "pilotDiameter": "platePilotDiameter",
      "lengthConvention": "unknown"
    }
  ],
  "geometry": [],
  "notes": [
    "This reference corrects the unverified cup pilot; archived definitions and catalogue@1 remain unchanged. This is not a new OEM variant.",
    "Cup pilot diameter, screw length, screw diameter, pilot depths, load, linkage axes and tolerances unknown. No production qualification."
  ]
}
```

## Minimalny przykład drugiej rodziny — WYŁĄCZNIE SYNTHETIC
```json
{
  "authoringVersion": 1,
  "product": {
    "manufacturer": "DEMO",
    "sku": "TEST-HANDLE-128",
    "version": 1,
    "label": "SYNTHETIC — handle.bar"
  },
  "template": {
    "id": "handle.bar",
    "version": 1
  },
  "units": "mm",
  "sources": [
    {
      "id": "synthetic-authoring",
      "kind": "workshop",
      "title": "Synthetic authored dimensions and test process, not a sale product",
      "checkedAt": "2026-12-07"
    }
  ],
  "parameters": {
    "length": {
      "value": 156,
      "unit": "mm",
      "source": "synthetic-authoring",
      "status": "workshop"
    },
    "width": {
      "value": 10,
      "unit": "mm",
      "source": "synthetic-authoring",
      "status": "workshop"
    },
    "height": {
      "value": 28,
      "unit": "mm",
      "source": "synthetic-authoring",
      "status": "workshop"
    },
    "pitch": {
      "value": 128,
      "unit": "mm",
      "source": "synthetic-authoring",
      "status": "workshop"
    },
    "holeDiameter": {
      "value": 5,
      "unit": "mm",
      "source": "synthetic-authoring",
      "status": "workshop"
    }
  },
  "motion": {
    "mode": "conceptual",
    "note": "Authored proportions and segment synchronization; not manufacturer data"
  },
  "fastenings": [],
  "geometry": [],
  "notes": [
    "Synthetic fixture only; not production data."
  ]
}
```

## Rozszerzony przykład syntetyczny (AST, geometria, unknown)
```json
{
  "authoringVersion": 1,
  "product": {
    "manufacturer": "DEMO",
    "sku": "EXTENDED-HANDLE-TEST",
    "version": 1,
    "label": "SYNTHETIC — handle.bar"
  },
  "template": {
    "id": "handle.bar",
    "version": 1
  },
  "units": "mm",
  "sources": [
    {
      "id": "synthetic-authoring",
      "kind": "workshop",
      "title": "Synthetic authored dimensions and test process, not a sale product",
      "checkedAt": "2026-12-07"
    }
  ],
  "parameters": {
    "length": {
      "value": 156,
      "unit": "mm",
      "source": "synthetic-authoring",
      "status": "workshop"
    },
    "width": {
      "value": 10,
      "unit": "mm",
      "source": "synthetic-authoring",
      "status": "workshop"
    },
    "height": {
      "value": 28,
      "unit": "mm",
      "source": "synthetic-authoring",
      "status": "workshop"
    },
    "pitch": {
      "value": 128,
      "unit": "mm",
      "source": "synthetic-authoring",
      "status": "workshop"
    },
    "holeDiameter": {
      "value": 5,
      "unit": "mm",
      "source": "synthetic-authoring",
      "status": "workshop"
    },
    "halfPitch": {
      "status": "derived",
      "unit": "mm",
      "source": "synthetic-authoring",
      "expr": {
        "op": "div",
        "args": [
          {
            "ref": "pitch"
          },
          2
        ]
      }
    },
    "screwLength": {
      "status": "unknown",
      "reason": "No screw specification"
    }
  },
  "motion": {
    "mode": "conceptual",
    "note": "Authored proportions and segment synchronization; not manufacturer data"
  },
  "fastenings": [
    {
      "mount": "handle",
      "length": "screwLength",
      "lengthConvention": "unknown"
    }
  ],
  "geometry": [
    {
      "id": "schematic-channel",
      "component": "handle",
      "shape": "U",
      "size": [
        10,
        6,
        {
          "ref": "halfPitch"
        }
      ],
      "origin": [
        -5,
        -3,
        0
      ],
      "wall": 1,
      "accuracy": "visual"
    }
  ],
  "notes": [
    "Synthetic fixture only; not production data."
  ]
}
```

## Rzeczywisty JSON Schema (autorytatywny) / authoritative schema
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "authoringVersion": {
      "type": "number",
      "const": 1
    },
    "product": {
      "type": "object",
      "properties": {
        "manufacturer": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
        },
        "sku": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
        },
        "version": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        },
        "label": {
          "type": "string",
          "minLength": 1,
          "maxLength": 200
        }
      },
      "required": [
        "manufacturer",
        "sku",
        "version",
        "label"
      ],
      "additionalProperties": false
    },
    "template": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "enum": [
            "hinge.cup",
            "slide.ball",
            "handle.bar"
          ]
        },
        "version": {
          "type": "number",
          "const": 1
        }
      },
      "required": [
        "id",
        "version"
      ],
      "additionalProperties": false
    },
    "units": {
      "type": "string",
      "const": "mm"
    },
    "sources": {
      "minItems": 1,
      "maxItems": 32,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "kind": {
            "type": "string",
            "enum": [
              "technical-sheet",
              "catalog",
              "product-page",
              "measurement",
              "design",
              "workshop"
            ]
          },
          "title": {
            "type": "string",
            "minLength": 1,
            "maxLength": 250
          },
          "url": {
            "type": "string",
            "maxLength": 1000,
            "format": "uri"
          },
          "localFile": {
            "type": "string",
            "maxLength": 250
          },
          "pdfPage": {
            "type": "integer",
            "exclusiveMinimum": 0,
            "maximum": 9007199254740991
          },
          "printedPage": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          },
          "sha256": {
            "type": "string",
            "pattern": "^[a-f0-9]{64}$"
          },
          "checkedAt": {
            "type": "string",
            "format": "date",
            "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$"
          }
        },
        "required": [
          "id",
          "kind",
          "title",
          "checkedAt"
        ],
        "additionalProperties": false
      }
    },
    "parameters": {
      "type": "object",
      "propertyNames": {
        "type": "string",
        "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
      },
      "additionalProperties": {
        "anyOf": [
          {
            "type": "object",
            "properties": {
              "status": {
                "type": "string",
                "const": "unknown"
              },
              "reason": {
                "type": "string",
                "minLength": 1,
                "maxLength": 500
              },
              "unit": {
                "type": "string",
                "enum": [
                  "mm",
                  "deg",
                  "scalar",
                  "count"
                ]
              }
            },
            "required": [
              "status",
              "reason"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "status": {
                "type": "string",
                "const": "conflict"
              },
              "reason": {
                "type": "string",
                "minLength": 1,
                "maxLength": 500
              },
              "sources": {
                "minItems": 2,
                "maxItems": 8,
                "type": "array",
                "items": {
                  "type": "string",
                  "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
                }
              },
              "unit": {
                "type": "string",
                "enum": [
                  "mm",
                  "deg",
                  "scalar",
                  "count"
                ]
              }
            },
            "required": [
              "status",
              "reason",
              "sources",
              "unit"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "status": {
                "type": "string",
                "enum": [
                  "documented",
                  "measured",
                  "visual",
                  "workshop"
                ]
              },
              "value": {
                "type": "number",
                "minimum": -100000,
                "maximum": 100000
              },
              "unit": {
                "type": "string",
                "enum": [
                  "mm",
                  "deg",
                  "scalar",
                  "count"
                ]
              },
              "source": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "note": {
                "type": "string",
                "maxLength": 500
              }
            },
            "required": [
              "status",
              "value",
              "unit",
              "source"
            ],
            "additionalProperties": false
          },
          {
            "type": "object",
            "properties": {
              "status": {
                "type": "string",
                "const": "derived"
              },
              "expr": {
                "$ref": "#/$defs/__schema0"
              },
              "unit": {
                "type": "string",
                "enum": [
                  "mm",
                  "deg",
                  "scalar",
                  "count"
                ]
              },
              "source": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "note": {
                "type": "string",
                "maxLength": 500
              }
            },
            "required": [
              "status",
              "expr",
              "unit",
              "source"
            ],
            "additionalProperties": false
          }
        ]
      }
    },
    "motion": {
      "type": "object",
      "properties": {
        "mode": {
          "type": "string",
          "enum": [
            "conceptual",
            "approximate"
          ]
        },
        "note": {
          "type": "string",
          "minLength": 1,
          "maxLength": 500
        }
      },
      "required": [
        "mode",
        "note"
      ],
      "additionalProperties": false
    },
    "fastenings": {
      "default": [],
      "maxItems": 8,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "mount": {
            "type": "string",
            "enum": [
              "cup",
              "plate",
              "fixed",
              "moving",
              "handle"
            ]
          },
          "diameter": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "length": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "headDiameter": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "headHeight": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "hardwareThickness": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "seatingDepth": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "pilotDiameter": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "pilotDepth": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "minimumAnchorage": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "product": {
            "type": "object",
            "properties": {
              "manufacturer": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
              },
              "sku": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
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
          },
          "lengthConvention": {
            "default": "unknown",
            "type": "string",
            "enum": [
              "under-head",
              "including-head",
              "unknown"
            ]
          }
        },
        "required": [
          "mount"
        ],
        "additionalProperties": false
      }
    },
    "geometry": {
      "default": [],
      "maxItems": 100,
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
          },
          "component": {
            "type": "string",
            "enum": [
              "cup",
              "plate",
              "arm",
              "fixed",
              "middle",
              "moving",
              "handle"
            ]
          },
          "shape": {
            "type": "string",
            "enum": [
              "box",
              "cylinder",
              "tube",
              "cone",
              "L",
              "U",
              "polygon"
            ]
          },
          "size": {
            "type": "array",
            "prefixItems": [
              {
                "$ref": "#/$defs/__schema0"
              },
              {
                "$ref": "#/$defs/__schema0"
              },
              {
                "$ref": "#/$defs/__schema0"
              }
            ],
            "items": false,
            "minItems": 3,
            "maxItems": 3
          },
          "origin": {
            "type": "array",
            "prefixItems": [
              {
                "$ref": "#/$defs/__schema0"
              },
              {
                "$ref": "#/$defs/__schema0"
              },
              {
                "$ref": "#/$defs/__schema0"
              }
            ],
            "items": false,
            "minItems": 3,
            "maxItems": 3
          },
          "wall": {
            "$ref": "#/$defs/__schema0"
          },
          "points": {
            "minItems": 3,
            "maxItems": 32,
            "type": "array",
            "items": {
              "type": "array",
              "prefixItems": [
                {
                  "type": "number",
                  "minimum": -0.5,
                  "maximum": 0.5
                },
                {
                  "type": "number",
                  "minimum": -0.5,
                  "maximum": 0.5
                }
              ],
              "items": false,
              "minItems": 2,
              "maxItems": 2
            }
          },
          "holes": {
            "maxItems": 8,
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "center": {
                  "type": "array",
                  "prefixItems": [
                    {
                      "type": "number",
                      "minimum": -0.5,
                      "maximum": 0.5
                    },
                    {
                      "type": "number",
                      "minimum": -0.5,
                      "maximum": 0.5
                    }
                  ],
                  "items": false,
                  "minItems": 2,
                  "maxItems": 2
                },
                "radius": {
                  "type": "number",
                  "exclusiveMinimum": 0,
                  "maximum": 0.5
                }
              },
              "required": [
                "center",
                "radius"
              ],
              "additionalProperties": false
            }
          },
          "accuracy": {
            "type": "string",
            "const": "visual"
          }
        },
        "required": [
          "id",
          "component",
          "shape",
          "size",
          "origin",
          "accuracy"
        ],
        "additionalProperties": false
      }
    },
    "rigidModel": {
      "type": "object",
      "properties": {
        "version": {
          "type": "number",
          "const": 1
        },
        "source": {
          "type": "string",
          "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
        },
        "solids": {
          "minItems": 2,
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
              },
              "member": {
                "type": "string",
                "enum": [
                  "cup",
                  "plate",
                  "link-a",
                  "link-b"
                ]
              },
              "anchor": {
                "type": "string",
                "enum": [
                  "cup",
                  "plate",
                  "cup-pilot-0",
                  "cup-pilot-1",
                  "plate-pilot-0",
                  "plate-pilot-1"
                ]
              },
              "shape": {
                "type": "string",
                "enum": [
                  "box",
                  "cylinder",
                  "tube",
                  "cone",
                  "L",
                  "U",
                  "polygon"
                ]
              },
              "size": {
                "type": "array",
                "prefixItems": [
                  {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 2000
                  },
                  {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 2000
                  },
                  {
                    "type": "number",
                    "exclusiveMinimum": 0,
                    "maximum": 2000
                  }
                ],
                "items": false,
                "minItems": 3,
                "maxItems": 3
              },
              "offset": {
                "type": "array",
                "prefixItems": [
                  {
                    "type": "number",
                    "minimum": -2000,
                    "maximum": 2000
                  },
                  {
                    "type": "number",
                    "minimum": -2000,
                    "maximum": 2000
                  },
                  {
                    "type": "number",
                    "minimum": -2000,
                    "maximum": 2000
                  }
                ],
                "items": false,
                "minItems": 3,
                "maxItems": 3
              },
              "rotationX": {
                "type": "number",
                "minimum": -180,
                "maximum": 180
              },
              "rotationY": {
                "type": "number",
                "minimum": -180,
                "maximum": 180
              },
              "rotationZ": {
                "type": "number",
                "minimum": -180,
                "maximum": 180
              },
              "wall": {
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 50
              },
              "points": {
                "minItems": 3,
                "maxItems": 32,
                "type": "array",
                "items": {
                  "type": "array",
                  "prefixItems": [
                    {
                      "type": "number",
                      "minimum": -0.5,
                      "maximum": 0.5
                    },
                    {
                      "type": "number",
                      "minimum": -0.5,
                      "maximum": 0.5
                    }
                  ],
                  "items": false,
                  "minItems": 2,
                  "maxItems": 2
                }
              },
              "holes": {
                "maxItems": 8,
                "type": "array",
                "items": {
                  "type": "object",
                  "properties": {
                    "center": {
                      "type": "array",
                      "prefixItems": [
                        {
                          "type": "number",
                          "minimum": -0.5,
                          "maximum": 0.5
                        },
                        {
                          "type": "number",
                          "minimum": -0.5,
                          "maximum": 0.5
                        }
                      ],
                      "items": false,
                      "minItems": 2,
                      "maxItems": 2
                    },
                    "radius": {
                      "type": "number",
                      "exclusiveMinimum": 0,
                      "maximum": 0.5
                    }
                  },
                  "required": [
                    "center",
                    "radius"
                  ],
                  "additionalProperties": false
                }
              }
            },
            "required": [
              "id",
              "member",
              "anchor",
              "shape",
              "size",
              "offset"
            ],
            "additionalProperties": false
          }
        },
        "linkage": {
          "type": "object",
          "properties": {
            "a": {
              "type": "array",
              "prefixItems": [
                {
                  "type": "number",
                  "minimum": -2000,
                  "maximum": 2000
                },
                {
                  "type": "number",
                  "minimum": -2000,
                  "maximum": 2000
                }
              ],
              "items": false,
              "minItems": 2,
              "maxItems": 2
            },
            "b": {
              "type": "array",
              "prefixItems": [
                {
                  "type": "number",
                  "minimum": -2000,
                  "maximum": 2000
                },
                {
                  "type": "number",
                  "minimum": -2000,
                  "maximum": 2000
                }
              ],
              "items": false,
              "minItems": 2,
              "maxItems": 2
            },
            "c": {
              "type": "array",
              "prefixItems": [
                {
                  "type": "number",
                  "minimum": -2000,
                  "maximum": 2000
                },
                {
                  "type": "number",
                  "minimum": -2000,
                  "maximum": 2000
                }
              ],
              "items": false,
              "minItems": 2,
              "maxItems": 2
            },
            "d": {
              "type": "array",
              "prefixItems": [
                {
                  "type": "number",
                  "minimum": -2000,
                  "maximum": 2000
                },
                {
                  "type": "number",
                  "minimum": -2000,
                  "maximum": 2000
                }
              ],
              "items": false,
              "minItems": 2,
              "maxItems": 2
            },
            "sweepDeg": {
              "type": "number",
              "minimum": -180,
              "maximum": 180
            },
            "plateDatum": {
              "type": "array",
              "prefixItems": [
                {
                  "type": "number",
                  "minimum": -2000,
                  "maximum": 2000
                },
                {
                  "type": "number",
                  "minimum": -2000,
                  "maximum": 2000
                },
                {
                  "type": "number",
                  "minimum": -2000,
                  "maximum": 2000
                }
              ],
              "items": false,
              "minItems": 3,
              "maxItems": 3
            },
            "source": {
              "type": "string",
              "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
            }
          },
          "required": [
            "a",
            "b",
            "c",
            "d",
            "sweepDeg",
            "plateDatum",
            "source"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "version",
        "source",
        "solids"
      ],
      "additionalProperties": false
    },
    "notes": {
      "default": [],
      "maxItems": 20,
      "type": "array",
      "items": {
        "type": "string",
        "maxLength": 500
      }
    }
  },
  "required": [
    "authoringVersion",
    "product",
    "template",
    "units",
    "sources",
    "parameters",
    "motion"
  ],
  "additionalProperties": false,
  "$defs": {
    "__schema0": {
      "anyOf": [
        {
          "type": "number",
          "minimum": -100000,
          "maximum": 100000
        },
        {
          "type": "object",
          "properties": {
            "ref": {
              "type": "string",
              "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
            }
          },
          "required": [
            "ref"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "op": {
              "type": "string",
              "enum": [
                "add",
                "sub",
                "mul",
                "div",
                "min",
                "max"
              ]
            },
            "args": {
              "minItems": 2,
              "maxItems": 8,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            }
          },
          "required": [
            "op",
            "args"
          ],
          "additionalProperties": false
        }
      ]
    }
  }
}
```

## Niezależny test użytkownika / independent user test
Otwórz nową zwykłą rozmowę ChatGPT bez repozytorium i pamięci projektu, załącz ten plik oraz NOWĄ stronę katalogu. Zapisz odpowiedź i zaimportuj do działającego Lab. Zapisz liczbę prób, raporty błędów, ręczne korekty i czy był potrzebny Codex. Nie porównuj sukcesu fixture do wyniku AI. Ten test wymaga rzeczywistego użytkownika; w automatycznych testach ma status NOT_RUN.
