# Studio — drzwi przestrzeni

> Kontynuacja: [niestandardowe fronty, wpust i klapy](STUDIO_CUSTOM_FRONTS.md).
> Poniższe ograniczenia custom resize/wpustu opisują stan PR#13 przed rozszerzeniem.


2026-12-06. Zlecenie użytkownika „w takim razie opracuj” przyjmuje zaproponowany
następny przekrój: drzwi pojedyncze/podwójne, kierunek, materiał, istniejące
zawiasy/uchwyt, mocowania jako wymagania, ruch i rysunki. Baza7535ccf z PR#12,
gałąź `feat/studio-compartment-doors`. Fetch przed zmianami potwierdził czysty
stan i zgodność z origin. Nie scalano ani nie nadpisywano innych gałęzi.
Nie rozwijano szuflad, AI, SKU ani backendu.

## Obsługa

1. Kliknij korpus. Wybierz zakładkę **Fronty**, przestrzeń i **Drzwi pojedyncze**
   albo **Drzwi podwójne**. **Drzwi na cały korpus** zakrywają całe wnętrze,
   również istniejące półki i przegrody. Front jest niezależną nakładką.
2. Kliknij front na2D, w3D lub na liście. W panelu zmień rodzaj, stronę zawiasów
   (pojedyncze), materiał, szczelinę i uchwyt/chwyt za krawędź. Zaawansowane
   ustawienia zawiasów/uchwytu i ich liczby są zwinięte. Nie trzeba znać SKU.
3. Przełącz **Wnętrze**, aby nadal przesuwać/dodawać półki pod frontami. Front
   przypisany do przodka zachowuje zakres. Usunięcie podziału, do którego dzieci
   są przypisane drzwi, jest odrzucane zamiast osierocenia drzwi.
4. **Otwórz drzwi w3D** porusza wszystkimi frontami korpusu; nie zmienia formatek,
   JSON ani historii. Uchwyt i puszka poruszają się razem z frontem, prowadnik
   pozostaje przy podporze. Ruch udokumentowanego zawiasu ma model zastępczy.
   Bez zgodnego SKU obrót do90° jest wyłącznie koncepcją.
5. **Zawiasy, uchwyty i braki** pokazują dobór, BOM i wymagania mocowań.
   **Rysunki drzwi i mocowań** zawierają wspólne operacje wnętrza i frontów,
   rzeczywiste formatki, A/B/krawędzie, UVN, średnice i głębokości albo `?`.
   Można powiększyć rysunek i pobrać SVG, Drawing DTO oraz cały wynik montażu.
   Opisy skupionych otworów są rozdzielone w bocznej kolumnie (do12 na główny
   widok); wszystkie operacje i dokładne UV pozostają także w pełnej tabeli.
   Opcjonalny tryb renderSheetSvg nie zmienia starych generowanych rysunków.
6. **Sprawdź ruch i kolizje** oblicza25 pozycji każdego zaznaczonego frontu,
   konserwatywną obwiednię i inne korpusy przy pozostałych frontach zamkniętych;
   pobiera raport JSON. Nie jest to analiza równoczesnego otwarcia wszystkich drzwi.
7. Zapis, import, cofanie/ponawianie, kopiowanie i usunięcie korpusu zachowują
   drzwi razem z wnętrzem. Stan zakładki i otwarcia pozostaje stanem widoku.

## Jawny kontrakt

Nadal projekt `schemaVersion:3`, nowy **layoutVersion:3**, polityka
**section-doors@1**, katalog2.1.0. Layout1/2, publiczne v1/v2, stare prompty,
benchmarki, katalogi i golden nie zmieniają znaczenia. Nie ma migracji przy
odczycie: dodanie drzwi jawnie zapisuje nowy układ przez `set_cabinet_layout`
(wraz z potrzebnym `upgrade_project_v3` i przeniesieniem dawnych półek w batch).
Stare `doorCount>0` i stare wyposażenie tego samego korpusu nie są automatycznie
przenoszone; nadal są zachowane i edytowalne klasycznie. Nowy układ drzwi wymaga
`doorCount:0`; nowa technologia jest częścią intencji frontów, nie starym equipment.

```json
{
  "layoutVersion": 3,
  "cabinetId": "corpus-1",
  "frontPolicy": "section-doors@1",
  "modules": [{"id":"shelf","kind":"shelf","target":"root"}],
  "fronts": [{"id":"doors","target":"root","kind":"double"}]
}
```

[Cały minimalny projekt](../examples/cabinet-section-doors.v3.json).
Źródła definicji: `domain/section-fronts.ts` i `domain/layout.ts`; schematy
projektu/komendy v3 generuje `npm run schema`. Dokument nie zapisuje współrzędnych
płyt, otworów, śrub ani kodu. Nie rozwijano teraz integracji/promptów AI.

| Pole frontu | Domyślna wartość / zakres |
|---|---|
|id,target| wymagane stabilne klucze / istniejąca przestrzeń także przodek |
|kind|single; alternatywa double|
|hand|auto: prawy bok dla prawego skrajnego pola, poza tym lewy; ręcznie left/right; w double skrzydła lewe/prawe|
|gap|3 mm, zakres0–20|
|materialId|brak → frontMaterialId korpusu|
|opening|handle; edge oznacza niekwalifikowany chwyt za krawędź|
|hinges,handle|auto; także manual z producent/SKU/wersją, generic, none|
|hingeCount|2; całkowite2–6, rozmieszczenie warsztatowe bez kwalifikacji obciążenia|

Maksymalnie25 zestawów, do50 fizycznych frontów/korpus. Zachowane100 modułów,
5000 części/projekt, limity operacji i brył technologii. SVG do500 operacji na
formatkę, pełne dane nadal dostępne w JSON. ID płyt: `cabinet/fronts/frontId/a`
i `/b`. Zmiana wymiaru, pozycji, materiału, strony i rodzaju nie zmienia klucza
pierwszego skrzydła. Licznik `nextId` wspólny dla nowych kluczy m-N/f-N, nie
wykorzystuje ponownie usuniętych ID. Undo przywraca pełny poprzedni stan.

`target` może być bieżącym liściem albo przodkiem w drzewie podziałów. Fronty
nakładające się przestrzennie są błędem atomowej walidacji. Półka nie wymusza
podziału frontu; kolejne podziały wewnątrz zachowanego celu są dozwolone.

## Konstrukcja i źródła

Jednostki mm, XYZ/front+Z i stare ID płyt pozostają. Na obwodzie front dochodzi
do zewnętrznej krawędzi minus gap; na wspólnej płycie do jej osi minus gap/2.
Dwa jednakowe gap dają odstęp gap; przy różnych odstęp jest ich średnią.
Dla800×1800×550,T18,plecy3,gap3: pojedynczy794×1794, podwójne395,5×1794,
front odZ532 do550, korpus i półka głębokie529. Bez frontów głębokość płyt547.
Dodanie/usunięcie ostatniego frontu zachowuje **całkowite D** i przelicza głębokości
płyt oraz mocowań. To ta sama definicja gabarytu co v1; nie zmienia W/H ani gap
w celu dopasowania okuć. `cabinetLayoutParams` przekazuje regułę do istniejącego
resolvera i `deriveCabinet`, bez drugiego obliczania korpusu.

Jedna ścieżka: resolveCabinetLayout → generateResolvedCabinet → resolveSectionDoors
→ dotychczasowe resolveCabinetEquipment / resolveHingeFit / resolveTechnology.
Wewnętrzny adapter przekazuje rzeczywiste części, stronę, stabilny klucz intencji
oraz ustawienia po ID; cały zestaw drzwi przechodzi istniejący resolver jeden raz.
Nie rozszerzono publicznego doorOverrides v2. Prowadnik jest wiązany do jednej
ciągłej płyty YZ: boku lub przegrody pokrywającej wybrany zakres. Brak jednoznacznej
podpory lub potwierdzonego K pozostaje wymaganiem/konfliktem.

Dla nałożenia15 przyT18/gap3 istniejący katalog zawiera **ZM-FCHC090BEO@1,H0,K4**,
puszkę35/depth12, układ45/9,5, prowadnik37/32 pionowo i96°. Zachowano uprzednio
zweryfikowane fakty i hash, nie deklarujemy nowych fizycznych pomiarów.
[Dokładne źródła i ograniczenia producenta](CABINET_E1_CONSTRUCTION.md).
Współdzielona przegroda18 przygap3 daje nałożenie7,5; obecna biblioteka nie
potwierdza K dla takiego montażu. Front pozostaje poprawnie wymiarowany,
a zawias jest jawnie nierozwiązany. Nie przenosimy danych z pełnego nałożenia.

Rozstaw pionowy zawiasów i uchwytu jest jawnie warsztatowy: skrajne min(100,h/4),
uchwyt pionowo w połowie wysokości30 mm od wolnej krawędzi. Nowe operacje mają
źródło `workshop-section-doors-v1`, bez nadpisywania faktów katalogowych.
Głębokość pilota zawiasu, dokładny typ/długość/gwint/łeb wkrętu oraz śruby uchwytu
pozostają unknown. Nominalne16 mm wkrętu nie wyznacza pilota ani zgodności.
Zawiasy generują powiązane otwory puszki/pilotów/prowadnika z istniejących definicji;
nie dodano niepotwierdzonych fizycznych wkrętów do modelu.

Mocowania półek/przegród nadal używają fixed-joints@1. Nowy wynik łączy operacje,
bryły kontrolne i zamierzone kontakty. Sprawdza przecięcia kompletnych operacji,
nominalne bryły i ruch także względem mocowań wnętrza. Unknown średnicy/głębokości
uniemożliwia pełny test wiercenia. Ruch rzeczywisty nieznany; analiza zastępcza
może nadraportować. Równoczesne kombinacje ruchów, ściany z publicznego JSON,
dostęp narzędzia, kolejność montażu i nośność nie są zakwalifikowane.

## API, adaptery i ograniczenia

`await api.resolveSectionDoors(cabinetId)` zwraca sklonowany wynik i rewizję
przechwyconego snapshotu; zapytanie nie zmienia dokumentu/historii. Wynik zawiera
części, wymagania, dobór, technologię, BOM drzwi, mocowania wnętrza, wspólne rysunki
i źródła. `inspectSectionDoorMotion(result, partId)` wykonuje konserwatywną analizę
na tym samym snapshotcie. Wyniki są cache'owane tylko dla głęboko zamrożonego
projektu; modyfikowalne wejście TS jest przeliczane ponownie.

SVG używa rozwiązanego prostokąta, Three i OBJ/GLB tych samych Part i proxy okuć.
Nie ma odejmowania meshów/CSG. Widok Wnętrze ukrywa fronty tylko w2D, live3D
zachowuje wyposażenie i suwak. Brak osieroconych modułów po imporcie/kopii/usunięciu.
Brak edycji wnętrza obróconego korpusu i automatycznej migracji starych frontów.
Brak niezależnych kątów skrzydeł, custom resize frontów, wpuszczanych frontów,
gałek i push-to-open w tym UI. Nie oznaczamy całego P3 ani E1 jako DONE.
`productionReady:false`, BOM nie jest zatwierdzoną listą zakupów; konieczne
uzupełnienie danych i fizyczne sprawdzenie konstrukcji.

## Weryfikacja

Automatyczne kontrole, wyniki końcowe, commity i punkt wznowienia są w
[IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md). Testy obejmują geometrię,
NF/K, lewe/prawe, wspólne płyty, resize, ID, rysunki, import/zapis, historię,
kopię/usunięcie, żywy ruch frontów i telefon. Testy automatyczne nie są odbiorem
użytkownika, fizyczną kwalifikacją montażu, pomiarem GPU ani rzeczywistą próbą AI.


## Materiał odbiorowy

Implementacja: `3e40609`, [PR#13](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/13),
baza PR#12. [Pełny CI implementacji: SUCCESS,428/428 jednostkowych i64/64
przeglądarkowych](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/47708847932).
Rzeczywiste zrzuty z lokalnego Playwright/Chromium159, commit implementacji,
desktop1440×1000 i telefon390×844; nie są makietami.

![Drzwi na całym korpusie — warstwa Fronty i żywy3D](screenshots/doors/desktop.png)

[Otwarte drzwi w3D](screenshots/doors/open-3d.png) ·
[Wspólny rysunek i rozdzielone opisy wierceń](screenshots/doors/drawing.png) ·
[Telefon — ustawienia drzwi](screenshots/doors/mobile.png).
