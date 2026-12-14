# Audyt wdrożenia 46 kart — 2026-12-13

Zakres: dokładne SKU i warianty z [source-index](cards/source-index.json) w głównym edytorze, a nie samo występowanie podobnej rodziny w katalogu albo Hardware Lab. `PASS` może obejmować jawnie ograniczony praktyczny zakres właściciela; nie oznacza certyfikacji OEM ani gotowości produkcyjnej. `PARTIAL` oznacza przekrój z blokującym brakiem dla deklarowanego użycia; `MISSING` oznacza brak dokładnego produktu lub kompletnej ścieżki dodawania. Trzy warianty Blum MATRIX oraz GTV SILENTO PRO 155 mają praktyczny PASS wyłącznie w opisanych konfiguracjach. Pozostałe historyczne OEM braki nie są im przypisywane jako blokery tego zakresu. `productionReady` pozostaje false.

| Karta | Runtime | Dobór / montaż / ruch | Najbliższa blokada |
| --- | --- | --- | --- |
| gtv-prestige-09 | MISSING | Brak runtime H04 | Dla tego SKU brak czterech punktów prowadnika i tabeli NF/K; nie zamieniać na FCHC |
| gtv-prestige-08 | MISSING | Brak runtime H04 | Jak wyżej; dodatkowo weryfikacja dwóch stron wspólnej przegrody |
| gtv-prestige-07 | MISSING | Brak runtime H04 | Jak wyżej; wpust wymaga osobnego odsunięcia prowadnika |
| gtv-silento-155 | PASS — praktyczny zakres `@1` | Ręczny wybór; 18 mm, nakładany NF15/K5, H0; PZ-HCSL3D-H0-BE0, A37/32; MATRIX BOM, puszki i operacje płyty, rysunki, 0–155° i powrót, lewa/prawa | Ruch pośredni poglądowy; fizyczny fit wkrętów do prowadnika i dobór liczby do masy niekwalifikowane |
| gtv-hckt-45 | MISSING | Brak runtime dokładnego SKU | Brak obsługiwanej płaszczyzny montażu korpusu 45° i mapy kotew do takiej podpory |
| blum-71b3550 | PASS — praktyczny zakres `@3` | Ręczny wybór w głównym Studio; 18 mm, nakładany 15 mm, K4/TB4/NF15 przy luce 3 mm; prowadnik 175H7100, pozycje i operacje na płycie, BOM MATRIX, rysunki, animacja 0–110°, zapis/odczyt | Dalszy dobór ilości do masy frontu; ruch poglądowy, brak certyfikacji OEM/productionReady |
| blum-71b3650 | PASS — praktyczny zakres `@3` | Ręczny wybór; 18 mm, półnakładany 7,5 mm, K6 przy luce 3 mm; prowadnik 175H7100, test obu stron przegrody A/B, BOM MATRIX, rysunki, animacja 0–110° | Naprzeciwległe wkręty mogą wywołać ostrzeżenie potencjalnej kolizji; nie usuwać ostrzeżenia ani nie przesuwać kotew |
| blum-71b3750 | PASS — praktyczny zakres `@3` | Ręczny wybór wpustu; 18 mm, szczelina 3 mm; 173L6100, puszka Ø35×13, punkty i operacje na płycie, BOM MATRIX, rysunki, animacja 0–110°, zapis/odczyt | Ruch poglądowy; liczba zawiasów dla masy frontu pozostaje doborem poza tym odbiorem |
| blum-71b7550 | PARTIAL | Ręczny podgląd do 155° | Obowiązkowy trzeci wkręt ma minimum długości, ale brak jego osi; tabela pasowania dla FD18 nie jest potwierdzona |
| blum-79b3558 | MISSING | Brak runtime dokładnego SKU | Dobór sytuacji 9 (MD0) lub 24 (MD18) do rzeczywistej konstrukcji i mapy kotew na podporze narożnej |
| gtv-horizon-sc | MISSING | Brak runtime dokładnego zestawu | Brak dokładnych kotew i geometrii pozycji końcowej |
| blum-hk-top | PARTIAL — praktyczny przekrój implementowany | Wspólny resolver liczy power factor z frontu i uchwytu, wybiera wariant lift SKU, aktualizuje BOM po zmianie masy oraz przelicza 16 punktów operacyjnych na wymiarowanych bokach/frontach; test obejmuje zmianę szerokości/wysokości i dobór 22K2510 → 22K2310 | Główny edytor niezweryfikowany przeglądarkowo w tej iteracji; pozycje wkrętów są znacznikami bez obowiązkowego pilota; pozycja otwarta pozostaje poglądowa, `productionReady=false` |
| blum-hk-xs | PARTIAL | Authoring @4: dobór 20K1101/1301/1501 według dwustronnego LF, BOM 2×20K5101 + 2×20K4101 oraz zalecane 71B3550/175H3100 w liczbie zależnej od KB/LF; wybór dostępny w Studio | Zwymiarowane współrzędne mocowań na płytach, operacje zawiasu i pozycja końcowa; FASTENING_QUALIFICATION_REQUIRED pozostaje |
| blum-hf-top | PARTIAL | Dwie płyty, kotwy boku @4, dobór SKU mechanizmu/ramion oraz liczby zawiasów i płyt w BOM; SKU katalogowych zestawów raportowane jako ilość zamówieniowa 1 | Sprzężony ruch OEM, pełna kwalifikacja zawiasów i operacji frontów |
| blum-hs-top | PARTIAL | Podgląd, dobór SKU mechanizmu/ramion i kotwy boku @4; zestawy Blum liczone jako jednostka zamówieniowa | Pozycje skrajne i pełne wymagania montażowe |
| blum-hl-top | PARTIAL | Podgląd, dobór SKU mechanizmu/ramion i kotwy boku @4; zestawy Blum liczone jako jednostka zamówieniowa | Dokładne uniesienie oraz montaż stabilizatora |
| gtv-modern-box-a | PARTIAL | Wspólny wewnętrzny moduł Drawer wylicza dno LW−86 × NL−24 i tył LW−97 × 84 dla płyty16; odrębny wzór klasycznej serii | Mocowania, min. otwór, pełny BOM/ruch oraz publiczne UI i zapis |
| gtv-modern-box-b | PARTIAL | Jak A, wysokość tyłu135; długość zestawu od NL300 | Mocowania, min. otwór, pełny BOM/ruch oraz publiczne UI i zapis |
| gtv-modern-box-c | PARTIAL | Jak A, wysokość tyłu199 | Mocowania, min. otwór, pełny BOM/ruch oraz publiczne UI i zapis |
| gtv-axis-pro-a | PARTIAL | Wspólny wewnętrzny moduł Drawer wylicza dno LW−75 × NL−24 i tył LW−87 ×84/68 dla montażu behind/on-bottom; NL+10, min. otwór115 | Mocowania, pełny BOM/ruch oraz publiczne UI i zapis |
| gtv-axis-pro-b | PARTIAL | Jak A, wysokość boku120, tyłu116/100 i min. otwór147 | Mocowania, pełny BOM/ruch oraz publiczne UI i zapis |
| gtv-axis-pro-c | PARTIAL | Jak A, wysokość boku168, tyłu167/151 i min. otwór198 | Mocowania, pełny BOM/ruch oraz publiczne UI i zapis |
| gtv-axis-pro-d | PARTIAL | Jak A, wysokość boku200, tyłu199/183 i min. otwór230 | Mocowania, pełny BOM/ruch oraz publiczne UI i zapis |
| gtv-modern-slide-pro | PARTIAL | Wspólny wewnętrzny Drawer przyjmuje konfiguracje PB-3D0SHX18 L300–550; SKW=LW−49, SKL=NL−10, korpus NL+10 i boki16–19 przeliczają szerokość/skrzynkę | Bez publicznego edytora/zapisu, wierceń okuć i pozycji ruchu; obciążenie i regulacja źródłowo sprzeczne |
| blum-legrabox-n | PARTIAL | Wspólny wewnętrzny moduł Drawer liczy panele 16 mm: dno LW−38 × NL−10, tył LW−38 ×39; głębokość minimalna NL+3 | Dokładny dobór prowadnicy/konfiguracji, montaż, BOM i publiczna integracja |
| blum-legrabox-m | PARTIAL | Jak N, wysokość tyłu63 | Dokładny dobór prowadnicy/konfiguracji, montaż, BOM i publiczna integracja |
| blum-legrabox-k | PARTIAL | Jak N, wysokość tyłu101 | Dokładny dobór prowadnicy/konfiguracji, montaż, BOM i publiczna integracja |
| blum-legrabox-c | PARTIAL | Jak N, wysokość tyłu148 | Dokładny dobór prowadnicy/konfiguracji, montaż, BOM i publiczna integracja |
| blum-legrabox-f | PARTIAL | Jak N, wysokość tyłu212 | Dokładny dobór prowadnicy/konfiguracji, montaż, BOM i publiczna integracja |
| blum-tandembox-n | PARTIAL | Wspólny wewnętrzny moduł Drawer liczy panele16 mm: dno LW−75 × NL−24, tył LW−87 ×69; głębokość minimalna NL+3 | Dokładny dobór prowadnicy/konfiguracji, montaż, BOM i publiczna integracja |
| blum-tandembox-m | PARTIAL | Jak N, wysokość tyłu84 | Dokładny dobór prowadnicy/konfiguracji, montaż, BOM i publiczna integracja |
| blum-tandembox-k | PARTIAL | Jak N, wysokość tyłu116 | Dokładny dobór prowadnicy/konfiguracji, montaż, BOM i publiczna integracja |
| blum-tandembox-c | PARTIAL | Jak N, wysokość tyłu167 | Dokładny dobór prowadnicy/konfiguracji, montaż, BOM i publiczna integracja |
| blum-tandembox-d | PARTIAL | Jak N, wysokość tyłu199 | Dokładny dobór prowadnicy/konfiguracji, montaż, BOM i publiczna integracja |
| blum-tandem-560f | PARTIAL | Katalog łączony @2.1.0 ma SKU 560F2500B–600B, limit ścianek17–19, SKW=LW−49, SKL=NL−10, D≥NL+3; wspólny wewnętrzny Drawer przelicza nominalną skrzynkę | Mocowanie A/B wybierane osobno; współrzędne otworów, śruby faktycznie wybrane, operacje skrzynki i skok niekwalifikowane; brak publicznego UI/zapisu |
| gtv-soft-move | MISSING | Jak wyżej | Jak wyżej |
| gtv-axis-p2o | PARTIAL | Wspólny resolver wybiera zestawy `PB-AXISPRO-P2O-KPL{NL}{A-D}{finish}` (NL250–600/50, A×4, B×18), FS3,5; opcjonalny zestaw synchronizatora tnie do `LW−127` z pręta1200 mm | Wiercenia/mocowania, zgodność wysokości otworu i pełna geometria ruchu oraz publiczny UI/zapis |
| gtv-modern-box-p2o | MISSING | Jak wyżej | Jak wyżej |
| gtv-push-door | MISSING | Brak zatwierdzonego dokładnego SKU | Identyfikacja produktu i zestawu |
| gtv-horizon-p2o | MISSING | Brak dokładnego zestawu | Wariant napędu i montaż |
| blum-tip-on-door | MISSING | Brak dokładnego zestawu w edytorze | Wariant, szczelina i mocowanie |
| blum-tip-on-tandembox | PARTIAL | Wspólny wewnętrzny resolver wybiera zestawy T60B3030/3130/3330/3530/3560 i zgodne profile 578/576 według NL oraz masy; liczy FS2,5 i wariant synchronizacji 238–286 / ≥287 mm | Brak publicznego Drawer, pozycji montażowych, wierceń, ruchu i kwalifikacji wszystkich wymiarów zabudowy |
| blum-tip-on-legrabox | PARTIAL | Wewnętrzny dobór LEGRABOX TIP-ON: pary profili 750/753.1T wg NL/nośności, szczelina FS3,5 oraz opcjonalny zestaw synchronizacji T57.7400.01 i cięty ZST.1160W (LW−229) | Pozycje mocowań, pełny BOM technologiczny/ruch oraz publiczna integracja |
| blum-tandem-tip-on | PARTIAL | Wspólny resolver wybiera parę 560F{NL}0T (30 kg), 2×T51.1700.04, głębokość NL+3 i FS3,5; opcjonalnie liczy T57.1140S do LW−39 (maks. LW1179) oraz 2×295.1000 | Pozycje mocowania i wiercenia prowadnic/sprzęgieł, ruch i publiczny UI/zapis nadal niekwalifikowane |
| blum-hk-tip-on | MISSING | Brak dokładnego zestawu | Wariant siłownika i TIP-ON |
| blum-hk-xs-tip-on | MISSING | Brak dokładnego zestawu | Wariant siłownika i TIP-ON |

Bilans po zastosowaniu praktycznego standardu właściciela i częściowej integracji: **4 PASS (praktyczny zakres), 29 PARTIAL, 13 MISSING (46 kart)**. Wcześniejsze FCHC090/080/070 i pozostałe katalogi nie zastępują odrębnych SKU z listy. PRESTIGE H04, HCKT45, 71B7550, 79B3558 i HORIZON SC nadal wymagają kolejnych przekrojów. Wspólny wewnętrzny Drawer wylicza panele klasycznego GTV MODERN BOX, AXIS PRO, Blum LEGRABOX i TANDEMBOX, a dla drewnianych prowadnic MODERN SLIDE PRO i Blum TANDEM 560F także wymiary skrzynki. Dla LEGRABOX jest też wewnętrzny wybór prowadnicy TIP-ON; wewnętrzne dobory TIP-ON obejmują już LEGRABOX, TANDEMBOX, TANDEM 560F i GTV AXIS PRO. Brak publicznego zapisu/UI, części wierceń, ruchu oraz pełnej kwalifikacji montażu pozostaje jawny; produkcyjna gotowość pozostaje false.

## Wspólny standard wkrętów MATRIX — 2026-12-13
Dodano wersjonowaną bibliotekę `src/hardware/screws/matrix.ts`: GP3516SBO@1 (Ø3,5×16) jako projektowy domyślny wkręt puszki oraz GP3517SBO@1 (Ø3,5×17) jako projektowy domyślny wkręt prowadnika. Wdrożono nowe, zgodnościowe wersje Blum 71B3550/3650/3750 `@3` oraz GTV FCHC090/080/070 `@4`; wcześniejsze wersje pozostają niezmienione. Oba produkty mają BOM-y oraz bryły nominalnych trzpieni przy rzeczywistych punktach i kierunkach operacji. Pozycja, oś i wymiar nominalny są dane; łeb, konwencja długości, stos, głębokość osadzenia i dokładna kompatybilność w konkretnym otworze pozostają nieznane. Dlatego exact penetration nadal jest unknown/null, kolizje trzpieni mają confidence `partial` i mogą zwracać wyłącznie potencjalny konflikt. Nie tworzono otworów pilotujących. Pełny zakres i źródła: [MATRIX_SCREW_STANDARD](../MATRIX_SCREW_STANDARD.md).

Wersja @4 poprawia cztery pozycje mocowania boku HK/HF/HS/HL według [odczytu rysunków Blum PL 2027/28](local-drawing-audit.md), zachowując pozycje wcześniejszych definicji @3 w istniejących zapisach. Nie potwierdza to głębokości pilotów, stosu wkrętów ani trajektorii OEM. Nowe 71B3550/3650 korzystają z [tabeli 110° Blum](https://publications.blum.com/2026/catalogue/en/71/) i [prowadnika 173H7100](https://publications.blum.com/2026/catalogue/en/146/); piloty są unknown.

Lokalnie poza repo wycięto 19 PDF GTV z dostępnego katalogu (offset drukowana/fizyczna +2). Skrypt pobrał 24/27 unikalnych adresów instrukcji do prywatnego katalogu; SILENTO ma błąd certyfikatu serwera, dwa adresy TANDEMBOX zwróciły 404. Same pliki są **nieprzejrzane** i nie są dowodem zgodności SKU ani praw publikacji. Katalog Blum PDF nie był dostępny lokalnie w tym worktree.

## Przyrost runtime 71B3550/3650/3750 — 2026-12-13
`71B3550@2` i `71B3650@2` wiążą screw-on plate 175H7100 (37/32, H8,5) z 609.1700 Ø3,5×17 według katalogu Blum PL s.70/147. `71B3750@2` zachowuje płytkę 173L6100 i ujawnia ten sam udokumentowany BOM wkrętów. Każdy wariant pokazuje po dwa wkręty do puszki i do prowadnika na stację. Operacje punktów montażowych korzystają z dotychczasowego resolvera; unknown pilots pozostają jawne i nie są generowane jako wiercenia. `@1` i istniejące zapisane definicje są zachowane. Rzeczywisty główny edytor sprawdzono na `71B3550@2`: wybór, BOM, zapis i ponowne otwarcie. Test silnika obejmuje też obie strony wspólnej przegrody dla `71B3650@2`.

Stan historyczny poprzedniej iteracji: testy celowane obejmowały 6 plików, 214/214; przeglądarkowy przypadek 71B3550 1/1. Ten licznik i poprzednie PARTIAL dla trzech definicji zostały zastąpione praktycznym odbiorem opisanym w aktualnej tabeli na początku dokumentu. Pełne E2E i kwalifikacja produkcyjna nadal nie są deklarowane; `productionReady` pozostaje false.
