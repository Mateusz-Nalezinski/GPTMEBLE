# E1 — wyposażenie szafki w głównym edytorze

**Kontynuacja:** [CABINET_E1_CONSTRUCTION.md](CABINET_E1_CONSTRUCTION.md) dodaje
regułę cabinet-core@1/katalog2.1.0: NF15, półki, połączenia i podgląd przed
zapisem. Poniższe ograniczenia NF15/podparcia opisują historyczny basic-door@1
i katalog2.0.0, zachowane dla starych projektów. E1 nadal PARTIAL.

Stan: **PARTIAL**, nie zatwierdzenie produkcyjne. Kolejność i bramki pozostają
w [MASTER_PLAN.md](MASTER_PLAN.md). Audyt bazowy: [E0_AUDIT.md](E0_AUDIT.md),
commit `441a1b753bc3c5e71d8a0132e0f7cdfae82b1b43`.

## Co rzeczywiście działa

- Jawny projekt `schemaVersion:2` zapisuje intencję wyposażenia razem z meblem.
  Publiczny obiekt `cabinet.basic typeVersion:1` i jeden generator płyt pozostają
  zachowane. Nie dodano pola do strict projektu v1.
- Import v2 przyjmuje krótki JSON z gabarytami i intencją, uzupełnia wartości
  domyślne i eksportuje kompletny znormalizowany dokument. Przykład generowany:
  [cabinet-equipment.v2.json](../examples/cabinet-equipment.v2.json).
- `basic-door@1` i `catalogueVersion:2.0.0` są jawnie przypięte. Tryby wyposażenia:
  auto, manual z producentem/SKU/wersją, generic, none. Auto wybiera deterministycznie
  pierwszy pasujący istniejący profil; manual nie jest zastępowany po resize.
- Dziedziczenie: domyślne ustawienia → ustawienia drzwi szafki → nadpisanie drzwi
  po `partId`. Usunięcie pola nadpisania przywraca dziedziczenie; none jest decyzją,
  a nie brakiem wartości. Nadpisanie nieaktywnych drzwi przetrwa wyłączenie frontów.
- Rozwiązany wynik ma podobiekty korpusu, półek i drzwi, rodzica, powiązania płyt,
  wymagania i statusy. To pierwszy przekrój, **nie pełna hierarchia przyszłego v2**.
- K i nałożenie oblicza wspólne `resolveHingeFit`, używane przy doborze i montażu.
  Dopasowanie odrzuca puszkę wystającą poza szerokość frontu oraz układ, którego
  puszka lub środki mocowań wychodzą poza górę/dół; średnice nieznanych pilotów
  nadal nie otrzymują wymyślonych wartości.
  Płyty powstają w dotychczasowym generatorze; technologia otrzymuje te same części,
  zamiast generować drugi korpus. Operacje, kolizje i SVG korzystają z technology v2.
- Main editor: wybór podobiektu/płyty, ustawienia drzwi, ręczny wybór istniejącego
  produktu, lista wymagań, SVG i Drawing DTO, zestawienie okuć/mocowań,
  kontrola zakresu przybliżonego ruchu. Ustawienia zaawansowane są zwinięte.
- Ten sam viewport pokazuje rozwiązane okucia. Front i uchwyt korzystają z tego
  samego modelu ruchu co kontrola kolizji. GLB/OBJ v2 uwzględniają te własne proxy.
  Współrzędne produkcyjne pozostają w mm; GLB przelicza na metry na granicy eksportu.
- Migracja v1→v2 ma podgląd mapowania ID i nie zmienia formatek ani materiałów.
  Włączenie wyposażenia to jedna transakcja; undo cofa także zmianę wersji.
  Zapis lokalny, import/eksport, duplikowanie i usuwanie obejmują wyposażenie.
- Instrukcja AI v2, przykłady i schematy są generowane przez `npm run schema`.
  Główne przyciski AI wybierają instrukcję odpowiednią do wersji projektu;
  w inspektorze jest również pobieranie/kopiowanie v2.

## Uruchomienie i użycie

Node 24, `npm ci`, `npm run dev`, adres podany przez Vite (zwykle
`http://127.0.0.1:5173`). Nie jest potrzebny parametr URL laboratorium.

1. Wybierz szafkę i **Wyposażenie i wiercenia**.
2. Przeczytaj podgląd migracji i opis poglądowego układu, następnie wybierz
   **Włącz wyposażenie (projekt v2)**.
3. Wybierz Drzwi/Półkę/Korpus albo konkretną płytę na liście lub w 3D.
4. Zmieniaj wymiary w dotychczasowych polach; wymagania, formatki i wiercenia
   przeliczają się razem. Niekompatybilność jest komunikatem, nie zmianą szczeliny.
5. Rozwiń rysunek, pobierz SVG/Drawing DTO oraz zestawienie. Unknown pozostaje
   unknown. SVG nie jest zatwierdzonym CNC ani szablonem wydruku 1:1.
6. Zapisz JSON, otwórz go ponownie lub cofnij zmianę. Nie ma automatycznego
   downgrade do v1 z ukrytą utratą wyposażenia.

Dla domyślnego boku18/szczeliny3 obecny zestaw zgłosi brak potwierdzonego doboru
zawiasu. Test kontrolny NF17 jawnie używa szczeliny1; to **dane testu**, nie sugestia
zmiany konstrukcji użytkownika ani dowód kompletności montażu.

## API i kontrakty

Źródła: `src/domain/schema.ts`, `equipment.ts`, `equipment-policy.ts`.

| Wejście | Zakres |
|---|---|
| `validateProject`, `parseProject`, `getSchema()` | Zamrożony kontrakt v1, także do replay starych benchmarków |
| `validateSupportedProject`, `parseSupportedProject` | Wspólna aplikacja, jawnie v1 lub v2 |
| `api.getSchemaV2()`, `api.validateProjectV2(input)` | Rozszerzony kontrakt aplikacji i schemat wejścia v2; walidator przyjmuje również v1 |
| `api.previewUpgradeV2()` | Podgląd bez mutacji: wersje, zmiany semantyki, mapowanie ID |
| `api.execute({op:'upgrade_project_v2',payload:{}})` | Jawna migracja w historii |
| `api.execute({op:'set_cabinet_equipment',payload:{cabinetId}})` | Ustawienie intencji, wyłącznie w projekcie v2 |
| `api.resolveEquipment(cabinetId)` | Asynchroniczny wynik z rewizją, podobiektami, wymaganiami, BOM i technologią |

`importText`, `import_project`, eksport JSON i magazyn lokalny obsługują obie wersje.
Klucz localStorage `gptmeble.project.v1` zachowano dla ciągłości zapisu; wersję danych
określa pole dokumentu, nie historyczna nazwa klucza. `update_params` pozostaje wspólną
komendą. Dodawanie obiektu przez komendę nadal wymaga pełnych pól v1; skrócona postać
jest wejściem projektu v2. `getSchema()` i stare fingerprinty AI nie zmieniły znaczenia.
Nowa powierzchnia nie oznacza wdrożenia serwera REST ani MCP.

Podobiekty tego przekroju korzystają z zachowanych slotów ID płyt v1 `/door/0`,
`/door/1`, `/shelf/n`. Nie można dowolnie przestawiać listy sekcji ani usuwać
środkowej półki po ID. Przyszłe zagnieżdżenie i trwałe klucze wymagają osobnej jawnej
migracji z mapowaniem; nie przedstawiamy obecnych slotów jako docelowej hierarchii.

## Pochodzenie, BOM i gotowość

`BASIC_DOOR_POLICY` jest własną, wersjonowaną regułą poglądowego rozmieszczenia:
zawiasy równomiernie od `min(100, wysokośćFrontu/4)`, pionowy uchwyt w połowie
wysokości, 30 mm od wolnej krawędzi. Wybór tej reguły nie kwalifikuje materiału,
obciążenia, liczby zawiasów ani wytrzymałości. UI uprzedza o jej zakresie.
Współrzędne operacji mają `authority:workshop` i źródło `workshop-basic-door-v1`;
średnice/głębokości zachowują własne fakty producenta lub unknown. Nie dodano
domyślnych pilotów, wkrętów4×16 ani M4.

BOM liczy zastosowane wersjonowane konfiguracje i mnoży wymagania mocowań przez
liczbę instancji. Dwa zawiasy to dwie konfiguracje zawias+prowadnik, bez podwójnego
liczenia grupy i jej montaży. Zestawienie nie określa liczby opakowań ani zatwierdzonej
listy zakupowej; `orderingReady:false`. `productionReady:false` jest stałą wyniku
tego przekroju i nie może pochodzić z importu AI.

## Ograniczenia i dokładny punkt wznowienia

- E1 pozostaje PARTIAL: brak potwierdzonego zestawu dla NF15 przy18/3;
  potrzebna właściwa karta K/H/nałożenia dla istniejącego SKU lub uzasadniona
  konfiguracja prowadnika. Nie interpolować pustych pól DCHCB.
- Potwierdzić piloty, łby/gwinty/długości/zakotwienie śrub, zawartość zestawów,
  tolerancje i warunki nośności. Nie ma pełnego automatycznego zatwierdzenia mocowań.
- Podparcie półki i połączenia korpusu są wymaganiami unknown, nie funkcjami
  ukończonymi. Następny niezależny krok E1: jawny wybór podparcia/połączeń z użyciem
  obecnych szablonów, bez kopiowania obliczeń i bez wymyślania głębokości.
- Następnie zaprojektować podgląd wpływu zmiany automatycznego doboru przed
  zatwierdzeniem. Teraz zmiana jest transakcyjna i odwracalna, ale nie ma pełnego
  porównania zestawów przed komendą.
- Ruch pozostaje przybliżony. Kontrola w UI dotyczy jednej szafki i jednego ruchu
  naraz; brak wspólnego otwierania wielu drzwi/szuflad i ścian z publicznego JSON.
- E2/E3/E4 nie są wdrożone: brak rzeczywistych płyt szuflad, podstaw i sekcji.
  Ich geometria ma wejść do modułów istniejącego `generateResolvedCabinet`,
  a wymagania do tego samego resolvera, nie nowego laboratorium/generatora.
- E6: nie wykonano rzeczywistych prób ChatGPT ani obserwacji nowego użytkownika.
  Testy automatyczne nie są taką próbą.

Rzeczywiste wyniki końcowych kontroli i hashe commitów znajdują się w
[IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md).
