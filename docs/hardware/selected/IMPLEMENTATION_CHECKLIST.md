# Kontynuacja zamykania 46 okuć

Trwały punkt wznowienia dla PR #26. Aktualizuj ten plik po każdej zamkniętej
pozycji lub funkcjonalnym przekroju. Nie powtarzaj audytu repozytorium ani kart,
które mają już PASS. Praktyczne kryteria są w `qualification.md`; niepewne dane
montażowe pozostają unknown.

## Historia przed integracją GTV MODERN BOX

- PR: #26; gałąź `docs/selected-hardware-dossiers`; baza `origin/main`.
- Punkt bazowy zmian w tej sesji: `2b1365fdbebc208aa77b6e828c7f017a010cf2af` (remote SHA potwierdzony fetch przez Schannel).
- Obecny lokalny worktree ma niezapisane zmiany kodu AVENTOS, wspólnego Drawer,
  renderer-only prowadnic oraz wymuszenie Node 24. Nie resetować ani nie
  zastępować tych zmian.
- Runtime Node24.22.3: pełny Vitest 605/605 (27 plików); TypeScript, ESLint
  zmienionych plików i Vite build PASS. Chromium Drawer 1/1 PASS dla GTV
  MODERN SLIDE PRO, Blum 560F TIP-ON i BLUMOTION: BOM, SVG, ruch i zapis/odczyt.
- Środowisko testowe: Node `v24.22.3`; `.nvmrc=24`, `engines.node=^24.0.0`,
  `.npmrc engine-strict=true`, `scripts/require-node24.mjs`. Zawsze uruchamiaj npm
  pod Node 24; `playwright.config.ts` startuje Vite przez bieżący `process.execPath`.
- `npm run schema` PASS; testy wstecznej zgodności opcjonalnych `mountingMarks` PASS.
  GTV MODERN SLIDE PRO NL300–550/bok18–19 ma po trzy stacje na boku, MATRIX
  BOM, sprzęgła L/P, SVG, uproszczone człony pod dnem i live ruch.
- Po wykryciu przez GitHub CI starego zakazu akcji `drawer` zaktualizowano
  `product-ui.test.ts`; Product UI + Drawer Studio: 15/15 PASS. Rerun CI: PENDING.
- Live 3D pokazuje po dwa renderer-only człony stałe/ruchome; to schemat 6×10 mm,
  nie geometria OEM. Ruchome korzystają z grafu wysuwu.
- Wspólny Drawer jest w głównym Studio z layout v4, listą zamówieniową,
  formatkami i ruchem. Blum TANDEM 560F NL250–600 ma mapę stacji, znaczniki,
  MATRIX BOM i schematyczne prowadnice/wkręty. Blum 560F TIP-ON jest ręcznie
  wybierany z tym samym mapowaniem mocowań; dobór automatyczny pozostaje przy
  wariancie bez TIP-ON. Przycisk „naciśnij front” uruchamia poglądowy wysuw.
- HK-XS: MD0/K0/SOB18 wybiera 20K11/13/15, wyznacza 2–4 stacje zawiasów,
  generuje puszki 71B3550 Ø35×11,7 na froncie i płytki 175H3100 20/32 na wieńcu,
  MATRIX 3,5×16/17, znaczniki, rysunki, BOM oraz uproszczone modele i wspólny
  ruch105°. Chromium bieżącego buildu i `front-system` 58/58 PASS. Rozstaw
  zawiasów jest warsztatowy: inset100 mm i równy podział; praktyczny PASS jest
  ograniczony do standardu600×300×350/front18.
- Zmiana Drawing DTO pozostaje wstecznie zgodna: `mountingMarks` jest opcjonalne,
  a renderer normalizuje stare dane; generator schematu i test importu są PASS.
  Publiczny kontrakt projektu v1/v2 nie został zmieniony w tym przekroju.
- AVENTOS HK/HF/HL/HS/HK-XS mają praktyczny PASS w zakresach z tabeli i
  `productionReady=false`. HS używa zestawu PL 22S2500. HK-XS ma warsztatowy
  inset zawiasów 100 mm. TANDEM 560F BLUMOTION/TIP-ON i GTV MODERN SLIDE PRO
  mają status PARTIAL i poglądową pionową bazę stacji. GTV używa wkrętów MATRIX
  GP3516SBO jako doboru warsztatowego i nośności 30 kg przy rozbieżności katalogowej 30/35 kg.
- Nie zmieniaj statusu na PASS na podstawie samego selektora lub planszy 3D.
  PASS wymaga działającego Studio, montażu, rysunków, BOM, ruchu i testu zapisu/
  odczytu w deklarowanym zakresie.

## Historia integracji — 2026-12-14

- Commit implementacji: `abceeca4591d43075f9ee4f514ec9cf313f0cadf` na PR #26, gałąź `docs/selected-hardware-dossiers`; baza `origin/main`.
- GTV MODERN BOX A/B/C działa w głównym Drawer przez jawny layout v5. Formatki, komplet BOM, cztery znaczniki MATRIX, rysunki SVG, lekkie modele boku i wspólny wysuw. Szczegóły źródeł i warsztatowych założeń są w `docs/hardware/HARDWARE_ASSUMPTIONS.md` i kartach A/B/C.
- Node 24.22.3: schema, TypeScript, zmieniony lint i build PASS; pełny Vitest 606/606; Chromium: system drawer 1/1 i drewniany Drawer/Blum regression 1/1.
- Ograniczenia: druga stacja i pionowy datum są warsztatowe; brak CNC/pilotów; niejednoznaczny limit szerokości skrzynki względem NL jest pokazany w ograniczeniach; ruch/metalowe profile są schematyczne. `productionReady=false`.
- Następny krok: użyj istniejącego `resolveAxisProPanels` i zamknij GTV AXIS PRO A–D w tym samym edytorze i generatorze.

## Stan po integracji szuflad — 2026-12-19

PR #26, docs/selected-hardware-dossiers. W cb21339 połączono wcześniejsze bd2ebf9 i 4a988a8 oraz zachowano prace LEGRABOX. Odbiór dotyczy podanych wariantów. PASS* oznacza zakres praktyczny przy założeniach opisanych w [rejestrze](../HARDWARE_ASSUMPTIONS.md). Bez potwierdzenia CNC ani kinematyki OEM.

W Studio wybierz wnętrze pustego korpusu, dodaj szufladę, następnie w wymiarach wybierz rodzaj skrzynki. Przykłady z gotowymi ustawieniami są w galerii /okucia/. W pliku offline od 19 grudnia działa przejście do Studio oraz zapis zmienionego JSON. Dla starej skrzynki bez open-rear@1 zachowano poprzednią geometrię. Świadomy wybór nowej prowadnicy w Studio wprowadza bieżący profil.

Node 24.24.0. Przeszło 95 testów w pięciu plikach Vitest, 6 scenariuszy Chromium szuflad i przejście galeria → Studio. Zbadano 17 wysokości we wszystkich oferowanych długościach. Sprawdzono ponowny import 25 projektów galerii szuflad. Pełna regresja jest w GitHub Actions.

## Lista 46 pozycji

| # | Okucie / wariant | Stan | Następna czynność |
|---:|---|---|---|
| 01 | Blum 71B3550 | PASS | Bez zmian |
| 02 | Blum 71B3650 | PASS | Bez zmian |
| 03 | Blum 71B3750 | PASS | Bez zmian |
| 04 | GTV SILENTO PRO 155 | PASS | Bez zmian |
| 05 | Blum 71B7550 | PARTIAL | Udokumentować trzecią kotwę bez zgadywania osi |
| 06 | Blum 79B3558 | PARTIAL | Narożny datum/płaszczyzna Cabinet |
| 07 | GTV PRESTIGE H04 09 | MISSING | Wymiarowany rysunek SKU |
| 08 | GTV PRESTIGE H04 08 | MISSING | Wymiarowany rysunek SKU |
| 09 | GTV PRESTIGE H04 07 | MISSING | Wymiarowany rysunek SKU |
| 10 | GTV HCKT 45 | MISSING | Potwierdzony montaż na płaszczyźnie 45° |
| 11 | GTV HORIZON SC | PARTIAL | Mapowanie potwierdzonych X/Y na Cabinet i operacje |
| 12 | Blum AVENTOS HK top | PASS | Bez zmian |
| 13 | Blum AVENTOS HK-XS | PASS* | Standard 600×300×350, front18; warsztatowy równy rozstaw zawiasów |
| 14 | Blum AVENTOS HF top | PASS | Bez zmian |
| 15 | Blum AVENTOS HS top | PASS* | Standard 600×600×350, płyta18; jawne założenie w HARDWARE_ASSUMPTIONS.md |
| 16 | Blum AVENTOS HL top | PASS | Bez zmian |
| 17 | GTV MODERN SLIDE PRO | PARTIAL | NL300–550. Dno LW−49, boki NL−10, cztery stacje, tył 2 × Ø6 × 10 w open-rear@1. Sprzęgła na wzornik GTV. Brak pewnych osi ich wkrętów. |
| 18 | Blum TANDEM 560F | PARTIAL | 560F B, NL250–600. Zaczepy tyłu na B, U=7 i szerokość−7, V=11. Rząd prowadnicy na 37. Sprzęgła T51.1700.04 wg T65.1000.02. Brak osi mocowania sprzęgieł. |
| 19 | GTV MODERN BOX A | PASS* | NL250–550. Dno LW−86, tył LW−97 × 84 za dnem. Zaczepy Ø2 × 12, punkty tyłu i prowadnic. Zewnętrzna A, płyta 16. Stosujemy LW ≤ NL. |
| 20 | GTV MODERN BOX B | PARTIAL | NL300–550. Tył H135, stacje boków, zaczepy frontu, oś relingu na 143,5. Potwierdzić uchwyty tyłu B i głębokość relingu Ø10. |
| 21 | GTV MODERN BOX C | PARTIAL | NL250–550. Tył H199, pięć punktów na stronę, oś relingu na 207,5. Potwierdzić głębokość relingu Ø10. |
| 22 | GTV AXIS PRO A | PASS* | NL250–600. Tył H84 za dnem, mocowania od góry, zaczepy frontu Ø2 × 12, stacje wg długości. Zewnętrzna A, płyta 16, LW ≤ NL. |
| 23 | GTV AXIS PRO B | PASS* | NL250–600. Tył H116 za dnem, mocowania od góry, zaczepy frontu Ø2 × 12, stacje wg długości. Zewnętrzna B, płyta 16, LW ≤ NL. |
| 24 | GTV AXIS PRO C | PASS* | NL250–600. Tył H167 za dnem, mocowania od góry, zaczepy frontu Ø2 × 12, stacje wg długości. Zewnętrzna C, płyta 16, LW ≤ NL. |
| 25 | GTV AXIS PRO D | PASS* | NL250–600. Tył H199 za dnem, mocowania od góry, zaczepy frontu Ø2 × 12, stacje wg długości. Zewnętrzna D, płyta 16, LW ≤ NL. |
| 26 | Blum LEGRABOX N | PASS* | 750.1S i 770N. Dno LW−35, dwa wybrania od spodu, tył LW−38 × 39 na dnie. Zaczepy, uchwyty i rzędy wg wysokości. pure, 40 kg. Sprawdzić zakończenia wybrań wg MD-013/5. |
| 27 | Blum LEGRABOX M | PASS* | 750.1S i 770M. Dno LW−35, dwa wybrania od spodu, tył LW−38 × 63 na dnie. Zaczepy, uchwyty i rzędy wg wysokości. pure, 40 kg. Sprawdzić zakończenia wybrań wg MD-013/5. |
| 28 | Blum LEGRABOX K | PASS* | 750.1S i 770K. Dno LW−35, dwa wybrania od spodu, tył LW−38 × 101 na dnie. Zaczepy, uchwyty i rzędy wg wysokości. pure, 40 kg. Sprawdzić zakończenia wybrań wg MD-013/5. |
| 29 | Blum LEGRABOX C | PASS* | 750.1S i 770C. Dno LW−35, dwa wybrania od spodu, tył LW−38 × 148 na dnie. Zaczepy, uchwyty i rzędy wg wysokości. pure, 40 kg. Sprawdzić zakończenia wybrań wg MD-013/5. |
| 30 | Blum LEGRABOX F | PASS* | 750.1S i 770F. Dno LW−35, dwa wybrania od spodu, tył LW−38 × 212 na dnie. Zaczepy, uchwyty i rzędy wg wysokości. pure, 40 kg. Sprawdzić zakończenia wybrań wg MD-013/5. |
| 31 | Blum TANDEMBOX N | PASS* | 578.1M. Dno LW−75, tył LW−87 × 69 za dnem. Zaczepy i znaczniki uchwytów. antaro N, 30 kg, front zewnętrzny. |
| 32 | Blum TANDEMBOX M | PASS* | 578.1M. Dno LW−75, tył LW−87 × 84 za dnem. Zaczepy i znaczniki uchwytów. antaro M, 30 kg, front zewnętrzny. |
| 33 | Blum TANDEMBOX K | PASS* | 578.1M. Dno LW−75, tył LW−87 × 116 za dnem. Zaczepy i znaczniki uchwytów. antaro K, 30 kg, front zewnętrzny. |
| 34 | Blum TANDEMBOX C | PASS* | 578.1M. Dno LW−75, tył LW−87 × 167 za dnem. Bok M z relingiem Ø10 × 12. antaro C, 30 kg, front zewnętrzny. |
| 35 | Blum TANDEMBOX D | PASS* | 578.1M. Dno LW−75, tył LW−87 × 199 za dnem. Bok M z relingiem Ø10 × 12. antaro D, 30 kg, front zewnętrzny. |
| 36 | GTV SOFT MOVE | PARTIAL | 2-in-1, NL450/500, stacje 37/165/293. Tył 2 × Ø6 × 10. Dobór mechanizmu i poprzeczki 520–1000. Do potwierdzenia pozycje mocowań poprzeczki i aktywatora. |
| 37 | GTV AXIS P2O | PARTIAL | Wariant A–D na nacisk. Komplet P2O i cięcie drążka synchronizacji LW−127. Brak potwierdzonych osi uchwytów drążka. |
| 38 | GTV MODERN BOX P2O | PARTIAL | Komplet na nacisk A/C. Formatki i zaczepy, brak fikcyjnego B. Potwierdzić luz aktywacji i głębokość relingu w C. |
| 39 | GTV push-to-open drzwi | PARTIAL | Integracja kotew i styku w Cabinet |
| 40 | GTV HORIZON P2O | PARTIAL | Integracja montażu potwierdzonego w Cabinet |
| 41 | Blum TIP-ON do drzwi | PARTIAL | Integracja kotew i styku w Cabinet |
| 42 | Blum TIP-ON TANDEMBOX | PASS* | TIP-ON BLUMOTION 578.1M. Jednostki i długość synchronizacji według NL, masy oraz LW. Warianty Studio do 30 kg. Wysuw poglądowy. |
| 43 | Blum TIP-ON LEGRABOX | PASS* | TIP-ON BLUMOTION 750.1S. Dobór jednostek oraz synchronizacji wg NL, masy i LW. Zakres Studio 40 kg z limitem dla krótkich prowadnic. Bez 750.1T. |
| 44 | Blum TANDEM TIP-ON | PARTIAL | 560F T, luz 3,5. Rząd na 38, dwa otwory tylne w open-rear@1. T57.1140S docinany do LW−39 przy LW ≤ 1179. Sprzęgła na wzornik T65.1000.02. Potwierdzić obszar aktywacji na zestawie. |
| 45 | Blum HK TIP-ON | PARTIAL | Integracja z AVENTOS HK top |
| 46 | Blum HK-XS TIP-ON | PARTIAL | Integracja z AVENTOS HK-XS |

**Bieżący stan: 26 PASS (w tym 19 PASS*) / 16 PARTIAL / 4 MISSING.** Zakres i kryteria odbioru są opisane w kartach. Gotowość produkcyjna ma osobną bramkę.

## Studio · PR #26 · 2026-12-20

Gałąź `docs/selected-hardware-dossiers`, implementacja `3289f48` po `8040572`. Szybki panel przy kafelkach drzwi i szuflad działa na tym samym modelu co szczegóły. Dodano automatyczne długości, dobór na nacisk, Soft Move → skrzynka metalowa, orientacyjną liczbę standardowych zawiasów GTV w zakresie wykresu z s. 56, przeliczanie BOM i puszek oraz poprawę otwierania całego zespołu. Ręczne wybory i wcześniejsze projekty mają testy. Stan kwalifikacji 46 pozycji bez zmian. [Wyniki i instrukcja](../../IMPLEMENTATION_STATUS.md#aktualny-stan-pr-26) · Vitest 220 przypadków, Chromium 24 scenariusze celowane po poprawkach i osobna próba dwóch plików offline. Przed kolejnymi zmianami sprawdź wynik pełnej regresji dla bieżącego HEAD w PR.

## Następny krok

Najpierw poz. 20 i 21. Potwierdzić wzór mocowania tyłu MODERN BOX B i głębokość relingu B/C. Nie przenosić Ø10 × 12 z TANDEMBOX. Potem uzupełnić osie sprzęgieł i uchwytów synchronizacji w poz. 17, 18, 36, 37, 38, 44. Zacząć od system-drawers.ts, drawers.ts i drawer-drawings.ts oraz testów drawer-studio. Nie powtarzać audytu całej biblioteki.
