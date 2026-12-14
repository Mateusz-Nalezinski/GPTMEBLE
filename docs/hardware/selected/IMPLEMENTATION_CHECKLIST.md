# Kontynuacja zamykania 46 okuć

Trwały punkt wznowienia dla PR #26. Aktualizuj ten plik po każdej zamkniętej
pozycji lub funkcjonalnym przekroju. Nie powtarzaj audytu repozytorium ani kart,
które mają już PASS. Praktyczne kryteria są w `qualification.md`; niepewne dane
montażowe pozostają unknown.

## Punkt kontrolny

- PR #26; gałąź `docs/selected-hardware-dossiers`; baza `origin/main`.
- Ostatni zatwierdzony SHA: `0cc45d7c0bed25e6e849869f5d8903ed10a1ce5e`. W worktree są gotowe zmiany AXIS PRO A–D; po ich commicie uaktualnij ten punkt i IMPLEMENTATION_STATUS.
- Aktualny bilans po tej zmianie: **19 PASS / 23 PARTIAL / 4 MISSING**; żadna z pozycji PASS* nie deklaruje `productionReady`.
- Node `v24.22.3` (`.nvmrc=24`, `engine-strict=true`); generator schematu, TypeScript, ESLint, Vite build PASS; Vitest **607/607, 27 plików**; Chromium Drawer Studio **3/3**: drewniana/Blum, MODERN BOX A, AXIS PRO A–D. `git diff --check` PASS.
- Nie zatwierdzać ani nie usuwać `tmp/`; jest nieśledzone i nie należy do tej zmiany. Zachować pozostałe zmiany robocze.
- Wspólny Drawer obsługuje drewniany/Blum, GTV MODERN BOX A–C oraz AXIS PRO A–D: formatki, zestawy, oznaczenia, BOM, SVG, lekkie modele i poglądowy wysuw. Szczegóły warsztatowe i nierozstrzygnięte wymiary są w `HARDWARE_ASSUMPTIONS.md`.
- Następna rodzina do integracji: Blum LEGRABOX N→F, używając `resolveBlumSystemDrawerPanels` i wspólnego Drawer; potem TANDEMBOX N→D. Nie budować odłączonych selektorów.
- GitHub CI dla SHA `0cc45d7` i bieżących zmian: **PENDING/niezweryfikowane świeżym źródłem**. Nie utożsamiać wcześniejszego wyniku z aktualnym SHA.

## Ostatni działający punkt — 2026-12-14

- Kod AXIS PRO A–D jest w obecnym worktree, jeszcze bez własnego commita. Rozwiązywanie formatek wykorzystuje istniejące obliczenia GTV. Wspólny Drawer v5 integruje zespół w Studio; renderuje dwa metalowe boki i frontowe zaczepy w grafie wysuwu; BOM zawiera zestaw i warsztatowe mocowania. Rysunki SVG pokazują znaczniki na stabilnych bokach oraz frontowe punkty Ø2×12.
- Wymiary formatek i warianty pochodzą z karty GTV; pozycje korpusowe NL−37 oraz poziome 15,5 mm na froncie są warsztatowe. Znaczniki nie tworzą CNC/pilotów. Profile i ruch są schematyczne, skok nie jest gwarancją OEM, `productionReady=false`.
- Wersjonowanie: istniejący layout v4 pozostaje odczytywalny; wybór konstrukcji systemowej zapisuje jawny layout v5. Zmiana jest zawężona do Drawer i nie wymaga migracji przy imporcie.
- Rzeczywiste testy Node 24.22.3: pełny Vitest 607/607; Playwright Drawer Studio 3/3; TypeScript, pełny ESLint, schema generator, Vite build i diff check PASS.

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
| 22 | GTV AXIS PRO A | PASS* | Wspólny Drawer v5, formuły źródłowe, zestaw, markery korpusu/frontu, SVG, 3D/ruch, test Studio; ograniczenia w HARDWARE_ASSUMPTIONS.md |
| 23 | GTV AXIS PRO B | PASS* | Wspólny Drawer v5; wariant NL250–600, minH147, test BOM i Studio; jawne założenia montażowe |
| 24 | GTV AXIS PRO C | PASS* | Wspólny Drawer v5; minH198 i automatyczny front192, test front markerów i Studio |
| 25 | GTV AXIS PRO D | PASS* | Wspólny Drawer v5; minH230 i automatyczny front192, test front markerów i Studio |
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

**Stan checkpointu: 19 PASS / 23 PARTIAL / 4 MISSING.** Dwanaście PASS* ma ograniczone zakresy i założenia opisane w kartach; żaden nie oznacza `productionReady`.

## Następny krok

AVENTOS HK top, HF, HS, HL i HK-XS są zamknięte w opisanych zakresach.
TANDEM560F NL250–600, GTV MODERN SLIDE PRO NL300–550, Blum 560F TIP-ON oraz
GTV MODERN BOX A/B/C i AXIS PRO A–D są zintegrowane z głównym Studio przez
wspólny Drawer. Następny krok: Blum LEGRABOX N→F, potem TANDEMBOX N→D,
następnie pozostałe systemy szuflad; każdy
wariant przechodzi przez formatki, BOM, mocowania/rysunek, schematyczny model,
ruch, zapis/odczyt i test edytora przed zmianą statusu.
