# Audyt wdrożenia 46 kart — 2026-12-13

Zakres: dokładne SKU i warianty z [source-index](cards/source-index.json) w głównym edytorze, a nie samo występowanie podobnej rodziny w katalogu albo Hardware Lab. `PARTIAL` oznacza działający przekrój ze znanymi brakami; `MISSING` oznacza brak dokładnego produktu lub kompletnej ścieżki dodawania. Żadna karta nie ma statusu PASS. Wszystkie karty dokumentacyjne pozostają PARTIAL według [rejestru kwalifikacji](qualification.md). Status techniczny poniżej nie oznacza dopuszczenia do produkcji.

| Karta | Runtime | Dobór / montaż / ruch | Najbliższa blokada |
| --- | --- | --- | --- |
| gtv-prestige-09 | MISSING | Brak dokładnego H04 | A od czoła, NF/K, śruby, pełny stan otwarty; raster 13/32 znany |
| gtv-prestige-08 | MISSING | Brak dokładnego H04 | Jak wyżej; wspólna przegroda |
| gtv-prestige-07 | MISSING | Brak dokładnego H04 | Jak wyżej; wpust |
| gtv-silento-155 | MISSING | Brak dokładnego SKU | Montaż i prześwit przy 90°/155° |
| gtv-hckt-45 | MISSING | Brak dokładnego SKU | Korpus narożny i oś montażu |
| blum-71b3550 | PARTIAL | Ręczny `@1/@2/@3`, MD0/NF15/K4; `@3` BOM 175H7100 + MATRIX GP3516SBO/GP3517SBO (2+2 na stację), śruby rysowane z kotew operacji | Dopasowanie łbów/stosu, penetracja, dobór liczby do masy, pełny wektor pozycji otwartej |
| blum-71b3650 | PARTIAL | Ręczny `@1/@2/@3`, tabela MD0; `@3` BOM 175H7100 + MATRIX GP3516SBO/GP3517SBO; test dwóch frontów na wspólnej przegrodzie A/B | Dopasowanie łbów/stosu, dokładna penetracja, dobór liczby i położenie otwarte |
| blum-71b3750 | PARTIAL | `@1/@2/@3`, ograniczony automatyczny dobór; `@3` BOM 173L6100 + MATRIX GP3516SBO/GP3517SBO (2+2 na stację) | Dopasowanie łbów/stosu, penetracja, dobór liczby i położenie otwarte |
| blum-71b7550 | PARTIAL | Ręczny szerokokątny podgląd | Trzeci wkręt prowadnika, pasowanie FD18 i obwiednia 155° |
| blum-79b3558 | MISSING | Brak dokładnego narożnego zestawu | Przekrój narożny, prowadnik i 110° |
| gtv-horizon-sc | MISSING | Brak dokładnego zestawu | Kotwy i pozycja końcowa |
| blum-hk-top | PARTIAL | Parametryczny podgląd i nowe kotwy boku @4 | Pełny BOM, piloty, pozycja końcowa OEM |
| blum-hk-xs | PARTIAL | Podgląd rodzinny i dobór w ograniczonym zakresie | Wiercenia obu mocowań, zawias, pozycja końcowa |
| blum-hf-top | PARTIAL | Dwie płyty, podgląd i nowe kotwy boku @4 | Sprzężony ruch i pełny zestaw zawiasów |
| blum-hs-top | PARTIAL | Podgląd, dobór i nowe kotwy boku @4 | Dokładne otwarcie ponad korpusem |
| blum-hl-top | PARTIAL | Podgląd, dobór i nowe kotwy boku @4 | Dokładne uniesienie, stabilizator |
| gtv-modern-box-a | MISSING | Brak publicznego podobiektu Drawer | Bramka FRONT COMPLETE; komplet montażu |
| gtv-modern-box-b | MISSING | Jak wyżej | Jak wyżej |
| gtv-modern-box-c | MISSING | Jak wyżej | Jak wyżej |
| gtv-axis-pro-a | MISSING | Jak wyżej | Jak wyżej |
| gtv-axis-pro-b | MISSING | Jak wyżej | Jak wyżej |
| gtv-axis-pro-c | MISSING | Jak wyżej | Jak wyżej |
| gtv-axis-pro-d | MISSING | Jak wyżej | Jak wyżej |
| gtv-modern-slide-pro | MISSING | Jak wyżej | Jak wyżej |
| blum-legrabox-n | MISSING | Jak wyżej | Jak wyżej |
| blum-legrabox-m | MISSING | Jak wyżej | Jak wyżej |
| blum-legrabox-k | MISSING | Jak wyżej | Jak wyżej |
| blum-legrabox-c | MISSING | Jak wyżej | Jak wyżej |
| blum-legrabox-f | MISSING | Jak wyżej | Jak wyżej |
| blum-tandembox-n | MISSING | Jak wyżej | Jak wyżej |
| blum-tandembox-m | MISSING | Jak wyżej | Jak wyżej |
| blum-tandembox-k | MISSING | Jak wyżej | Jak wyżej |
| blum-tandembox-c | MISSING | Jak wyżej | Jak wyżej |
| blum-tandembox-d | MISSING | Jak wyżej | Jak wyżej |
| blum-tandem-560f | MISSING | Jak wyżej | Jak wyżej |
| gtv-soft-move | MISSING | Jak wyżej | Jak wyżej |
| gtv-axis-p2o | MISSING | Jak wyżej | Jak wyżej |
| gtv-modern-box-p2o | MISSING | Jak wyżej | Jak wyżej |
| gtv-push-door | MISSING | Brak zatwierdzonego dokładnego SKU | Identyfikacja produktu i zestawu |
| gtv-horizon-p2o | MISSING | Brak dokładnego zestawu | Wariant napędu i montaż |
| blum-tip-on-door | MISSING | Brak dokładnego zestawu w edytorze | Wariant, szczelina i mocowanie |
| blum-tip-on-tandembox | MISSING | Brak publicznego Drawer | Bramka FRONT COMPLETE i zestaw synchronizacji |
| blum-tip-on-legrabox | MISSING | Jak wyżej | Jak wyżej |
| blum-tandem-tip-on | MISSING | Jak wyżej | Jak wyżej |
| blum-hk-tip-on | MISSING | Brak dokładnego zestawu | Wariant siłownika i TIP-ON |
| blum-hk-xs-tip-on | MISSING | Brak dokładnego zestawu | Wariant siłownika i TIP-ON |

Bilans: **9 PARTIAL, 37 MISSING, 0 PASS (46 kart)**. Istniejące FCHC090/080/070, wcześniejsze AVENTOS BASIC i katalog GTV pozostają w programie, lecz nie wolno utożsamiać ich z odrębnymi SKU z tej listy. Automatyczny wybór PRESTIGE H04 nie jest możliwy bez tabeli NF/K; nie zamieniamy cicho na innego producenta. Wpisy Drawer są kontrolą zakresu, nie zleceniem rozpoczęcia E2 przed odbiorem FRONT COMPLETE.

## Wspólny standard wkrętów MATRIX — 2026-12-13
Dodano wersjonowaną bibliotekę `src/hardware/screws/matrix.ts`: GP3516SBO@1 (Ø3,5×16) jako projektowy domyślny wkręt puszki oraz GP3517SBO@1 (Ø3,5×17) jako projektowy domyślny wkręt prowadnika. Wdrożono nowe, zgodnościowe wersje Blum 71B3550/3650/3750 `@3` oraz GTV FCHC090/080/070 `@4`; wcześniejsze wersje pozostają niezmienione. Oba produkty mają BOM-y oraz bryły nominalnych trzpieni przy rzeczywistych punktach i kierunkach operacji. Pozycja, oś i wymiar nominalny są dane; łeb, konwencja długości, stos, głębokość osadzenia i dokładna kompatybilność w konkretnym otworze pozostają nieznane. Dlatego exact penetration nadal jest unknown/null, kolizje trzpieni mają confidence `partial` i mogą zwracać wyłącznie potencjalny konflikt. Nie tworzono otworów pilotujących. Pełny zakres i źródła: [MATRIX_SCREW_STANDARD](../MATRIX_SCREW_STANDARD.md).

Wersja @4 poprawia cztery pozycje mocowania boku HK/HF/HS/HL według [odczytu rysunków Blum PL 2027/28](local-drawing-audit.md), zachowując pozycje wcześniejszych definicji @3 w istniejących zapisach. Nie potwierdza to głębokości pilotów, stosu wkrętów ani trajektorii OEM. Nowe 71B3550/3650 korzystają z [tabeli 110° Blum](https://publications.blum.com/2026/catalogue/en/71/) i [prowadnika 173H7100](https://publications.blum.com/2026/catalogue/en/146/); piloty są unknown.

Lokalnie poza repo wycięto 19 PDF GTV z dostępnego katalogu (offset drukowana/fizyczna +2). Skrypt pobrał 24/27 unikalnych adresów instrukcji do prywatnego katalogu; SILENTO ma błąd certyfikatu serwera, dwa adresy TANDEMBOX zwróciły 404. Same pliki są **nieprzejrzane** i nie są dowodem zgodności SKU ani praw publikacji. Katalog Blum PDF nie był dostępny lokalnie w tym worktree.

## Przyrost runtime 71B3550/3650/3750 — 2026-12-13
`71B3550@2` i `71B3650@2` wiążą screw-on plate 175H7100 (37/32, H8,5) z 609.1700 Ø3,5×17 według katalogu Blum PL s.70/147. `71B3750@2` zachowuje płytkę 173L6100 i ujawnia ten sam udokumentowany BOM wkrętów. Każdy wariant pokazuje po dwa wkręty do puszki i do prowadnika na stację. Operacje punktów montażowych korzystają z dotychczasowego resolvera; unknown pilots pozostają jawne i nie są generowane jako wiercenia. `@1` i istniejące zapisane definicje są zachowane. Rzeczywisty główny edytor sprawdzono na `71B3550@2`: wybór, BOM, zapis i ponowne otwarcie. Test silnika obejmuje też obie strony wspólnej przegrody dla `71B3650@2`.

Testy celowane: 6 plików, 214/214; przeglądarkowy przypadek 71B3550 1/1; schema, typecheck, build, lint i `git diff --check` PASS. To nie jest pełna regresja E2E ani fizyczna kwalifikacja. Licznik kart pozostaje **9 PARTIAL, 37 MISSING, 0 PASS**. Wspólna bramka `productionReady` pozostaje false; trzy warianty nadal PARTIAL z brakami wskazanymi w kartach.
