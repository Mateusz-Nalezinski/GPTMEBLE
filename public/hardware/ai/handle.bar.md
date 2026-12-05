# GPTMEBLE — AI: handle.bar

Generowane z katalogu 2.0.0. To osobny kontrakt hardware v2, nie pola publicznego projektu v1. Wybieraj SKU i rolę istniejącej płyty, nie wpisuj każdego otworu. mm, stopnie; X szerokość, Y do góry, Z front. Płyta: prawoskrętne UVN, N=U×V, A=N=T, B=N=0; krawędzie U0/U1/V0/V1. Fizyczne UV nie są lustrzane. Dokładna migracja: docs/hardware/TECHNOLOGY_V2.md.

Zachowuj ID części i montażu oraz przypięte wersje. Nie zmieniaj projektu, aby ukryć brak zgodności. Nie wymyślaj pilotów, śrub ani tolerancji. Brak danych = unknown. Politykę warsztatową deklaruj oddzielnie (authority workshop). Brak drawer-side/drawer-back/drawer-bottom oznacza wymaganie, nie nową formatkę. Ruch jest przybliżony. Gotowość produkcyjna wynika z konkretnego montażu; sam model 3D jej nie potwierdza.

## Dostępne konfiguracje tej rodziny

| SKU | Wersja | Montaż | Długość | Rozstaw | Kąt |
|---|---:|---|---:|---:|---:|
| UZ-G1-128-05 | 1 | face | 142 | 128 | unknown |
| UZ-G1-160-05 | 1 | face | 174 | 160 | unknown |
| UZ-G1-192-05 | 1 | face | 206 | 192 | unknown |
| UZ-G1-256-05 | 1 | face | 270 | 256 | unknown |
| UZ-G1-416-05 | 1 | face | 430 | 416 | unknown |
| UA-00-347128 | 1 | face | 136 | 128 | unknown |
| UA-00-347160 | 1 | face | 168 | 160 | unknown |
| UA-00-347192 | 1 | face | 200 | 192 | unknown |
| UZ-GENUA128-05 | 1 | face | 148 | 128 | unknown |
| UZ-GENUA160-05 | 1 | face | 180 | 160 | unknown |
| UZ-01-096-05 | 1 | face | 121 | 96 | unknown |
| UZ-01-128-05 | 1 | face | 158 | 128 | unknown |
| UZ-05-096-05 | 1 | face | 132 | 96 | unknown |
| UZ-05-128-05 | 1 | face | 164 | 128 | unknown |
| UZ-06-128-05 | 1 | face | 164 | 128 | unknown |
| UZ-07-096-05 | 1 | face | 111 | 96 | unknown |
| UZ-Z10096-05 | 1 | face | 138 | 96 | unknown |
| UZ-Z10128-05 | 1 | face | 179 | 128 | unknown |
| UZ-13-096-05 | 1 | face | 140 | 96 | unknown |
| RS-156096-05 | 1 | face | 156 | 96 | unknown |
| RS-188128-05 | 1 | face | 188 | 128 | unknown |
| RS-220160-05 | 1 | face | 220 | 160 | unknown |
| RS-272192-05 | 1 | face | 272 | 192 | unknown |
| RS-304224-05 | 1 | face | 304 | 224 | unknown |
| RS-400320-05 | 1 | face | 400 | 320 | unknown |

## Reguły rodziny

- Gabaryty i rozstaw zgodne między katalogiem 2025 i stroną SKU.
- Nie przyjmujemy domyślnie M4 ani otworu 5 mm.

Szablony (rola → typ → powierzchnia; pozycje i parametry oblicza silnik):

- hole-1: front → through → B
- hole-2: front → through → B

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
      "id": "mount",
      "kind": "attach",
      "product": {
        "manufacturer": "GTV",
        "sku": "UZ-G1-128-05",
        "version": 1
      },
      "bindings": {
        "front": "hardware-cabinet/root/door/d-0"
      },
      "face": "B",
      "anchor": [
        0.5,
        0.5
      ],
      "offset": [
        0,
        0
      ],
      "angle": 0
    }
  ],
  "workshopOperations": []
}
```

Pełne schematy: public/hardware/plan.v2.schema.json, catalogue.v2.schema.json, operation.v2.schema.json. Mały indeks wszystkich produktów: public/hardware/index.v2.json; pełnych danych wszystkich rodzin nie trzeba wklejać w każdy prompt.
