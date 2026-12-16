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
- Ograniczony praktyczny PASS: AVENTOS HK/HF/HL/HS/HK-XS, TANDEM 560F,
  GTV MODERN SLIDE PRO i Blum TANDEM TIP-ON. Pięć ostatnich konfiguracji ma
  jawne ograniczone zakresy, założenia i `productionReady=false`. HS używa
  warsztatowego transferu wymiaru Ø4×35 (22S2500→22S2501); HK-XS ma warsztatowy
  inset zawiasów100 mm; prowadnice mają poglądowy pionowy datum, a GTV także
  warsztatowy dobór stacji i MATRIX GP3516SBO. GTV nośność ogranicza do30kg
  przy rozbieżności katalogowej30/35; nie generujemy fikcyjnych pilotów.
- Nie zmieniaj statusu na PASS na podstawie samego selektora lub planszy 3D.
  PASS wymaga działającego Studio, montażu, rysunków, BOM, ruchu i testu zapisu/
  odczytu w deklarowanym zakresie.

## Ostatni działający punkt — 2026-12-14

- Commit implementacji: `abceeca4591d43075f9ee4f514ec9cf313f0cadf` na PR #26, gałąź `docs/selected-hardware-dossiers`; baza `origin/main`.
- GTV MODERN BOX A/B/C działa w głównym Drawer przez jawny layout v5. Formatki, komplet BOM, cztery znaczniki MATRIX, rysunki SVG, lekkie modele boku i wspólny wysuw. Szczegóły źródeł i warsztatowych założeń są w `docs/hardware/HARDWARE_ASSUMPTIONS.md` i kartach A/B/C.
- Node 24.22.3: schema, TypeScript, zmieniony lint i build PASS; pełny Vitest 606/606; Chromium: system drawer 1/1 i drewniany Drawer/Blum regression 1/1.
- Ograniczenia: druga stacja i pionowy datum są warsztatowe; brak CNC/pilotów; niejednoznaczny limit szerokości skrzynki względem NL jest pokazany w ograniczeniach; ruch/metalowe profile są schematyczne. `productionReady=false`.
- Następny krok: użyj istniejącego `resolveAxisProPanels` i zamknij GTV AXIS PRO A–D w tym samym edytorze i generatorze.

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
| 17 | GTV MODERN SLIDE PRO | PASS* | NL300–550, bok18–19; Studio, 3 stacje/stronę, MATRIX BOM, sprzęgła w zestawie, SVG, 3D i poglądowy ruch |
| 18 | Blum TANDEM 560F | PASS* | Praktyczny zakres NL250–600; marka montażu, BOM, 3D, test Studio; datum pionowe warsztatowe |
| 19 | GTV MODERN BOX A | PASS* | Wspólny Drawer v5: formatki, zestaw, znaczniki, SVG, schematyczne 3D/ruch, test Studio; ograniczenia w HARDWARE_ASSUMPTIONS.md |
| 20 | GTV MODERN BOX B | PASS* | Wspólny Drawer v5; NL300–550, minH160, test resolvera i wybór w Studio; jawne założenia montażowe |
| 21 | GTV MODERN BOX C | PASS* | Wspólny Drawer v5; NL250–550, minH224, test resolvera i wybór w Studio; jawne założenia montażowe |
| 22 | GTV AXIS PRO A | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 23 | GTV AXIS PRO B | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 24 | GTV AXIS PRO C | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 25 | GTV AXIS PRO D | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 26 | Blum LEGRABOX N | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 27 | Blum LEGRABOX M | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 28 | Blum LEGRABOX K | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 29 | Blum LEGRABOX C | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 30 | Blum LEGRABOX F | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 31 | Blum TANDEMBOX N | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 32 | Blum TANDEMBOX M | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 33 | Blum TANDEMBOX K | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 34 | Blum TANDEMBOX C | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 35 | Blum TANDEMBOX D | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 36 | GTV SOFT MOVE | PARTIAL | Integracja kompletnego zestawu w Studio |
| 37 | GTV AXIS P2O | PARTIAL | Integracja pozycji i mocowań w Studio |
| 38 | GTV MODERN BOX P2O | PARTIAL | Integracja wariantów potwierdzonych w Studio |
| 39 | GTV push-to-open drzwi | PARTIAL | Integracja kotew i styku w Cabinet |
| 40 | GTV HORIZON P2O | PARTIAL | Integracja montażu potwierdzonego w Cabinet |
| 41 | Blum TIP-ON do drzwi | PARTIAL | Integracja kotew i styku w Cabinet |
| 42 | Blum TIP-ON TANDEMBOX | PARTIAL | Integracja z drewnianą/systemową szufladą |
| 43 | Blum TIP-ON LEGRABOX | PARTIAL | Integracja z wariantami LEGRABOX |
| 44 | Blum TANDEM TIP-ON | PASS* | Ręczny SKU 560F{NL}0T; Drawer, stacje 560F, T51 BOM, przycisk podglądu nacisku i zapis |
| 45 | Blum HK TIP-ON | PARTIAL | Integracja z AVENTOS HK top |
| 46 | Blum HK-XS TIP-ON | PARTIAL | Integracja z AVENTOS HK-XS |

**Stan checkpointu: 15 PASS / 27 PARTIAL / 4 MISSING.** Osiem PASS* ma ograniczone zakresy i założenia opisane w kartach; żaden nie oznacza `productionReady`.

## Następny krok

AVENTOS HK top, HF, HS, HL i HK-XS są zamknięte w opisanych zakresach.
TANDEM560F NL250–600, GTV MODERN SLIDE PRO NL300–550, Blum 560F TIP-ON oraz
GTV MODERN BOX A/B/C są zintegrowane z głównym Studio przez wspólny Drawer.
Następny krok: GTV AXIS PRO A–D, następnie pozostałe systemy szuflad; każdy
wariant przechodzi przez formatki, BOM, mocowania/rysunek, schematyczny model,
ruch, zapis/odczyt i test edytora przed zmianą statusu.
