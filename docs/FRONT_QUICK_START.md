# GPTMEBLE — fronty: Quick Start dla ChatGPT

Zwróć sam JSON projektu. Zachowuj istniejące ID i nie przeliczaj płyt, wkrętów ani otworów. Projekt schemaVersion3, layoutVersion3, frontVersion3. Wybierz mechanism: swing, lift-up, drop-down, fold-up, up-over, parallel-up, fixed. Fold-up: single, dwie rzeczywiste formatki a (górna) i b (dolna), jeden zespół. Double jest pionowym podziałem drzwi swing.

Pomiń niepotrzebne pola: gap domyślnie3 mm; thickness dziedziczy korpus; division0.5. Gaps pozwala nadpisać left/right/top/bottom/between. PanelOverrides.a/b: materiał, grubość, słoje i okleiny. Fit overlay/inset. Depth obejmuje najgrubszy front nakładany. Jednostki mm, X szerokość, Y wysokość, Z głębokość, front +Z.

hardwareSystem.mode auto/manual/generic/none. Nie zamieniaj ręcznego SKU. Manual zawiera dokładną definicję authoringVersion2, nie samą nazwę. Nie podawaj zgadywanej masy: massKg zawiera akcesoria, albo jawne densityKgM3 + accessoryMassKg. Dla reguły HK wymagającej podwójnego uchwytu dodatkowo handleMassKg. Unknown nie oznacza0. Ruch nowych klap jest koncepcyjny, dopóki rzeczywisty zestaw nie zostanie udokumentowany i zweryfikowany; nie deklaruj produkcji. Push wymaga zgodnego zestawu i luzu.

Przykład krótkiej intencji:

```json
{
  "schemaVersion": 3,
  "objects": [
    {
      "id": "cabinet",
      "type": "cabinet.basic",
      "params": {
        "width": 600,
        "height": 700,
        "depth": 350,
        "shelfCount": 0,
        "doorCount": 0
      }
    }
  ],
  "layouts": [
    {
      "layoutVersion": 3,
      "cabinetId": "cabinet",
      "modules": [],
      "fronts": [
        {
          "id": "front",
          "frontVersion": 3,
          "mechanism": "fold-up",
          "hardwareSystem": {
            "mode": "auto"
          },
          "kind": "single",
          "target": "root",
          "division": 0.6
        }
      ]
    }
  ]
}
```

Rozszerzony kontrakt: FRONT_AI_CONTRACT.md. Tworzenie okuć z PDF: HARDWARE_AI_CONTRACT.md. Oba generowane z bieżącego kodu.
