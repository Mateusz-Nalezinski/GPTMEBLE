# Studio — osobny widok korpusu, półki i przegrody

> Kontynuacja: [drzwi przestrzeni](STUDIO_DOORS.md) dodaje layout3, niezależną nakładkę frontów i współpracę z nowymi mocowaniami wnętrza. Poniższe zakazy/ograniczenia pierwszego przekroju pozostają historyczne.


**Kontynuacja zaakceptowana:** [automatyczne mocowania półek stałych i przegród](INTERIOR_MOUNTING.md)
dodaje jawny layoutVersion2; poniższy raport zachowuje stan pierwszego przekroju
layoutVersion1 i jego historyczne ograniczenia.

2026-12-06. Gałąź `feat/studio-cabinet-workspace`, baza `bc0d356` z PR#11.
Użytkownik zlecił kontynuację P1, wejście do korpusu po kliknięciu i wskazał
pierwsze moduły: **półki i przegrody**. Jest to pierwszy działający przekrój P2,
nie deklaracja ukończenia całego P2 ani zgoda na fronty, szuflady, technologię i AI.
Nie scalano innych gałęzi. Fetch przed zmianami potwierdził aktualną bazę.

## Obsługa

1. W całym projekcie kliknij korpus bez przeciągania. Możesz również wybrać go
   z listy, użyć Enter na rysunku lub przycisku „Otwórz korpus”. Przeciąganie
   nadal przesuwa korpus; krawędzie/narożniki nadal zmieniają jego rozmiar.
2. W trybie korpusu zarówno front2D, jak i live3D pokazują tylko jego elementy.
   Pozostałe korpusy pozostają w dokumencie. „Cały projekt” wraca do całości.
   Samo wejście i powrót nie zmieniają historii, pozycji ani zapisanego JSON.
3. Wybierz wolną przestrzeń na rysunku lub z listy „Przestrzeń do edycji”.
   „Półka” dzieli ją poziomo; „Przegroda” pionowo. Początkowo oba światła są równe.
   Po dodaniu moduł jest zaznaczony; wybierz kolejną przestrzeń dla następnego.
4. Przeciągaj półkę w pionie, przegrodę w poziomie. Snap5 mm/Alt oraz wspólny
   preview/commit działają jak dla korpusu. Escape/cancel odrzuca podgląd,
   pointer-up daje jeden krok undo. Można wpisać odległość w panelu i poruszać
   zaznaczonym modułem strzałkami1 mm lub Shift10 mm.
5. Odległość półki jest mierzona od dołu jej przestrzeni do dolnej powierzchni
   płyty; przegrody od lewej przestrzeni do lewej powierzchni. To lokalny wymiar
   przestrzeni, nie odległość od podłogi czy zewnętrznej krawędzi mebla.
6. Nowe moduły zachowują proporcję po zmianie korpusu. Wpis lub przeciągnięcie
   wybiera stałą odległość; lista w panelu pozwala przywrócić proporcję.
   Grubość/głębokość i domyślny materiał są dziedziczone z korpusu. W „Materiał
   modułu” można jawnie nadpisać dekor lub wrócić do dziedziczenia.
7. Usuwanie modułu z zależnymi elementami jest zablokowane z wyjaśnieniem.
   Usuń najpierw elementy z jego przestrzeni. Usunięcie liścia scala jego dwie
   przestrzenie. Undo przywraca cały układ z dotychczasowymi ID.
8. Pobranie pliku i automatyczny zapis obejmują **cały projekt**, również w
   trybie jednego korpusu. Po odświeżeniu otwiera się całość; wejście do korpusu
   jest stanem widoku, nie treścią dokumentu.

## Jawny kontrakt v3

Schematy generowane z Zod przez `npm run schema`:
[projekt v3](../public/schema/project.v3.json),
[komendy v3](../public/schema/command.v3.json).
Przykład: [cabinet-interior.v3.json](../examples/cabinet-interior.v3.json).
Publiczny `cabinet.basic typeVersion:1` oraz dotychczasowe dane v1/v2 pozostają.
Nie dopisujemy modułów do zamkniętego v1 ani po cichu nie rozszerzamy v2.

Projekt v3 rozszerza dane v2 o `layouts[]`. Każdy układ ma `layoutVersion:1`,
`cabinetId`, licznik `nextId` (domyślnie1) oraz uporządkowane `modules[]`.
Pierwsze dodanie/edycja modułu przechodzi przez jawny `upgrade_project_v3`,
przeniesienie dawnych półek i `set_cabinet_layout` w jednej transakcji.
Biblioteka przed operacją informuje o nowym formacie zapisu. Brak automatycznego
downgrade; wywołanie `upgrade_project_v2` na v3 nie usuwa układu ani danych.

Minimalna definicja modułu:

```json
{"id":"divider","kind":"partition","target":"root"}
```

`kind`: `shelf | partition`. Domyślna pozycja to
`{"mode":"ratio","value":0.5}`. Alternatywa `offset` wyraża milimetry.
`materialId` jest opcjonalnym nadpisaniem, brak oznacza materiał korpusu.
Wszystkie obiekty są zamknięte, nieznane pola odrzucane. Wymiary i materiały
dziedziczy się z istniejącego właściciela; dokument nie zapisuje meshów ani kodu.

Początkowa przestrzeń `root` to światło pomiędzy bokami i wieńcami. Półka tworzy
`moduleId.below` i `.above`; przegroda `.left` i `.right`. Tylko aktualny liść
może być celem następnego modułu. Kolejność listy zapisuje zależności: rodzic
przed dzieckiem. Ten sam liść nie może być podzielony ponownie bez wybrania
jednej z jego nowych przestrzeni. Nie ma dowolnie nakładających się prostokątów.

Dla wymiaru przestrzeni S i grubości T, proporcja r daje odległość `(S-T)*r`.
Obie wynikowe przestrzenie muszą mieć dodatnie światło. Walidator odrzuca
wyjście poza cel, nieistniejące/już podzielone przestrzenie, cykle, duplikaty ID,
złe materiały oraz przekroczenia limitów. Maksymalnie100 modułów na korpus;
ich płyty liczą się do dotychczasowego limitu5000 części w całym projekcie.
Wymiary/pozycje i jednostki zachowują dotychczasową konwencję mm/XYZ/front+Z.

Nowe moduły UI otrzymują monotoniczne klucze `m-N`; licznik nie cofa się po
usunięciu. ID płyty to `cabinetId/interior/moduleId`. ID przestrzeni zależy od
klucza rodzica i strony, a nie od kolejności rysowania lub wymiaru. Undo/redo
odtwarza kompletny poprzedni stan. Import przejmuje jawnie zapisany stan kluczy;
nie rekonstruuje nieobecnej historii sesji.

Dawne równomierne półki są adaptowane z rzeczywistych `generateParts`, bez kopii
ich obliczeń. Jawna migracja zachowuje ich pozycje i dotychczasowe ID
`cabinetId/shelf/N`, przez `legacyShelfIndex` (tylko shelf, unikalny0–99).
Migracja przypina te odległości do lokalnych przestrzeni; nie udaje nowych
modułów proporcjonalnych. Parametr `shelfCount` staje się0 dopiero w tej samej
transakcji. Projekt z układem i dodatnim `shelfCount` jest odrzucany zamiast
wygenerowania podwójnych półek. Nadpisanie indeksu legacy nie jest normalną
funkcją dodawania modułów.

## API i jeden silnik

```ts
api.getSchemaV3();
api.validateProjectV3(unknownInput); // v1/v2/v3 Supported
api.resolveLayout("corpus-1");     // odczyt, także adapter dawnych półek
api.preview(command);             // bez historii i zapisu
api.execute(command, { expectedRevision: preview.revision });
```

`set_cabinet_layout` przyjmuje cały układ danego korpusu, w projekcie v3.
Nowe `src/interaction/interior.ts` buduje te same walidowane komendy dla
biblioteki, pól i gestów. Stary podgląd nie zastępuje nowej rewizji.
Kopia/usunięcie korpusu kopiuje/usuwa jego układ; undo przywraca oba razem.

`domain/layout.ts` rozwiązuje przestrzenie, położenie i dziedziczenie materiału.
Ten sam wynik służy walidacji, inspektorowi, trafianiu w SVG i geometrii.
`engine/cabinet/layout.ts` adaptuje stare półki. Istniejący
`generateResolvedCabinet` komponuje korpus, wieńce, plecy, fronty i nowy moduł
interior; nie utworzono niezależnego generatora mebla. Lista formatek, eksport
i Three korzystają z tych samych Part. Wizualna izolacja właściciela zachowuje
jego transformację; overlay dodaje ją do lokalnych współrzędnych modułów.

`getSchemaV2`, publikowane schematy v1/v2, stare prompty i archiwa pozostają bez
zmian. `validateProject` jest strict v1, `validateProjectV2` obsługuje v1/v2,
`parseSupportedProject` i `validateProjectV3` także v3. Nie rozwijano integracji AI.

## Weryfikacja

Pierwszy przebieg:15 nowych jednostkowych PASS i19/19 przeglądarkowych
(7 nowych +12 Studio P1). Oględziny zrzutów ujawniły błędny origin overlay dla
przesuniętego korpusu; poprawiono go i dodano regresję z pozycją1000/200/75 mm,
porównując trafianie z rzeczywistą formatką. Lista przestrzeni daje alternatywę
dla drobnych celów na rysunku. Nie uznano wcześniejszych testów za dowód braku
tej usterki wizualnej. Końcowe kontrole i commity są w rejestrze realizacji.

Pełna kontrola: lint, typecheck, wszystkie testy jednostkowe, schema/build,
Playwright, benchmark65, budżet JS oraz pusty diff starych kontraktów/fixture.
CI automatycznie wykonuje pełną regresję; sprawdza też zapis nowych schematów,
przykładu i tej dokumentacji w Git. Wyniki AI pozostają referencjami.

Końcowe wyniki lokalne: lint/typecheck/schema/build PASS;381/381 jednostkowych,
po ostatnich zmianach18/18 testów wnętrza. W pełnym przebiegu przeglądarkowym
wszystkie44 poprzednie testy przeszły, a po poprawieniu nowej asercji końcowy
zestaw8/8 nowych przeszedł. Pełny lokalny przebieg wcześniej dał50/51, dlatego
nie raportujemy go jako52/52. CI wykonuje cały aktualny zestaw.
Benchmark65:55 PASS i10 oczekiwanych unsupported, bez błędów; to referencje.
Początkowy JS123,88 KiB gzip; razem z automatycznym live3D265,12 KiB.
Szczegóły pomiarów i ograniczeń w [rejestrze](IMPLEMENTATION_STATUS.md).

Implementacja silnika: `1729d0d`; Studio i testy przeglądarkowe: `04b2d5f`.
Rzeczywiste, obejrzane zrzuty końcowego przepływu:

![Widok korpusu z przegrodą i półką, 2D i live3D](screenshots/interior/desktop.png)

[Zrzut telefonu390×844 — moduł i jego właściwości](screenshots/interior/mobile.png).

## Ograniczenia i granica następnego etapu

- Nie jest to pełne P2: brak drag/drop z biblioteki, masowego rozmieszczania,
  osobnych modułów pleców i zaawansowanego scalania przestrzeni. Dodawanie
  kliknięciem, zagnieżdżanie i przesuwanie modułów są rzeczywiste.
- Półki/przegrody są płytami geometrycznymi. Nie mają nowych podpórek, połączeń,
  wierceń, kwalifikacji obciążenia ani rysunków montażu. Zaznaczony podział
  przestrzeni nie jest dowodem poprawnego konstrukcyjnego podparcia.
- Układ i wyposażenie technologiczne **tego samego korpusu** są na razie
  rozłączne, jawnie walidowane. Istniejące wyposażenie innych korpusów jest
  zachowane w v3 i obsługiwane przez dotychczasowy resolver/renderer/eksport.
  Nie usuwamy okuć ani nie przenosimy ich na przypadkowe nowe płyty.
- Edycja wnętrza pod istniejącymi frontami lub z obrotem jest zablokowana
  wyjaśnieniem; dane pozostają. Nowe moduły dodaje się do otwartego korpusu
  bez wyposażenia. Stary edytor nadal pozwala korzystać z wcześniejszych funkcji.
- Zmiana przodka przelicza dzieci; gdy stałe odległości przestają się mieścić,
  cała komenda jest odrzucana. Nie przesuwamy ich automatycznie bez informacji.
- Drobne cele mogą się nakładać na dużym oddaleniu; użyj zoomu, Tab lub listy
  przestrzeni/modułów. Telefon ma podstawową obsługę, nie kwalifikację pełnego
  projektowania dotykiem. Pełny WCAG, testy użytkowników i GPU pozostają NOT_RUN.
- Zapis ma dotychczasowe ograniczenia LocalStorage i sesyjnej historii100
  kroków. Plik jest kopią całego projektu; format v3 wymaga tej wersji aplikacji.

Punkt wznowienia: odbiór tego przepływu, poprawki po obserwacjach użytkownika.
Nie rozpoczynać frontów, szuflad ani integracji technologii/AI w tej zmianie.
Bez automatycznego scalenia lub wdrożenia.
