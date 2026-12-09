# GPTMEBLE — Quick Start dla ChatGPT

Zwróć sam JSON jak w przykładzie. Zmieniaj gabaryty i intencję, nie licz współrzędnych okuć ani wierceń.

Obsługiwane: jeden cabinet.basic (typeVersion:1), drzwi nakładane 1–2, otwieranie zawiasowe z uchwytem, półki stałe/regulowane, połączenia confirmat/dowel/cam/none. Nie dodawaj szuflad, podstaw ani sekcji — nie są jeszcze publicznie wdrożone.

Wymiary mm; X=szerokość, Y=wysokość, Z=głębokość, front +Z. Zdjęcie bez skali wymaga pytania o wymiary, założenia zapisz w assumptions.

Domyślne parametry z aktualnej definicji: {"width":600,"height":720,"depth":560,"thickness":18,"backThickness":3,"shelfCount":1,"doorCount":1,"gap":3,"materialId":"white","frontMaterialId":"cream","backMaterialId":"hdf"}. Materiały: white, cream, hdf, oak.

Reguła cabinet-core@1, katalog2.1.0. Domyślne wyposażenie drzwi: {"hinges":{"mode":"auto"},"handle":{"mode":"auto"},"hingeCount":2,"provenance":{"hinges":"basic-door@1","handle":"basic-door@1","hingeCount":"basic-door@1"}}.

shelves.kind: fixed lub adjustable. Regulowana otrzymuje automatycznie cztery podpórki i rzędy otworów, luz1 mm/stronę, siatkę32 mm (reguły warsztatowe, nie normy producenta). carcass.system: confirmat, dowel, cam lub none. Cam ma niepotwierdzony trzpień i osadzenie.

Auto nie wymaga SKU. Opcjonalny wybór support/connector/doors.hinges/doors.handle: {"mode":"auto"}, {"mode":"manual","product":{"manufacturer":"GTV","sku":"…","version":1}}, {"mode":"generic"} lub {"mode":"none"}. Manual nigdy nie jest cicho zastępowany.

Dla18 mm/szczeliny3 jest zestaw FCHC090 H0 NF15/K4. Nie zmieniaj szczelin, by dopasować inne okucie. Ruch przybliżony; niepełne piloty, mocowania i tolerancje blokują zatwierdzenie produkcyjne. Nie dodawaj własnych otworów, productionReady ani skryptów.

Przy modyfikacji zachowaj istniejące ID, policy, catalogueVersion i pozostałe pola. Nie zmieniaj wersji dawnego projektu bez jawnego polecenia. Pełny schemat: AI_CONTRACT_V2.md.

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
