## Aktualny stan PR #26

### 2026-12-20 · Dobór okuć w głównym edytorze

Implementacja `3289f48` na bazie `8040572` w PR #26. Aktualny punkt pracy i wyniki testów są też w [checkliście](hardware/selected/IMPLEMENTATION_CHECKLIST.md).

- Wejdź w pusty korpus i kliknij **Szuflada**. Panel przy kafelkach pozwala zmienić rodzaj, wariant i sposób otwierania. Przy zmianie głębokości program aktualizuje dobrane prowadnice oraz formatki. Dla zestawów Blum na nacisk sprawdź masę z zawartością. W **Wymiarach** pozostają rysunki, mocowania i ręczny wybór.
- Wybierz **Drzwi** i sposób otwierania albo przeciągnij kafelek. System dobiera okucie na podstawie rzeczywistego nałożenia frontu. Sprawdź dobrany zestaw po zmianie strony i osadzenia. W zakresie wykresu GTV Ø35 wpisz masę, aby przeliczyć orientacyjną liczbę zawiasów, mocowania i wiercenia. Poza zakresem zweryfikuj liczbę z projektu. Dla HK wpisz też masę uchwytu.
- Nowe zwykłe drzwi mają `frontVersion: 3`. Odczyt starych projektów nie włącza tych reguł. Naprawiono rozdzielenie ruchu na skrzydła, raportowanie doboru zamiast komunikatu o wyłączeniu zawiasów oraz sprawdzanie bliskości operacji frontu i połączeń wnętrza. [Założenia i ograniczenia](hardware/HARDWARE_ASSUMPTIONS.md#automatyczny-dobór-w-studio-pr-26).
- Plik `dist/gptmeble.html` otwiera od razu główne Studio. Do wygenerowania obu plików offline użyj Node 24 i `node scripts/build-hardware-preview.mjs` po instalacji zależności. Przy przenoszeniu między komputerami zapisz projekt przyciskiem **Pobierz projekt**. Folder `dist` jest lokalnym wynikiem budowania, nie trafia do Git.

Node 24.24.0. Vitest 220 różnych testów w dziewięciu plikach (219/219 oraz po dodaniu przypadku przejścia Soft Move → LEGRABOX ponownie 26/26 dla szuflad). W Playwright sprawdzono 24 różne scenariusze w czterech plikach. W pierwszej serii 18/23 przeszło, pięć wymagało poprawy. Po zmianach przeszły wszystkie pięć powtórek i obie ścieżki szybkiego doboru. Końcowy test szybkiego panelu wraz z HK top przeszedł 3/3. Nie jest to pełne lokalne E2E. TypeScript, lint 22 zmienionych plików, generowanie schematów i build przeszły. W Chromium bez sieci sprawdzono główny HTML, zmianę PL → EN, ponowne otwarcie projektu z TIP-ON oraz powrót z wymiarów do szybkiego panelu w pliku galerii.

### Poprzedni przekrój

[PR #26](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/26) · docs/selected-hardware-dossiers · 2026-12-19. Commit cb21339 łączy lokalne bd2ebf9, pracę nad LEGRABOX i nowsze 4a988a8 na tej samej gałęzi. Zachowano galerię oraz wcześniejsze poprawki AVENTOS, HK-XS i SILENTO.

**26 PASS (w tym 19 PASS\*) / 16 PARTIAL / 4 MISSING.** [Checklista 46 okuć](hardware/selected/IMPLEMENTATION_CHECKLIST.md#lista-46-pozycji) jest punktem wznowienia. [Zakresy odbioru](hardware/selected/implementation-audit.md) i [reguły montażu](hardware/HARDWARE_ASSUMPTIONS.md) oddzielają dane źródłowe od założeń. Odbiór dotyczy praktycznego zakresu konkretnego wariantu. Brak kwalifikacji CNC. productionReady=false.

- Studio → wnętrze pustego korpusu → szuflada → wymiary → rodzaj skrzynki. Jeden Drawer obejmuje MODERN BOX A–C, AXIS PRO A–D, LEGRABOX N/M/K/C/F i TANDEMBOX N/M/K/C/D. Wybór długości, soft-close lub nacisku zależy od zestawu. Warianty drewniane obejmują MODERN SLIDE PRO, Soft Move i TANDEM 560F B/T.
- Formatki, znane otwory, znaczniki, wybrania, SVG z powiększeniem, zestaw, wysuw i kontrola wolnego miejsca korzystają ze wspólnego rozwiązania. Nowe skrzynki drewniane mają jawny profil open-rear@1. Layouty v4/v5 bez niego zachowują dawną konstrukcję. Wymiarów do szablonu nie zamieniamy na fikcyjne wiercenia.
- Galeria /okucia/ ma 34 konfiguracje, w tym 25 szuflad. Każdą można otworzyć w Studio lub pobrać jako JSON. Lokalny wariant bez serwera generuje polecenie `node scripts/build-hardware-preview.mjs` do `dist/okucia/gptmeble-okucia.html`. W wersji plikowej działa również „Otwórz w Studio”. Zmiany zapisz przez „Pobierz projekt”, bo przeładowanie otwiera przykład początkowy.
- Node 24.24.0. Generowanie schematów, TypeScript, ESLint zmienionych plików i Vite build przeszły. Vitest 95/95 w drawer-studio, drawer-preparation, selected-tip-on, technology i technology-integration. Chromium 6/6 scenariuszy szuflad i 1/1 galeria → Studio. Próba lokalnego HTML bez sieci potwierdziła 34 pozycje, wysuw i SVG dna LEGRABOX F. W kolejnej próbie bez dostępu do sieci otwarto F w Studio, zmieniono na C NL450 i sprawdzono pobrany JSON oraz tył 376 × 148 × 16 mm. Pełną regresję uruchamia GitHub Actions.
- Najpierw potwierdzić mocowania tyłu MODERN BOX B i głębokość relingów B/C. Pozostają również sprzęgła, mocowania aktywatora i synchronizacji wybranych systemów. Ruch liniowy i profile są poglądowe. Test nie zastępuje próby fizycznej.

`main` jest jedyną stałą bazą rozwoju. Prace nad listą 46 okuć mają jeden
otwarty PR. Historyczne warianty i materiały pomocnicze są dostępne w
[archiwum gałęzi](history/BRANCH_ARCHIVE.md).

## 2026-12-14 — GTV MODERN SLIDE PRO i Blum TANDEM 560F TIP-ON w głównym Drawer (PR #26)

Kontynuacja na `docs/selected-hardware-dossiers`, bazowy remote SHA `2b1365fdbebc208aa77b6e828c7f017a010cf2af`; fetch potwierdził, że gałąź PR nie przesunęła się. Nie zmieniono architektury Cabinet ani publicznego formatu projektu; używany jest wspólny `layoutVersion:4` i selekcja dokładnego SKU.

- GTV MODERN SLIDE PRO NL300–550 / korpus18 mm jest podłączony do głównego Studio: po trzy znaczniki na stabilnym ID każdego boku w stacjach 37/165/261 mm, MATRIX GP3516SBO Ø3,5×16 BOM, sprzęgła L/P w zestawie, rysunki SVG, skrzynka, schematyczne człony prowadnic pod dnem, sprzęgła poruszające się ze skrzynką, live wysuw i zapis/odczyt. Wysokość montażu, wybrane miejsca w otworach i MATRIX są jawnymi założeniami warsztatowymi; nie powstają piloty CNC.
- Konflikt nośności GTV 30/35 kg rozstrzygnięto konserwatywnie na 30 kg. W tej karcie `PASS` oznacza ograniczony praktyczny zakres; fizyczny montaż nie został pomierzony, a `productionReady=false`.
- Blum TANDEM 560F TIP-ON `560F{NL}0T` można wybrać ręcznie z katalogu w Studio. Automatyczny dobór pozostaje przy wariancie bez TIP-ON. Wspólny Drawer wykorzystuje mapę stacji 560F, rysunki i BOM wariantu A Ø4×15 oraz osobną parę T51.1700.04; przycisk „naciśnij front” uruchamia i zamyka poglądowy wysuw. Otwory sprzęgieł pozostają unknown, a ruch nie modeluje sprężyny/odskoku OEM.
- Macierz i checklistę zaktualizowano: **12 PASS, 30 PARTIAL, 4 MISSING**; pięć wyników PASS jest ograniczonych zakresem. Kolejnym przekrojem będzie pierwszy rzeczywiście zintegrowany standardowy system metalowej szuflady na wspólnym Cabinet/Drawer, począwszy od GTV MODERN BOX A; nie dodawać samych selectorów.

Node `v24.22.3`: pełny Vitest **605/605** (27 plików); TypeScript, ESLint zmienionych plików i Vite build PASS. Chromium Drawer **1/1** PASS sprawdza GTV MODERN SLIDE PRO, 560F TIP-ON i BLUMOTION, w tym znaczniki/BOM/SVG, naciśnięcie frontu, wysuw i zapis/odczyt. Celowane `drawer-studio` + `front-system`: **62/62** PASS. `git diff --check` końcowo PASS. GitHub CI nowego SHA nie jest jeszcze uruchomiony; `productionReady=false`.

## Historia — początkowa integracja drewnianej szuflady (PARTIAL w tamtym stanie)

W istniejącym Cabinet dodano trwały moduł `layoutVersion:4` dla skrzynki
drewnianej: wybór GTV MODERN SLIDE PRO albo Blum TANDEM 560F, zapis/import,
formatki, undo/redo, podgląd pełnego wysuwu i zestawienie zamówieniowe. Studio
pokazuje renderer-only stałe/ruchome człony prowadnicy i pozwala pobrać osobny
SVG wymiarowy każdej formatki przez wspólny Drawing DTO. SVG jawnie nie zawiera
niepotwierdzonych wierceń.

Prowadnice w 3D są symbolem 6×10 mm, a nie modelem OEM ani podstawą montażu.
Nie dodano otworów ani wkrętów. Dla Blum znana jest para L/P i jednostka SKU;
dla GTV jednostka handlowa nadal unknown. Oba produkty pozostają PARTIAL, a
bilans listy 46 bez zmian: **7 PASS / 35 PARTIAL / 4 MISSING**. Dokładna mapa
stacji montażu do lokalnego datum i rysunki mocowania pozostają następną pracą.

Node ujednolicono do24 (`.nvmrc`, `engines.node`, `engine-strict`, runtime guard);
Playwright uruchamia Vite tym samym `process.execPath`.

Weryfikacja Node24: generator schematów PASS; `tsc -b` PASS; testy celowane
`drawer-preparation`, `drawer-studio`, `engine`, `front-system`, `api`: **101/101
PASS**; ESLint PASS; Vite build PASS; Chromium drawer 1/1 PASS, w tym ręczny
wybór 560F5000B, korekta grubości boku do18 mm, pobranie SVG, wysuw i ponowne
otwarcie zapisanego layout v4. `git diff --check` PASS. GitHub Actions dla
`9b5e4c6` wykrył tylko przestarzałą asercję w `product-ui.test.ts`, która
zabraniała akcji `drawer`; test aktualizuje teraz rejestr oraz sprawdza
dodanie/cofnięcie szuflady. Testy celowane po poprawce: 15/15 PASS. Rerun CI po
poprawce: PENDING.

Kolejny krok: zmapować zwymiarowane stacje Blum 560F na formatki szuflady,
wyemitować wyłącznie potwierdzone znaczniki/wkręty i rysunek montażowy; następnie
powielić ten wspólny przepływ na GTV MODERN SLIDE PRO i systemy BOX/AXIS.

## 2026-12-14 — GTV MODERN SLIDE PRO P2O (dalszy przekrój; status PARTIAL)

Rozszerzono wspólny wewnętrzny Drawer o odrębny selector P2O `PB-3D0FPO18-{NL}-PRO` dla NL250–600 co50, boków16–19 mm i obciążenia35 kg. Liczy `SKW=LW−49`, `SKL=NL−10`, minimalną głębokość standard NL+5 oraz wewnętrzną NL+X+5. Synchronizator `PB-SYNCHROP2O-PRO` może być jawnie dodany do BOM, lecz jego pozycja i cięcie pozostają unknown. Nie jest to wariant Soft Move 2w1.

Karta gtv-modern-slide-pro pozostaje PARTIAL; licznik bez zmian (4 PASS / 31 PARTIAL / 11 MISSING). Wykorzystano oficjalną kartę P2O GTV 2024/25 oraz bieżącą stronę produktu, które zawierają wymiary skrzynki i SKU długości. Nie dodano wierceń, ruchu ani UI/zapisu. Testy celowane pokrywają standard/inner, limit głębokości, bok, długość i opcjonalny synchronizator; `productionReady=false`.

## 2026-12-14 — GTV MODERN SLIDE PRO Soft Move 2w1 (PARTIAL)

Dodano wewnętrzny selector kompletnego systemu 2w1: prowadnice 450/500 mm, dodatkowy mechanizm `PB-2IN1-MOTION` i poprzeczkę dobieraną z trzech zakresów KB 520–600, 600–820, 820–1000 mm. Wynik zawiera udokumentowane 35 kg, boki16–19 mm, pełny wysuw, 50 000 cykli oraz zakresy regulacji 0–3 mm, ±1,5 mm i 0–6 mm. Selector nie jest mylony z samym MODERN SLIDE PRO P2O.

Nie ma dedykowanej poprzeczki w udostępnionej tabeli dla KB350–519 mm, więc ten zakres jest jawnie odrzucany zamiast konfigurowany na domysłach. Brak obliczeń formatek, operacji mocowania i publicznej integracji nadal blokuje PASS. Status gtv-soft-move MISSING→PARTIAL, licznik 46: 4 PASS / 31 PARTIAL / 11 MISSING. Źródła: bieżące strony produktów GTV, oficjalna instrukcja 2IN1 i katalog GTV prowadnic 2025. Testy obejmują SKU, wybór poprzeczki na granicach, NL, szerokość i grubość boku; `productionReady=false`.

## 2026-12-14 — GTV MODERN BOX P2O (PARTIAL)

Wspólny resolver dodaje wewnętrzny dobór klasycznych zestawów GTV MODERN BOX P2O: szare SKU `PB-D-P2O{NL}A/C`, długości NL250–550 co 50 mm. Tabela producenta nie wymienia wysokości B dla P2O, więc nie została udostępniona. Wymiary dna i drewnianego tyłu korzystają bez duplikacji z wcześniej dodanego resolvera MODERN BOX; wynik zawiera także limit katalogowy40 kg/60 000 cykli. Opcjonalnie można dodać lewy/prawy zestaw stabilizatora `PB-D-MBSTAB-00`.

Status gtv-modern-box-p2o MISSING→PARTIAL; licznik 46: 4 PASS / 30 PARTIAL / 12 MISSING. Stabilizator nie ma współrzędnych, obowiązkowego zakresu szerokości ani operacji, zatem pozostaje opcjonalną pozycją BOM bez montażu; brak też wierceń, ruchu i publicznego UI/zapisu. Źródła: oficjalna karta GTV 2020 drukowana s.188–192 i aktualna strona produktu PB-D-P2O500A. Testy celowane pokrywają A/C, formatki, długość, głębokość i dobór opcjonalny. `productionReady=false`.

## 2026-12-14 — GTV AXIS PRO P2O (PARTIAL)

Wspólny resolver Drawer wybiera teraz zestaw GTV AXIS PRO Push-to-Open według wysokości A–D, długości 250–600 mm (krok50) i wykończenia antracyt/biały. Wylicza SKU kompletu, potwierdzone elementy zestawu A×4 i B×18, FS3,5 mm oraz – na żądanie – synchronizator `PB-AXISPRO-SYNCHRO-P2O` z cięciem `LW−127` dla pręta1200 mm. Do wyniku dołączono katalogowy luz mechanizmu2,5 mm, nieprzeliczany na pilot ani otwór.

To kwalifikuje wyłącznie zestaw i długość poprzeczki, bez wierceń, położeń mocowań, pełnego ruchu i publicznego UI/zapisu. Karta gtv-axis-p2o zmieniła się z MISSING na PARTIAL; licznik 46: 4 PASS / 29 PARTIAL / 13 MISSING. Źródła: oficjalna karta GTV AXIS PRO, strony PDF3 i11; oficjalna karta produktu poprzeczki. Testy celowane weryfikują SKU, A×4/B×18, synchronizator, FS/luz i granice zakresu. `productionReady=false`.

## 2026-12-14 — Blum TANDEM 560F TIP-ON (PARTIAL)

Rozszerzono wspólne przygotowanie Drawer o deterministyczny zestaw prowadnic 560F TIP-ON dla długości NL250–600 i boków 17–19 mm. Wynik zawiera parę SKU `560F{NL}0T` 30 kg, parę blokad `T51.1700.04`, minimalną głębokość NL+3 oraz szczelinę FS3,5. Opcjonalny synchronizator `T57.1140S` jest cięty do `LW−39` z limitem katalogowym LW1179; dwa regulatory frontu `295.1000` można jawnie dołączyć jako opcjonalne wyposażenie.

Status blum-tandem-tip-on pozostaje PARTIAL: brak mapy mocowań, wierceń, ruchu i publicznej integracji. Źródła: oficjalny katalog Blum 2027/28, drukowane s.536–537. Test `drawer-preparation.test.ts` obejmuje krańcowe NL, grubość boku, minimalną głębokość, synchronizator i opcjonalne regulatory. `productionReady=false`.

## 2026-12-14 — TANDEMBOX TIP-ON BLUMOTION (PARTIAL)

W istniejącym wewnętrznym module Drawer dodano deterministyczny dobór zestawów Blum TANDEMBOX TIP-ON BLUMOTION według długości nominalnej i deklarowanej masy załadowanej szuflady: S0/S1 dla NL270–300, L1/L3 dla NL350–600 oraz L5 dla NL450–650. Wynik zawiera zgodne pary prowadnic 578 (30 kg) lub 576 (65 kg), szczelinę frontu 2,5 mm i źródłowo opisany synchronizator: T60.300D dla LW238–286 albo T60.1125W + 2×T60.000D od LW287 do 1365, z długością cięcia. Uwzględniono także katalogowe elementy stabilizacji, z warunkowym wspornikiem relingu dla szuflady nad dnem/trawersem od KB750.

To dobór rekomendowanych zakresów masy, nie weryfikacja rzeczywistej nośności gotowego mebla. Nie generuje punktów mocowania, operacji, geometrii/ruchu ani publicznych pól, UI i zapisu; `productionReady=false`. Karta `blum-tip-on-tandembox` zmieniła się z MISSING na PARTIAL, bilans 46 kart: 4 PASS / 28 PARTIAL / 14 MISSING. Źródła: oficjalny katalog Blum 2027/28, drukowane s.408–410 (`/pl/408/`–`/pl/410/`). Testy celowane dodane dla wariantów siły, par prowadnic, obu progów synchronizacji oraz odrzuceń obciążeń i szerokości.

## 2026-12-14 — kontynuacja: Blum LEGRABOX TIP-ON (PARTIAL)

Dodano do wspólnego modułu selekcję wariantu TIP-ON LEGRABOX bez BLUMOTION: para prowadnic `750.{NL}1T` dla 40 kg przy NL270–600 albo `753.{NL}1T` dla 70 kg przy NL450–650. Opcjonalny zestaw synchronizacji składa się z T57.7400.01 i drążka ZST.1160W przycinanego do `LW−229`, z limitem korpusu1389 mm. Uwzględniono szczelinę frontu3,5 mm; odrębność od TIP-ON BLUMOTION jest jawna. Nie generuje to jeszcze otworów, geometrii ruchu ani publicznego UI/zapisu.

Karta `blum-tip-on-legrabox` wzrosła z MISSING do PARTIAL; licznik 46: 4 PASS / 27 PARTIAL / 15 MISSING. Test `drawer-preparation.test.ts`: 11/11 PASS, w tym zgodność NL/nośności, synchronizator, długość cięcia i odrzucenie przekroczenia zakresu.

## 2026-12-14 — kontynuacja: formatki systemów Blum (PARTIAL)

Rozszerzono wspólny wewnętrzny resolver Drawer o klasyczne skrzynki Blum LEGRABOX N/M/K/C/F i TANDEMBOX N/M/K/C/D. Wykorzystano osobne dane źródłowe rodzin: LEGRABOX płyta16 ma dno `LW−38 × NL−10` i tył `LW−38 × H` (39/63/101/148/212 mm), TANDEMBOX dno `LW−75 × NL−24` i tył `LW−87 × H` (69/84/116/167/199 mm). Oba wymagają głębokości korpusu co najmniej `NL+3`. Dokładna prowadnica i wariant nośności pozostają wyborem do dalszej implementacji.

Nie dodano danych do publicznego kontraktu ani UI, technologicznych otworów, BOM zestawu lub wysuwu; to wewnętrzne przygotowanie E2, a `productionReady` pozostaje false. Statusy 10 kart wzrosły do PARTIAL; bieżący bilans 46 wynosi 4 PASS / 26 PARTIAL / 16 MISSING.

Test `drawer-preparation.test.ts`: 10/10 PASS; obejmuje dziesięć wysokości systemowych, wzory formatki, minimalną głębokość i odrzucenie niewspieranego wariantu LEGRABOX D. `tsc -b`, ESLint zmienionych plików i build po poprzednim kroku były PASS; pełna regresja pozostaje w CI.

## 2026-12-14 — kontynuacja: moduły GTV MODERN BOX i AXIS PRO (PARTIAL)

Rozszerzono ten sam wewnętrzny Cabinet Drawer o źródłowo oparte formatki dla klasycznego GTV MODERN BOX A/B/C oraz AXIS PRO A–D. Klasyczny MODERN BOX liczy dno `LW−86 × NL−24` i tył `LW−97 × H` z wysokościami 84/135/199 mm; AXIS PRO liczy dno `LW−75 × NL−24` (wariant tylnej ścianki na dnie: `NL−10`) oraz tył `LW−87 × H`. Uwzględniono min. głębokość `NL+5` vs `NL+10`, limity długości rodzin, minimalny otwór AXIS PRO 115/147/198/230 mm, limit szerokości szuflady względem NL i potwierdzony BOM zawartych elementów `A ×4/8, B ×18` dla AXIS PRO.

To nadal przygotowanie E2: nie dodano pola do publicznego v1/v2, UI, zapisu, technologii mocowań ani animacji. Wymiary zewnętrznych frontów i wymagane otwory nie są generowane. Statusy siedmiu kart wzrosły z MISSING do PARTIAL; bilans wynosi 4 PASS / 16 PARTIAL / 26 MISSING. Źródła i ograniczenia są przypięte do wyniku resolvera w `src/engine/cabinet/modules/system-drawers.ts` oraz w audycie biblioteki.

Testy `drawer-preparation.test.ts`: 8/8 PASS, obejmują wymiary obu rodzin, wszystkie typy, alternatywną bazę tylnej ścianki AXIS PRO oraz ograniczenia szerokości, głębokości, wysokości i zakresu NL. Pełne CI zostaje dla GitHub Actions.

## 2026-12-14 — kontynuacja: szuflady drewniane GTV/Blum (PARTIAL)

Wspólny generator wewnętrzny Cabinet obsługuje teraz dopasowanie modułu Drawer także dla katalogowych prowadnic ukrytych. Do katalogu łączonego `selectedHardwareCatalogueInput()` @2.1.0 dodano dziewięć wariantów Blum TANDEM 560F BLUMOTION i TIP-ON (NL250–600) i wpięto wybór do istniejącego panelu technologii; zamrożony katalog GTV `gtvCatalogueInput()` @2.0.0 zachowuje dotychczasowe 95 konfiguracji. GTV MODERN SLIDE PRO i 560F wykorzystują profile producenta do szerokości skrzynki, jej długości i minimalnej głębokości; brakujące otwory, wybrany system wkrętów, wysuw i publiczny UI/zapis nie są fikcyjnie deklarowane.

Testy `front-system.test.ts`, `drawer-preparation.test.ts`, `hardware.test.ts` i `catalogue.test.ts`: 163/163 PASS; `tsc -b`, ESLint zmienionych plików, `npm run build` oraz `git diff --check` PASS. Test przeglądarkowy panelu technologii: 1/1 PASS. Bilans listy 46 w tym etapie przed dodaniem obliczeń systemowych: 4 praktyczne PASS, 9 PARTIAL, 33 MISSING. Następny krok: kontynuować pozostałe wybrane zawiasy i GTV HORIZON SC, potem Blum/GTV systemy szuflad; 560F pozostaje z ograniczeniami montażowymi jawnie oznaczonymi.

## 2026-12-13 — nadrzędny cel zamknięcia 46 okuć

Właściciel rozszerzył bieżące zlecenie PR #26 na pełną listę 46 okuć oraz zezwolił na przejścia między rodzinami bez ponownej akceptacji. Zmieniono AGENTS.md i `docs/hardware/selected/qualification.md`; utworzono jeden rejestr istotnych niejasności `docs/hardware/HARDWARE_ASSUMPTIONS.md`. Zachowano cztery wcześniejsze praktyczne PASS. Dla ECHC PRESTIGE H04 potwierdzono z oficjalnych materiałów dokładne warianty, H0/4-otworowy prowadnik, Ø35×12, cup pitch 45, K wymiar 9,5 i kąt 100°. Nie udało się potwierdzić lokalnych współrzędnych czterech mocowań prowadnika ani dokładnej tabeli NF/K; nie skopiowano wartości FCHC/INHC, więc H04 bez runtime i bez PASS. To nie blokuje kolejnych produktów.

**Następny wykonawczy krok:** zamknąć lub odnotować blokery 71B7550, 79B3558, H04 i HCKT 45, następnie przejść do obecnych referencji GTV HORIZON SC oraz AVENTOS. Dalej implementować wspólne przekroje szuflad drewnianych/systemowych oraz PUSH/TIP-ON w istniejącym silniku. Stan liczbowy pozostaje **4 PASS, 6 PARTIAL, 36 MISSING**; żadnego statusu nie zmieniono na podstawie samego audytu źródeł. PR #26 pozostaje bez scalania i bez wdrożenia.

W ramach pierwszego podnośnika uzupełniono istniejący wariant Blum AVENTOS HK top: para komponentów mechanizmu/okuć ma jawny BOM (2× mechanizm, 2× mocowanie frontu, 2× osłona), a produkt mechanizmu w BOM podąża za doborem `planAventos` zależnym od power factor. Dla tej dokładnej rodziny w kwalifikowanym standardowym korpusie nie jest już dodawany ogólny blocker prototypu; źródłowo nieznane piloty pozostają znacznikami, nie fikcyjnymi otworami. Test celowany potwierdza wymiary, 16 operacji, kompletność ilości BOM oraz przełączenie 22K2510→22K2310 po zmianie masy. AVENTOS HK top pozostaje PARTIAL do kontroli UI w przeglądarce i potwierdzenia materiałów montażowych; nie zmieniono licznika 46. `productionReady=false`.

## 2026-12-13 – praktyczny odbiór pierwszych trzech zawiasów Blum

Kontynuacja istniejącego PR #26 na `docs/selected-hardware-dossiers`, po fast-forward do `3a25746b433f3c615fee96200c651a5ec8700b5b` zawierającego najnowsze kryteria właściciela. Oceniono istniejące definicje; nie przebudowywano biblioteki ani modeli. Praktyczny PASS przyznano wyłącznie wariantom `@3` i jawnym układom: 71B3550 — nakładany 18 mm / NF15 / TB4 / K4 / szczelina 3 mm; 71B3650 — półnakładany 18 mm / NF7,5 / K6 / szczelina 3 mm; 71B3750 — wpuszczany 18 mm / szczelina 3 mm. Wszystkie używają właściwego prowadnika i istniejącego MATRIX BOM 3,5×16 przy puszce oraz 3,5×17 przy prowadniku.

Testy celowane weryfikują operacje na płytach, średnicę i głębokość puszki, BOM, 110° w podglądzie, pozycję frontu w p=0 i p=1 oraz powrót do p=0, rysunki z operacjami, wspólną przegrodę dla 71B3650 oraz zachowanie projektu. Główny edytor sprawdzono w rzeczywistej przeglądarce dla 71B3550@3: wybór, MATRIX BOM, bryły wkrętów i zapis/ponowne otwarcie — 1/1 PASS. Ruch pozostaje poglądowy. Możliwa kolizja nominalnych wkrętów z obu stron przegrody pozostaje ostrzeżeniem; nie przesuwano kotew ani nie skracano wkrętów. `productionReady` nadal false.

Bilans wybranych 46 kart po zmianie kryteriów: **4 PASS (praktyczny zakres), 6 PARTIAL, 36 MISSING**. Kolejne SKU sprawdzono według ustalonej kolejności, bez wprowadzania danych domyślnych:

- **Blum 71B7550** — bieżący katalog 2027/28 potwierdza dodatkowy wkręt przy 173L6100, zalecaną długość prowadnikowego wkrętu 17 mm i „zero entry”; wymiar frontu przy 90° wynosi jednak −2,3 mm, nie zero wysunięcia. Tabela szczelin zaczyna się od FD20, a oś dodatkowego wkrętu i dopasowanie FD18 nie są potwierdzone. Pozostaje PARTIAL; nie dodano wariantu MATRIX z niekompletnym BOM-em.
- **Blum 79B3558** — bieżący katalog 2027/28 s.120–121 potwierdza 45°/110° i rozróżnia sytuację nr 9 (MD0, 173H7100), nr 24 (MD18, 175H7190.22) oraz nr 10 (50°, klin +5°). Wymiarowane przekroje nie są jeszcze mapą kotew do ukośnej płyty Cabinet; bez właściwego datum i transformacji nie dodano fikcyjnego montażu. Pozostaje PARTIAL.
- **GTV PRESTIGE H04 09/08/07** — potwierdzono ponownie oficjalny pięciostronicowy PDF `ZM-ECHC_H04.pdf` z dokładnych kart SKU. Potwierdza warianty, H0/4-otworowy prowadnik, Ø35/raster45 i 100°, ale nie daje czytelnej tabeli NF/K oraz lokalnych współrzędnych czterech punktów prowadnika dla fixture 18/3. Starsza instrukcja ogólnej rodziny Prestige+ nie została użyta jako zamiennik dokładnej mapy ECHC H04. Trzy karty pozostają MISSING w runtime.
- **GTV SILENTO PRO 155** — domknięto praktyczny przekrój exact SKU `ZM-HCSLKT155-3DBEO@1`: H0, regulowany prowadnik `PZ-HCSL3D-H0-BE0`, A37/raster32, Ø35×12 i NF15/K5 dla frontu 18 mm. Dodano do istniejącego wspólnego `frontReferences`, ręczny wybór Studio, MATRIX BOM i istniejącego podglądu ruchu; auto-dobór nie wybiera szerokokątnego zawiasu bez jawnej intencji. Dwa testy integracyjne (lewy/prawy) weryfikują operacje, śruby, rysunki i 0→155°→0. Ruch pośredni jest przybliżony, śruby nie są fizycznie sprawdzone, `productionReady=false`.
- **GTV HCKT 45** — parametry części zawiasu są udokumentowane, ale to mocowanie do konstrukcji narożnej pod 45°; obecny cabinet nie udostępnia właściwego ukośnego datum i transformacji kotew. Runtime pozostaje MISSING.
- **GTV HORIZON SC** — brak dokładnych, zweryfikowanych kotew i geometrii pozycji końcowej; runtime pozostaje MISSING.

Celowana regresja `tests/front-system.test.ts`: **54/54 PASS**; `tsc -b`, schema i ESLint zmienionych plików PASS. Przeglądarkowy Studio test SILENTO: **1/1 PASS (49,7 s)** — ręczny wybór exact SKU, MATRIX BOM, wiercenia/rysunki, podgląd 3D 0→100→0 i zapis/ponowne otwarcie. Pełnej regresji lokalnie nie uruchamiano; pełną regresję i CI wykonuje GitHub Actions. Projekt demonstracyjny `hinge-matrix-showcase.v3.json` rozszerzono o 9. front SILENTO. Bez merge i deploy.

**Commit tej iteracji:** `6dfab9109ab262036d447e87764c560184246974`.

**Następny SKU:** HCKT 45. Dane zawiasu są dostępne, lecz główny Cabinet nie ma ukośnej płaszczyzny/podpory 45°; nie generować kotew na zastępczym boku. Po odnotowaniu tej blokady przejść do HORIZON SC, bez rozpoczynania modułu szuflad.

Commity etapu: `f04526db0afc2d10a95d477e2b56af4098d00e55` (odbiór i dokumentacja trzech kart) oraz `d86ea9c9383b06fc5543cb921bd150a8e5dbb54e` (dodatkowy test trzpieni 16/17 mm na wszystkich trzech wariantach). Po drugim commicie celowane `front-system.test.ts` zakończyły się **52/52 PASS**; typecheck i ESLint testu PASS. Zdalny SHA był zgodny po każdym pushu. CI dla nowego head nie jest widoczne w aktualnym odczycie GitHub i pozostaje NOT_RUN/PENDING.

## 2026-12-13 — domknięcie przekroju wkrętów MATRIX i zawiasów (PARTIAL)

Kontynuowano istniejący draft PR #26 na `docs/selected-hardware-dossiers`.
Baza przed zmianą: `3bd47a78cc380b81633b64b3862728dae773fb3e`; `origin`
potwierdził ten sam SHA przez zweryfikowane TLS (backend Windows Schannel).
PR #26 pozostaje otwarty i bez scalenia.

Dodano wspólną, wersjonowaną bibliotekę `MATRIX@1` dla GP3516SBO
(3,5×16 mm, puszka) i GP3517SBO (3,5×17 mm, prowadnik). Definicje Blum
71B3550/3650/3750 `@3` oraz istniejące referencje GTV FCHC090/080/070
`@4` wskazują na te same rekordy. Starsze wersje pozostały niezmienione.
Wkręty są pozycjonowane z rzeczywistych operacji montażowych, a ich nominalne
trzpienie są pokazywane w silniku 3D. Dwie strony wspólnej przegrody 18 mm są
sprawdzone jako potencjalne, konserwatywne kolizje; nie skrócono wkrętów ani
nie przesunięto kotew. Dodano demonstracyjny projekt
[hinge-matrix-showcase.v3.json](../examples/hinge-matrix-showcase.v3.json)
z ośmioma stacjami frontowymi, w tym zawiasami po obu stronach jednej przegrody.

Granice kwalifikacji są jawne: MATRIX nie publikuje wymiarów łba i konwencji
długości na sprawdzonych kartach produktu, a dopasowanie z konkretnym otworem
okucia nie zostało fizycznie sprawdzone. Dlatego penetracja drewna pozostaje
`null`, kolizja trzpieni jest tylko `potential`, piloty nie są
wymyślane, a żaden produkt nie otrzymał PASS. Wersje pozostają PARTIAL.
71B7550 nadal nie ma osi/stosu wymaganego trzeciego wkrętu. H04, SILENTO,
HCKT45, 79B3558 i pozostałe wybrane zawiasy nie zostały sztucznie zastąpione
innymi SKU. Bilans 46 kart bez zmian: **9 PARTIAL, 37 MISSING, 0 PASS**;
w tym zakresie jest 11 dokładnych kart zawiasów (3 GTV PRESTIGE H04, 3 inne
GTV, 5 Blum) i 3 dodatkowe istniejące referencje GTV poza tym licznikiem.

Weryfikacja lokalna: `npm run schema`, `tsc -b`, `eslint .`,
build Vite — PASS; pełny Vitest **571/571 PASS**; Playwright dla ręcznego wyboru
Blum 71B3550 z MATRIX i zapisu/ponownego otwarcia **1/1 PASS**. `git diff
--check` PASS. Pełny E2E i CI dla nowych commitów — NOT_RUN do wypchnięcia;
brak pomiaru fizycznego oraz kwalifikacji OEM. Pierwsze ustawienie Vitest
`--reporter=basic` nie było wspierane przez zainstalowaną wersję i nie
uruchomiło testów; powtórzenie z domyślnym reporterem zakończyło się 571/571.

Commit implementacji: `205cad25355b4552924206267d235ccfdee22209`; wypchnięty na istniejącą gałąź PR #26. CI i pełny E2E dla tego SHA: NOT_RUN / oczekują na bramkę PR.
Pozostały zakres jest świadomie PARTIAL i nie zamyka rodziny zawiasów.
Następny krok: uzyskać dla wybranych SKU brakujące, dokładne dane OEM lub pomiar
fizyczny; kontynuować na tym samym PR. Bez AVENTOS, szuflad, merge i deploy.

---

## 2026-12-13 — Blum 110°: jawny BOM mocowań, przekrój częściowy

Baza: istniejący draft PR #26, `docs/selected-hardware-dossiers`, head
`7402fd3b954689de46a4c11f0f0b51c8fe5bc08f`. Rozszerzono ręczne definicje
Blum 71B3550/71B3650 oraz 71B3750 o wersję danych `@2`; `@1` pozostaje bez zmian.

`@2` jawnie wybiera wkrętowy prowadnik 175H7100 (37/32, H8,5) i wykazuje w
BOM po dwa wkręty 609.1700 Ø3,5×17 przy puszce oraz prowadniku na stację.
Operacje punktów montażowych korzystają z istniejącego wspólnego resolvera.
Nie dodaje się pilotów: ich potrzeba zależy od zastosowania, a dokładna średnica
i głębokość nie są potwierdzone. Osadzenie łbów pozostaje unknown, więc proxy
nie staje się produkcyjnym modelem wkrętu. Ruch jest nadal koncepcyjny, a wybór
pozostaje ręczny. Test silnika dla wspólnej przegrody 18 mm potwierdza dwa
fronty 71B3650 `@2` na fizycznych stronach A/B i BOM każdej stacji. Osiem
znaczników wierceń pozostaje unknown (po cztery na stronę); test nie kwalifikuje
ich do produkcji. 71B3750 `@2` dodaje jawny BOM 173L6100/609.1700, pozostawiając
piloty i ruch bez zmian.

Weryfikacja: schema i kontrola driftu bez zmian generowanych plików; typecheck,
build, repozytoryjny ESLint i pełny `vitest run` PASS; testy jednostkowe
okuć/authoring/technologii **214/214 PASS**; scenariusz Studio dla 71B3550 `@2`
**1/1 PASS**, obejmujący montaż, BOM, unknown pilots, zapis i ponowne otwarcie.
Pierwsze uruchomienie E2E nie wystartowało przez systemowy Node18; końcowe
powtórzenie użyło Node24.24.0, pobranego z nodejs.org i sprawdzonego SHA256,
oraz PATH Node24 dla serwera podglądu. `git diff --check` PASS. To testy celowane,
nie pełne E2E, fizyczna kwalifikacja ani odbiór OEM.

Bilans 46 kart bez zmiany: **9 PARTIAL, 37 MISSING, 0 PASS**. Pozostałe braki
71B3550 obejmują pełną pozycję frontu w stanie otwartym, wybór liczby do masy,
oraz ewentualne piloty i osadzenie. Nie zwiększono licznika PASS. PR pozostaje
draft; implementacyjny commit `6b81d2dbe44d43e2163764857b78e0bb0c5dbacb`;
GitHub Actions PASS: https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/49144531054.

**Następny krok:** 71B3750 `@2` automatycznie wybiera się dla wpustu, a jego
BOM pozostaje jawny; zachowuje status PARTIAL. Następnie zbadać pozycję trzeciego
wkrętu dla szerokokątnego 71B7550. Jeśli brak dokładnego punktu montażowego w
dokumentacji, odnotować ten jeden bloker i przejść do GTV/AVENTOS. Nie scalać
ani nie publikować.

## 2026-12-13 — wybrana biblioteka GTV / Blum, przekrój implementacyjny (PARTIAL)

Baza `origin/main` `5100762e84f63a591a5ac562876ed5c45ea4a4c7`, istniejący draft PR #26 `docs/selected-hardware-dossiers` (dokumentacja 46 kart). Włączono wcześniejsze, już przetestowane poprawki zawiasów z gałęzi `feat/front-hinges-refinement` przez cherry-pick jako `3269e14` i `ab2f0c5`; tamtej gałęzi nie usuwano. Implementacja i audyt: `db8e6bb20c91773238282a2e7e16c17ba20d5651`.

W istniejącym Hardware Engine dodano ręczne warianty Blum 71B3550 i 71B3650 z tabelą 110° MD0, TB3–7 i właściwym prowadnikiem 173H7100. Niepromowane piloty oraz brakujące śruby pozostają `unknown`; ruch jest koncepcyjny. Poprawiono punkty mocowania na bokach AVENTOS HK/HF/HS/HL na podstawie rysunków Blum PL 2027/28, w definicjach @4. Starsze zapisane @3 zachowują poprzednie punkty; źródłowe punkty wkrętów @4 mają nieznany pilot, nie dziedziczą Ø5×11,5 z odmiennego mocowania systemowego. Nie rozpoczęto publicznego Drawer ani nowego silnika.

[Audyt dokładnych 46 kart](hardware/selected/implementation-audit.md): 9 PARTIAL, 37 MISSING, 0 PASS. PRESTIGE H04 nadal nie ma potwierdzonej tabeli NF/K ani wszystkich kotew i śrub, więc nie podmieniono domyślnego FCHC090 na H04. FRONT COMPLETE nadal PARTIAL; bramka E2 zamknięta. Producent nie potwierdził ruchu i kompletnego montażu żadnej z 46 kart.

Lokalnie: `extract-catalogue-pages.py` wyciął 19 PDF GTV z dostępnego pliku poza repo; katalogu Blum PDF nie było w worktree. `download-installation-pdfs.py` pobrał 24/27 unikalnych adresów do katalogu prywatnego; SILENTO: certyfikat serwera wygasły, dwie instrukcje TANDEMBOX: 404. Plików nie dodano do Git ani nie uznano za zweryfikowane. Node 24.24.0 pobrano i sprawdzono SHA256 poza repo. Zależności odtworzono przez `npm ci --ignore-scripts` (lokalny npm 9 nie uruchamia poprawnie postinstall na Node 24); `schema`, lint, typecheck, build PASS, Vitest 564/564 PASS, benchmark referencyjny 55 PASS + 10 unsupported (to nie test rzeczywistego AI). Pełny Playwright na własnym buildu: 89/91 PASS; test sieciowy miał stały port 4173, a test nagrywający przekroczył 60 s. Po korekcie testów i ponownym buildzie te dwa przypadki oraz nowy scenariusz ręcznego wyboru Blum 71B3550 przeszły 3/3. Nie jest to ponowny pełny przebieg 91/91. Lokalny pomiar 95 produktów: przebudowa pełnego pipeline median 0,722 ms, p95 2,566 ms (100 prób, Node/CPU, bez GPU). [CI dla `502321f`](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/49134691028) PASS. Pages zwróciło HTTP 200, ale wdrożony SHA `3a57dcc` jest starszy od bieżącego main; tej gałęzi nie wdrażano. Ręczna kwalifikacja OEM pozostaje **NOT_RUN**.

**Następny krok:** dokończyć pełne E2E, zapisać ten przekrój w istniejącym PR #26, a następnie pozyskać dokładną kartę/montaż PRESTIGE H04 przed dodaniem go do automatycznego doboru. Nie oznaczać 46/46 ani FRONT COMPLETE jako DONE.

## 2026-12-12 — FRONT HARDWARE CORE: kotwy i znaczniki wkrętów (PARTIAL)

Korekta referencji GTV FCHC090 i wspólnej ścieżki proxy wkrętów; szczegóły, źródła, wyniki i bramki: [HINGE_REFINEMENT](hardware/authoring/HINGE_REFINEMENT.md). Wersja authoring 4 zachowuje historyczne osadzone definicje. Kod `fee29a5dbb487bdde19487b23c357972ba7fc868` wypchnięty. Vitest 561/561, lint/typecheck/schema/build i 3/3 Playwright authoring PASS; pełny E2E 90/91, a po korekcie oczekiwania 86/91, z wymienionymi w raporcie błędami innych przepływów. CI tej gałęzi NOT_RUN: PR nie powstał z powodu braku logowania `gh` i niedostępnego sterowania przeglądarką. FRONT COMPLETE pozostaje PARTIAL; bez szuflad i bez deklaracji mechaniki OEM.

## R5 hinge fit correction (PARTIAL)

Manual replacement cup definitions may specify an explicit workshop/documented/measured `frontStandOff` (0..10 mm). Closed front stays at the requested total cabinet depth, body is shortened accordingly. Plate setback is measured from the real support face, not the rear of the moving front. Lab uses the same explicit offset. Historical definitions without the fact are unchanged. This is not a manufacturer clearance recommendation. Regression tests cover left/right/double. R5 synthetic prototype still requires full application and mechanical/fastener qualification. CI pending.

# Stan realizacji MASTER_PLAN

## FRONT HARDWARE CORE — drugi przekrój (PARTIAL, weryfikacja w toku)

Dodano opcjonalny `rigidModel.version:1` dla zawiasu: zastępowanie brył,
kotwy z rzeczywistych operacji cup/plate/pilot, odbicie strony, obroty Y i
solver czteroczłonu z zamknięciem pętli, walidacją ekstremów ciągłej drogi i obrotami XYZ. Dodano test integracyjny kotew i ruchu. Brak danych osi Blum nadal blokuje
wierny ruch tego SKU. Testy syntetyczne nie są odbiorem producenta. Kontrakty
generowane muszą zostać odświeżone poleceniem npm run schema; lokalny checkout
niedostępny w ChatGPT. Nie zmieniano main ani publikacji.

## 2026-12-09 — FRONT HARDWARE CORE, pierwszy przekrój (PARTIAL)

Baza: main `9a93f350d70453b1f011800fccd9572a9a25cd93`, PR #24 scalony,
[CI main PASS](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/48345238994).
R4 DONE operacyjnie: main jedyna zdalna gałąź przed zadaniem, 0 otwartych PR,
26 tagów backup, ochrona main potwierdzona; stan lokalnych worktree i bundle
według raportu właściciela/Codexa. Pages 3a57dcc, HTTP200 według raportu.
Poniższy wcześniejszy snapshot R4 jest historyczny.

Nowe zlecenie właściciela: tylko geometria z kart katalogowych, poprawny ruch
i mocowanie wkrętów. Bez drugiego silnika, pełnego CAD, szuflad i masowego katalogu.
Ten przekrój poprawia powielanie dodatków geometrii na stanowiskach zawiasu,
lustrzany kontur prawego zawiasu, przypisanie wkrętów do rzeczywistej płyty,
walidację wymiarów mocowania i wykorzystanie znanego kąta zawiasu w Studio.
Nadal ruch koncepcyjny, nie rozwiązanie czteroprętu producenta. Kontrakt JSON
bez zmiany, dotychczasowe rysunki/otwory pozostają źródłem mocowań.
Nie wykonano lokalnego npm/Playwright z powodu braku checkout i sieci do GitHub
w kontenerze. Dodano regresje; wynik CI dla nowego head wymaga sprawdzenia.
Kolejna bramka: jawna wersjonowana definicja pełnego zastępczego kształtu na
lokalnych kotwach, z udokumentowanym grafem sztywnych członów i przegubów.
Nie ogłaszać FRONT COMPLETE. Szczegóły: [zakres](hardware/authoring/GEOMETRY_MOTION_MOUNTING.md).

## Bieżące zadanie — 2026-12-09: po integracji R4

[PR #23](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/23) scalono za zgodą właściciela metodą merge commit. Aktualna baza produktu: `main`, commit integracji `7a2bced2a233386ce34df4411801093bbf62f4d3`. [CI main](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/48313975126) SUCCESS (lint, typecheck, unit, build, E2E i pozostałe kroki). R0–R3 PASS; R4 PARTIAL: merge i rozliczenie PR PASS, sprzątanie refs i końcowy odbiór pozostają otwarte. Pozostałe 19 otwartych wcześniejszych PR zamknięto po porównaniu ich head z main (behind=0, merge-base=head); po operacji nie było otwartych PR. Zamknięcie PR nie oznacza odbioru funkcji PARTIAL. Audyt 23 starych zdalnych gałęzi: każdy head jest przodkiem main; nie wykryto unikalnych commitów poza main. Gałęzie nie zostały usunięte; połączenie ChatGPT nie obsługuje tej operacji. R5 (przyszły rozwój) nie rozpoczęto. Według raportu lokalnego Codexa z 2026-12-09 16:50 CET zachowano 26 tagów backup, lokalny katalog jest czysty na starszej gałęzi integracyjnej, Pages odpowiada HTTP 200, a main nie ma ochrony. Są to wyniki raportowane, nie samodzielny odczyt lokalnego komputera/ustawień przez ChatGPT. Pages workflow od commitu `3a57dcc` jest ręczny i buduje github.sha zamiast starej gałęzi (potwierdzono odczytem main). SHA publicznego builda i ręczny odbiór Studio pozostają do potwierdzenia. ChatGPT nie zmieniał ustawień ani nie uruchamiał deploy.

**Następny krok:** po aktualnym CI i odbiorze PR #24 zsynchronizować lokalny katalog z origin/main; dokończyć R4: sprawdzić wszystkie worktree, aktualne refs, zależności i backupy przed usunięciem scalonych gałęzi; potwierdzić SHA i działanie Pages. Ochrona main jest osobną decyzją właściciela. Uzyskać nowe zlecenie na FRONT COMPLETE. Nie rozpoczynać szuflad bez odbioru frontów. Praca od świeżego main, jeden aktywny temat/agent i PR. Raporty R0–R3 poniżej są historyczne.

## Historyczny snapshot — 2026-12-09: konsolidacja R0–R3 (przed merge)

Rozwój funkcji jest zamrożony. [Raport integracji](REPOSITORY_INTEGRATION_REPORT.md)
i [audyt wszystkich22PR/refs](REPOSITORY_INTEGRATION_AUDIT.json) zastępują historyczny
snapshot #21. Zasady [REPOSITORY_WORKFLOW](REPOSITORY_WORKFLOW.md) obowiązują stale.
Main789bbe1 nie zawiera jeszcze aktualnej aplikacji; jeden kandydat integracyjny
`integration/consolidate-alpha`, osobny worktree. Bez merge/deploy/usuwania/ustawień.

R0/R1/R2 PASS: kopie26tagów remote, bundle z próbnym odtworzeniem/fsck, zachowane
wszystkie głowy22PR, main, #10 i #21. Mergecommits5b3c129 (produkt33958ef),
f36c139 (zasadyb2f5b06),a1aaaeb (UX1525819). Kod/testy/kontrakty/archiwa identyczne
z33958ef; Pages aktywny blob main bez zmiany. R3 kontrole techniczne PASS; odbiór właściciela PENDING.
[CI a94eaf0 SUCCESS](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/48236142139):525/525unit,90/90E2E,bezflaky.
Lokalne schema/drift/lint/typecheck/build,103geometry/130hardware,benchmark65,
AIreference8/60/69+H03SKIP,report,pomiary PASS; dodatkowe6/6przepływów przeglądarkowych
na osobnym4183 i8roundtripów v1/v2/v3 PASS. [Dowody](screenshots/repository-integration/README.md).
FRONT COMPLETE nadal PARTIAL; szczegółowe braki nie zmieniają się przez integrację.
Pages zastane HTTP404 mimo success API deploy; checkout925abf0, nie eventSHA789bbe1.
Nie zmieniono ustawień ani publikacji. Przywrócenie publicznego działania wymaga
osobnego odbioru diagnozy/deploy. Wyniki poprzedniego produktu:525unit/90E2E,
[pełne CI33958ef PASS](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/48180778066).

**Następny krok:** odbiór [jednego PR integracyjnego #23](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/23),
sprawdzenie CI końcowego SHA i osobna decyzja o zastanym Pages404.
PR pozostaje draft do rozstrzygnięcia tej bramki; bez automatycznego merge/deploy.
R4/R5 NOT_STARTED. Poniższe wpisy są historią realizacji; dawne „kolejne kroki”
nie stanowią bieżącego zlecenia. Brak zgody na nowy moduł, main merge lub deploy.

---

**Aktualny kierunek od 2026-12-06: 2D-first, 3D-live, AI-ready.**
Po [Studio P1](STUDIO_P1.md) użytkownik zlecił osobny widok korpusu oraz moduły
półek i przegród. Aktualny przekrój P2 opisuje [STUDIO_INTERIOR.md](STUDIO_INTERIOR.md).
Po jego akceptacji użytkownik zlecił [automatyczne mocowania półek stałych
i przegród](INTERIOR_MOUNTING.md); ten mechanizm jest bieżącym zakresem.
Zapisy E0/E1 i wcześniejsze punkty wznowienia poniżej są historyczne.
Nie oznaczają kwalifikacji produkcyjnej ani zgody na kolejne moduły.
Bieżący punkt wznowienia znajduje się na końcu rejestru.

2026-12-05 | Plan: [MASTER_PLAN.md](MASTER_PLAN.md)

Baza: PR #6, feat/gtv-machining-library, 0640238fd92de60e821d924ef2d33667b0a6975d. Plan zapisany w b95cc9f26bd4c66f295875611b50307453e9e636. Przed implementacją sprawdź nowsze commity.

Raport PR #6: 95 konfiguracji/15 rodzin, 74 bryły poglądowe, zero SKU zatwierdzonych do produkcji, 307 Vitest, 25 E2E, 251,09 KiB gzip. Dane raportowane, nie niezależnie uruchomione przy tworzeniu tego planu. Nie zmieniano kodu aplikacji.

| Etap | Status | Dowód / następne zadanie |
|---|---|---|
| E0 | PARTIAL | NF15 dla18/3 potwierdzone kartą FCHC090 H0/K4; brak pełnych mocowań, pasowań i warunków nośności |
| E1 | PARTIAL | cabinet-core@1: drzwi, półki stałe/regulowane, siatki, połączenia, deterministyczny dobór, podgląd, BOM i SVG; brak kwalifikacji produkcyjnej, sekcji i indywidualnych poziomów półek |
| E2 | PARTIAL | Wewnętrzny resolver i5 rzeczywistych płyt skrzynki w jednym generatorze; brak publicznego JSON/UI, wierceń i ruchu skrzynki |
| E3 | NOT_RUN | Podstawa, nóżki i cokół |
| E4 | NOT_RUN | Sekcje i przegrody |
| E5 | NOT_RUN | Finalizacja pozostałych obecnych rodzin |
| E6 | NOT_RUN | Odbiór, rzeczywiste AI i UX |

## Blokady znane z PR #6
Niekompletne dane montażowe, kinematyka przybliżona, brak rzeczywistych płyt szuflady i części baz montażowych, brak pełnego hierarchicznego kontraktu projektu. Weryfikuj każdą blokadę na aktualnym kodzie. Nie utożsamiaj reference/synthetic z realnym AI.

## Wzór kolejnego wpisu
Data, etap, commit bazowy/wynikowy, status DONE/PARTIAL/BLOCKED/NOT_RUN, wykonane zmiany, wyniki poleceń, dowody, decyzje i ograniczenia, następny krok. Nie usuwaj historii ani nie oznaczaj całego etapu DONE bez bramki jakości.

## 2026-12-05 — E0 PARTIAL

Baza kodu `0640238`, plan/instrukcje `c464964`. Audyt:
[E0_AUDIT.md](E0_AUDIT.md). Zachowano wszystkie 95 konfiguracji i macierz ich
rzeczywistej kompletności. Lint, typecheck i build PASS; Vitest 307/307,
E2E 25/25, initial JS 251,09 KiB gzip. Szczegóły pomiarów i odtwarzalne braki
w raporcie. Nie wykonano rzeczywistego AI.

Blokada bramki: brak potwierdzonej konfiguracji NF=15 dla boku 18 mm i szczeliny
3 mm; nie zmieniamy szczeliny ani tabeli producenta. Nieznane mocowania pozostają
unknown. Następny krok: wdrożenie zapisywanej intencji wyposażenia, resolvera
wymagań i technologii w głównym edytorze przez jawny projekt v2. Commit tego
wpisu identyfikuje historia Git; kolejny wpis poda jego hash.

## 2026-12-05 — E1 PARTIAL, działająca integracja

Commit bazowy audytu: `441a1b753bc3c5e71d8a0132e0f7cdfae82b1b43`.
Dokumentacja implementacji i wznowienia: [CABINET_E1.md](CABINET_E1.md).

Wykonano kod, nie sam plan: jawny projekt v2 z krótkim wejściem AI, domyślnymi
parametrami i przypiętą polityką/katalogiem; dziedziczenie i nadpisania drzwi;
auto/manual/generic/none; wspólny dobór i montaż zawiasu; podobiekty i wymagania;
integracja głównego inspektora i viewportu, wspólne SVG/Drawing DTO i BOM;
migracja z podglądem ID, zapis/odczyt, import/eksport JSON/GLB/OBJ, undo/redo,
duplikowanie i usuwanie wyposażonej szafki. Główne przyciski AI wybierają generowaną
instrukcję dla wersji projektu. Nie dodano SKU, zależności runtime ani laboratorium.

Decyzje: v1 walidatory/schematy/fingerprinty pozostają zamrożone; Supported obsługuje
jawne wersje w aplikacji. ID płyt v1 zachowane, pełna przyszła hierarchia nie jest
deklarowana jako wdrożona. Reguła basic-door@1 jest poglądowa/workshop z własnym
źródłem; nie kwalifikuje materiału ani nośności. BOM nie udaje zatwierdzonego zamówienia.

Rzeczywiste kontrole lokalne, Windows10/Node24.23.0/i5-6300U:

- lint, typecheck, build: PASS; `git diff --check`: PASS.
- Vitest: **329/329** (307 starych +22 nowych); geometria103/103, hardware130/130.
- Przeglądarka: pełny zestaw **28/28**, następnie dodatkowy test eksportu v2
  JSON/GLB **1/1**. Łącznie29 testów, 4 nowe. Zapis/reload, migracja/undo,
  nadpisania, SVG/AI Markdown, rzeczywiste mesh okuć i jednostki GLB sprawdzone.
- Benchmark65:55 pass +10 unsupported, bez błędów silnika/schematu. Golden50 i15
  dodatkowych poleceń zachowane. Brak zmian archiwów/fingerprintów v1 w diff.
- Referencje AI Testing Lab: SMOKE8/8; STANDARD60/60 (10 NOT_RUN w tym zestawie);
  EXTENDED237 prób =234 PASS +3 SKIP H03;69 przypadków PASS,1 SKIP. Raport odtworzono
  ze świeżej historii. **To reference, nie rzeczywiste AI.** Ścieżki lokalne:
  `test-results/e1-20261205-202039-{smoke,standard,extended,extended-report}`.
  Skrypt odmówił zajętego starego prefiksu; użyto nowych, niczego nie nadpisano.
- Początkowy JS **253,46 KiB gzip** wobec251,09 w E0; budżet500 KiB zachowany.
  1000 płyt: silnik mediana10,983 ms/p9522,780; formatki8,096/15,527 ms.
  SwiftShader7,61 FPS/p95166,7 ms — brak potwierdzenia30 FPS na GPU.
- Dotychczasowy pomiar Node hardware:95 produktów; load67,380/230,889 ms,
  resize0,908/1,998 ms, indeks0,007/0,026 ms, SVG0,350/0,893 ms (mediana/p95).
  To pomiar skryptu, nie czasu interakcji nowego użytkownika ani kwalifikacja GPU.

Blokady: NF15 dla18/3, brak pełnych pilotów/mocowań/tolerancji/nośności; podparcie
półki i połączenia korpusu nadal unknown. Ruch przybliżony; kontrola pojedynczej
szafki, bez jednoczesnych ruchów i zewnętrznych ścian w JSON. Brak podglądu pełnego
wpływu zmiany auto przed zatwierdzeniem. `productionReady:false` i
`orderingReady:false`. E2–E6 pozostają NOT_RUN, nie atrapy ukończonych funkcji.

**Punkt wznowienia:** najpierw zamknąć brak kompatybilnego zestawu18/3 z kartą
K/H konkretnego istniejącego SKU; niezależnie wdrożyć wybór podparcia półki i
połączeń korpusu przez obecne szablony. Potem podgląd wpływu doboru, a dopiero
następnie rzeczywiste płyty szuflady E2 w modułach jednego generatora. Nie dodawać
kolejnego laboratorium ani katalogu dla zwiększenia liczby pozycji. Rzeczywiste
próby ChatGPT i obserwacja UX pozostają NOT_RUN. Hash commita implementacji i PR
zostaną dopisane w kolejnym wpisie po zapisie Git; nie scalać automatycznie.

## 2026-12-05 — zapis Git i przekazanie do przeglądu

- E0: `441a1b753bc3c5e71d8a0132e0f7cdfae82b1b43`.
- Implementacja E1 i raport kontroli: `ee5bdd9f2d88a4902a78b6b1cc00dfe5969e52a6`.
- Wypchnięta gałąź: `feat/cabinet-functional-core`, baza planu `c464964`.
- [Pull Request #8](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/8),
  base `docs/master-plan-cabinet`; zależny od #7 i stanu #6. Bez scalania.
- Powtórne generowanie po dodaniu do indeksu: brak driftu schematów, przykładów,
  instrukcji AI i benchmarków; `git diff --cached --check` PASS. Po korekcie
  końcowego znaku nowej linii generatora ponowiono build i22 testy E1: PASS.
- [Bieżące GitHub Actions / Checks](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/8/checks)
  przechowują wynik dla każdej rewizji PR; CI obejmuje również nowe artefakty v2,
  22 testy jednostkowe i4 przeglądarkowe. Powyżej zapisano wyniki rzeczywiście
  wykonane lokalnie, bez utożsamiania ich z przyszłym wynikiem zdalnego uruchomienia.

Wznowienie: E1 PARTIAL według sekcji powyżej i docs/CABINET_E1.md; nie rozpoczynać
od kolejnego audytu bez sprawdzenia nowszych commitów, nie oznaczać E2–E6 DONE.

## 2026-12-05 — końcowa kontrola obrysu zawiasów

Baza poprawki: `651d4b810a7b6c1946d0d537ab4d50e66b874cc4`.
[GitHub Actions dla tej bazy](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/47559822929)
zakończyły się SUCCESS:329 Vitest i29 E2E, pozostałe kroki również PASS.

W końcowym przeglądzie wykryto błąd kodu niezależny od nieznanych danych GTV:
kontrola puszki nie obejmowała całej szerokości frontu i pionowego rozstawu
punktów mocowania45 mm. Wspólne `resolveHingeFit` odrzuca zbyt wąski front;
resolver układu i montaż ręczny sprawdzają również półrozstaw punktów, nie tylko
promień puszki. Testy niezależnie obejmują wąskie dwoje drzwi, niski front oraz
ręczny montaż z puszką mieszczącą się w płycie, lecz punktami poza jej obrysem.
Nie dodano średnic pilotów ani nowych reguł nośności. Formatki i ID pozostają bez zmian.

Instrukcja AI v2 zawiera teraz także reguły konstrukcyjne i zależności pobierane
wprost z `cabinetConstraints` i `cabinetMetrics`, a nie osobną kopię formuł.

Kontrole lokalne po poprawce: lint, typecheck, build PASS; pełny Vitest
**330/330** (23 nowe). E2E:28/29 w powtórzeniu, jeden stary test AI Lab trafił
w zimny import po reload i przekroczył domyślne5 s, przy widocznym „Ładowanie
AI Lab…”. Dodano jawne oczekiwanie na zakończenie tego ładowania do15 s,
bez zmiany sprawdzeń historii/odpowiedzi; ponowienie tego testu1/1 PASS.
Wszystkie4 nowe testy głównego edytora ponowione:4/4 PASS. Po uzupełnieniu
instrukcji ponowiono również23 testy E1:23/23 PASS. Bieżące pełne CI dla poprawki
jest dostępne w Checks PR #8, niezależnie od opisanego wyżej wyniku dla bazy.

Ostatni pomiar lokalny: initial JS253,47 KiB gzip, silnik1000 płyt8,310/15,355 ms,
formatki7,786/12,956 ms (mediana/p95). Zmienność pomiarów nie jest dowodem
przyspieszenia; budżet rozmiaru nadal zachowany. Status E1 i punkt wznowienia
pozostają PARTIAL; ta poprawka nie uzupełnia brakujących mocowań ani zestawu18/3.

## 2026-12-05 — kontynuacja konstrukcyjna E0/E1 i przygotowanie E2

Baza `93ec27b054e72b3d780411116aa39bd08469473a`, sprawdzona przez fetch przed
zmianami i ponownie przed publikacją: brak nowszej pracy. Nowa gałąź
`feat/cabinet-shelves-joints` oparta na `feat/cabinet-functional-core` (PR#8 nadal
otwarty). Szczegóły kodu, źródła, braki i instrukcja:
[CABINET_E1_CONSTRUCTION.md](CABINET_E1_CONSTRUCTION.md). Zakres zlecenia zapisano
w [CABINET_CONSTRUCTION_REQUEST.md](CABINET_CONSTRUCTION_REQUEST.md).

Wykonano:

- E0: wizualnie sprawdzono oficjalne karty FCHC090 i BICN; FCHC090BEO H0 ma
  udokumentowane NF15/K4/front16–18. Dla boku18/szczeliny3 działa bez zmiany mebla.
  Osobny SKU usuwa istotną lukę, nie jest aliasem starego FCHC09. Wersjonowany
  katalog2.1.0 zachowuje95 wpisów2.0.0 i dodaje tylko nowy zawias oraz@2 istniejącej
  podpórki:97 definicji,96 SKU. Prowadnik krzyżowy ma prawidłowe pionowe otwory32.
- E1: półki stałe przez ten sam system joint co wieńce; regulowane przez4 podpórki,
  siatkę32 mm i wiercenia obu rzeczywistych boków. Liczba otworów nie jest liczbą
  podpórek. Nominalny styk MR-TDL@2 jest derived z rysunku, nie pomiarem fizycznym.
  Wspólny generator stosuje luz półki także w rendererze, eksporcie i cutliście.
- Korpus: confirmat/dowel/cam/none i auto/manual/generic/none, skoordynowane operacje
  dwóch płyt, stabilne ID, BOM i istniejące Drawing DTO/SVG. Mimośród ma nadal
  unknownUV i nieznany zgodny trzpień, bez wymyślonego montażu.
- Deterministyczny ranking requirements-rank@1: bramki kompatybilności, preferencje,
  konflikty, kompletność danych i stabilny klucz. Czytelny ślad, brak cichej zmiany
  ręcznego SKU. Dawny basic-door@1 nie zmienia doboru. Podgląd API/UI poprzedza
  zapis i blokuje nieaktualną rewizję; historia cofa kompletną transakcję.
- Generowane Quick Start, pełny kontrakt2.1.0-alpha, dwa przykłady v2 i raport
  braków nowego katalogu; CI sprawdza ich obecność i odtwarzalność.
- E2: wewnętrzny resolver i5 rzeczywistych płyt skrzynki w jednym Cabinet,
  wspólne resolveBallSlideFit zamiast kopii obliczeń, stabilne klucze, kontrola
  starych rozwiązań i przecięć z półkami. Bez publicznego JSON/UI/technologii/ruchu
  skrzynki — to przygotowanie, nie działająca kompletna szuflada.

Rzeczywiście wykonane kontrole lokalne:

- lint, typecheck, build: PASS. Końcowy Vitest **348/348**: wszystkie wcześniejsze330
  oraz18 nowych (14 konstrukcja/kontrakt/historia,4 przygotowanie Drawer/render).
- Pełny Playwright **32/32** (4,9 min): wcześniejsze29 i3 nowe. Zachowano ich
  sprawdzenia; test włączenia wyposażenia wymaga teraz akceptacji podglądu i
  sprawdza rzeczywisty FCHC090, a edycja nadpisania drzwi potwierdza podgląd.
  Nowe testy: anulowanie/undo/rysunek, blokada starego podglądu, zachowanie ręcznej
  niezgodnej podpórki/pobranie Quick Start. Po kosmetycznej aktualizacji wersji
  kontraktu i głównego przykładu ponowiono build i348 jednostkowych: PASS.
- Benchmark65:55 PASS,10 oczekiwanych unsupported,0 błędów AI/silnika/schematu.
  Testy referencyjne AI: SMOKE8 PASS; STANDARD60 PASS/10 NOT_RUN;
  EXTENDED234 PASS/3 SKIP w237 próbach (69 scenariuszy PASS, H03 SKIP bez zdjęcia).
  To kontrola referencji, **nie pomiar ChatGPT**. Nie uruchomiono płatnego API.
- Złoty fixture v1, publiczne schematy v1 mebla, dawne prompty i archiwa benchmarku
  mają pusty diff. Nie regenerowano złotych oczekiwań nowym silnikiem.
- Pomiar lokalny i5-6300U/4 wątki/23,4GiB/Node24: initial JS **258,79 KiB gzip**,
  limit500 zachowany;1000 części8,737/15,498 ms i cutlist8,212/16,107 ms mediana/p95.
  Programowy SwiftShader w E2E:7,36 FPS; nie jest potwierdzeniem celu30 FPS na GPU.
  Vite nadal ostrzega o dużym nieskompresowanym chunku; budżet gzip jest spełniony.

**E0/E1 nadal PARTIAL.** Braki: dokładne wkręty i piloty FCHC090, pasowanie i
głębokość otworów podpórek, tolerancje/nośność i zabezpieczenie półki, kompletne
reguły konfirmatów/kołków oraz zgodna para mimośrodu. Ruch i kolizje są przybliżone;
unknown nie dowodzi prześwitu. Brak sekcji/przegród i indywidualnych poziomów półek
pozostaje zakresem następnych etapów. Dokładna lista danych/pomiarów jest w raporcie.

Punkt wznowienia: uzyskać wskazane dane producenta lub protokół pomiaru, uzupełnić
wersjonowane konfiguracje i kwalifikację połączeń; E2 następnie wiąże istniejące5
płyt z pionowymi bazami prowadnic, zewnętrznym frontem, operacjami i mechaniką,
dopiero potem publicznym zapisem/UI. Bez drugiego generatora i bez kolejnego labu.
Nie scalać automatycznie.

Implementacja: `30d26fc52f7302ca6108444f0bb9b1fd1547a6bf`, wysłana na origin.
Osobny [PR#9](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/9), baza
`feat/cabinet-functional-core`, pozostaje zależny od otwartego PR#8. Po commicie
ponowiono `npm run schema`: pusty diff (kontrola odtwarzalności PASS).
Na końcowym buildzie ponowiono główny nowy przepływ przeglądarkowy:1/1 PASS;
obejrzano zrzut edytora/rysunku, bez błędów układu. Dodatkowy pomiar starego
katalogu95: load46,144/150,934 ms, resize0,736/1,723 ms,
index0,003/0,012 ms, SVG0,253/0,656 ms (mediana/p95). To lokalny pomiar Node,
nie porównywalna kwalifikacja GPU lub danych produkcyjnych.

[GitHub Actions dla implementacji](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/47566290508)
uruchomiono; wynik zdalny jest niezależny od powyższych kontroli lokalnych.
Aktualny wynik każdej rewizji znajduje się w
[Checks PR#9](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/9/checks).

## 2026-12-06 — Studio P1, zmiana priorytetu produktu

Zlecenie użytkownika i strategia UX z PR#10 (`1525819`) zastępują wcześniejszą
kolejność produktową. Nie kontynuowano E2 ani rozbudowy katalogu. Z origin
pobrano aktualne gałęzie; najnowsza implementacja #9 pozostała `2387561`.
Nowa gałąź `feat/studio-2d-carcass` bazuje na niej, bez resetu i scalania.
Starsze moduły, JSON v1/v2 i ograniczenia produkcyjne pozostają zachowane.

Wykonano rzeczywistą implementację: front SVG z części wspólnego silnika,
klik/dodawanie/wybór/przesuwanie korpusu, osiem uchwytów resize z kotwicą,
wymiary live i edycja liczb, pięć podstawowych właściwości, snap/Alt,
zoom/pan/fit, zsynchronizowany istniejący Three, undo/redo i odczyt/zapis pliku.
Preview ma wspólną walidację z commit, jedną operację historii na gest,
anulowanie i ochronę nowszej rewizji API. UI startuje od800×1800×550/T18,
bez zmiany defaults v1. Edytor wcześniejszy ma wejście `?legacy=1`.

Kontrole lokalne: lint/typecheck/schema/build PASS; **363/363 Vitest**;
**44/44 Playwright** (32 wcześniejsze +12 nowych,7,5 min). Po ostatniej
zmianie wyświetlania wymiaru listy ponowiono lint/typecheck/build i wszystkie
testy Studio: **12/12 PASS**,2,2 min. Benchmark65:55 PASS,10 oczekiwanych
unsupported,0 błędów; to referencje, nie pomiar modelu AI. Generowane schematy,
prompty, dawne odpowiedzi i złoty wzorzec v1 mają pusty diff.

Oglądnięte rzeczywiste zrzuty desktop/live/telefon2D/telefon3D zapisano w Git.
Poprawiono nachodzenie narzędzi na uchwyty, wyścig początkowej skali i testową
synchronizację lazy klasycznego UI przed importem. Nie ukrywano pierwszych
nieudanych/przerwanych przebiegów jako pozytywnych wyników.

Pomiar i5-6300U/Windows10/Node24: początkowy JS118,56 KiB gzip, wraz z grafem
automatycznego live3D259,77 KiB; limit500 zachowany. Sekwencyjnie1000 płyt:
silnik9,085/20,208 ms, cutlist8,959/13,597 ms mediana/p95. SwiftShader/Chrome159:
15 ruchów18,5/227,8 ms, powtórzenie19,3/195,8 ms do aktualizacji modelu3D.
**Cel feedback p95<100 ms niepotwierdzony**;60 FPS/GPU/INP nie kwalifikowano.
Zachowany test1000 płyt7,58 FPS w software. Pełny audyt, metodologia, reuse,
reguły interakcji i ograniczenia: [STUDIO_P1.md](STUDIO_P1.md).

Commity: `1cec3196cf5a300ec0cd85435d4532d62f3916e7` — wspólny preview/adaptery;
`752ec3b` — główne Studio i testy przeglądarkowe. Raport/zrzuty w kolejnym
commicie tej gałęzi. PR jest osobną nakładką na #9, bez automatycznego scalenia.

**Punkt wznowienia: odbiór Studio P1 przez użytkownika, testy z początkującymi
osobami i pomiar GPU; poprawki tego etapu według obserwacji. Nie przechodzić
do P2 bez akceptacji.** Test5 osób, fizyczny dotyk, Firefox/Safari i pełny WCAG
pozostają NOT_RUN. Historyczne E0/E1 nadal PARTIAL; ten etap nie jest
kwalifikacją produkcyjną. Strategia w Git PR#10 została przeczytana mimo blokady
jej lokalnej kopii przez Windows; nie modyfikowano zabezpieczeń systemowych.

Przekazanie: implementacja i raport w `b44a802dab83b11496d7e5340349d5c70aa3fab9`
zostały wysłane na origin; sprawdzenie synchronizacji pokazało0/0 rozbieżnych
commitów. Otwarty [PR#11](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/11)
ma bazę `feat/cabinet-shelves-joints` (#9). Bieżący wynik pełnej zdalnej regresji:
[Checks PR#11](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/11/checks).
Dotyczy on każdorazowo rewizji widocznej w Checks; lokalne wyniki i ograniczenia
opisano wyżej. Bez automatycznego scalenia i bez rozpoczęcia P2.

Zdalna weryfikacja `ae6078f`:
[GitHub Actions SUCCESS](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/47686001021),
wszystkie kroki pełnego workflow zakończone. Dodatkowy test wydajności bez
wymuszenia SwiftShader:1/1 PASS,15 ruchów14,0/18,7 ms mediana/p95; renderer
nadal SwiftShader, więc nie kwalifikuje GPU. Dokładna konfiguracja diagnostyki
jest w STUDIO_P1; zachowano również wcześniejsze gorsze wyniki p95.

## 2026-12-06 — Studio: widok korpusu, półki i przegrody (P2 PARTIAL)

Zakres autoryzowany przez użytkownika: kliknięcie korpusu izoluje go, w jego
wnętrzu dodaje się półki i przegrody. Baza `bc0d356`, oddzielna gałąź
`feat/studio-cabinet-workspace`, zależna od PR#11. Fetch potwierdził brak nowszej
pracy na bazie. Nie scalano ani nie zastępowano wcześniejszych implementacji.

Commity implementacji: `1729d0d` — kontrakt i silnik; `04b2d5f` — Studio i E2E.
Raport i zrzuty: [STUDIO_INTERIOR.md](STUDIO_INTERIOR.md).

Wykonano: izolację właściciela w 2D/3D z powrotem do całości; wybór przestrzeni
na rysunku i z listy; rzeczywiste zagnieżdżone półki/przegrody; przeciąganie,
precyzyjny wpis, pozycję stałą/proporcjonalną, dziedziczenie/nadpisanie materiału;
stabilne ID; ochronę zależnych dzieci; wspólny preview/commit, undo/redo i zapis
całego projektu. Resolver przestrzeni jest wspólny dla walidacji, UI i jednego
generatora Cabinet. Formatki, OBJ/GLB i live3D pochodzą z tych samych Part.

Decyzja kontraktu: jawne v3/layoutVersion1, zamiast ukrytej zmiany v1/v2.
Pierwsze dodanie modułu migruje transakcyjnie; adapter dawnych półek zachowuje
ich geometrię i ID. v1/v2 nadal odczytywane, stare schematy, instrukcje AI,
benchmarki i złoty fixture mają pusty diff. Nowe JSON Schema i przykład są w Git.
Wyposażenie i układ tego samego korpusu są jawnie rozłączne; wyposażenie innych
korpusów pozostaje działające w v3. Fronty/obroty blokują edycję wnętrza z powodem.
Nie usuwamy danych ani nie udajemy poprawnie przeniesionych wierceń.

Rzeczywiste kontrole lokalne Windows10/Node24.23.0/i5-6300U:

- lint, typecheck, schema, build i `git diff --check`: PASS.
- Vitest **381/381 PASS**, w tym18 nowych. Po końcowych poprawkach ponowiono
  wszystkie18 testów wnętrza:18/18 PASS. Starych363 nie usunięto.
- Pełny przebieg Playwright:50/51 PASS; wszystkie poprzednie44 PASS. Jedyny
  błąd nowej asercji wynikał z porównania obwiedni o różnych grubościach linii.
  Test zmieniono na współrzędne SVG. Końcowy zestaw **8/8 nowych PASS** obejmuje
  przesuniętego właściciela, geometrię, drag/cancel/undo, materiał, import/eksport,
  izolację, telefon i zachowanie starszego wyposażenia. To nie jest deklaracja
  lokalnego pełnego52/52. Aktualny pełny wynik zdalny jest w Checks PR.
- Oględziny zrzutów ujawniły błędny origin overlay przesuniętego korpusu mimo
  wcześniejszych19/19 PASS. Poprawiono origin, dodano regresję rzeczywistych
  współrzędnych i obejrzano ponowne zrzuty desktop/telefon zapisane w repo.
- Benchmark65:55 PASS,10 oczekiwanych unsupported,0 błędów AI/silnika/schematu.
  Są to referencje, nie rzeczywiste odpowiedzi modelu AI.
- Początkowy JS **123,88 KiB gzip**, graf wraz z automatycznym live3D
  **265,12 KiB gzip**; limit500 zachowany, bez nowych zależności.
  1000 płyt: silnik8,132/20,486 ms, cutlist9,630/20,512 ms mediana/p95.
  SwiftShader:15 ruchów20,9/157,4 ms;1000 płyt7,66 FPS. Nie kwalifikuje GPU,
  60 FPS ani celu feedback p95<100 ms.

CI rozszerzono o wymagany zapis nowych schematów/przykładu/raportu; pełny workflow
nadal uruchamia stare i nowe testy, benchmarki, kontrolę odtwarzalności i budżetu.
Dokładny wynik konkretnej rewizji podaje Checks, nie wyniki z wcześniejszego commitu.

**Punkt wznowienia:** odbiór tego przepływu przez użytkownika i poprawki po
obserwacjach. P2 pozostaje PARTIAL: brak drag/drop z biblioteki i kompletnego
systemu modułów. Nowe płyty nie mają nowych podpórek, mocowań, wierceń ani
kwalifikacji obciążeń. Pełny WCAG, fizyczny dotyk, test początkujących użytkowników
i GPU pozostają NOT_RUN. Nie rozpoczynać frontów, szuflad, technologii ani AI bez
kolejnego zlecenia. Nie scalać ani nie wdrażać automatycznie.

Przekazanie: implementacja i raport `a293520` wysłane na origin; po commicie
`npm run schema` nie zmieniło żadnego pliku. Otwarty [PR#12](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/12)
ma bazę `feat/studio-2d-carcass` (#11), bez automatycznego scalenia.
Pełna bieżąca zdalna regresja: [Checks PR#12](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/12/checks).
Wynik dotyczy rewizji widocznej w Checks; wyniki lokalne opisano oddzielnie.

## 2026-12-06 — automatyczne mocowania wnętrza, mechanizm wdrożony

Użytkownik zaakceptował widok korpusu i zlecił domknięcie połączeń półek stałych
oraz przegród na konfirmaty i klasyczne kołki. Zatwierdzony kierunek: wspólny
szablon montażu wyprowadza bryły mocowań, operacje i oznaczenia; nie zgadujemy
wiercenia przez odejmowanie meshów. Specyfikacja, obsługa, dokładne reguły i braki:
[INTERIOR_MOUNTING.md](INTERIOR_MOUNTING.md). Baza `b9e833c`; fetch potwierdził
brak nowszych zmian na gałęzi. Implementacja: **`9574cb9`**.

Wykonano: rozpoznawanie styków rzeczywistych płyt i połączenia półka–bok,
półka–przegroda oraz przegroda–półka/wieniec; automatyczny dobór i uzasadnienie,
manual/generic/none, system mieszany i nadpisania modułu; skoordynowane operacje
obu płyt, osobne osadzenie łba, BOM, źródła i ślad wyboru; nominalne modele3D,
tryb przezroczystych płyt, rysunki UVN/A/B/krawędzie z powiększeniem i eksportem
SVG/DTO/pełnego wyniku. Zachowano historię, zapis, duplikowanie, ID oraz geometrię
płyt. Eksport OBJ/GLB korzysta z tej samej warstwy mocowań.

Wspólny paired-mount wykorzystuje istniejące familyTemplates/instantiateTemplate
oraz obsługuje też dotychczasowy joint technology v2 bez zmiany jego operacji.
Nowy resolver nie tworzy drugiego Cabinet. Wersjonowany fixed-joints@1 zachowuje
nominalne odległości jako jawne reguły warsztatowe. Auto może wybrać kołek przy
zasłoniętym wejściu konfirmatu albo zbyt małym zasięgu geometrycznym. Konflikt
ręcznego wyboru pozostaje widoczny. Deterministyczne przesunięcie stacji w Z
aktualizuje obie płyty bez zmiany mebla i identyfikatorów. Nominalne kontakty
obejmują tylko wskazane pary; pozostałe kolizje i przebicia są raportowane.

Jawny **layoutVersion2 w projekcie3**. Dawny layout1 pozostaje geometryczny
przy odczycie; ma jawną migrację. Kontrakty projektu v1/v2, stare prompty,
benchmarki, katalogi, przykłady v2 i złoty fixture mają pusty diff. Nowy przykład
`cabinet-mounted-interior.v3.json` i schematy są w Git. Nie dodano zależności,
SKU, backendu, płatnego API ani laboratorium.

Rozdzielono głębokość otworu kołka od jego osadzenia (`dowelHostInsertion`).
Nieznanego osadzenia nie wyliczamy z otworu; podgląd jest wówczas przybliżony.
Jawne własne parametry procesu mają oddzielne źródło warsztatowe. Brak pilota,
tolerancji lub głębokości oznacza unknown/„?”, nie wymyśloną wartość GTV.
Wszystkie wyniki pozostają **productionReady:false**. Mechanizm działa;
kwalifikacja produkcyjna i fizyczne próby połączeń pozostają nieukończone.

Rzeczywiste kontrole lokalne Windows10/Node24.23.0/i5-6300U:

- lint, typecheck, schema/build i `git diff --check`: PASS.
- **407/407 Vitest**, wszystkie18 plików;26 nowych testów montażu.
  Osobne `test:hardware`: **130/130 PASS**, w tym regresja dawnego joint.
- Pełny lokalny Playwright **58/58 PASS**,8,7 min (52 poprzednie +6 nowych).
  Po końcowym rozdzieleniu osadzenia, obsłudze małych świateł i powiększaniu
  rysunków zbudowano aplikację ponownie: **6/6 końcowych PASS**,54,2 s.
  Pełny wynik konkretnej końcowej rewizji publikuje Checks PR#12.
- Benchmark65:55 PASS,10 oczekiwanych unsupported;0 błędów AI/silnika/schematu.
  To referencje, nie rzeczywiste próby modelu AI. Bez zmian archiwalnych hashy.
- Początkowy JS **124,57 KiB gzip**, graf z automatycznym live3D **266,11 KiB**,
  limit500 zachowany. Sekwencyjnie1000 płyt: silnik9,552/19,392 ms,
  cutlist10,413/18,389 ms mediana/p95. Dotychczasowy katalog95: load46,509/125,713,
  resize0,712/1,913, index0,005/0,018, SVG0,180/0,847 ms.
- SwiftShader:1000 płyt7,22 FPS;15 ruchów16,6/170,3 ms mediana/p95.
  Nie kwalifikuje GPU,60 FPS, p95<100 ms ani ergonomii początkujących użytkowników.

Testy wykryły błędną podwójną konwersję kąta rysunku oraz zamykanie panelu
konfliktów po przeliczeniu; poprawiono kod i regresje. Dwa testy dodatkowego
uruchomienia jednostkowego przekroczyły5 s podczas równoległego E2E; pełne
ponowienie bez przeglądarki dało407/407, bez podnoszenia timeoutów. Zachowano
rzeczywiste wyniki zamiast przedstawiania nieudanych przebiegów jako PASS.

Końcowe zrzuty desktop/3D/rysunek/telefon obejrzano i zapisano w Git. Dłuższy
inspektor przewija się niezależnie od live3D; rysunek ma osobne powiększenie.
CI wymaga zapisu nowej dokumentacji i przykładu, odtwarza schematy oraz wykonuje
pełną dotychczasową regresję. Bieżące wyniki:
[Checks PR#12](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/12/checks).

**Punkt wznowienia:** odbiór automatycznego montażu przez użytkownika;
uzyskanie brakujących parametrów i protokołów prób z dokładnej listy w raporcie.
E0/E1 i pełne P2 nadal PARTIAL. Nie rozszerzać teraz półek regulowanych,
zawiasów, szuflad ani pozostałych rodzin bez kolejnego zlecenia. Wspólny wzorzec
jest przygotowany do dalszych okuć, ale ich nowe mocowania nie są wdrożone.
Bez automatycznego scalenia i wdrożenia.


## 2026-12-06 — Studio: drzwi przestrzeni, odbiór przekroju P3

Baza7535ccf, gałąź `feat/studio-compartment-doors`, osobna nakładka na PR#12.
Fetch potwierdził czysty stan i zgodność bazy. Użytkownik zlecił zaproponowane
pojedyncze/podwójne drzwi przestrzeni. Nie scalano ani nie resetowano cudzej pracy.

**Wdrożone:** niezależna warstwa Fronty, drzwi na liściu/przodku/całym korpusie,
automatyczna strona przy skraju albo ręczne lewe/prawe, materiał/szczelina,
uchwyt/chwyt krawędziowy, stabilne ID, generowane formatki w jednym Cabinet.
Jawny layout3 w projekcie3, bez zmiany layout1/2 i publicznych v1/v2. Dodanie
frontów zachowuje całkowite D, przelicza głębokości korpusu/modułów/mocowań.

Wykorzystano istniejący resolveCabinetEquipment, resolveHingeFit, generatory
rodzin, technologię i motion. Adapter przekazuje rzeczywiste podpory, ustawienia
oraz klucze i uruchamia resolver całego zestawu raz. Typowy18/3 rozwiązuje
FCHC090 H0/K4/NF15; prawa skrajna przestrzeń wybiera automatycznie prawy bok.
Wspólna przegroda daje7,5 mm nałożenia — brak udokumentowanego K nie jest
uzupełniany. Manual/generic/none zachowane. Piloty/mocowania bez danych pozostają
unknown; nie dodano fikcyjnych wkrętów16 mm ani nowych produktów.

Live3D i OBJ/GLB korzystają z tych samych płyt/proxy. Front/uchwyt/puszka mają
wspólny ruch zastępczy, prowadnik nieruchomy. Komendy import/zapis, undo/redo,
resize, kopia/usunięcie zachowują intencję. Query resolveSectionDoors jest
powiązane z przechwyconą rewizją; mutable wejście nie używa cache.
Wspólne rysunki łączą operacje drzwi i wnętrza, UVN/A/B/krawędzie, źródła i braki.
Opcjonalne rozdzielone opisy SVG nie zmieniają starych generowanych rysunków.
Analiza zakresu25 pozycji/konserwatywna obwiednia uwzględnia mocowania wnętrza
i inne korpusy przy pozostałych frontach zamkniętych. Kolizje/proximity są
konserwatywne, nie certyfikacją. Unknown wierceń pozostaje nierozstrzygnięte.

**Kontrole kodu końcowego:** lint, typecheck (także tsc w build), schema/build
PASS; **428/428 jednostkowych**,19 plików,55,55 s (407 poprzednich +21 nowych).
Osobny test:hardware130/130 PASS przed ostatnim dopracowaniem opisów; końcowe
428 zawierają ten komplet. Benchmark65:55 PASS +10 oczekiwanych unsupported,
0 błędów; to referencje, **nie pomiar AI**. Stare schematy v1/v2, prompty,
archiwa, katalogi, generowane SVG i golden mają pusty diff. Zależności i lockfile
bez zmian. `git diff --check` PASS.

**Pełny końcowy Playwright lokalnie:64/64 PASS,10,6 min**, w tym6 nowych,
na kodzie3e40609. Zweryfikowano również rzeczywiste przeciąganie korpusu pod
frontami z podglądem przed commit i dokładnie jednym krokiem undo, otwarty
rysunek telefonu i duży dialog desktop. **CI tego samego commitu SUCCESS:**
428/428 jednostkowych,103/103 geometrii,64/64 przeglądarkowych (2,7 min),
wszystkie generatory, drift schematów, referencje AI, build i budżety PASS.
[Run47708847932](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/47708847932).
Pierwsze próby ujawniły błędne selektory nowych testów (textbox zamiast
spinbutton, dwa SVG i dwa alerty) oraz pojedynczy timeout zimnego lazy mount;
nie są raportowane jako PASS. Oględziny obrazów wykryły zbyt mały dialog i
nakładanie opisów skupionych otworów — poprawiono, dodano kontrolę rozmiaru
okna i przepełnienia telefonu z otwartym rysunkiem. Tolerancja porównania
transformacji90° wynosi1e-6 mm ze względu na sin/cos (72,00000000000003).

Pomiar Windows10/i5-6300U/Node24: początkowy graf JS **126,77 KiB gzip**,
z automatycznym live3D **268,49**, konserwatywny graf z wyposażeniem drzwi,
inspektorami i ich importami **339,79**; limit500 zachowany. Suma unikalnych
plików JS manifestu z `gzipSync`: statyczne importy entry, następnie Viewport,
następnie klucze section-doors/SectionDoors/interior-mounts/InteriorMounting/equipment.
Node1000 płyt: silnik8,680/20,835 ms, cutlist8,371/15,336 median/p95.
Osobny pomiar starszego katalogu2.0.0 (95 konfiguracji): load52,522/112,021,
resize0,701/1,849, indeks0,005/0,017, SVG0,242/0,691 ms. Nie jest to pomiar
GPU, nowej całej sceny drzwi, fizycznego paint ani60 FPS. Test użytkowników,
pełny WCAG, fizyczny montaż, GPU i realne AI pozostają NOT_RUN.

**Ograniczenia / punkt wznowienia:** odbiór drzwi przez użytkownika. Nie
rozpoczynać szuflad bez akceptacji. Potwierdzić K/H dla wspólnego nałożenia7,5,
śruby/piloty/zakotwienie/nośność i rzeczywistą kinematykę dokładnych SKU.
Brak migracji starych frontów/equipment do nowej nakładki, niezależnych kątów
skrzydeł, kombinacji jednoczesnych ruchów, push/gałek/wpustu i custom resize
frontu. E0/E1/pełne P2/P3 nadal PARTIAL; productionReady:false.
Instrukcja, kontrakt, przykład, źródła i decyzje: [STUDIO_DOORS.md](STUDIO_DOORS.md).
Bez automatycznego scalenia i wdrożenia. Implementacja: **3e406095a838477cbce9753be088e87ab396f56c**,
[PR#13](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/13), baza PR#12.
Zrzuty źródłowe w `docs/screenshots/doors/`, obejrzane: desktop, otwarte3D,
rysunek z poprawionymi opisami oraz telefon. Raport/zrzuty w kolejnym commicie
dokumentacyjnym tej gałęzi; kod i schematy pozostają zgodne z wynikiem powyższego CI.

Końcowy pomiar przeglądarkowy (ten sam SwiftShader, nie GPU):1000 płyt7,18 FPS,
mediana133,3/p95283,3 ms.15 ruchów prostego korpusu do aktualizacji Three:
mediana15,2/p95121,7 ms. Cel p95<100 ms i60 FPS **niepotwierdzony**;
nie są to pomiary fizycznego paint, INP ani nowej pełnej sceny drzwi.


## 2026-12-06 — wspólne i niestandardowe fronty, wpust i klapy

Baza `bd68e1c`/PR#13, gałąź `feat/studio-custom-fronts`. Fetch potwierdził czysty
stan i brak nowszej pracy; CI bazy SUCCESS (run47710109649). Użytkownik zlecił
front na kilka przestrzeni, wymiary przeciąganiem, wpust i otwieranie góra/dół.
Specyfikacja z czatu, obsługa, kontrakt i decyzje zapisane w
[STUDIO_CUSTOM_FRONTS.md](STUDIO_CUSTOM_FRONTS.md). Bez scalania i wdrożenia.

**Implementacja:** wielokrotny wybór sąsiednich pól z listy; jeden prostokątny
front bez usuwania podziałów. Osiem uchwytów resize, przesuwanie środkiem,
dynamiczne wymiary, dokładny wpis na rysunku i w panelu, offset/reset i klawiatura.
Wspólny preview/commit z expectedRevision, jeden gest = jeden krok historii.
Wpust z rezerwą wnętrza, mieszane fronty nakładane/wpuszczane; klapy góra/dół,
poziomy uchwyt, wspólny koncepcyjny Motion X dla3D/eksportu/kontroli kolizji.
FrontVersion2 jest jawnym opt-in w projekcie3/layout3, stare fronty zachowują
semantykę. Wersjonowane reguły section-fronts@2 i źródło warsztatowe.
Nie powstał drugi generator, nowy SKU, zależność, backend ani laboratorium.

Zawiasy nakładane nie są uznawane za rozwiązanie wpustu lub klapy. Wymagania
pozostają incompatible/unknown/disabled zależnie od trybu; manual zachowany.
Operacje uchwytu powstają na rzeczywistym froncie, bez zgadywania średnic śrub.
Rysunki zawierają braki, a wynik pozostaje productionReady:false. Cofnięcie
wszystkich modułów przy dowolnym wpuście jest jawną, konserwatywną regułą;
brak lokalnej optymalizacji, niezależnych kątów frontów i dowolnych wieloboków.

**Kontrole w toku:** pierwszy lint/build/typecheck PASS; pełny Vitest444/444
(przed dodaniem testu nowego przykładu i końcowym oznaczeniem źródła v2).
Pierwsze 12 E2E:8 PASS,4 FAIL — trzy zimne ładowania panelu przekroczyły5 s,
jeden błędny warunek testu oczekiwał pionowego zamiast poziomego frontu przy90°.
Trace potwierdził oczekujące requesty chunków, bez błędu JavaScript; helper czeka
teraz do15 s na gotowy leniwy panel, bez zmiany asercji geometrycznych.
Nie jest to potwierdzenie celu czasu reakcji UX. Końcowe kontrole będą poniżej.

**Punkt wznowienia:** odbiór tego przekroju i potwierdzone zestawy do wpustu/klap
(K/H, wiercenia, mocowania, zakres obciążenia i kinematyka). Fizyczne próby,
nośność, GPU, pełny WCAG i test początkujących użytkowników nadal NOT_RUN.
Nie oznaczać całego P3/E1 jako DONE i nie rozpoczynać szuflad bez zlecenia.


Końcowy kod: lint, typecheck oraz schema/build PASS. Pełny **Vitest445/445**,
20 plików,44,67 s (428 poprzednich +17 nowych, w tym walidacja przykładu przez
AJV i API). Benchmark65:55 PASS +10 oczekiwanych unsupported,0 błędów; są to
referencje, nie rzeczywiste próby modelu AI. Zestaw obu plików drzwi:
**13/13 Playwright PASS,2,5 min** (7 nowych +6 wcześniejszych).
Potwierdzono narożnik myszą694×1694, rzeczywiste bounds Three podczas preview,
rewizję bez zmian przed up i pojedynczy commit, undo/redo/Escape/stale, wpis
wymiaru, reset, wpust, up/down i ruch uchwytu, brak fikcyjnych puszek, zapis,
telefon oraz klawiaturę niezależną od rozmiaru korpusu. Pełna regresja71 E2E
została uruchomiona; jej końcowy wynik oraz zrzuty będą dopisane po zakończeniu.
Stare schematy v1/v2, prompty, archiwa benchmarków, katalogi, golden i lockfile
mają pusty diff. `git diff --check` PASS. Bez nowych zależności.


Implementacja/interakcje zapisane i wysłane: **7c18cda67ca01d6ccce8c20eb88a0d33009a46bd**.
[Osobny PR#14](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/14), baza
`feat/studio-compartment-doors`/PR#13. Konserwatywny graf JS z manifestu
(gzipSync, unikalne pliki): początkowy **128,33 KiB**, z live3D **270,06**,
z drzwiami i inspektorami **342,83**; budżet500 KiB zachowany. Są to sumy
plików, nie pomiar FPS/GPU ani czasu reakcji. Źródłowe zrzuty desktop/custom/
up/down/mobile zapisano w `docs/screenshots/custom-fronts/` i obejrzano.
Długa klapa wymaga dopasowania kadru3D; kamera nie skacze automatycznie.

Przegląd wyniku znalazł dodatkową lukę prezentacji gotowości: pusty zestaw SKU
mógł odziedziczyć mechanics:true z technologii statycznego uchwytu, mimo
koncepcyjnego Motion. Doprecyzowanie ustawia mechanics:false, scene.productionReady:false
i diagnostykę CONCEPTUAL_FRONT_MOTION dla koncepcji; nie zmienia geometrii,
UI, danych produktów ani starych ruchów. Dodano asercje obu kierunków klapy.
Końcowa regresja tego doprecyzowania zostanie dopisana po uruchomieniu.


### Odbiór regresji 2026-12-07

Pełny lokalny zestaw na implementacji `7c18cda`: **71/71 Playwright PASS,10,3 min**
(64 wcześniejsze +7 nowych). Końcowe zrzuty obejmują też dopasowany powiększony3D
klap; obejrzano desktop, resize, up/down i telefon. **GitHub Actions tego samego
commitu SUCCESS**, pełne generowanie/drift, lint/typecheck,445 jednostkowych,
benchmarki/referencje AI, build, budżety i71 E2E:
[run47712964791](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/47712964791).
Nie utożsamiamy jego wyniku z późniejszym doprecyzowaniem gotowości bez kontroli.

SwiftShader1000 płyt:7,53 FPS, mediana133,3/p95216,6 ms.15 ruchów prostego korpusu
do zmiany bounds Three:17,4/57,9 ms mediana/p95. To nie pomiar fizycznego paint,
INP, nowej całej sceny klap ani kwalifikacja GPU/60 FPS. Test użytkowników,
pełny WCAG, fizyczny montaż i rzeczywiste AI pozostają NOT_RUN.


Po doprecyzowaniu gotowości i dodaniu przypadku bez wszystkich SKU: lint,
typecheck i pełny **Vitest446/446 PASS**,20 plików,54,99 s (18 nowych względem428).
Nowy przypadek sprawdza brak fałszywego mechanics:true przy pustym planie okuć.
Nie zmieniono geometrii/ruchu/interakcji po pełnym lokalnym przebiegu71 E2E.

Końcowy schema/build PASS. Pomiar sekwencyjny po zakończeniu pełnego E2E:
1000 płyt, Node24/i5-6300U — generateParts14,493/27,778 ms, cutlist13,516/15,845 ms
(mediana/p95). Początkowy JS128,33 KiB gzip, live3D270,06, pełny graf inspektorów
342,95; limit500 zachowany. Nie kwalifikuje GPU ani płynności wszystkich scen.
Wygenerowane stare kontrakty, prompty, katalogi, benchmarki i golden nadal
bez zmian, zależności/lockfile bez zmian; kontrola diff PASS.

Końcowy build po doprecyzowaniu gotowości: **7/7 nowych E2E PASS,1,4 min**.
Wszystkie nowe gesty, wpust/klapy, rzeczywiste bounds3D, historia, zapis i telefon
przeszły ponownie. Pełny wcześniejszy zestaw71/71 i końcowy446/446 dotyczą
opisanych wyżej rewizji, bez ukrywania pierwszych nieudanych przebiegów.

Doprecyzowanie gotowości i test bez SKU: **3f84b775e1318bdcb808c45bbc68430679aa3c12**.
Końcowy raport i5 zrzutów są następnym commitem dokumentacyjnym tej gałęzi.
Kod gotowy do odbioru tego zakresu; P3/E1 nadal PARTIAL, brak zatwierdzenia
produkcyjnego. PR#14 pozostaje osobny, bez scalenia lub wdrożenia.

## 2026-12-07 — PRODUCT UI 1.0, implementacja / weryfikacja

Baza po ponownym fetch: `origin/docs/product-ui-context-tiles` = `0b945ac7`,
zawiera PR#14 (`2c530cb`); brak nowszej implementacji na jego gałęzi.
Robocza gałąź `feat/product-ui-1-0`. Specyfikacja PR#15 zachowana.
Raport i instrukcja: [PRODUCT_UI_IMPLEMENTATION.md](PRODUCT_UI_IMPLEMENTATION.md).

Wdrożono stały panel kontekstowy, wspólny rejestr i własne SVG kafelków, parametry
po lewej, osobny live3D, regulację/zwijanie paneli, telefon/tablet, wybór płyt,
drag/drop istniejących modułów, podgląd skutków usuwania z kontrolą rewizji,
anulowanie szkiców i reset kontekstu. Zachowano wszystkie istniejące generatory,
komendy, fronty, wnętrza, mocowania i technologię. Brak nowych modułów/SKU/AI.
PL/EN używa wspólnego adaptera, Intl, trwałej preferencji, document.lang,
fallback i pseudolokalizacji. Oryginalne JSON/DTO i diagnostyki pozostają danymi.
Enter zatwierdza szkic; blur/Escape anuluje. Klasyczny edytor/laby nadal dostępne.

Kontrole wykonane przed pierwszym commitem implementacji:

- Lint bez ostrzeżeń, typecheck oraz schema/build: PASS.
- Vitest: **458/458 PASS, 21 plików, 45,45 s** (446 wcześniejszych +12).
- Benchmark65:55 PASS +10 oczekiwanych unsupported,0 błędów/stale.
- AI Testing reference70:60 PASS,0 FAIL,10 NOT_RUN. To referencje, nie wynik AI.
- Node24.23.0, Windows10, i5-6300U,4 logiczne CPU,23,4 GiB RAM.
  1000 płyt: generateParts mediana/p95 **8,393/15,268 ms**, cutlist
  **8,511/16,200 ms**. Początkowy JS **165,05 KiB gzip**, budżet500 PASS.
- Hardware95: cold load50,340/115,245 ms; pełny resize0,674/1,426 ms;
  indeks0,005/0,020 ms; SVG0,189/0,591 ms (mediana/p95). To pomiar Node, nie GPU.
- Brak zmian w publicznych schematach, przykładach, katalogach, benchmarkach,
  historycznych fingerprintach, golden, engine/domain i zależnościach/lockfile.

Wcześniejszy przekrój8 nowych E2E:7 PASS, jeden nietrafiony punkt testu przy
narożniku poprawiono. Pierwsza regresja nowego Studio:37/47 PASS; wykryła stare
selektory oraz rzeczywiste problemy podwójnego alertu i powrotu do starego panelu.
Poprawiono kod i testy, bez pomijania scenariuszy lub przenoszenia ich do legacy.
Nagrywanie Playwright przeniesiono do osobnego pliku zgodnie z wymaganym zakresem
opcji video. **Pełne82 E2E są w trakcie ponownego przebiegu; nie mają jeszcze PASS.**

Do zamknięcia w tej sesji: wynik82 E2E, oględziny końcowych PL/EN i telefonu,
zapis filmu, raport końcowy, push i kontrola CI/PR. Identyfikator commitu kodu
zostanie dopisany w następnym wpisie. Runda5 początkujących użytkowników,
fizyczne urządzenia i pełny WCAG: NOT_RUN. Gotowość komercyjna/produkcyjna oraz
techniczne E1/P3 nie są deklarowane. Następny etap wymaga odbioru użytkownika.

### PRODUCT UI 1.0 — domknięcie interakcji

Commit implementacji: **aca0df640db775888516f10f1f0ed408bc38db45**, PR#16.
Pełny lokalny przebieg: **82/82 Playwright PASS,13,7 min**. Ten sam commit ma
**GitHub Actions SUCCESS**: [run47874511219](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/47874511219).
15 ruchów prostego korpusu do aktualizacji bounds Three: mediana18,4/p9539,0 ms.
1000 płyt w SwiftShader:6,65 FPS, mediana150/p95250 ms. Nie jest to fizyczny
paint, INP ani potwierdzenie60 FPS na docelowym sprzęcie.

Dodatkowo domknięto natywne przewijanie panelu palcem (kafelki dotykamy,
przeciąganie pozostaje operacją myszy), reset przewinięcia po zmianie kontekstu
oraz jedną deklarację locale w `ui/i18n/config.ts`, obejmującą też technologię.
Nowy język nie wymaga warunków w komponentach. Intl obejmuje również jednostki;
fallback ignoruje odziedziczone klucze obiektu. Parytet testowany dla wszystkich
zadeklarowanych języków, nie tylko przez osobny warunek dla EN.

Rozszerzony test wykrył rzeczywisty przypadek dodania modułu po Escape jeszcze
nad kafelkiem. Naprawiono maskowanie końcowego kliknięcia; następny pointerdown
oraz aktywacja klawiaturą/AT są osobnymi intencjami. Test obejmuje również brak
ruchu przed Escape, krótki ruch, następne Enter, undo i niedragowalny kafelek.

Po tych zmianach: lint/typecheck/schema/build PASS, **458 unit PASS,44,45 s**,
**11/11 nowych E2E PASS,2,0 min**, osobny wzmocniony gest **1/1 PASS,CLI_EXIT=0**
i rozszerzone nagranie ze zweryfikowanym frontem694×1694 w [3,103,532]
**1/1 PASS,CLI_EXIT=0**. Najnowszy pomiar Node: engine8,111/14,244 ms,
cutlist7,710/11,684 ms (mediana/p95), początkowy JS **165,08 KiB gzip**.
Publiczne schematy, katalogi, przykłady, benchmarki, golden i zależności nadal
bez zmian. Bieżące poprawki otrzymają pełny automatyczny przebieg CI po push.

Kod domknięcia: **1eda00c6188baadec3accb8c960ac81206021da8**, wypchnięty do
`origin/feat/product-ui-1-0`. Osobne końcowe1/1 testy gestu oraz nagrania mają
jawny `CLI_EXIT=0`. Obejrzano desktop, PL/EN frontu i telefon; nagranie23,48 s
1280×720 zostało odczytane i przewinięte do klatki w Chromium (readyState4).
Końcowy commit dokumentacyjny dodaje12 rzeczywistych PNG, film, poprawioną
instrukcję pierwszego projektu i raport. Nie zmienia kodu silnika/UI ani kontraktów.
Pełny CI bieżącej rewizji jest publikowany w [Checks PR#16](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/16/checks).
Stan: IMPLEMENTED / ODBIÓR UŻYTKOWNIKA OCZEKUJE; runda5 osób i pełny WCAG
nadal NOT_RUN. Punkt wznowienia: odbiór tego interfejsu i zgłoszone uwagi,
bez rozpoczynania następnego etapu lub nowych modułów.


### PRODUCT UI 1.0 — korekta kontekstu po undo / finalny odbiór

Commit materiałów: **a8d3ace593edb22d402f87fb7df61f533fd3fd03**.
Pełne CI tego commitu i poprzedniego1eda00c: SUCCESS
([run47883984949](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/47883984949),
[run47883140686](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/47883140686)).

Oględziny filmu wykryły nieaktualny panel po cofnięciu utworzenia zaznaczonej
półki. Poprawiono klucz kontekstu i rozwiązywanie istniejącego zaznaczenia;
undo wraca do kafelków korpusu bez błędu nieistniejącego elementu.
Test filmu sprawdza teraz te przejścia. Geometria i publiczny kontrakt bez zmian.
Po poprawce: lint/typecheck/schema/build PASS;10 pozostałych scenariuszy UI PASS,
recorder początkowo FAIL tylko z powodu niejednoznacznego selektora Interior
(kafelek i zakładka), po zawężeniu do zakładki **1/1 PASS,36,5 s,CLI_EXIT=0**.
Pełna regresja jest uruchamiana ponownie w CI po push tej poprawki.

Odświeżono film i zrzut modułu. Film **26,76 s,1280×720**, odczyt/seek Chromium
readyState4 PASS; oględziny klatki PASS. Końcowy pomiar Node: engine
**10,591/17,549 ms**, cutlist **14,553/21,444 ms** (mediana/p95,1000płyt);
początkowy JS **165,10 KiB gzip**, limit500 PASS. Sprzęt jak wyżej.
Kolejny krok: odbiór PR#16 przez użytkownika; runda5 osób/fizyczne urządzenia/
pełny WCAG nadal NOT_RUN. Bez scalenia i rozpoczęcia następnego etapu.


Końcowy kod: **99cb9b98a2631371f1092e1233d08ac0dea36c67**, push i synchronizacja
z origin0/0 potwierdzone. Pełne GitHub Actions **SUCCESS**:
[run47886292215](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/47886292215).
**458/458 unit,82/82 E2E (3,4 min)**; osobny test:geometry103/103 PASS
(to podzbiór testów, nie dodatkowe103 do sumy458). Lint/typecheck/schema/build,
benchmark65, referencyjne/syntetyczne testy AI, measure i measure:hardware PASS.
Reference70:60 PASS/10 NOT_RUN; extended69 PASS,0 FAIL — nadal nie pomiar modelu AI.
Budżet początkowego JS165,10 KiB gzip potwierdzony również w CI.
Ostatni commit dokumentacyjny zapisuje ten wynik bez zmian zachowania.
PR#16 pozostaje do odbioru; nie scalono ani nie wdrożono aplikacji.


## Hardware Authoring System P0 — 2026-12-08

Baza: PR#16 ce87edc + dokumentacja PR#17 8219ffd; gałąź
`feat/hardware-authoring-p0`. Fetch potwierdził brak nowszego kodu na bazie;
nie nadpisywano pracy i nie scalano gałęzi. Szczegóły kontraktu, źródeł,
ograniczeń, metryk i materiałów: [raport P0](hardware/authoring/IMPLEMENTATION_REPORT.md).

**Wdrożone:** ścisły JSON authoring v1, compiler do istniejącego Hardware Engine,
trzy szablony (dokładne SKU GTV ZM-FCHC090BEO@2 + dwie referencje syntetyczne),
paramRefs/AST/jednostki/proweniencja/unknown, limity, import runtime bez builda,
lokalna biblioteka z blokadą konfliktu wersji, generowany pojedynczy kontrakt GPT,
rozszerzenie istniejącego Hardware Lab PL/EN. Lekka geometria zawiasu z widocznymi
wkrętami i konceptualnymi członami korzysta ze wspólnego poseAssembly w Lab/Studio.
Montaż daje spójne BOM/UVN/rysunki rzeczywistych płyt; wizualne proxy nie tworzą
fikcyjnych danych procesu. Jawny hardwareProjectVersion1 przenosi definicje i
wersje w projekcie, zachowuje historię/resize/import w czystej przeglądarce.
Publiczne kontrakty v1/v2/v3 oraz stare katalogi/golden/archiwa bez zmiany semantyki.

**Kontrole lokalne:** lint/typecheck/schema/build PASS, **490/490 unit**,22pliki,
**86/86 E2E**,15,9min,CLI_EXIT=0; poprzednie458unit/82E2E zachowane. Benchmark65:
55PASS/10oczekiwanychunsupported,0błędów; to referencje, nie rzeczywisty AI.
Measure/measure:hardware/authoring CPU PASS; początkowy JS181,22KiB gzip<500.
W CI zachowano pełną dotychczasową regresję i dodano kontrolę generowanych
artefaktów authoring/pomiar CPU. Wynik zdalnego uruchomienia będzie zapisany osobno.
PNG przed/po, rysunki, prowadnica, uchwyt, PL/EN i Studio oraz film17,6s1280×720
są w docs/screenshots/hardware-authoring; odczyt/seek filmu i oględziny PASS.

**Decyzje i braki:** brak produkcyjnego solvera OEM bez osi, nieznane wkręty i
parametry procesu pozostają unknown/proxy. Syntetyczne przykłady nie są produktami
GTV. Prowadnica pozostaje w Lab, przypisanie do nieistniejącego Drawer blokowane.
Nie zmieniono PRODUCT UI i nie dodano zależności. Nie deklarujemy produkcji/CNC,
pełnej kontroli kolizji ani60FPS. Oryginały PDF/STEP/OBJ nie są publikowane.
Niezależna próba użytkownik+zwykłyChatGPT+nowyPDF **NOT_RUN** — pakiet/protokół
jest gotowy, lecz fixture nie zamyka tej bramki odbioru.

**Kolejny krok:** odbiór PR P0 i zewnętrzna próba zgodnie z kontraktem. Nie zaczynać
kolejnych modułów bez akceptacji. Implementacja: **825ff4de72ad45563f989387628061a83b2f7a08**,
push i zgodność origin0/0 potwierdzone. [PR#18](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/18)
otwarty, base `docs/hardware-authoring-system`, bez merge/deploy.
Pełne [CI47993968013](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/47993968013)
**SUCCESS**:490unit/86E2E (5,7min),103geometry jako podzbiór,
lint/typecheck/schema drift/build/benchmark65/measure PASS. AI smoke8PASS,
reference60PASS/10NOT_RUN, extended69PASS/1SKIP/0FAIL; referencje nie są pomiarem AI.
Budżet JS181,24KiB gzip potwierdzony na Linux CI. Końcowy commit dokumentacyjny
zapisuje ten wynik i punkt wznowienia, bez zmian zachowania.


## Korekta głębokości płyt otaczających front — 2026-12-08

Zgłoszenie użytkownika: półki/przegrody mogą pozostawać cofnięte we wnętrzu,
ale te stanowiące obramowanie dodanego frontu mają dochodzić do tej samej
płaszczyzny co korpus. Baza po fetch: `925abf0` na feat/hardware-authoring-p0
(zachowano nowsze workflow Pages), osobna gałąź `fix/front-support-depth`.

Przyczyna: obecność choć jednego wpustu cofała globalnie każdy moduł o grubość
frontu. `resolveCabinetLayout` wyznacza teraz efektywne `depth` każdej płyty.
Styki z rzeczywistym obrysem frontu wydłużają obramowanie; przecięcie XY z
frontem wpuszczanym ma pierwszeństwo i zachowuje cofnięcie za jego tyłem.
Pozostałe moduły utrzymują dawny wymiar. Bez przesuwania płyt w XY/dodawania płyt,
nowych okuć lub danych produkcyjnych. To korekta layout3, nie nowy format pliku.
ID, v1/v2, layout1/2 i złote fixture bez zmian. Part zasila jednocześnie
renderer, formatki, połączenia i Drawing DTO; brak poprawki tylko w meshu.

Specyfikacja i przykład: [STUDIO_CUSTOM_FRONTS](STUDIO_CUSTOM_FRONTS.md)
i [cabinet-front-support.v3.json](../examples/cabinet-front-support.v3.json).
Przykład zweryfikowany walidatorem/silnikiem: przegrodaZ532, półka za wpustemZ514,
front wpuszczanyZ514–532, nakładanyZ532–550 mm.

Kontrole: lint/typecheck/schema/build PASS; **495/495 unit**,22pliki,49,08s.
Cztery nowe regresje przed poprawką FAIL, po poprawce PASS; łącznie dodano5 testów
obejmujących pion/poziom, front na kilka pól, własny rozmiar, undo/import,
zmianę grubości/głębokości, cutlist, Drawing DTO i rzeczywiste bounds Three.
Regresja przeglądarkowa custom-fronts/section-doors/interior-mounts:19PASS/1FAIL
(5,5min); nowy scenariusz błędnie przełączał warstwę po wyborze pola, wracając
do całego korpusu. Aplikacja poprawnie odrzuciła nachodzący front. Po korekcie
kolejności wyboru i oczekiwaniu na zapis, nowy scenariusz **1/1PASS,28,7s,CLI_EXIT=0**.
Nie przedstawiamy pierwszego przebiegu jako20/20. Powtórzone lint/typecheck PASS.
Opis reguły w głównym UI uaktualniono w PL/EN; oględziny zrzutu wykryły dawny
nieaktualny opis globalnego cofnięcia. Zrzut rzeczywistej aplikacji:
docs/screenshots/custom-fronts/front-support-depth.png. Po zmianie opisu PL/EN
powtórzony build i nowy scenariusz1/1PASS,28,8s,CLI_EXIT=0; zrzut odświeżono.
Pełna regresja jest uruchamiana automatycznie w PR; wynik CI pozostaje dostępny
w kontrolach PR. Implementacja: **18101ce84cb1039d4ebc66a89e82c9caf156242c**; gałąź fix/front-support-depth.

Ograniczenie: pojedyncza prostokątna płyta przechodząca za wpustem musi pozostać
cofnięta na całym swoim obrysie, także jeżeli inny front dotyka jej innego odcinka.
Nie powstają schodkowe/wcinane płyty ani nowe podziały. Własny front wiszący w
środku światła nie tworzy automatycznie nieistniejącego obramowania.
Następny krok: odbiór poprawki przez użytkownika; bez automatycznego merge/deploy.


## 2026-12-08 — FRONT COMPLETE, rdzeń P0/P1 (PARTIAL)

Baza: PR#20, `a53f73f78d52ad1233700d87c2f2e56fc5a8663a`; zawiera #19 i #18.
Gałąź `feat/front-complete`, bez powrotu do main. Ponowny fetch potwierdził
niezmienioną bazę PR#20. Hash implementacji zostanie dopisany po commicie.
Raport i macierz: [FRONT_COMPLETE_IMPLEMENTATION.md](FRONT_COMPLETE_IMPLEMENTATION.md).

Wdrożono jawny FrontAssembly3, dwie formatki HF-type ze wspólnym driverem,
hierarchię i wspólny poseAssembly dla Three/kolizji; niezależne otwarcia,
HS/HL jako różne trajektorie koncepcyjne, front stały bez ruchu. Grubości,
indywidualne szczeliny/podziały/materiały/słoje/okleiny, masa jawna, uchwyt X/Y,
kontrolowane wystawanie i jawne cofnięcie modułu layout3. Zachowano #19.

Hardware Authoring2/front.system@1: walidowany JSON, wspólny evaluator i silnik,
źródła/unknown, zakresy, BOM, kotwice UVN, graf i technologia. Import w panelu
frontu oraz istniejącym Lab; dokładne definicje w przenośnym zapisie projektu,
konflikty wersji, rollback, undo/redo. Auto/manual/generic/none z uzasadnieniem;
niezgodny manual pozostaje zapisany. GTV090/080/070 dokładne NF/K bez interpolacji,
A wpustu przeliczone między punktami odniesienia; częściowe referencje HK/HF top
oraz GTV DESIGN. Nie dodano backendu, zależności ani nowych laboratoriów.
Instrukcje AI generowane z kodu, w tym krótki Quick Start i pakiet tworzenia okuć.

Zweryfikowano523/523 Vitest (24 pliki), lint i typecheck. Pełne90 E2E i pomiary
trwają; końcowe wyniki, media i hash dopisze następny wpis. Historyczne schematy,
prompty v1/v2, złote fixture i archiwa benchmarków nie zostały zmienione.

Blokady: nowe klapy nie mają pełnej kinematyki OEM/zakwalifikowanych mocowań;
HF top brakuje kompletnej pętli, osi, konfiguracji ramion i nośności; HS/HL,
165°, stałe i push nie mają kompletnych referencji produkcyjnych. Push jest
intencją i kontrolą zgodności, nie gotowym fizycznym zestawem. Braki NF7,5/NF−3
nie zmieniają wymiarów mebla. Rzeczywisty ChatGPT3 próby oraz test laika NOT_RUN,
z protokołem w raporcie. Nie oznaczono FRONT COMPLETE ani P0/P1 jako DONE.
Następny krok: domknąć bieżące kontrole/PR, potem uzupełniać konkretne dane i
bramki z listy raportu. Bez automatycznego scalenia, wdrożenia i szuflad.


## 2026-12-08 — FRONT COMPLETE: zapis implementacji i odbiór przekroju

Kod: `547a2f8bc3a783a1d374911e470f89c80c5d82e1` oraz
`40ab527bf0efcbe1ca10901e8c93e0657acd4004` (wybór rzeczywistej płyty zakotwiczenia
importowanego okucia w Three). [PR#22](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/22),
baza docs/front-completion-plan. Stan całego FRONT COMPLETE nadal **PARTIAL**.

Rzeczywiste kontrole:525/525 Vitest;90/90 E2E i ponowne3/3 nowego przepływu;
lint/typecheck/schema/build PASS. Benchmark65 reference:55 pass +10 oczekiwanych
unsupported,bez błędów; nie pomiar AI. Pakiet188,42KiB gzip przy limicie500.
Silnik1000 płyt p95 15,674ms,formatki9,396ms,pointer→bounds26,1ms.
SwiftShader orbit1000 płyt6,81FPS; sprzętowe GPU NOT_RUN.
CI kodu547a2f8 [SUCCESS](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/48179037428).
Bieżące statusy kolejnych commitów w PR; hash i wynik runu nie są mieszane.

Pełna [macierz, źródła, ograniczenia i punkt wznowienia](FRONT_COMPLETE_IMPLEMENTATION.md),
[zrzuty i dwa filmy](screenshots/front-complete/README.md), generowane instrukcje
[frontów](FRONT_QUICK_START.md) i [okuć](hardware/authoring/FRONT_SYSTEM_AI_CONTRACT.md)
są zapisane w repo. Wersje v1/v2 i stare golden/archiwa pozostają bez zmian.

Rzeczywisty ChatGPT NOT_RUN: brak CLI browser-act, inicjalizacja wbudowanej
przeglądarki zakończona błędem kernel assets/os error3. Brak sesji zewnętrznego
modelu; nie odczytywano profilu/sekretów ani nie kupowano API. Test laika NOT_RUN.
Wznowić od danych/mocowań/osi konkretnych HF/HK/dolnych oraz referencji P1
HS/HL/165°/push/stałych/uchwytu1-punktowego, zgodnie z listą w raporcie.
Nie zastępować braków ruchem koncepcyjnym. Nie rozpoczynać szuflad bez akceptacji
FRONT COMPLETE przez użytkownika. Nie scalać ani wdrażać automatycznie.
## 2026-12-14 — TIP-ON GTV HORIZON i Blum (PARTIAL)

Commit `f7ab18eec1bec9b7267992b9d4d72585901cf19b`. Dodano wewnętrzne, niepubliczne
selektory Blum door TIP-ON, AVENTOS HK top TIP-ON oraz HK-XS TIP-ON. Dobór
uwzględnia udokumentowane warianty, zakresy LF, krótką/długą jednostkę, rodzaj
sprężyny i płytkę magnetyczną. Nie generuje osi wierceń, których źródła nie
ustalają względem konkretnej płyty/frontu.

Dodano też selector GTV HORIZON P2O na podstawie wysokości, efektywnej masy
frontu z podwójną masą uchwytu, współczynnika F, grubości i koloru. Wynik zawiera
SKU kompletu, dwie strony mechanizmu, zakres90–105°, zależności X/Y i liczbę
wkrętów zestawu; pozycje kotew pozostają unknown. Karty źródłowe zaktualizowano.
Bilans 46 kart: **4 PASS / 35 PARTIAL / 7 MISSING**; żadna z tych pozycji nie
awansuje do PASS ani production-ready. Źródła: oficjalny katalog Blum 2027/28,
katalog/instrukcja GTV HORIZON 22 i oficjalne karty produktów.

Testy celowane `selected-tip-on` + regresja `drawer-preparation`: **22/22 PASS**;
TypeScript build i ESLint zmienionych plików PASS. Pełna regresja pozostaje w CI.
Następny krok: kontynuować pojedyncze SKU z pozostałych 7 brakujących i 35
częściowych kart, bez domyślania brakujących danych i bez publicznego E2.
## 2026-12-14 — GTV HORIZON SC (PARTIAL)

Commit `18c0ade1053f16221b8b137b2b278afba652da27`. Dodano selector wariantów
SC `PD-H-{LIGHT|MEDIUM|STRONG|STRONG-PLUS}-{10|80}` korzystający ze wspólnej
reguły doboru HORIZON: F = H × (masa frontu + 2 × masa uchwytu), wymiary frontu,
zakresy masy i grubość. Wynik zawiera zależności X/Y oraz udokumentowane 6+8
wkrętów zestawu; bez dopisywania nieznanych SKU i kotew. Bilans 46 kart:
**4 PASS / 36 PARTIAL / 6 MISSING**. SC pozostaje PARTIAL bez lokalizacji osi
względem płyt i operacji technologicznych.

Testy `selected-tip-on`:5/5 PASS; razem z przygotowaniem Drawer:23/23 PASS;
TypeScript i ESLint zmienionych plików PASS. Źródła: oficjalna karta produktu
GTV i aktualna instrukcja SC. Następny krok: kolejna karta z pozostałych pozycji,
bez awansowania niezweryfikowanych danych.
## 2026-12-14 — GTV push-to-open drzwi (PARTIAL)

Commit `4cce1ec3d72f965c6b3a9355ef4203d34f257c94`. Dodano wybór dokładnych
odbojników `AM-PL-DL-MAG`, `AM-PLA-DLU-0`, `AM-OWM-KR-GM-30` oraz
`AM-OWM-DL-GM-30A`. Walidowane są typ montażu, końcówka, rodzaj działania
zawiasu i minimalna szczelina2,5/3,5/4,5 mm. Potwierdzone średnica tłoka Ø10
oraz dwa wkręty do korpusu tylko dla wariantu z kartą podającą ich liczbę;
pozostałe ilości i SKU pozostają unknown. Bilans: **4 PASS / 37 PARTIAL /
5 MISSING**. Brak kotew i punktu styku uniemożliwia technologię produkcyjną.

Testy `selected-tip-on`:6/6 PASS; TypeScript build i ESLint zmienionych plików
PASS. Źródła: bieżące strony produktów GTV. Następny krok: kolejny SKU z listy;
nie przenosić tej selekcji do publicznego edytora ani projektu.
## 2026-12-14 — Blum CLIP top BLUMOTION +45° II (PARTIAL)

Commit `720ab6e2322db72017ee125e21292baf50c4fbea`. Dodano wewnętrzny resolver
dokładnego SKU `79B3558`, odróżniający katalogową sytuację9/MD0 (`173H7100`)
od sytuacji24/MD18 (`175H7190.22`). Wynik zachowuje kąt konstrukcji45°, kąt
otwarcia110° i przypisane do rysunków wymiary, jawnie bez osi. Bilans: **4 PASS /
38 PARTIAL / 4 MISSING**. Korpus nie ma ukośnej płaszczyzny i datum tej szafki
narożnej, więc resolver planowania nie emituje mocowań, wierceń ani ruchu OEM.

Test `selected-tip-on`:7/7 PASS; TypeScript build i ESLint zmienionych plików
PASS. Pełny Vitest przed tym przyrostem:598/598; po zmianie wykonano test
celowany. Następny krok: dalej realizować pozycje możliwe do obsłużenia bez
nieistniejącej geometrii narożnej i nie zgadywać kotew.
## 2026-12-14 — Pełna regresja selektorów na bieżącym stanie PR #26

Po commicie `0b899d20afc67118ae89cc74acff6df68409e4fe` pełny Vitest: **599/599
PASS (26 plików)**, TypeScript build PASS, ESLint zmienionych plików PASS,
Vite build PASS (272 moduły). Zmiana ostatniego commita usuwała nieużywane
wymiary wejściowe z resolvera +45°; nie dodano pól publicznych.

GitHub Actions dla wcześniejszego head `f04526d` zakończył się SUCCESS (run
104); nie jest to wynik bieżącego SHA. Automatyczny CI dla najnowszego head
trzeba jeszcze zweryfikować. Worktree pozostaje na PR#26, bez merge/deploy.

## 2026-12-14 — GTV HORIZON SC: źródłowe wymiary wkrętów

Uzupełniono wewnętrzny selector SC o dane zestawu z instrukcji producenta: 6 wkrętów do korpusu Ø4×38 mm oraz 8 wkrętów do frontu Ø3,5×16 mm. SKU pozostaje unknown; nie przypisano ich do płyty, bo osie X/Y nie są jeszcze zmapowane na lokalne płaszczyzny Cabinet, a długość Ø4×38 wymaga kontroli grubości i kierunku rzeczywistego podłoża. Karta SC została poprawiona po bezpośrednim odczycie instrukcji s.1–4. HORIZON SC pozostaje PARTIAL; bilans bez zmian: 4 PASS / 38 PARTIAL / 4 MISSING.

Test celowany selected-tip-on: 7/7 PASS; TypeScript build i ESLint zmienionych plików PASS. Nie wygenerowano otworów, śrub ani danych publicznego projektu.

## 2026-12-14 — AVENTOS: dynamic mounting plan in shared resolver

Poprawiono kwalifikację w front-hardware: brak authored operation nie jest już traktowany jako brak mocowania, gdy wersjonowany plan AVENTOS dostarczył operacje montażowe. Dodano regresję dla historycznej wersji HK oraz dla mapowania pozycji w aktualnym planie. To usuwa fałszywy brak diagnostyczny, ale nie zmienia statusu katalogowego: nie potwierdza wkrętów, wszystkich punktów mocowania ani kinematyki OEM. Bilans 46 kart bez zmian.

Testy celowane front-system: 58/58 PASS; TypeScript build, ESLint zmienionych plików i Vite build PASS. Przeglądarkowy AVENTOS: 1/1 PASS, w tym wybór w Studio, zapis/ponowne otwarcie i ruch HF. Następny krok: zamykać kolejne pozycje według źródeł i bez awansowania niezweryfikowanych parametrów.

## 2026-12-14 — praktyczne domknięcie AVENTOS HS i TANDEM 560F (PR #26)

Kontynuacja na docs/selected-hardware-dossiers od bazy 2b1365fdbebc208aa77b6e828c7f017a010cf2af. Zastosowano złagodzone kryteria właściciela, bez zmiany wspólnego Hardware Engine.

- AVENTOS HS top ma praktyczny PASS wyłącznie dla standardu 600×600×350 mm, płyt/frontu 18 mm i obciążenia przykładu: w Studio dobór SKU/ramienia, 16 punktów, znaczniki, BOM, rysunki, uproszczone bryły i poglądowy ruch up-and-over do 105° oraz zapis/odczyt. Ø4×35 dla mechanizmu jest jawnym założeniem warsztatowym przeniesionym z 22S2500 do 22S2501, opisanym w docs/hardware/HARDWARE_ASSUMPTIONS.md; nie jest parametrem potwierdzonym dla 22S2501. productionReady=false.
- Blum TANDEM 560F ma praktyczny PASS dla NL250–600: wspólny Drawer w głównym Studio, dobór SKU, stacje katalogu s.477 przypisane do stabilnych ID boków, znaczniki bez fikcyjnych pilotów, BOM Ø4×15 wariant A + 2×T51.1700.04, rysunki, widoczne uproszczone śruby/prowadnice, wysuw live i zapis/odczyt layout v4. Pionowe datum prowadnicy jest warsztatowe; producent i SKU wkrętu nie są przypisane, a productionReady=false. Szczegóły w karcie 560F i HARDWARE_ASSUMPTIONS.md.
- AVENTOS HK-XS ma praktyczny PASS dla standardu 600×300×350 mm/front18: oddzielne zawiasy 71B3550 i płytki175H3100 są na poziomej osi, z punktami 20/32, MATRIX3,5×16/17, BOM, rysunkami, prostymi 3D proxy oraz wspólnym ruchem105°. Stacje po szerokości są warsztatowym równym podziałem z odsunięciem100 mm; ruch pozostaje poglądowy.
- Checklista trwałego wznowienia: docs/hardware/selected/IMPLEMENTATION_CHECKLIST.md. Bilans po tych trzech praktycznych domknięciach: 10 PASS (trzy w zakresie ograniczonym), 32 PARTIAL, 4 MISSING; żaden PASS nie oznacza productionReady.

Weryfikacja Node 24.22.3: generator schematów PASS; TypeScript tsc -b PASS; pełny ESLint PASS; Vitest 603/603 PASS (27 plików); Vite build 275 modułów PASS. Chromium: Drawer Studio 1/1 PASS na bieżącym worktree; AVENTOS tests: 6/6 PASS dla suite oraz późniejszy celowany HS + HK-XS 2/2 PASS. Przeglądarkowe testy sprawdzają wybór w Studio, ruch oraz zapis/odczyt. Git diff --check PASS. GitHub CI nowego SHA: PENDING po push; nie traktować starszego wyniku jako bieżącego.

Ograniczenia: brak pomiaru fizycznego; HS potrzebuje potwierdzenia przeniesionego rozmiaru wkrętu; 560F ma warsztatowe pionowe bazowanie i brak przypisanego SKU wkrętu; HK-XS wymaga jeszcze montażu dodatkowego zawiasu. Pozostałe rodziny prowadnic i warianty wspólnego Drawer są kolejnym krokiem; nie dodawać selektorów odłączonych od głównego Studio.


## 2026-12-14 — praktyczna integracja GTV MODERN BOX A/B/C w PR #26

Commit `abceeca4591d43075f9ee4f514ec9cf313f0cadf` dodaje jawny `layoutVersion:5` / `drawer-assembly@2`; layout v4 pozostaje odczytywalny bez migracji przy imporcie, a edycja przez Drawer wykonuje jawne przejście. Wspólny resolver obsługuje MODERN BOX A/B/C, formuły formatek, min. głębokość i wysokość, SKU kompletów oraz marks na stabilnych bokach korpusu. Główny Studio udostępnia wybór konstrukcji, wysokości i NL, listę BOM, rysunki SVG, lekkie boki metalowe 3D i wspólny poglądowy wysuw. Formatki metalowych boków nie są dodawane do cutlist.

Założenia montażowe i ograniczenia: pierwszy datum 37 mm pochodzi z rysunku GTV; tylna pozycja NL−37 mm i pionowy środek są warsztatowe. Cztery MATRIX GP3516SBO Ø3,5×16 są pokazane jako wkręty i znaczniki; nie tworzą otworów pilotujących/CNC. Kryterium szerokości skrzynki względem NL ma niejednoznaczne datum i jest zgłaszane jawnie. Ruch i metalowe profile są schematyczne. `productionReady=false`. Szczegóły: `docs/hardware/HARDWARE_ASSUMPTIONS.md` i karty A/B/C. Checkpoint rodziny: 15 PASS / 27 PARTIAL / 4 MISSING; trzy PASS* są ograniczone do jawnie opisanego zakresu, nie oznaczają gotowości CNC.

Node `v24.22.3`: generator schematów PASS; TypeScript PASS; ESLint zmienionych plików PASS; pełny Vitest **606/606 PASS (27 plików)**; Vite build PASS. Chromium: MODERN BOX w głównym Studio **1/1 PASS**, dotychczasowy drewniany Drawer/Blum **1/1 PASS** — ruch, SVG, project save/reload; niezależne uruchomienia uniknęły konkurencyjnego timeoutu w jednej równoległej próbie. `git diff --check` PASS. CI GitHub dla tego SHA oczekuje push.

Następny krok: GTV AXIS PRO A–D w tym samym Drawer; korzystać z istniejącego `resolveAxisProPanels`, podłączyć wymiarowane formatki, oznaczenia, BOM i uproszczone człony. Nie rozpoczynać osobnego generatora.


## 2026-12-14 — GTV AXIS PRO A–D we wspólnym Drawer (historyczny zapis bd2ebf9, zastąpiony aktualizacją z 19 grudnia)

W worktree PR #26 ukończono praktyczną integrację GTV AXIS PRO A–D z layout v5 oraz istniejącym generatorem Drawer. Resolver używa `resolveAxisProPanels`, tworzy płytę dna i tyłu według danych GTV oraz wspólne formatki frontu; Studio udostępnia wybór wariantu/długości, BOM zestawu i warsztatowych wkrętów MATRIX, rysunki z punktami na stabilnych bokach i frontach, uproszczone profile/bryły i poglądowy wysuw. Zachowana jest wsteczna obsługa layout v4; zapis v5 jest jawny.

Założenia i ograniczenia: boczne stacje korpusu 37/NL−37 oraz pozioma pozycja frontu 15,5 mm są warsztatowe; pionowe układy zaczepów Ø2×12 pochodzą z karty GTV. Znaczniki nie są operacjami CNC. Profile i wysuw są schematyczne, brak gwarancji rzeczywistego skoku OEM, `productionReady=false`. Braki opisano w `docs/hardware/HARDWARE_ASSUMPTIONS.md` i kartach AXIS PRO A–D. Checklista: 19 PASS / 23 PARTIAL / 4 MISSING.

Node 24.22.3: schema PASS, TypeScript PASS, ESLint PASS, Vitest **607/607 PASS (27 plików)**, Vite build PASS, Chromium Drawer Studio **3/3 PASS** (drewniany/Blum, MODERN BOX A, AXIS PRO A–D), `git diff --check` PASS. CI GitHub dla nowego SHA nie został potwierdzony i pozostaje PENDING.

Następny krok: integracja rodziny Blum LEGRABOX N–F przez wspólny Drawer; następnie TANDEMBOX N–D.
