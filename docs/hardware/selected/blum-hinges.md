# Blum — CLIP top BLUMOTION
Katalog [2024/25, p.77](https://publications.blum.com/2024/catalogue/pl/77/) (DQDELA), [p.85](https://publications.blum.com/2024/catalogue/pl/85/) (DQDHEM); [nowszy katalog, zawiasy od p.66](https://publications.blum.com/2026/catalogue/pl/). Wersje na wkręty; nie INSERTA. Wszystkie PARTIAL.
## Wspólny 110°
D: 110°, tabela TB 3–7, dla FD18 i promienia krawędzi R1 minimalna F 0,8–0,9 zależnie TB; dodatkowa korekta przy regulacji. Dla wpustu producent przesuwa prowadnik o FD+1,5 względem bazowej pozycji. Nie utożsamiać z odsunięciem tylnej powierzchni frontu. Tabela dotyczy konkretnego MD i ustawienia fabrycznego. U: wprowadzić pełną tabelę FA/TB/MD z rysunku (tekstowa ekstrakcja nie zachowuje wyrównania kolumn), głębokość i wiercenia puszki oraz prowadnika, szczegółowe SKU mocowań i osie. Standardowy prowadnik 2 wkręty; kandydat 173H7100 zweryfikować w konfiguratorze, 4 wkręty korpusowe niepotwierdzone. Nie przyjmować rozstawu GTV45 dla Blum.
### 71B3550 — nakładany
Model proste ramię, puszka, płytka, 2 ogniwa, wkręty. Dobór z tabeli FA=15 (gdy bok18 i gap3). U: MD i TB dokładnie dla tego FA; nie kopiować z GTV. Test rzeczywisty front 18, otwarcie110, kolizja ściany.
### 71B3650 — półnakładany
Model zgięte ramię, dwie strony przegrody. U: FA/TB/MD dla rzeczywistego nałożenia, osie i pełne mocowania. Test wspólnej przegrody 18 i szczeliny 3 z kontrolą obydwu wkrętów.
### 71B3750 — wpuszczany
Model silnie zgięte ramię, rzeczywiste czoło podpory oraz wpust. U: tabela dla ujemnego FA, potwierdzenie odpowiedniego prowadnika, dokładne wiercenia i trajektoria. Test FD18, gap3, cofnięcie, brak przenikania narożnika.
## 71B7550 — szerokokątny 155°
D: p.85, 155°, TB3–8 zależnie wariantu; możliwość zerowego uskoku przy 90° zależna od konfiguracji; ograniczniki 110° i 92° (osobne SKU). Model wieloczłonowy. U: dokładne warunki zerowego uskoku, montaż i wkręty, kinematyka, tabela fit dla FD18 (p.85 pokazuje tabelę FD20–31, nie ekstrapolować). Test szuflada za drzwiami i ściana boczna, z ogranicznikiem i bez.
## 79B3558 — narożny +45° (kandydat)
Źródło: katalog 2027/28, dział CLIP top od p.66, konfigurator Blum. U: potwierdzić dokładny SKU i wersję wkrętową (nie zgadywać z końcówki), rysunek kąta korpusu, maksymalny kąt otwarcia, tablice FA/TB/MD, wszystkie otwory i wkręty, osie. Test korpus narożny; blokada automatycznego doboru do momentu potwierdzenia SKU.

## Audyt 2026-12-13 — konkretna parametryzacja 110° (uzupełnienie)
[Blum TD-032/1EN, p.3](https://d2.blum.com/services/BEC003/clp0001-td-032_td_dok_bau_%24sen_%24aof_%24v4.pdf) obejrzana wizualnie; p.2 wykaz SKU. [71B3550 karta SKU](https://s1.img-b.com/build.com/mediabase/specifications/blum/316646/blum-71b3550-specification-sheet.pdf) obejrzana wizualnie. [71B3650](https://s1.img-b.com/build.com/mediabase/specifications/blum/316648/blum-71b3650-specification-sheet.pdf), [71B3750](https://www.blum.org.uk/pdf/HIO71B3750-spec.pdf) potwierdzają 45/9,5/13 tekstowo. [173H7100](https://www.blum.org.uk/pdf/HI173710-spec.pdf), [katalog prowadników 2024](https://publications.blum.com/2024/catalogue/en/152/).
D: Ø35×13, TB3–7 (od brzegu do brzegu otworu), środek TB+17,5. Dwa miejsca wkrętów: linia 9,5 od środka puszki w głąb frontu, ±22,5 wzdłuż krawędzi. Wersja wkrętowa NIE wymaga Ø8 z INSERTA. Śruby puszki 609.1500 Ø3,5×15 lub 609.1700 Ø3,5×17 wg TD, dobrać stos. Pilot i głębokość wstępnego nawiercania nadal unknown. Prowadnik 173H7100 H0, 37 mm od czoła, pionowy raster32; pozycje ±16; wariant H3 173H7130. Przy wpuszczanym setback = 37+FD+1,5, liczony od czoła podpory. Dla FD18 = 56,5. Prowadnik wysokość fizyczna8,5 ≠ MD=0. Katalog przewiduje dodatkowy wkręt przy szerokokątnych, min20 mm wg przypisu; potwierdzić stos i wymóg przy boku18, nie kopiować 2-punktowego BOM.
Nominalne tabele TD (wyłącznie całkowite TB 3,4,5,6,7 w kolejności):
| MD | FA full | FA half | FA inset |
|---|---|---|---|
|0|14,15,16,17,18|4.5,5.5,6.5,7.5,8.5|−4,−3,−2,−1,0|
|3|11,12,13,14,15|1.5,2.5,3.5,4.5,5.5|brak|
|6|8,9,10,11,12|−1.5,−0.5,0.5,1.5,2.5|brak|
|9|5,6,7,8,9|−4.5,−3.5,−2.5,−1.5,−0.5|brak|
Formuły równoważne dla tych wpisów (nie ekstrapolować): full FA=TB+11−MD; half FA=TB+1,5−MD; inset FA=TB−7 przy MD0.
D minimalna szczelina F (R1, ustawienie fabryczne, TD p.3): FD18 wszystkie TB3–7 → 0,8; przy regulacji bocznej +2 dodatkowe 0,4. D dla FD16: 0,5 wszystkie TB; FD19: 1/1/0,9/0,9/0,9. Pozostałe FD odczytać z TD. Regulacja boczna ±2, głębokość +3/−2, wysokość zależna od prowadnika, nie automatycznie ±3.
R testy dla płyty18: full FA15, H0 TB4 → środek21,5, uszy31 (od brzegu) ±22,5; half symetryczne FA7,5 przy szczelinie3 → H0 TB6, środek23,5, uszy33; inset FA−3 → H0 TB4, setback56,5, środek21,5. Dla full/half setback37. Są to obliczenia z tabeli, a nie fizyczny montaż. Wpuszczany musi zachować rzeczywiste cofnięcie i lokalne datum. Dane pozwalają przygotować dokładną mapę punktów montażowych, ale brak pilotów, pełnego BOM prowadnika i osi kinematycznych nadal blokuje production/mechanics-ready.
