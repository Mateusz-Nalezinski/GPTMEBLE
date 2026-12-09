# GPTMEBLE — AI: hinge.cup

Generowane z katalogu 2.0.0. To osobny kontrakt hardware v2, nie pola publicznego projektu v1. Wybieraj SKU i rolę istniejącej płyty, nie wpisuj każdego otworu. mm, stopnie; X szerokość, Y do góry, Z front. Płyta: prawoskrętne UVN, N=U×V, A=N=T, B=N=0; krawędzie U0/U1/V0/V1. Fizyczne UV nie są lustrzane. Dokładna migracja: docs/hardware/TECHNOLOGY_V2.md.

Zachowuj ID części i montażu oraz przypięte wersje. Nie zmieniaj projektu, aby ukryć brak zgodności. Nie wymyślaj pilotów, śrub ani tolerancji. Brak danych = unknown. Politykę warsztatową deklaruj oddzielnie (authority workshop). Brak drawer-side/drawer-back/drawer-bottom oznacza wymaganie, nie nową formatkę. Ruch jest przybliżony. Gotowość produkcyjna wynika z konkretnego montażu; sam model 3D jej nie potwierdza.

## Dostępne konfiguracje tej rodziny

| SKU | Wersja | Montaż | Długość | Rozstaw | Kąt |
|---|---:|---|---:|---:|---:|
| ZM-DCHCB09-3DBEO | 1 | overlay | unknown | unknown | 105 |
| ZM-DCHC09-3DBEO | 1 | overlay | unknown | unknown | unknown |
| ZM-DCHC08-3DBEO | 1 | half-overlay | unknown | unknown | unknown |
| ZM-DCHC07-3DBEO | 1 | inset | unknown | unknown | unknown |
| ZM-FCHC09BEO | 1 | overlay | unknown | unknown | unknown |
| ZM-FCHC08BEO | 1 | half-overlay | unknown | unknown | unknown |
| ZM-FCHC07BEO | 1 | inset | unknown | unknown | unknown |
| ZP-CONL09-BE | 1 | overlay | unknown | unknown | unknown |
| ZP-CONL08-BE | 1 | half-overlay | unknown | unknown | unknown |
| ZP-CONL07-BE | 1 | inset | unknown | unknown | unknown |

## Reguły rodziny

- Osobny SKU DCHCB z karty technicznej, nie DCHC SOLID PLUS z katalogu 2025.
- Weryfikacja dokumentacyjna; brak pomiaru fizycznego. Ruch przybliżony, bez poświadczenia braku kolizji.

Szablony (rola → typ → powierzchnia; pozycje i parametry oblicza silnik):

- cup: front → cup → B
- mount-1: front → pilot → A
- mount-2: front → pilot → A
- plate-1: carcass → pilot → A
- plate-2: carcass → pilot → A

## Kontrakt intencji

Plan: {hardwareSchemaVersion:2,cabinetId,legacyIntents:[],mounts:[],workshopOperations:[]}. legacyIntents zachowuje kontrakt v1 (hinge,handle,slide). mounts ma cztery warianty:

- attach: id, product {manufacturer,sku,version}, kind attach, bindings {rola:partId}, face A/B/U0/U1/V0/V1, anchor [0..1,0..1], offset [mm,mm], angle 0/90/180/270. Kotwica liczona w fizycznej płaszczyźnie wskazanej części. Wzór zewnętrznego widoku jest mapowany raz; uchwyt znajduje się po stronie przeciwnej do wejścia śruby.
- row: id,product,kind row,partId,face,start,pitch,count 1..100,columns [mm]. Tylko support.shelf. Rozstaw rzędu jest intencją warsztatową.
- joint: id,product,kind joint,sideId,crossId,stations [mm wzdłuż Z]. Tylko confirmat/dowel/cam, stykający bok YZ i płyta XZ. Brak baz mimośrodu pozostawia UV unknown.
- undermount: id,product,kind undermount,leftId,rightId,drawerWall,height,frontSetback. SKW=światło−49 oznacza wnętrze szuflady; zewnętrzna=SKW+2×drawerWall. Długość=NL−10, minimalna głębokość=NL+10+frontSetback. Brak rzeczywistych płyt skrzynki jest raportowany.

workshopOperations to opcjonalne operacje v2, wyłącznie authority workshop. Zwykła odpowiedź AI powinna użyć mounts, bez samodzielnego generowania operacji.

## Przykład struktury i modyfikacja

Poniższy przykład to działający scenariusz tej rodziny; dla zawiasów używa wyłącznie zweryfikowanego DCHCB H0. Dla nowego SKU zastosuj rolę i szablony powyżej, pobierz aktualny plan z aplikacji i zachowaj jego ID. Nie obiecuj nieobsługiwanej mechaniki. Odpowiedz samym JSON planu.

```json
{
  "hardwareSchemaVersion": 2,
  "cabinetId": "hardware-cabinet",
  "legacyIntents": [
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
    }
  ],
  "mounts": [],
  "workshopOperations": []
}
```

Pełne schematy: public/hardware/plan.v2.schema.json, catalogue.v2.schema.json, operation.v2.schema.json. Mały indeks wszystkich produktów: public/hardware/index.v2.json; pełnych danych wszystkich rodzin nie trzeba wklejać w każdy prompt.
