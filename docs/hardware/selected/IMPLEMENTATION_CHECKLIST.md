# Kontynuacja zamykania 46 okuć

Trwały punkt wznowienia dla PR #26. Aktualizuj ten plik po każdej zamkniętej
pozycji lub funkcjonalnym przekroju. Nie powtarzaj audytu repozytorium ani kart,
które mają już PASS. Praktyczne kryteria są w `qualification.md`; niepewne dane
montażowe pozostają unknown.

## Punkt kontrolny

- PR: #26; gałąź `docs/selected-hardware-dossiers`; baza `origin/main`.
- Punkt bazowy przed obecnymi zmianami: `aedbc7461dc67790e1f27899b331340a09a49314`.
- Obecny lokalny worktree ma niezapisane zmiany kodu AVENTOS, wspólnego Drawer,
  renderer-only prowadnic oraz wymuszenie Node 24. Nie resetować ani nie
  zastępować tych zmian.
- Weryfikacja ostatniego runtime: HK top, HF top, HL top i HS top przeszły
  celowane ścieżki Chromium; testy jednostkowe `front-system` 58/58, build,
  typecheck i Vite build PASS. Pełne CI bieżącego SHA: NOT_RUN.
- Środowisko testowe: Node `v24.22.3`; `.nvmrc=24`, `engines.node=^24.0.0`,
  `.npmrc engine-strict=true`, `scripts/require-node24.mjs`. Zawsze uruchamiaj npm
  pod Node 24; `playwright.config.ts` startuje Vite przez bieżący `process.execPath`.
- Ostatni przebieg po integracji szuflady: generator schematów, typecheck,
  lint, build, 101/101 testów celowanych i Chromium drawer 1/1 PASS. Przeglądarka
  pobrała SVG formatki, zmieniła wysuw i odtworzyła zapisany projekt.
- Po wykryciu przez GitHub CI starego zakazu akcji `drawer` zaktualizowano
  `product-ui.test.ts`; Product UI + Drawer Studio: 15/15 PASS. Rerun CI: PENDING.
- Live 3D pokazuje po dwa renderer-only człony stałe/ruchome; to schemat 6×10 mm,
  nie geometria OEM. Ruchome korzystają z grafu wysuwu.
- Wspólny Drawer jest teraz w głównym Studio z trwałym zapisem layout v4,
  wyborem GTV MODERN SLIDE PRO/Blum TANDEM 560F, listą zamówieniową,
  formatkami skrzynki i podglądem ruchu. Rysunki mocowań, wkręty oraz otwory
  pozostają nierozwiązane; 3D prowadnic nie jest geometrią producenta.
- Ograniczony praktyczny PASS: HK top, HF top i HL top. HS pozostaje PARTIAL,
  bo obecny runtime nie potwierdza wymiaru wkrętu korpusowego; nie rysuj dla niego
  fikcyjnego wkrętu. HK-XS pozostaje PARTIAL z powodu nieustalonego wymiarowego
  wzoru mocowania płyty 20K5101. Ruch tych rodzin pozostaje poglądowy.
- Nie zmieniaj statusu na PASS na podstawie samego selektora lub planszy 3D.
  PASS wymaga działającego Studio, montażu, rysunków, BOM, ruchu i testu zapisu/
  odczytu w deklarowanym zakresie.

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
| 13 | Blum AVENTOS HK-XS | PARTIAL | Pozyskać wymiarowany wzór mocowania korpusu; nie zgadywać |
| 14 | Blum AVENTOS HF top | PASS | Bez zmian |
| 15 | Blum AVENTOS HS top | PARTIAL | Ustalić rzeczywisty wymiar/produkt wkrętu bocznego |
| 16 | Blum AVENTOS HL top | PASS | Bez zmian |
| 17 | GTV MODERN SLIDE PRO | PARTIAL | Uzupełnić źródłową mapę montażu; rozstrzygnąć nośność kart 35/30 kg |
| 18 | Blum TANDEM 560F | PARTIAL | Wizualnie sprawdzić tabelę stacji NL250–600 i przypisać otwory/wkręty do lokalnej formatki |
| 19 | GTV MODERN BOX A | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 20 | GTV MODERN BOX B | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
| 21 | GTV MODERN BOX C | PARTIAL | Wspólny generator rodziny: montaż, BOM i Studio |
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
| 44 | Blum TANDEM TIP-ON | PARTIAL | Integracja z drewnianą szufladą |
| 45 | Blum HK TIP-ON | PARTIAL | Integracja z AVENTOS HK top |
| 46 | Blum HK-XS TIP-ON | PARTIAL | Integracja z AVENTOS HK-XS |

**Stan checkpointu: 7 PASS / 35 PARTIAL / 4 MISSING.**

## Następny krok

Nie powtarzaj pełnej analizy AVENTOS. Najbliższy krok to zamknąć mapę montażu
560F na podstawie zapisanych stacji źródłowych, potem zastosować wspólny przepływ
do GTV MODERN SLIDE PRO. Następnie integrować systemy szuflad19–46 przez ten sam
Cabinet i wspólny moduł, zaczynając od GTV MODERN BOX/AXIS PRO. Nie dodawaj
selektorów bez ścieżki Studio; nie awansuj na PASS bez działającego montażu,
rysunków, BOM i zapisu/importu.
