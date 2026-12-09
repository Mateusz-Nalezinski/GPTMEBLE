# GPTMEBLE — wewnętrzny kontrakt okuć v1

Generowane przez `npm run schema` z rzeczywistych definicji. Nie jest to rozszerzenie publicznego JSON projektu v1. Używaj osobnego planu hardwareSchemaVersion: 1 w laboratorium `?hardwareLab=1` lub wewnętrznym API resolveHardware. Nie dodawaj okuć do publicznego projektu v1.

## Reguły

Jednostki mm, kąty stopnie, obciążenie kg. Układ prawoskrętny: X szerokość, Y do góry, Z front. Płyty mają lokalny początek w dolnym tylnym narożniku. UV: XY→X,Y; YZ→Z,Y; XZ→X,Z; N jest osią grubości. Nazwy front/back operacji oznaczają +N/−N lokalnej płyty, a nie globalny front mebla. Krawędzie left/right oraz bottom/top odnoszą się do U/V. Współrzędne operacji są lokalne dla płyty, bez powtórnego obrotu/przesunięcia szafki.

Każdy parametr produkcyjny to fact: known {value,verification,sources,note} albo unknown {reason,sources}. Brak danych nie jest zerem. Statusy: documented, cross-checked, measured, derived, approximate. Nie dopisuj domyślnych średnic, gwintów, obciążeń ani luzów. Montaż przyjmuje stabilne ID z bindings/parts, klucze zawiasów są jawne i nie zależą od kolejności tablicy. Wersja SKU i generatora jest przypięta. Jedyna bieżąca sekcja: root.

Szafka pozostaje wynikiem jednego generatora P1; formatki nie są przerabiane przez JSON. Operacje to plan technologiczny, nie polecenia CSG/CNC. Geometria wizualna, kolizje i wiercenia są oddzielne. Ruch zawiasu i segmentów prowadnicy jest przybliżony; wynik nigdy nie certyfikuje braku kolizji rzeczywistego mechanizmu. Dane mocowań są wymaganiami BOM, a nie automatycznym doborem wkrętu.

## Rodziny

| ID | Rodzina | Stan | Zależności |
|---|---|---|---|
| hinge.cup | Zawiasy puszkowe | implemented | front, side, overlay, K; rzeczywista kinematyka unknown |
| slide.ball | Prowadnice kulkowe | implemented | sides, drawer width, rail length, side clearance |
| slide.undermount | Prowadnice ukryte | planned | drawer bottom, locks, notches, length-specific machining |
| handle.bar | Uchwyty | implemented | front, pitch, projection, thread engagement |
| knob | Gałki | planned | front, attachment axis, projection |
| fastener.screw | Wkręty | implemented | diameter, length, head, thread, pilot, material |
| fastener.confirmat | Konfirmaty | implemented | diameter, length, head, compound drilling |
| joint.dowel | Kołki | planned | paired boards, fit, insertion depth |
| joint.cam | Mimośrody | planned | paired boards, cam bore and pin, axis alignment |
| support.shelf | Podpórki półek | planned | shelf, side grid, pin diameter, load conditions |
| leg.adjustable | Nóżki regulowane | planned | bottom mounting, adjustment range, conditional load |
| hanger | Zawieszki | planned | carcass, wall rail, wall fixings, conditional load |
| push | Push-to-open | planned | front gap, stroke, spring and compatible hinges |

## Produkty i rzeczywiste parametry

Brak niejawnych domyślnych parametrów produkcyjnych. Minimalny wybór AI: wersjonowany produkt, stabilne płyty oraz intencja. Poniżej wszystkie fakty z bieżącej biblioteki (zagnieżdżone fakty w tabelach zachowują własne statusy w JSON).

### GTV ZM-DCHCB09-3DBEO @ 1

DCHCB 3D H0 — nakładany, rodzina hinge.cup, generator 1.

| Pole | Wartość/status | Źródła |
|---|---|---|
| variant.finish | "nikiel" (documented) | dchcb-tech |
| variant.handedness | "universal" (documented) | dchcb-tech |
| dimensions.nominal.length | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.nominal.width | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.nominal.height | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.drawing.length | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.drawing.width | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.drawing.height | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.measured.length | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.measured.width | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.measured.height | unknown: Brak potwierdzenia w źródłach. |  |
| boardThickness | {"min":16,"max":18} (documented) | dchcb-tech |
| minimumGap | unknown: Brak potwierdzenia w źródłach. |  |
| load | unknown: Brak potwierdzenia w źródłach. |  |
| fastenings.0.quantity | 2 (documented) | dchcb-tech |
| fastenings.0.diameter | unknown: Średnica niepotwierdzona dla tego produktu. | dchcb-tech |
| fastenings.0.length | unknown: Długość niepotwierdzona dla tego montażu. | dchcb-tech |
| fastenings.0.thread | unknown: Brak potwierdzenia w źródłach. |  |
| fastenings.0.headDiameter | unknown: Brak potwierdzenia w źródłach. |  |
| fastenings.0.product | unknown: Brak potwierdzonego producenta, SKU i wersji mocowania. |  |
| fastenings.0.included | unknown: Tabela produktu i opis przeczą sobie co do dołączonych wkrętów. | dchcb-page |
| fastenings.1.quantity | 2 (documented) | dchcb-tech |
| fastenings.1.diameter | unknown: Średnica niepotwierdzona dla tego produktu. | dchcb-tech |
| fastenings.1.length | unknown: Długość niepotwierdzona dla tego montażu. | dchcb-tech |
| fastenings.1.thread | unknown: Brak potwierdzenia w źródłach. |  |
| fastenings.1.headDiameter | unknown: Brak potwierdzenia w źródłach. |  |
| fastenings.1.product | unknown: Brak potwierdzonego producenta, SKU i wersji mocowania. |  |
| fastenings.1.included | unknown: Zawartość opakowania wymaga potwierdzenia. | dchcb-page |
| profile.cupDiameter | 35 (documented) | dchcb-tech |
| profile.cupDepth | 12 (documented) | dchcb-tech |
| profile.cupPitch | 45 (documented) | dchcb-tech |
| profile.cupScrewOffset | 9.5 (documented) | dchcb-tech |
| profile.plateHeight | 0 (documented) | dchcb-tech |
| profile.plateSetback | 24 (documented) | dchcb-tech |
| profile.platePitch | 32 (documented) | dchcb-tech |
| profile.overlayTable | [{"overlay":17,"k":{"state":"known","value":3,"verification":"documented","sources":["dchcb-tech"],"note":""}},{"overlay":18,"k":{"state":"known","value":4,"verification":"documented","sources":["dchcb-tech"],"note":""}},{"overlay":19,"k":{"state":"known","value":5,"verification":"documented","sources":["dchcb-tech"],"note":""}}] (documented) | dchcb-tech |
| profile.overlayTable.value.0.k | 3 (documented) | dchcb-tech |
| profile.overlayTable.value.1.k | 4 (documented) | dchcb-tech |
| profile.overlayTable.value.2.k | 5 (documented) | dchcb-tech |
| profile.maxAngle | 105 (documented) | dchcb-tech |
| profile.linkage | unknown: Brak długości i osi ogniw wieloczłonowych. | dchcb-tech |

### GTV PK-0-H45-450 @ 1

PRESTIGE H45 L450, rodzina slide.ball, generator 1.

| Pole | Wartość/status | Źródła |
|---|---|---|
| variant.finish | "ocynk" (documented) | cat-slide |
| variant.handedness | "pair" (documented) | cat-slide |
| dimensions.nominal.length | 450 (documented) | cat-slide |
| dimensions.nominal.width | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.nominal.height | 45 (documented) | cat-slide |
| dimensions.drawing.length | 450 (documented) | cat-slide |
| dimensions.drawing.width | 12.7 (documented) | cat-slide |
| dimensions.drawing.height | 44.5 (documented) | cat-slide |
| dimensions.measured.length | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.measured.width | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.measured.height | unknown: Brak potwierdzenia w źródłach. |  |
| boardThickness | unknown: Brak potwierdzenia w źródłach. |  |
| minimumGap | unknown: Brak potwierdzenia w źródłach. |  |
| load | {"kg":35,"basis":{"state":"unknown","reason":"Katalog podaje 35 kg bez pełnej definicji jednostki obciążanej.","sources":[]},"conditions":{"state":"unknown","reason":"Zakres warunków certyfikatu, rozkład obciążenia i mocowanie wymagają potwierdzenia.","sources":["cat-slide","slides-folder"]}} (documented) | cat-slide |
| load.value.basis | unknown: Katalog podaje 35 kg bez pełnej definicji jednostki obciążanej. |  |
| load.value.conditions | unknown: Zakres warunków certyfikatu, rozkład obciążenia i mocowanie wymagają potwierdzenia. | cat-slide, slides-folder |
| fastenings.0.quantity | unknown: Liczba wymaganych wkrętów nie jest specyfikowana przez same zaznaczone otwory. |  |
| fastenings.0.diameter | unknown: Średnica niepotwierdzona dla tego produktu. | cat-slide |
| fastenings.0.length | unknown: Długość niepotwierdzona dla tego montażu. | cat-slide |
| fastenings.0.thread | unknown: Brak potwierdzenia w źródłach. |  |
| fastenings.0.headDiameter | unknown: Brak potwierdzenia w źródłach. |  |
| fastenings.0.product | unknown: Brak potwierdzonego producenta, SKU i wersji mocowania. |  |
| fastenings.0.included | unknown: Brak potwierdzenia w źródłach. |  |
| profile.segments | 3 (documented) | slides-folder |
| profile.sideClearance | 12.7 (documented) | cat-slide |
| profile.clearanceTolerance | unknown: Brak potwierdzenia w źródłach. |  |
| profile.extensionLoss | 0 (documented) | cat-slide |
| profile.rearClearance | unknown: Brak pełnej instrukcji zabudowy tego SKU. |  |
| profile.maxWidthToLength | true (documented) | cat-slide |
| profile.fixedHoleOffsets | [37,101,261] (documented) | cat-slide |
| profile.movingHoleOffsets | [35,195,387] (documented) | cat-slide |

### GTV UZ-G1-128-05 @ 1

G1 — uchwyt 128 mm, rodzina handle.bar, generator 1.

| Pole | Wartość/status | Źródła |
|---|---|---|
| variant.finish | "aluminium / ZnAl" (documented) | g1-page |
| variant.handedness | "universal" (documented) | g1-page |
| dimensions.nominal.length | 142 (documented) | cat-handle |
| dimensions.nominal.width | 22 (documented) | cat-handle |
| dimensions.nominal.height | 26 (documented) | cat-handle |
| dimensions.drawing.length | 142 (documented) | cat-handle |
| dimensions.drawing.width | 22 (documented) | cat-handle |
| dimensions.drawing.height | 26 (documented) | cat-handle |
| dimensions.measured.length | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.measured.width | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.measured.height | unknown: Brak potwierdzenia w źródłach. |  |
| boardThickness | unknown: Brak potwierdzenia w źródłach. |  |
| minimumGap | unknown: Brak potwierdzenia w źródłach. |  |
| load | unknown: Brak potwierdzenia w źródłach. |  |
| fastenings.0.quantity | 2 (documented) | cat-handle |
| fastenings.0.diameter | unknown: Średnica niepotwierdzona dla tego produktu. | g1-page |
| fastenings.0.length | unknown: Długość niepotwierdzona dla tego montażu. | g1-page |
| fastenings.0.thread | unknown: Brak potwierdzenia w źródłach. |  |
| fastenings.0.headDiameter | unknown: Brak potwierdzenia w źródłach. |  |
| fastenings.0.product | unknown: Brak potwierdzonego producenta, SKU i wersji mocowania. |  |
| fastenings.0.included | true (documented) | g1-page |
| profile.pitch | 128 (documented) | cat-handle |
| profile.holeDiameter | unknown: Brak średnicy wiercenia dla G1. |  |
| profile.threadEngagement | unknown: Brak gwintu i wymaganej długości zazębienia. |  |

### GTV WK-D0416-001 @ 1

Wkręt do drewna 4×16, rodzina fastener.screw, generator 1.

| Pole | Wartość/status | Źródła |
|---|---|---|
| variant.finish | "chrom / stal" (documented) | cat-fastener |
| variant.handedness | "universal" (documented) | cat-fastener |
| dimensions.nominal.length | 16 (documented) | cat-fastener |
| dimensions.nominal.width | 4 (documented) | cat-fastener |
| dimensions.nominal.height | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.drawing.length | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.drawing.width | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.drawing.height | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.measured.length | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.measured.width | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.measured.height | unknown: Brak potwierdzenia w źródłach. |  |
| boardThickness | unknown: Brak potwierdzenia w źródłach. |  |
| minimumGap | unknown: Brak potwierdzenia w źródłach. |  |
| load | unknown: Brak potwierdzenia w źródłach. |  |
| profile.diameter | 4 (documented) | cat-fastener |
| profile.length | 16 (documented) | cat-fastener |
| profile.headDiameter | unknown: Brak potwierdzenia w źródłach. |  |
| profile.headHeight | unknown: Brak potwierdzenia w źródłach. |  |
| profile.thread | unknown: Brak udokumentowanego skoku i parametrów gwintu. |  |
| profile.pilotDiameter | unknown: Brak potwierdzenia w źródłach. |  |
| profile.pilotDepth | unknown: Brak potwierdzenia w źródłach. |  |
| profile.countersinkAngle | unknown: Brak potwierdzenia w źródłach. |  |

### GTV WK-CF0750-01 @ 1

Konfirmat 7×50, rodzina fastener.confirmat, generator 1.

| Pole | Wartość/status | Źródła |
|---|---|---|
| variant.finish | "chrom / stal" (documented) | cat-confirmat |
| variant.handedness | "universal" (documented) | cat-confirmat |
| dimensions.nominal.length | 50 (documented) | cat-confirmat |
| dimensions.nominal.width | 7 (documented) | cat-confirmat |
| dimensions.nominal.height | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.drawing.length | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.drawing.width | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.drawing.height | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.measured.length | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.measured.width | unknown: Brak potwierdzenia w źródłach. |  |
| dimensions.measured.height | unknown: Brak potwierdzenia w źródłach. |  |
| boardThickness | unknown: Brak potwierdzenia w źródłach. |  |
| minimumGap | unknown: Brak potwierdzenia w źródłach. |  |
| load | unknown: Brak potwierdzenia w źródłach. |  |
| profile.diameter | 7 (documented) | cat-confirmat |
| profile.length | 50 (documented) | cat-confirmat |
| profile.headDiameter | 10 (documented) | cat-confirmat |
| profile.headHeight | unknown: Brak potwierdzenia w źródłach. |  |
| profile.thread | unknown: Brak udokumentowanego skoku i parametrów gwintu. |  |
| profile.pilotDiameter | unknown: Brak potwierdzenia w źródłach. |  |
| profile.pilotDepth | unknown: Brak potwierdzenia w źródłach. |  |
| profile.countersinkAngle | unknown: Brak potwierdzenia w źródłach. |  |

## Źródła

- gtv-2025: [GTV Furniture Accessories 2025](https://gtv.com.pl/wp-content/uploads/2025/07/Furniture-Accessories-2025-PL-EN-UA-HU-6.pdf); sprawdzono 2026-12-05.
- cat-slide: [GTV 2025 PRESTIGE](https://gtv.com.pl/wp-content/uploads/2025/07/Furniture-Accessories-2025-PL-EN-UA-HU-6.pdf), PDF 147, druk 145; sprawdzono 2026-12-05.
- cat-handle: [GTV 2025 G1 — rysunek i tabela](https://gtv.com.pl/wp-content/uploads/2025/07/Furniture-Accessories-2025-PL-EN-UA-HU-6.pdf), PDF 484, druk 482; sprawdzono 2026-12-05.
- cat-fastener: [GTV 2025 wkręty do drewna](https://gtv.com.pl/wp-content/uploads/2025/07/Furniture-Accessories-2025-PL-EN-UA-HU-6.pdf), PDF 272, druk 270; sprawdzono 2026-12-05.
- cat-confirmat: [GTV 2025 konfirmaty](https://gtv.com.pl/wp-content/uploads/2025/07/Furniture-Accessories-2025-PL-EN-UA-HU-6.pdf), PDF 274, druk 272; sprawdzono 2026-12-05.
- dchcb-tech: [DCHCB 3D — planowanie, montaż, tabela NF/K](https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/ZM-DCHCB_9.pdf), PDF 1; sprawdzono 2026-12-05.
- dchcb-page: [GTV ZM-DCHCB09-3DBEO — dane produktu](https://gtv.com.pl/produkt/ZM-DCHCB09-3DBEO/); sprawdzono 2026-12-05.
- g1-page: [GTV UZ-G1-128-05](https://gtv.com.pl/produkt/UZ-G1-128-05/); sprawdzono 2026-12-05.
- slides-folder: [GTV Prowadnice — PRESTIGE](https://gtv.com.pl/wp-content/uploads/2024/04/GTV-Prowadnice.pdf), PDF 13, druk 13; sprawdzono 2026-12-05.

## Tworzenie i modyfikacja

Pobierz plan bieżącej szafki. Zachowuj cabinetId, sectionId, partId/doorId/sideId i trwałe klucze mounts[].key. Modyfikuj wyłącznie żądaną intencję. Nie wyliczaj samodzielnie otworów ani nie zmieniaj wymiarów szafki, żeby dopasować SKU. Silnik wyliczy operacje i zgłosi sprzeczność. DCHCB H0 obsługuje wyłącznie udokumentowane pary NF/K: 17/3, 18/4, 19/5 dla frontu 16–18 mm; nie interpoluj. Typowa szafka v1 ze szczeliną 3 mm może nie pasować. PRESTIGE: nominalny wymiar zewnętrzny szuflady = światło − 2×12.7; szerokość nie większa od długości nominalnej 450. Tolerancja montażowa unknown.

Przykład działa z examples/hardware/cabinet.p1.json; przy innym projekcie użyj jego rzeczywistych ID:

```json
{
  "hardwareSchemaVersion": 1,
  "cabinetId": "hardware-cabinet",
  "intents": [
    {
      "id": "hinges",
      "product": {
        "manufacturer": "GTV",
        "sku": "ZM-DCHCB09-3DBEO",
        "version": 1
      },
      "sectionId": "root",
      "kind": "hinge",
      "doorId": "hardware-cabinet/root/door/d-0",
      "sideId": "hardware-cabinet/root/side-left/main",
      "hand": "left",
      "mounts": [
        {
          "key": "lower",
          "y": 100
        },
        {
          "key": "upper",
          "y": 620
        }
      ]
    },
    {
      "id": "handle",
      "product": {
        "manufacturer": "GTV",
        "sku": "UZ-G1-128-05",
        "version": 1
      },
      "sectionId": "root",
      "kind": "handle",
      "partId": "hardware-cabinet/root/door/d-0",
      "center": [
        398,
        359
      ],
      "orientation": "vertical"
    }
  ]
}
```

Pełne zamknięte schematy:

### library.v1.schema.json

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "schemaVersion": {
      "$ref": "#/$defs/__schema0"
    },
    "version": {
      "$ref": "#/$defs/__schema1"
    },
    "sources": {
      "$ref": "#/$defs/__schema2"
    },
    "products": {
      "$ref": "#/$defs/__schema4"
    }
  },
  "required": [
    "schemaVersion",
    "version",
    "sources",
    "products"
  ],
  "additionalProperties": false,
  "$defs": {
    "__schema0": {
      "type": "number",
      "const": 1
    },
    "__schema1": {
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
    },
    "__schema2": {
      "maxItems": 100,
      "type": "array",
      "items": {
        "$ref": "#/$defs/__schema3"
      }
    },
    "__schema3": {
      "type": "object",
      "properties": {
        "id": {
          "$ref": "#/$defs/__schema1"
        },
        "title": {
          "type": "string",
          "minLength": 1,
          "maxLength": 250
        },
        "kind": {
          "type": "string",
          "enum": [
            "catalog",
            "technical-sheet",
            "product-page",
            "design",
            "measurement"
          ]
        },
        "url": {
          "type": "string",
          "maxLength": 1000,
          "format": "uri"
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
        "title",
        "kind",
        "url",
        "checkedAt"
      ],
      "additionalProperties": false
    },
    "__schema4": {
      "maxItems": 500,
      "type": "array",
      "items": {
        "$ref": "#/$defs/__schema5"
      }
    },
    "__schema5": {
      "oneOf": [
        {
          "$ref": "#/$defs/__schema6"
        },
        {
          "$ref": "#/$defs/__schema27"
        },
        {
          "$ref": "#/$defs/__schema30"
        },
        {
          "$ref": "#/$defs/__schema31"
        },
        {
          "$ref": "#/$defs/__schema33"
        }
      ]
    },
    "__schema6": {
      "type": "object",
      "properties": {
        "schemaVersion": {
          "$ref": "#/$defs/__schema7"
        },
        "manufacturer": {
          "$ref": "#/$defs/__schema1"
        },
        "sku": {
          "$ref": "#/$defs/__schema1"
        },
        "version": {
          "$ref": "#/$defs/__schema8"
        },
        "label": {
          "$ref": "#/$defs/__schema9"
        },
        "generatorVersion": {
          "$ref": "#/$defs/__schema10"
        },
        "variant": {
          "$ref": "#/$defs/__schema11"
        },
        "dimensions": {
          "$ref": "#/$defs/__schema13"
        },
        "frame": {
          "$ref": "#/$defs/__schema17"
        },
        "boardThicknessScope": {
          "$ref": "#/$defs/__schema18"
        },
        "boardThickness": {
          "$ref": "#/$defs/__schema19"
        },
        "minimumGap": {
          "$ref": "#/$defs/__schema20"
        },
        "load": {
          "$ref": "#/$defs/__schema21"
        },
        "fastenings": {
          "$ref": "#/$defs/__schema22"
        },
        "notes": {
          "$ref": "#/$defs/__schema24"
        },
        "family": {
          "type": "string",
          "const": "hinge.cup"
        },
        "profile": {
          "type": "object",
          "properties": {
            "cupDiameter": {
              "$ref": "#/$defs/__schema15"
            },
            "cupDepth": {
              "$ref": "#/$defs/__schema15"
            },
            "cupPitch": {
              "$ref": "#/$defs/__schema15"
            },
            "cupScrewOffset": {
              "$ref": "#/$defs/__schema20"
            },
            "plateHeight": {
              "$ref": "#/$defs/__schema20"
            },
            "plateSetback": {
              "$ref": "#/$defs/__schema20"
            },
            "platePitch": {
              "$ref": "#/$defs/__schema15"
            },
            "plateLayout": {
              "type": "string",
              "enum": [
                "inline",
                "cross"
              ]
            },
            "cupPilotDiameter": {
              "$ref": "#/$defs/__schema15"
            },
            "platePilotDiameter": {
              "$ref": "#/$defs/__schema15"
            },
            "overlayTable": {
              "oneOf": [
                {
                  "type": "object",
                  "properties": {
                    "state": {
                      "type": "string",
                      "const": "known"
                    },
                    "value": {
                      "minItems": 1,
                      "maxItems": 50,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema26"
                      }
                    },
                    "verification": {
                      "type": "string",
                      "enum": [
                        "documented",
                        "cross-checked",
                        "measured",
                        "derived",
                        "approximate"
                      ]
                    },
                    "sources": {
                      "minItems": 1,
                      "maxItems": 10,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema1"
                      }
                    },
                    "note": {
                      "type": "string",
                      "maxLength": 500
                    }
                  },
                  "required": [
                    "state",
                    "value",
                    "verification",
                    "sources",
                    "note"
                  ],
                  "additionalProperties": false
                },
                {
                  "type": "object",
                  "properties": {
                    "state": {
                      "type": "string",
                      "const": "unknown"
                    },
                    "reason": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 500
                    },
                    "sources": {
                      "maxItems": 10,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema1"
                      }
                    }
                  },
                  "required": [
                    "state",
                    "reason",
                    "sources"
                  ],
                  "additionalProperties": false
                }
              ]
            },
            "maxAngle": {
              "$ref": "#/$defs/__schema15"
            },
            "linkage": {
              "$ref": "#/$defs/__schema12"
            }
          },
          "required": [
            "cupDiameter",
            "cupDepth",
            "cupPitch",
            "cupScrewOffset",
            "plateHeight",
            "plateSetback",
            "platePitch",
            "overlayTable",
            "maxAngle",
            "linkage"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "schemaVersion",
        "manufacturer",
        "sku",
        "version",
        "label",
        "generatorVersion",
        "variant",
        "dimensions",
        "frame",
        "boardThicknessScope",
        "boardThickness",
        "minimumGap",
        "load",
        "fastenings",
        "notes",
        "family",
        "profile"
      ],
      "additionalProperties": false
    },
    "__schema7": {
      "type": "number",
      "const": 1
    },
    "__schema8": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "__schema9": {
      "type": "string",
      "minLength": 1,
      "maxLength": 200
    },
    "__schema10": {
      "type": "number",
      "const": 1
    },
    "__schema11": {
      "type": "object",
      "properties": {
        "finish": {
          "$ref": "#/$defs/__schema12"
        },
        "handedness": {
          "oneOf": [
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "known"
                },
                "value": {
                  "type": "string",
                  "enum": [
                    "left",
                    "right",
                    "universal",
                    "pair"
                  ]
                },
                "verification": {
                  "type": "string",
                  "enum": [
                    "documented",
                    "cross-checked",
                    "measured",
                    "derived",
                    "approximate"
                  ]
                },
                "sources": {
                  "minItems": 1,
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                },
                "note": {
                  "type": "string",
                  "maxLength": 500
                }
              },
              "required": [
                "state",
                "value",
                "verification",
                "sources",
                "note"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "unknown"
                },
                "reason": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 500
                },
                "sources": {
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                }
              },
              "required": [
                "state",
                "reason",
                "sources"
              ],
              "additionalProperties": false
            }
          ]
        }
      },
      "required": [
        "finish",
        "handedness"
      ],
      "additionalProperties": false
    },
    "__schema12": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "known"
            },
            "value": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "verification": {
              "type": "string",
              "enum": [
                "documented",
                "cross-checked",
                "measured",
                "derived",
                "approximate"
              ]
            },
            "sources": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema1"
              }
            },
            "note": {
              "type": "string",
              "maxLength": 500
            }
          },
          "required": [
            "state",
            "value",
            "verification",
            "sources",
            "note"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "unknown"
            },
            "reason": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "sources": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema1"
              }
            }
          },
          "required": [
            "state",
            "reason",
            "sources"
          ],
          "additionalProperties": false
        }
      ]
    },
    "__schema13": {
      "type": "object",
      "properties": {
        "nominal": {
          "$ref": "#/$defs/__schema14"
        },
        "drawing": {
          "$ref": "#/$defs/__schema14"
        },
        "measured": {
          "$ref": "#/$defs/__schema14"
        }
      },
      "required": [
        "nominal",
        "drawing",
        "measured"
      ],
      "additionalProperties": false
    },
    "__schema14": {
      "type": "object",
      "properties": {
        "length": {
          "$ref": "#/$defs/__schema15"
        },
        "width": {
          "$ref": "#/$defs/__schema15"
        },
        "height": {
          "$ref": "#/$defs/__schema15"
        }
      },
      "required": [
        "length",
        "width",
        "height"
      ],
      "additionalProperties": false
    },
    "__schema15": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "known"
            },
            "value": {
              "$ref": "#/$defs/__schema16"
            },
            "verification": {
              "type": "string",
              "enum": [
                "documented",
                "cross-checked",
                "measured",
                "derived",
                "approximate"
              ]
            },
            "sources": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema1"
              }
            },
            "note": {
              "type": "string",
              "maxLength": 500
            }
          },
          "required": [
            "state",
            "value",
            "verification",
            "sources",
            "note"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "unknown"
            },
            "reason": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "sources": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema1"
              }
            }
          },
          "required": [
            "state",
            "reason",
            "sources"
          ],
          "additionalProperties": false
        }
      ]
    },
    "__schema16": {
      "type": "number",
      "exclusiveMinimum": 0,
      "maximum": 100000
    },
    "__schema17": {
      "type": "string",
      "const": "RH-mm:X-width,Y-up,Z-front;origin-mount"
    },
    "__schema18": {
      "type": "string",
      "enum": [
        "front",
        "side",
        "none",
        "unknown"
      ]
    },
    "__schema19": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "known"
            },
            "value": {
              "type": "object",
              "properties": {
                "min": {
                  "$ref": "#/$defs/__schema16"
                },
                "max": {
                  "$ref": "#/$defs/__schema16"
                }
              },
              "required": [
                "min",
                "max"
              ],
              "additionalProperties": false
            },
            "verification": {
              "type": "string",
              "enum": [
                "documented",
                "cross-checked",
                "measured",
                "derived",
                "approximate"
              ]
            },
            "sources": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema1"
              }
            },
            "note": {
              "type": "string",
              "maxLength": 500
            }
          },
          "required": [
            "state",
            "value",
            "verification",
            "sources",
            "note"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "unknown"
            },
            "reason": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "sources": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema1"
              }
            }
          },
          "required": [
            "state",
            "reason",
            "sources"
          ],
          "additionalProperties": false
        }
      ]
    },
    "__schema20": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "known"
            },
            "value": {
              "type": "number",
              "minimum": 0,
              "maximum": 100000
            },
            "verification": {
              "type": "string",
              "enum": [
                "documented",
                "cross-checked",
                "measured",
                "derived",
                "approximate"
              ]
            },
            "sources": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema1"
              }
            },
            "note": {
              "type": "string",
              "maxLength": 500
            }
          },
          "required": [
            "state",
            "value",
            "verification",
            "sources",
            "note"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "unknown"
            },
            "reason": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "sources": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema1"
              }
            }
          },
          "required": [
            "state",
            "reason",
            "sources"
          ],
          "additionalProperties": false
        }
      ]
    },
    "__schema21": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "known"
            },
            "value": {
              "type": "object",
              "properties": {
                "kg": {
                  "$ref": "#/$defs/__schema16"
                },
                "basis": {
                  "oneOf": [
                    {
                      "type": "object",
                      "properties": {
                        "state": {
                          "type": "string",
                          "const": "known"
                        },
                        "value": {
                          "type": "string",
                          "enum": [
                            "piece",
                            "pair",
                            "assembly"
                          ]
                        },
                        "verification": {
                          "type": "string",
                          "enum": [
                            "documented",
                            "cross-checked",
                            "measured",
                            "derived",
                            "approximate"
                          ]
                        },
                        "sources": {
                          "minItems": 1,
                          "maxItems": 10,
                          "type": "array",
                          "items": {
                            "$ref": "#/$defs/__schema1"
                          }
                        },
                        "note": {
                          "type": "string",
                          "maxLength": 500
                        }
                      },
                      "required": [
                        "state",
                        "value",
                        "verification",
                        "sources",
                        "note"
                      ],
                      "additionalProperties": false
                    },
                    {
                      "type": "object",
                      "properties": {
                        "state": {
                          "type": "string",
                          "const": "unknown"
                        },
                        "reason": {
                          "type": "string",
                          "minLength": 1,
                          "maxLength": 500
                        },
                        "sources": {
                          "maxItems": 10,
                          "type": "array",
                          "items": {
                            "$ref": "#/$defs/__schema1"
                          }
                        }
                      },
                      "required": [
                        "state",
                        "reason",
                        "sources"
                      ],
                      "additionalProperties": false
                    }
                  ]
                },
                "conditions": {
                  "$ref": "#/$defs/__schema12"
                }
              },
              "required": [
                "kg",
                "basis",
                "conditions"
              ],
              "additionalProperties": false
            },
            "verification": {
              "type": "string",
              "enum": [
                "documented",
                "cross-checked",
                "measured",
                "derived",
                "approximate"
              ]
            },
            "sources": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema1"
              }
            },
            "note": {
              "type": "string",
              "maxLength": 500
            }
          },
          "required": [
            "state",
            "value",
            "verification",
            "sources",
            "note"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "unknown"
            },
            "reason": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "sources": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema1"
              }
            }
          },
          "required": [
            "state",
            "reason",
            "sources"
          ],
          "additionalProperties": false
        }
      ]
    },
    "__schema22": {
      "maxItems": 10,
      "type": "array",
      "items": {
        "$ref": "#/$defs/__schema23"
      }
    },
    "__schema23": {
      "type": "object",
      "properties": {
        "role": {
          "$ref": "#/$defs/__schema1"
        },
        "quantity": {
          "oneOf": [
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "known"
                },
                "value": {
                  "type": "integer",
                  "exclusiveMinimum": 0,
                  "maximum": 100
                },
                "verification": {
                  "type": "string",
                  "enum": [
                    "documented",
                    "cross-checked",
                    "measured",
                    "derived",
                    "approximate"
                  ]
                },
                "sources": {
                  "minItems": 1,
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                },
                "note": {
                  "type": "string",
                  "maxLength": 500
                }
              },
              "required": [
                "state",
                "value",
                "verification",
                "sources",
                "note"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "unknown"
                },
                "reason": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 500
                },
                "sources": {
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                }
              },
              "required": [
                "state",
                "reason",
                "sources"
              ],
              "additionalProperties": false
            }
          ]
        },
        "kind": {
          "type": "string",
          "enum": [
            "wood-screw",
            "machine-screw",
            "confirmat",
            "unknown"
          ]
        },
        "diameter": {
          "$ref": "#/$defs/__schema15"
        },
        "length": {
          "$ref": "#/$defs/__schema15"
        },
        "thread": {
          "$ref": "#/$defs/__schema12"
        },
        "headDiameter": {
          "$ref": "#/$defs/__schema15"
        },
        "product": {
          "oneOf": [
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "known"
                },
                "value": {
                  "type": "object",
                  "properties": {
                    "manufacturer": {
                      "$ref": "#/$defs/__schema1"
                    },
                    "sku": {
                      "$ref": "#/$defs/__schema1"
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
                "verification": {
                  "type": "string",
                  "enum": [
                    "documented",
                    "cross-checked",
                    "measured",
                    "derived",
                    "approximate"
                  ]
                },
                "sources": {
                  "minItems": 1,
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                },
                "note": {
                  "type": "string",
                  "maxLength": 500
                }
              },
              "required": [
                "state",
                "value",
                "verification",
                "sources",
                "note"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "unknown"
                },
                "reason": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 500
                },
                "sources": {
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                }
              },
              "required": [
                "state",
                "reason",
                "sources"
              ],
              "additionalProperties": false
            }
          ]
        },
        "included": {
          "oneOf": [
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "known"
                },
                "value": {
                  "type": "boolean"
                },
                "verification": {
                  "type": "string",
                  "enum": [
                    "documented",
                    "cross-checked",
                    "measured",
                    "derived",
                    "approximate"
                  ]
                },
                "sources": {
                  "minItems": 1,
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                },
                "note": {
                  "type": "string",
                  "maxLength": 500
                }
              },
              "required": [
                "state",
                "value",
                "verification",
                "sources",
                "note"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "unknown"
                },
                "reason": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 500
                },
                "sources": {
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                }
              },
              "required": [
                "state",
                "reason",
                "sources"
              ],
              "additionalProperties": false
            }
          ]
        }
      },
      "required": [
        "role",
        "quantity",
        "kind",
        "diameter",
        "length",
        "thread",
        "headDiameter",
        "product",
        "included"
      ],
      "additionalProperties": false
    },
    "__schema24": {
      "maxItems": 20,
      "type": "array",
      "items": {
        "$ref": "#/$defs/__schema25"
      }
    },
    "__schema25": {
      "type": "string",
      "maxLength": 500
    },
    "__schema26": {
      "type": "object",
      "properties": {
        "overlay": {
          "type": "number",
          "minimum": -100000,
          "maximum": 100000
        },
        "k": {
          "$ref": "#/$defs/__schema20"
        }
      },
      "required": [
        "overlay",
        "k"
      ],
      "additionalProperties": false
    },
    "__schema27": {
      "type": "object",
      "properties": {
        "schemaVersion": {
          "$ref": "#/$defs/__schema7"
        },
        "manufacturer": {
          "$ref": "#/$defs/__schema1"
        },
        "sku": {
          "$ref": "#/$defs/__schema1"
        },
        "version": {
          "$ref": "#/$defs/__schema8"
        },
        "label": {
          "$ref": "#/$defs/__schema9"
        },
        "generatorVersion": {
          "$ref": "#/$defs/__schema10"
        },
        "variant": {
          "$ref": "#/$defs/__schema11"
        },
        "dimensions": {
          "$ref": "#/$defs/__schema13"
        },
        "frame": {
          "$ref": "#/$defs/__schema17"
        },
        "boardThicknessScope": {
          "$ref": "#/$defs/__schema18"
        },
        "boardThickness": {
          "$ref": "#/$defs/__schema19"
        },
        "minimumGap": {
          "$ref": "#/$defs/__schema20"
        },
        "load": {
          "$ref": "#/$defs/__schema21"
        },
        "fastenings": {
          "$ref": "#/$defs/__schema22"
        },
        "notes": {
          "$ref": "#/$defs/__schema24"
        },
        "family": {
          "type": "string",
          "const": "slide.ball"
        },
        "profile": {
          "type": "object",
          "properties": {
            "segments": {
              "oneOf": [
                {
                  "type": "object",
                  "properties": {
                    "state": {
                      "type": "string",
                      "const": "known"
                    },
                    "value": {
                      "anyOf": [
                        {
                          "type": "number",
                          "const": 2
                        },
                        {
                          "type": "number",
                          "const": 3
                        }
                      ]
                    },
                    "verification": {
                      "type": "string",
                      "enum": [
                        "documented",
                        "cross-checked",
                        "measured",
                        "derived",
                        "approximate"
                      ]
                    },
                    "sources": {
                      "minItems": 1,
                      "maxItems": 10,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema1"
                      }
                    },
                    "note": {
                      "type": "string",
                      "maxLength": 500
                    }
                  },
                  "required": [
                    "state",
                    "value",
                    "verification",
                    "sources",
                    "note"
                  ],
                  "additionalProperties": false
                },
                {
                  "type": "object",
                  "properties": {
                    "state": {
                      "type": "string",
                      "const": "unknown"
                    },
                    "reason": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 500
                    },
                    "sources": {
                      "maxItems": 10,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema1"
                      }
                    }
                  },
                  "required": [
                    "state",
                    "reason",
                    "sources"
                  ],
                  "additionalProperties": false
                }
              ]
            },
            "sideClearance": {
              "$ref": "#/$defs/__schema15"
            },
            "clearanceTolerance": {
              "$ref": "#/$defs/__schema20"
            },
            "extensionLoss": {
              "$ref": "#/$defs/__schema20"
            },
            "rearClearance": {
              "$ref": "#/$defs/__schema20"
            },
            "maxWidthToLength": {
              "oneOf": [
                {
                  "type": "object",
                  "properties": {
                    "state": {
                      "type": "string",
                      "const": "known"
                    },
                    "value": {
                      "type": "boolean"
                    },
                    "verification": {
                      "type": "string",
                      "enum": [
                        "documented",
                        "cross-checked",
                        "measured",
                        "derived",
                        "approximate"
                      ]
                    },
                    "sources": {
                      "minItems": 1,
                      "maxItems": 10,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema1"
                      }
                    },
                    "note": {
                      "type": "string",
                      "maxLength": 500
                    }
                  },
                  "required": [
                    "state",
                    "value",
                    "verification",
                    "sources",
                    "note"
                  ],
                  "additionalProperties": false
                },
                {
                  "type": "object",
                  "properties": {
                    "state": {
                      "type": "string",
                      "const": "unknown"
                    },
                    "reason": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 500
                    },
                    "sources": {
                      "maxItems": 10,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema1"
                      }
                    }
                  },
                  "required": [
                    "state",
                    "reason",
                    "sources"
                  ],
                  "additionalProperties": false
                }
              ]
            },
            "fixedHoleOffsets": {
              "oneOf": [
                {
                  "type": "object",
                  "properties": {
                    "state": {
                      "type": "string",
                      "const": "known"
                    },
                    "value": {
                      "minItems": 1,
                      "maxItems": 20,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema28"
                      }
                    },
                    "verification": {
                      "type": "string",
                      "enum": [
                        "documented",
                        "cross-checked",
                        "measured",
                        "derived",
                        "approximate"
                      ]
                    },
                    "sources": {
                      "minItems": 1,
                      "maxItems": 10,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema1"
                      }
                    },
                    "note": {
                      "type": "string",
                      "maxLength": 500
                    }
                  },
                  "required": [
                    "state",
                    "value",
                    "verification",
                    "sources",
                    "note"
                  ],
                  "additionalProperties": false
                },
                {
                  "type": "object",
                  "properties": {
                    "state": {
                      "type": "string",
                      "const": "unknown"
                    },
                    "reason": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 500
                    },
                    "sources": {
                      "maxItems": 10,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema1"
                      }
                    }
                  },
                  "required": [
                    "state",
                    "reason",
                    "sources"
                  ],
                  "additionalProperties": false
                }
              ]
            },
            "movingHoleOffsets": {
              "oneOf": [
                {
                  "type": "object",
                  "properties": {
                    "state": {
                      "type": "string",
                      "const": "known"
                    },
                    "value": {
                      "minItems": 1,
                      "maxItems": 20,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema29"
                      }
                    },
                    "verification": {
                      "type": "string",
                      "enum": [
                        "documented",
                        "cross-checked",
                        "measured",
                        "derived",
                        "approximate"
                      ]
                    },
                    "sources": {
                      "minItems": 1,
                      "maxItems": 10,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema1"
                      }
                    },
                    "note": {
                      "type": "string",
                      "maxLength": 500
                    }
                  },
                  "required": [
                    "state",
                    "value",
                    "verification",
                    "sources",
                    "note"
                  ],
                  "additionalProperties": false
                },
                {
                  "type": "object",
                  "properties": {
                    "state": {
                      "type": "string",
                      "const": "unknown"
                    },
                    "reason": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 500
                    },
                    "sources": {
                      "maxItems": 10,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema1"
                      }
                    }
                  },
                  "required": [
                    "state",
                    "reason",
                    "sources"
                  ],
                  "additionalProperties": false
                }
              ]
            }
          },
          "required": [
            "segments",
            "sideClearance",
            "clearanceTolerance",
            "extensionLoss",
            "rearClearance",
            "maxWidthToLength",
            "fixedHoleOffsets",
            "movingHoleOffsets"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "schemaVersion",
        "manufacturer",
        "sku",
        "version",
        "label",
        "generatorVersion",
        "variant",
        "dimensions",
        "frame",
        "boardThicknessScope",
        "boardThickness",
        "minimumGap",
        "load",
        "fastenings",
        "notes",
        "family",
        "profile"
      ],
      "additionalProperties": false
    },
    "__schema28": {
      "type": "number",
      "minimum": 0,
      "maximum": 100000
    },
    "__schema29": {
      "type": "number",
      "minimum": 0,
      "maximum": 100000
    },
    "__schema30": {
      "type": "object",
      "properties": {
        "schemaVersion": {
          "$ref": "#/$defs/__schema7"
        },
        "manufacturer": {
          "$ref": "#/$defs/__schema1"
        },
        "sku": {
          "$ref": "#/$defs/__schema1"
        },
        "version": {
          "$ref": "#/$defs/__schema8"
        },
        "label": {
          "$ref": "#/$defs/__schema9"
        },
        "generatorVersion": {
          "$ref": "#/$defs/__schema10"
        },
        "variant": {
          "$ref": "#/$defs/__schema11"
        },
        "dimensions": {
          "$ref": "#/$defs/__schema13"
        },
        "frame": {
          "$ref": "#/$defs/__schema17"
        },
        "boardThicknessScope": {
          "$ref": "#/$defs/__schema18"
        },
        "boardThickness": {
          "$ref": "#/$defs/__schema19"
        },
        "minimumGap": {
          "$ref": "#/$defs/__schema20"
        },
        "load": {
          "$ref": "#/$defs/__schema21"
        },
        "fastenings": {
          "$ref": "#/$defs/__schema22"
        },
        "notes": {
          "$ref": "#/$defs/__schema24"
        },
        "family": {
          "type": "string",
          "const": "handle.bar"
        },
        "profile": {
          "type": "object",
          "properties": {
            "pitch": {
              "$ref": "#/$defs/__schema15"
            },
            "holeDiameter": {
              "$ref": "#/$defs/__schema15"
            },
            "threadEngagement": {
              "$ref": "#/$defs/__schema15"
            }
          },
          "required": [
            "pitch",
            "holeDiameter",
            "threadEngagement"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "schemaVersion",
        "manufacturer",
        "sku",
        "version",
        "label",
        "generatorVersion",
        "variant",
        "dimensions",
        "frame",
        "boardThicknessScope",
        "boardThickness",
        "minimumGap",
        "load",
        "fastenings",
        "notes",
        "family",
        "profile"
      ],
      "additionalProperties": false
    },
    "__schema31": {
      "type": "object",
      "properties": {
        "schemaVersion": {
          "$ref": "#/$defs/__schema7"
        },
        "manufacturer": {
          "$ref": "#/$defs/__schema1"
        },
        "sku": {
          "$ref": "#/$defs/__schema1"
        },
        "version": {
          "$ref": "#/$defs/__schema8"
        },
        "label": {
          "$ref": "#/$defs/__schema9"
        },
        "generatorVersion": {
          "$ref": "#/$defs/__schema10"
        },
        "variant": {
          "$ref": "#/$defs/__schema11"
        },
        "dimensions": {
          "$ref": "#/$defs/__schema13"
        },
        "frame": {
          "$ref": "#/$defs/__schema17"
        },
        "boardThicknessScope": {
          "$ref": "#/$defs/__schema18"
        },
        "boardThickness": {
          "$ref": "#/$defs/__schema19"
        },
        "minimumGap": {
          "$ref": "#/$defs/__schema20"
        },
        "load": {
          "$ref": "#/$defs/__schema21"
        },
        "fastenings": {
          "$ref": "#/$defs/__schema22"
        },
        "notes": {
          "$ref": "#/$defs/__schema24"
        },
        "family": {
          "type": "string",
          "const": "fastener.screw"
        },
        "profile": {
          "$ref": "#/$defs/__schema32"
        }
      },
      "required": [
        "schemaVersion",
        "manufacturer",
        "sku",
        "version",
        "label",
        "generatorVersion",
        "variant",
        "dimensions",
        "frame",
        "boardThicknessScope",
        "boardThickness",
        "minimumGap",
        "load",
        "fastenings",
        "notes",
        "family",
        "profile"
      ],
      "additionalProperties": false
    },
    "__schema32": {
      "type": "object",
      "properties": {
        "diameter": {
          "$ref": "#/$defs/__schema15"
        },
        "length": {
          "$ref": "#/$defs/__schema15"
        },
        "headDiameter": {
          "$ref": "#/$defs/__schema15"
        },
        "headHeight": {
          "$ref": "#/$defs/__schema15"
        },
        "thread": {
          "$ref": "#/$defs/__schema12"
        },
        "pilotDiameter": {
          "$ref": "#/$defs/__schema15"
        },
        "pilotDepth": {
          "$ref": "#/$defs/__schema15"
        },
        "countersinkAngle": {
          "$ref": "#/$defs/__schema15"
        }
      },
      "required": [
        "diameter",
        "length",
        "headDiameter",
        "headHeight",
        "thread",
        "pilotDiameter",
        "pilotDepth",
        "countersinkAngle"
      ],
      "additionalProperties": false
    },
    "__schema33": {
      "type": "object",
      "properties": {
        "schemaVersion": {
          "$ref": "#/$defs/__schema7"
        },
        "manufacturer": {
          "$ref": "#/$defs/__schema1"
        },
        "sku": {
          "$ref": "#/$defs/__schema1"
        },
        "version": {
          "$ref": "#/$defs/__schema8"
        },
        "label": {
          "$ref": "#/$defs/__schema9"
        },
        "generatorVersion": {
          "$ref": "#/$defs/__schema10"
        },
        "variant": {
          "$ref": "#/$defs/__schema11"
        },
        "dimensions": {
          "$ref": "#/$defs/__schema13"
        },
        "frame": {
          "$ref": "#/$defs/__schema17"
        },
        "boardThicknessScope": {
          "$ref": "#/$defs/__schema18"
        },
        "boardThickness": {
          "$ref": "#/$defs/__schema19"
        },
        "minimumGap": {
          "$ref": "#/$defs/__schema20"
        },
        "load": {
          "$ref": "#/$defs/__schema21"
        },
        "fastenings": {
          "$ref": "#/$defs/__schema22"
        },
        "notes": {
          "$ref": "#/$defs/__schema24"
        },
        "family": {
          "type": "string",
          "const": "fastener.confirmat"
        },
        "profile": {
          "$ref": "#/$defs/__schema32"
        }
      },
      "required": [
        "schemaVersion",
        "manufacturer",
        "sku",
        "version",
        "label",
        "generatorVersion",
        "variant",
        "dimensions",
        "frame",
        "boardThicknessScope",
        "boardThickness",
        "minimumGap",
        "load",
        "fastenings",
        "notes",
        "family",
        "profile"
      ],
      "additionalProperties": false
    }
  }
}
```

### model.v1.schema.json

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "representationVersion": {
      "type": "number",
      "const": 1
    },
    "visual": {
      "maxItems": 100,
      "type": "array",
      "items": {
        "$ref": "#/$defs/__schema0"
      }
    },
    "control": {
      "maxItems": 100,
      "type": "array",
      "items": {
        "$ref": "#/$defs/__schema7"
      }
    },
    "mounts": {
      "maxItems": 100,
      "type": "array",
      "items": {
        "$ref": "#/$defs/__schema8"
      }
    },
    "planes": {
      "maxItems": 100,
      "type": "array",
      "items": {
        "$ref": "#/$defs/__schema10"
      }
    },
    "mechanics": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "none"
            }
          },
          "required": [
            "kind"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "multi-link"
            },
            "maxAngle": {
              "$ref": "#/$defs/__schema11"
            },
            "linkage": {
              "$ref": "#/$defs/__schema12"
            },
            "accuracy": {
              "type": "string",
              "const": "approximate"
            }
          },
          "required": [
            "kind",
            "maxAngle",
            "linkage",
            "accuracy"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "const": "telescopic"
            },
            "travel": {
              "$ref": "#/$defs/__schema11"
            },
            "segments": {
              "oneOf": [
                {
                  "type": "object",
                  "properties": {
                    "state": {
                      "type": "string",
                      "const": "known"
                    },
                    "value": {
                      "anyOf": [
                        {
                          "type": "number",
                          "const": 2
                        },
                        {
                          "type": "number",
                          "const": 3
                        }
                      ]
                    },
                    "verification": {
                      "type": "string",
                      "enum": [
                        "documented",
                        "cross-checked",
                        "measured",
                        "derived",
                        "approximate"
                      ]
                    },
                    "sources": {
                      "minItems": 1,
                      "maxItems": 10,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema1"
                      }
                    },
                    "note": {
                      "type": "string",
                      "maxLength": 500
                    }
                  },
                  "required": [
                    "state",
                    "value",
                    "verification",
                    "sources",
                    "note"
                  ],
                  "additionalProperties": false
                },
                {
                  "type": "object",
                  "properties": {
                    "state": {
                      "type": "string",
                      "const": "unknown"
                    },
                    "reason": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 500
                    },
                    "sources": {
                      "maxItems": 10,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema1"
                      }
                    }
                  },
                  "required": [
                    "state",
                    "reason",
                    "sources"
                  ],
                  "additionalProperties": false
                }
              ]
            },
            "synchronization": {
              "$ref": "#/$defs/__schema12"
            },
            "accuracy": {
              "type": "string",
              "const": "approximate"
            }
          },
          "required": [
            "kind",
            "travel",
            "segments",
            "synchronization",
            "accuracy"
          ],
          "additionalProperties": false
        }
      ]
    },
    "approximate": {
      "type": "boolean",
      "const": true
    }
  },
  "required": [
    "representationVersion",
    "visual",
    "control",
    "mounts",
    "planes",
    "mechanics",
    "approximate"
  ],
  "additionalProperties": false,
  "$defs": {
    "__schema0": {
      "type": "object",
      "properties": {
        "id": {
          "$ref": "#/$defs/__schema1"
        },
        "ownerId": {
          "$ref": "#/$defs/__schema1"
        },
        "shape": {
          "type": "string",
          "enum": [
            "box",
            "cylinder"
          ]
        },
        "frame": {
          "$ref": "#/$defs/__schema2"
        },
        "size": {
          "$ref": "#/$defs/__schema5"
        },
        "representation": {
          "type": "string",
          "enum": [
            "envelope",
            "authored-proxy"
          ]
        }
      },
      "required": [
        "id",
        "ownerId",
        "shape",
        "frame",
        "size",
        "representation"
      ],
      "additionalProperties": false
    },
    "__schema1": {
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
    },
    "__schema2": {
      "type": "object",
      "properties": {
        "origin": {
          "$ref": "#/$defs/__schema3"
        },
        "x": {
          "$ref": "#/$defs/__schema3"
        },
        "y": {
          "$ref": "#/$defs/__schema3"
        },
        "z": {
          "$ref": "#/$defs/__schema3"
        }
      },
      "required": [
        "origin",
        "x",
        "y",
        "z"
      ],
      "additionalProperties": false
    },
    "__schema3": {
      "type": "array",
      "prefixItems": [
        {
          "$ref": "#/$defs/__schema4"
        },
        {
          "$ref": "#/$defs/__schema4"
        },
        {
          "$ref": "#/$defs/__schema4"
        }
      ],
      "items": false,
      "minItems": 3,
      "maxItems": 3
    },
    "__schema4": {
      "type": "number",
      "minimum": -100000,
      "maximum": 100000
    },
    "__schema5": {
      "type": "array",
      "prefixItems": [
        {
          "$ref": "#/$defs/__schema6"
        },
        {
          "$ref": "#/$defs/__schema6"
        },
        {
          "$ref": "#/$defs/__schema6"
        }
      ],
      "items": false,
      "minItems": 3,
      "maxItems": 3
    },
    "__schema6": {
      "type": "number",
      "exclusiveMinimum": 0,
      "maximum": 100000
    },
    "__schema7": {
      "type": "object",
      "properties": {
        "id": {
          "$ref": "#/$defs/__schema1"
        },
        "ownerId": {
          "$ref": "#/$defs/__schema1"
        },
        "kind": {
          "type": "string",
          "enum": [
            "plate",
            "front",
            "drawer",
            "hardware",
            "screw",
            "hole",
            "wall"
          ]
        },
        "frame": {
          "$ref": "#/$defs/__schema2"
        },
        "size": {
          "$ref": "#/$defs/__schema5"
        },
        "confidence": {
          "type": "string",
          "enum": [
            "exact-box",
            "approximate",
            "partial"
          ]
        }
      },
      "required": [
        "id",
        "ownerId",
        "kind",
        "frame",
        "size",
        "confidence"
      ],
      "additionalProperties": false
    },
    "__schema8": {
      "type": "object",
      "properties": {
        "key": {
          "$ref": "#/$defs/__schema1"
        },
        "position": {
          "oneOf": [
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "known"
                },
                "value": {
                  "$ref": "#/$defs/__schema3"
                },
                "verification": {
                  "type": "string",
                  "enum": [
                    "documented",
                    "cross-checked",
                    "measured",
                    "derived",
                    "approximate"
                  ]
                },
                "sources": {
                  "minItems": 1,
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                },
                "note": {
                  "type": "string",
                  "maxLength": 500
                }
              },
              "required": [
                "state",
                "value",
                "verification",
                "sources",
                "note"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "unknown"
                },
                "reason": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 500
                },
                "sources": {
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                }
              },
              "required": [
                "state",
                "reason",
                "sources"
              ],
              "additionalProperties": false
            }
          ]
        },
        "normal": {
          "oneOf": [
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "known"
                },
                "value": {
                  "$ref": "#/$defs/__schema9"
                },
                "verification": {
                  "type": "string",
                  "enum": [
                    "documented",
                    "cross-checked",
                    "measured",
                    "derived",
                    "approximate"
                  ]
                },
                "sources": {
                  "minItems": 1,
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                },
                "note": {
                  "type": "string",
                  "maxLength": 500
                }
              },
              "required": [
                "state",
                "value",
                "verification",
                "sources",
                "note"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "unknown"
                },
                "reason": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 500
                },
                "sources": {
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                }
              },
              "required": [
                "state",
                "reason",
                "sources"
              ],
              "additionalProperties": false
            }
          ]
        },
        "purpose": {
          "type": "string",
          "enum": [
            "cup",
            "pilot",
            "through",
            "attachment"
          ]
        }
      },
      "required": [
        "key",
        "position",
        "normal",
        "purpose"
      ],
      "additionalProperties": false
    },
    "__schema9": {
      "$ref": "#/$defs/__schema3"
    },
    "__schema10": {
      "type": "object",
      "properties": {
        "key": {
          "$ref": "#/$defs/__schema1"
        },
        "origin": {
          "oneOf": [
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "known"
                },
                "value": {
                  "$ref": "#/$defs/__schema3"
                },
                "verification": {
                  "type": "string",
                  "enum": [
                    "documented",
                    "cross-checked",
                    "measured",
                    "derived",
                    "approximate"
                  ]
                },
                "sources": {
                  "minItems": 1,
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                },
                "note": {
                  "type": "string",
                  "maxLength": 500
                }
              },
              "required": [
                "state",
                "value",
                "verification",
                "sources",
                "note"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "unknown"
                },
                "reason": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 500
                },
                "sources": {
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                }
              },
              "required": [
                "state",
                "reason",
                "sources"
              ],
              "additionalProperties": false
            }
          ]
        },
        "normal": {
          "oneOf": [
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "known"
                },
                "value": {
                  "$ref": "#/$defs/__schema9"
                },
                "verification": {
                  "type": "string",
                  "enum": [
                    "documented",
                    "cross-checked",
                    "measured",
                    "derived",
                    "approximate"
                  ]
                },
                "sources": {
                  "minItems": 1,
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                },
                "note": {
                  "type": "string",
                  "maxLength": 500
                }
              },
              "required": [
                "state",
                "value",
                "verification",
                "sources",
                "note"
              ],
              "additionalProperties": false
            },
            {
              "type": "object",
              "properties": {
                "state": {
                  "type": "string",
                  "const": "unknown"
                },
                "reason": {
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 500
                },
                "sources": {
                  "maxItems": 10,
                  "type": "array",
                  "items": {
                    "$ref": "#/$defs/__schema1"
                  }
                }
              },
              "required": [
                "state",
                "reason",
                "sources"
              ],
              "additionalProperties": false
            }
          ]
        }
      },
      "required": [
        "key",
        "origin",
        "normal"
      ],
      "additionalProperties": false
    },
    "__schema11": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "known"
            },
            "value": {
              "$ref": "#/$defs/__schema6"
            },
            "verification": {
              "type": "string",
              "enum": [
                "documented",
                "cross-checked",
                "measured",
                "derived",
                "approximate"
              ]
            },
            "sources": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema1"
              }
            },
            "note": {
              "type": "string",
              "maxLength": 500
            }
          },
          "required": [
            "state",
            "value",
            "verification",
            "sources",
            "note"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "unknown"
            },
            "reason": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "sources": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema1"
              }
            }
          },
          "required": [
            "state",
            "reason",
            "sources"
          ],
          "additionalProperties": false
        }
      ]
    },
    "__schema12": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "known"
            },
            "value": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "verification": {
              "type": "string",
              "enum": [
                "documented",
                "cross-checked",
                "measured",
                "derived",
                "approximate"
              ]
            },
            "sources": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema1"
              }
            },
            "note": {
              "type": "string",
              "maxLength": 500
            }
          },
          "required": [
            "state",
            "value",
            "verification",
            "sources",
            "note"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "unknown"
            },
            "reason": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "sources": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema1"
              }
            }
          },
          "required": [
            "state",
            "reason",
            "sources"
          ],
          "additionalProperties": false
        }
      ]
    }
  }
}
```

### plan.v1.schema.json

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "hardwareSchemaVersion": {
      "$ref": "#/$defs/__schema0"
    },
    "cabinetId": {
      "$ref": "#/$defs/__schema1"
    },
    "intents": {
      "$ref": "#/$defs/__schema2"
    }
  },
  "required": [
    "hardwareSchemaVersion",
    "cabinetId",
    "intents"
  ],
  "additionalProperties": false,
  "$defs": {
    "__schema0": {
      "type": "number",
      "const": 1
    },
    "__schema1": {
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
    },
    "__schema2": {
      "maxItems": 100,
      "type": "array",
      "items": {
        "$ref": "#/$defs/__schema3"
      }
    },
    "__schema3": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "id": {
              "$ref": "#/$defs/__schema4"
            },
            "product": {
              "$ref": "#/$defs/__schema5"
            },
            "sectionId": {
              "$ref": "#/$defs/__schema1"
            },
            "kind": {
              "type": "string",
              "const": "hinge"
            },
            "doorId": {
              "$ref": "#/$defs/__schema1"
            },
            "sideId": {
              "$ref": "#/$defs/__schema1"
            },
            "mounts": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema6"
              }
            },
            "overlay": {
              "$ref": "#/$defs/__schema7"
            },
            "k": {
              "oneOf": [
                {
                  "type": "object",
                  "properties": {
                    "state": {
                      "type": "string",
                      "const": "known"
                    },
                    "value": {
                      "type": "number",
                      "minimum": 0,
                      "maximum": 100000
                    },
                    "verification": {
                      "type": "string",
                      "enum": [
                        "documented",
                        "cross-checked",
                        "measured",
                        "derived",
                        "approximate"
                      ]
                    },
                    "sources": {
                      "minItems": 1,
                      "maxItems": 10,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema1"
                      }
                    },
                    "note": {
                      "type": "string",
                      "maxLength": 500
                    }
                  },
                  "required": [
                    "state",
                    "value",
                    "verification",
                    "sources",
                    "note"
                  ],
                  "additionalProperties": false
                },
                {
                  "type": "object",
                  "properties": {
                    "state": {
                      "type": "string",
                      "const": "unknown"
                    },
                    "reason": {
                      "type": "string",
                      "minLength": 1,
                      "maxLength": 500
                    },
                    "sources": {
                      "maxItems": 10,
                      "type": "array",
                      "items": {
                        "$ref": "#/$defs/__schema1"
                      }
                    }
                  },
                  "required": [
                    "state",
                    "reason",
                    "sources"
                  ],
                  "additionalProperties": false
                }
              ]
            },
            "hand": {
              "type": "string",
              "enum": [
                "left",
                "right"
              ]
            }
          },
          "required": [
            "id",
            "product",
            "sectionId",
            "kind",
            "doorId",
            "sideId",
            "mounts",
            "hand"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "id": {
              "$ref": "#/$defs/__schema4"
            },
            "product": {
              "$ref": "#/$defs/__schema5"
            },
            "sectionId": {
              "$ref": "#/$defs/__schema1"
            },
            "kind": {
              "type": "string",
              "const": "handle"
            },
            "partId": {
              "$ref": "#/$defs/__schema1"
            },
            "center": {
              "type": "array",
              "prefixItems": [
                {
                  "$ref": "#/$defs/__schema7"
                },
                {
                  "$ref": "#/$defs/__schema7"
                }
              ],
              "items": false,
              "minItems": 2,
              "maxItems": 2
            },
            "orientation": {
              "type": "string",
              "enum": [
                "horizontal",
                "vertical"
              ]
            }
          },
          "required": [
            "id",
            "product",
            "sectionId",
            "kind",
            "partId",
            "center",
            "orientation"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "id": {
              "$ref": "#/$defs/__schema4"
            },
            "product": {
              "$ref": "#/$defs/__schema5"
            },
            "sectionId": {
              "$ref": "#/$defs/__schema1"
            },
            "kind": {
              "type": "string",
              "const": "slide"
            },
            "leftId": {
              "$ref": "#/$defs/__schema1"
            },
            "rightId": {
              "$ref": "#/$defs/__schema1"
            },
            "height": {
              "$ref": "#/$defs/__schema7"
            },
            "frontSetback": {
              "type": "number",
              "minimum": 0,
              "maximum": 1000
            },
            "drawerWall": {
              "$ref": "#/$defs/__schema7"
            },
            "drawerHeight": {
              "$ref": "#/$defs/__schema7"
            }
          },
          "required": [
            "id",
            "product",
            "sectionId",
            "kind",
            "leftId",
            "rightId",
            "height",
            "frontSetback",
            "drawerWall",
            "drawerHeight"
          ],
          "additionalProperties": false
        }
      ]
    },
    "__schema4": {
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]{0,59}$"
    },
    "__schema5": {
      "type": "object",
      "properties": {
        "manufacturer": {
          "$ref": "#/$defs/__schema1"
        },
        "sku": {
          "$ref": "#/$defs/__schema1"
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
    "__schema6": {
      "type": "object",
      "properties": {
        "key": {
          "$ref": "#/$defs/__schema4"
        },
        "y": {
          "$ref": "#/$defs/__schema7"
        }
      },
      "required": [
        "key",
        "y"
      ],
      "additionalProperties": false
    },
    "__schema7": {
      "type": "number",
      "exclusiveMinimum": 0,
      "maximum": 100000
    }
  }
}
```

### operation.v1.schema.json

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "schemaVersion": {
      "type": "number",
      "const": 1
    },
    "id": {
      "$ref": "#/$defs/__schema0"
    },
    "partId": {
      "$ref": "#/$defs/__schema0"
    },
    "hardwareId": {
      "$ref": "#/$defs/__schema0"
    },
    "kind": {
      "type": "string",
      "enum": [
        "through",
        "blind",
        "edge",
        "cup",
        "pilot",
        "counterbore",
        "countersink",
        "groove"
      ]
    },
    "face": {
      "type": "string",
      "enum": [
        "front",
        "back",
        "left",
        "right",
        "top",
        "bottom"
      ]
    },
    "at": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "known"
            },
            "value": {
              "type": "array",
              "prefixItems": [
                {
                  "$ref": "#/$defs/__schema1"
                },
                {
                  "$ref": "#/$defs/__schema1"
                }
              ],
              "items": false,
              "minItems": 2,
              "maxItems": 2
            },
            "verification": {
              "type": "string",
              "enum": [
                "documented",
                "cross-checked",
                "measured",
                "derived",
                "approximate"
              ]
            },
            "sources": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            },
            "note": {
              "type": "string",
              "maxLength": 500
            }
          },
          "required": [
            "state",
            "value",
            "verification",
            "sources",
            "note"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "unknown"
            },
            "reason": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "sources": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            }
          },
          "required": [
            "state",
            "reason",
            "sources"
          ],
          "additionalProperties": false
        }
      ]
    },
    "diameter": {
      "$ref": "#/$defs/__schema2"
    },
    "depth": {
      "$ref": "#/$defs/__schema2"
    },
    "length": {
      "$ref": "#/$defs/__schema2"
    },
    "width": {
      "$ref": "#/$defs/__schema2"
    },
    "angle": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "known"
            },
            "value": {
              "type": "number",
              "exclusiveMinimum": 0,
              "maximum": 180
            },
            "verification": {
              "type": "string",
              "enum": [
                "documented",
                "cross-checked",
                "measured",
                "derived",
                "approximate"
              ]
            },
            "sources": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            },
            "note": {
              "type": "string",
              "maxLength": 500
            }
          },
          "required": [
            "state",
            "value",
            "verification",
            "sources",
            "note"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "unknown"
            },
            "reason": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "sources": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            }
          },
          "required": [
            "state",
            "reason",
            "sources"
          ],
          "additionalProperties": false
        }
      ]
    },
    "axis": {
      "type": "string",
      "enum": [
        "u",
        "v"
      ]
    },
    "sources": {
      "maxItems": 10,
      "type": "array",
      "items": {
        "$ref": "#/$defs/__schema0"
      }
    }
  },
  "required": [
    "schemaVersion",
    "id",
    "partId",
    "hardwareId",
    "kind",
    "face",
    "at",
    "diameter",
    "depth",
    "length",
    "width",
    "angle",
    "axis",
    "sources"
  ],
  "additionalProperties": false,
  "$defs": {
    "__schema0": {
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
    },
    "__schema1": {
      "type": "number",
      "minimum": -100000,
      "maximum": 100000
    },
    "__schema2": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "known"
            },
            "value": {
              "type": "number",
              "exclusiveMinimum": 0,
              "maximum": 100000
            },
            "verification": {
              "type": "string",
              "enum": [
                "documented",
                "cross-checked",
                "measured",
                "derived",
                "approximate"
              ]
            },
            "sources": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            },
            "note": {
              "type": "string",
              "maxLength": 500
            }
          },
          "required": [
            "state",
            "value",
            "verification",
            "sources",
            "note"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "unknown"
            },
            "reason": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "sources": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            }
          },
          "required": [
            "state",
            "reason",
            "sources"
          ],
          "additionalProperties": false
        }
      ]
    }
  }
}
```

### mount-point.v1.schema.json

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "key": {
      "$ref": "#/$defs/__schema0"
    },
    "position": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "known"
            },
            "value": {
              "$ref": "#/$defs/__schema1"
            },
            "verification": {
              "type": "string",
              "enum": [
                "documented",
                "cross-checked",
                "measured",
                "derived",
                "approximate"
              ]
            },
            "sources": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            },
            "note": {
              "type": "string",
              "maxLength": 500
            }
          },
          "required": [
            "state",
            "value",
            "verification",
            "sources",
            "note"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "unknown"
            },
            "reason": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "sources": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            }
          },
          "required": [
            "state",
            "reason",
            "sources"
          ],
          "additionalProperties": false
        }
      ]
    },
    "normal": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "known"
            },
            "value": {
              "$ref": "#/$defs/__schema1"
            },
            "verification": {
              "type": "string",
              "enum": [
                "documented",
                "cross-checked",
                "measured",
                "derived",
                "approximate"
              ]
            },
            "sources": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            },
            "note": {
              "type": "string",
              "maxLength": 500
            }
          },
          "required": [
            "state",
            "value",
            "verification",
            "sources",
            "note"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "unknown"
            },
            "reason": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "sources": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            }
          },
          "required": [
            "state",
            "reason",
            "sources"
          ],
          "additionalProperties": false
        }
      ]
    },
    "purpose": {
      "type": "string",
      "enum": [
        "cup",
        "pilot",
        "through",
        "attachment"
      ]
    }
  },
  "required": [
    "key",
    "position",
    "normal",
    "purpose"
  ],
  "additionalProperties": false,
  "$defs": {
    "__schema0": {
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
    },
    "__schema1": {
      "type": "array",
      "prefixItems": [
        {
          "$ref": "#/$defs/__schema2"
        },
        {
          "$ref": "#/$defs/__schema2"
        },
        {
          "$ref": "#/$defs/__schema2"
        }
      ],
      "items": false,
      "minItems": 3,
      "maxItems": 3
    },
    "__schema2": {
      "type": "number",
      "minimum": -100000,
      "maximum": 100000
    }
  }
}
```

### mount-plane.v1.schema.json

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "key": {
      "$ref": "#/$defs/__schema0"
    },
    "origin": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "known"
            },
            "value": {
              "$ref": "#/$defs/__schema1"
            },
            "verification": {
              "type": "string",
              "enum": [
                "documented",
                "cross-checked",
                "measured",
                "derived",
                "approximate"
              ]
            },
            "sources": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            },
            "note": {
              "type": "string",
              "maxLength": 500
            }
          },
          "required": [
            "state",
            "value",
            "verification",
            "sources",
            "note"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "unknown"
            },
            "reason": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "sources": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            }
          },
          "required": [
            "state",
            "reason",
            "sources"
          ],
          "additionalProperties": false
        }
      ]
    },
    "normal": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "known"
            },
            "value": {
              "$ref": "#/$defs/__schema1"
            },
            "verification": {
              "type": "string",
              "enum": [
                "documented",
                "cross-checked",
                "measured",
                "derived",
                "approximate"
              ]
            },
            "sources": {
              "minItems": 1,
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            },
            "note": {
              "type": "string",
              "maxLength": 500
            }
          },
          "required": [
            "state",
            "value",
            "verification",
            "sources",
            "note"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "state": {
              "type": "string",
              "const": "unknown"
            },
            "reason": {
              "type": "string",
              "minLength": 1,
              "maxLength": 500
            },
            "sources": {
              "maxItems": 10,
              "type": "array",
              "items": {
                "$ref": "#/$defs/__schema0"
              }
            }
          },
          "required": [
            "state",
            "reason",
            "sources"
          ],
          "additionalProperties": false
        }
      ]
    }
  },
  "required": [
    "key",
    "origin",
    "normal"
  ],
  "additionalProperties": false,
  "$defs": {
    "__schema0": {
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._/-]{0,499}$"
    },
    "__schema1": {
      "type": "array",
      "prefixItems": [
        {
          "$ref": "#/$defs/__schema2"
        },
        {
          "$ref": "#/$defs/__schema2"
        },
        {
          "$ref": "#/$defs/__schema2"
        }
      ],
      "items": false,
      "minItems": 3,
      "maxItems": 3
    },
    "__schema2": {
      "type": "number",
      "minimum": -100000,
      "maximum": 100000
    }
  }
}
```
