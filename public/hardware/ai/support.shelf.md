# GPTMEBLE — AI: support.shelf

Generowane z katalogu 2.0.0. To osobny kontrakt hardware v2, nie pola publicznego projektu v1. Wybieraj SKU i rolę istniejącej płyty, nie wpisuj każdego otworu. mm, stopnie; X szerokość, Y do góry, Z front. Płyta: prawoskrętne UVN, N=U×V, A=N=T, B=N=0; krawędzie U0/U1/V0/V1. Fizyczne UV nie są lustrzane. Dokładna migracja: docs/hardware/TECHNOLOGY_V2.md.

Zachowuj ID części i montażu oraz przypięte wersje. Nie zmieniaj projektu, aby ukryć brak zgodności. Nie wymyślaj pilotów, śrub ani tolerancji. Brak danych = unknown. Politykę warsztatową deklaruj oddzielnie (authority workshop). Brak drawer-side/drawer-back/drawer-bottom oznacza wymaganie, nie nową formatkę. Ruch jest przybliżony. Gotowość produkcyjna wynika z konkretnego montażu; sam model 3D jej nie potwierdza.

## Dostępne konfiguracje tej rodziny

| SKU | Wersja | Montaż | Długość | Rozstaw | Kąt |
|---|---:|---|---:|---:|---:|
| PP-GL-DR5-01 | 1 | pin | unknown | unknown | unknown |
| PP-SPL001-01 | 1 | pin | unknown | unknown | unknown |
| MR-TDL011-01 | 1 | pin | unknown | unknown | unknown |
| MR-ZSL011-01 | 1 | pin | unknown | unknown | unknown |
| PP-SMART-000 | 1 | bracket | unknown | unknown | unknown |

## Reguły rodziny

- Otwór pod trzpień i wymagany luz są niepotwierdzone; pozycje rzędów są intencją rozmieszczenia, nie zaleceniem GTV.

Szablony (rola → typ → powierzchnia; pozycje i parametry oblicza silnik):

- pin: carcass → blind → A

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
  "legacyIntents": [],
  "mounts": [
    {
      "id": "supports",
      "kind": "row",
      "product": {
        "manufacturer": "GTV",
        "sku": "PP-GL-DR5-01",
        "version": 1
      },
      "partId": "hardware-cabinet/root/side-left/main",
      "face": "B",
      "start": 100,
      "pitch": 32,
      "count": 8,
      "columns": [
        37,
        500
      ]
    }
  ],
  "workshopOperations": []
}
```

Pełne schematy: public/hardware/plan.v2.schema.json, catalogue.v2.schema.json, operation.v2.schema.json. Mały indeks wszystkich produktów: public/hardware/index.v2.json; pełnych danych wszystkich rodzin nie trzeba wklejać w każdy prompt.
