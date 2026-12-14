# Istotne założenia i nierozstrzygnięte dane okuć

Rejestr dotyczy niejasności wpływających na montaż, fit lub dobór. Unknown pozostaje unknown; wpis nie upoważnia do produkcyjnego wiercenia. Niepewność blokuje wyłącznie konfigurację, której dotyczy.

## GTV PRESTIGE ECHC H04 — ZM-ECHC09H04-BE / 08H04-BE / 07H04-BE

- **Źródła producenta:** [karta rodziny ZM-ECHC_H04.pdf](https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/ZM-ECHC_H04.pdf), 5 stron; [dokładna karta SKU 09](https://gtv.com.pl/en/produkt/ZM-ECHC09H04-BE/); analogiczne dokładne karty 08 i 07 są podlinkowane na oficjalnym GTV shop.
- **Potwierdzone:** warianty 09/08/07 odpowiadają zastosowaniu nakładanemu/bliźniaczemu/wpustowemu; H0, prowadnik krzyżowy z czterema otworami, puszka Ø35, rozstaw puszki 45 mm, odsadzenie 9,5 mm, głębokość 12 mm i maksymalny kąt 100°.
- **Niejasne dla runtime:** lokalne współrzędne wszystkich czterech punktów prowadnika oraz tabela NF/K przypisana dokładnie serii ECHC H04. Inne rodziny GTV (FCHC/INHC) mają podobne, ale nie identyczne karty; nie przenosimy ich tabel ani map wierceń.
- **Decyzja:** na razie nie generować pozycji wierceń ani doboru H04 dla tych SKU. Nie używać proxy FCHC. Kontynuować następne pozycje listy 46; wrócić po czytelnym rysunku wymiarowym/CAD lub pomiarze H04.
- **Wpływ/zakres:** bez zatwierdzonego fit i punktów prowadnika brak praktycznego montażu, zatem SKU pozostają bez PASS. Pomiar egzemplarza nie jest wymagany, jeżeli GTV dostarczy czytelny wymiarowany rysunek.

## Blum 71B7550 — obowiązkowy dodatkowy wkręt

- [Blum: prowadniki 2027/28, s.146–147](https://publications.blum.com/2026/catalogue/pl/146/) wymaga dodatkowego mocowania dla szerokokątnego zawiasu; dla tej konfiguracji katalog podaje minimalną długość 20 mm.
- Dokładna oś/datum tego mocowania nie jest odwzorowana w istniejącym rysunku runtime. Nie przesuwać punktu na podstawie proporcji i nie używać 20 mm w typowej płycie 18 mm bez zatwierdzonego układu stosu. Zostawić pozycję częściową i kontynuować listę.

## Blum 79B3558 — montaż narożny 45°

- Katalog Blum 2027/28, [s.120](https://publications.blum.com/2026/catalogue/pl/120/)–[121](https://publications.blum.com/2026/catalogue/pl/121/), rozróżnia aplikacje 45°/110° (MD0 lub MD18). Obecny Cabinet nie ma odpowiedniego datum/płaszczyzny montażu pod kątem dla tej aplikacji.
- Nie mapować do zwykłego boku ani nie wymyślać transformacji/punktów. Ograniczyć jako nierozwiązane do obsługi płaszczyzny narożnej i kontynuować inne okucia.

## GTV HORIZON SC — ogranicznik / pozycja otwarta

- Instrukcja GTV pokazuje rysunki 90–105°/ogranicznika, a aktualna karta dokładnego wariantu podaje zakres 90–105°. Rozbieżność ilustracji nie określa sama w sobie położenia końcowego ramienia w Cabinet.
- Przyjąć limit dokładnej karty wariantu i użyć istniejącego poglądowego ruchu tylko po osadzeniu wymiarowanych kotew; brakujący datum pozycji końcowej ogranicza ruch do przybliżonego podglądu, nie blokuje innych rodzin.

## Blum AVENTOS HK top — BOM w ograniczonym przekroju

- Wykorzystano istniejące planowanie AVENTOS HK top: zakres obciążenia wybiera SKU mechanizmu; w standardowej konfiguracji obudowa jest parą lewego/prawego mechanizmu, mocowań frontu i osłon. BOM raportuje jednostki zamawiania SKU: katalogowe zestawy 22K…/20S4200/22K8000 obejmują odpowiednie elementy lewy/prawy i są ilością 1; SKU mechanizmu jest zastępowany wyłącznie wynikiem deterministycznego resolvera. Nie mylić ilości SKU-zestawu z fizyczną liczbą części w parze.
- Przy nieznanej masie/uchwycie lub poza zakresem nie zwracamy produktu mechanizmu ani ilości w BOM. Punkty montażowe są widoczne jako znaczniki, gdy średnica/głębokość pilota nie jest podana; nie stają się one CNC.
- **Źródło i zakres:** katalog Blum 2027/28 (planning38/40), TD-113/1 oraz PO-128/1 PL/01.22. Warianty na wkręty z pozycjonowaniem to 22K2300/2500/2700/2900; nie zamieniać ich na warianty system-screw 22K…10. Resolver obsługuje standardowy front drewniany18 mm i wylicza cztery punkty mocowania na stronę.
- **Decyzja projektowa:** 4×Ø4×35 mm przy każdym z dwóch mechanizmów (8 szt. łącznie) pokazujemy jako pozycje wkręcania; do drewnianego frontu używamy MATRIX GP3517SBO Ø3,5×17 mm, wybór warsztatowy dla frontu18 mm. Sam dysk łba jest znacznikiem wizualnym, bez trzpienia i bez deklaracji osadzenia.
- **Ograniczenia:** piloty i fizyczne osadzenie pozostają unknown; 16 pozycji ma rysunki i BOM, ale `productionReady=false`. Rzeczywisty ruch pozostaje podglądowy. Przepływ głównego Studio, animację, rysunki i zapis/odczyt sprawdzono w Chromium 2026-12-14.

## Blum AVENTOS HF top — praktyczny standard 18 mm

- **Źródła:** TD-142/3, planowanie p.16, dane zawiasu górnego70T5550.TL, zawiasu środkowego78Z5500T i płyty175H3100; źródła i strony są w `aventosPlanningSources("HF")`.
- **Decyzje:** przyjmujemy cztery śruby mechanizmu Ø4×35 na stronę (8 w parze). Zawiasy górne i środkowe dostają MATRIX GP3516SBO Ø3,5×16 do puszek oraz GP3517SBO Ø3,5×17 do mocowań/płytek. Są to wybory projektu do frontu18 mm, nie deklaracja, że Blum dostarcza te śruby.
- Hinge stations są rozstawiane regułą warsztatową: równe odstępy z odsunięciem skrajnym100 mm. Zmiana liczby zależy od szerokości/masy, a punkty, BOM i znaczniki są przeliczane ponownie. Nie przedstawiać tego rastra jako współrzędnych OEM.
- W standardzie 600×600×350 mm / masa5 kg działają dwie płyty, mechanizm/ramię, zawiasy, operacje, rysunki, BOM, znaczniki i sprzężony podgląd ruchu. Ruch nie jest kinematyką OEM; nie deklarować braku kolizji ani gotowości CNC.

## Blum AVENTOS HL top — praktyczny standard 18 mm

- **Źródło:** TD-145/3, katalog PL 2027/28 p.32–34. Karta zestawu potwierdza wkręty 4×Ø4×35; cztery pozycje na stronę wynikają z obecnej mapy montażowej. Nie przewiercać przez bok; kierunek i pełny stos nadal nie są kwalifikowane.
- **Decyzje:** stosujemy 8 dołączonych wkrętów Ø4×35 i MATRIX GP3517SBO Ø3,5×17 do drewnianego frontu18 mm. Pojedynczy panel porusza się w podglądzie równolegle, pionowo z ograniczoną składową głębokości; jest to prosta trajektoria wizualna, nie OEM.
- Praktyczny zakres obejmuje korpus600×400×350 mm / front18 mm / masa4 kg. Dodatkowy stabilizator szerokiego mebla pozostaje ostrzeżeniem poza zwykłym zakresem; jego długości/położenia i operacji nie wyprowadzamy z proporcji.

## Blum AVENTOS HS top — wariant z pozycjonowaniem

- **Źródło:** TD-144/4 EN/04.26: tabela zamówieniowa rozdziela mocowanie na wstępnie zamontowane śruby systemowe i mocowanie wkrętami do płyt z pozycjonowaniem. Resolver używa dla wariantu wkrętowego SKU 22S2201/22S2501/22S2801, a nie grupy 22S…11.
- Karta podaje cztery wkręty 609.1x00 na stronę drewnianego frontu; dla praktycznego standardu18 mm przyjmujemy MATRIX GP3517SBO, osiem sztuk. Ich lokalizacje, BOM, znaczniki, rysunki i ruch są w głównym Studio.
- Rozmiar wkrętów korpusowych zestawu nie został potwierdzony w przejrzanym rysunku. Zostają osiem zwymiarowanych pozycji wkręcania oraz BOM z rozmiarem `unknown`; nie pokazywać fikcyjnych trzpieni/łbów i nie deklarować PASS dla kompletnej kwalifikacji HS.

## Blum TANDEM 560F — dopasowanie skrzynki a wariant mocowania

- Oficjalny katalog [str. 454](https://publications.blum.com/2026/catalogue/pl/454/) potwierdza SKU 560F2500B–560F6000B jako parę prowadnic BLUMOTION 30 kg; [str. 455](https://publications.blum.com/2026/catalogue/pl/455/) potwierdza ściany17–19 mm, SKW=LW−49 (+0/−1,5), SKL=NL−10 i minimalną zabudowę NL+3. [Str. 477](https://publications.blum.com/2026/catalogue/pl/477/) pokazuje warianty wkrętów A/B, ale konfiguracja produktu i długość korpusu nie wyznaczają same bezpiecznie wybranego wariantu ani wszystkich lokalnych punktów UVN.
- Wspólny wewnętrzny generator Cabinet wykorzystuje tylko powyższe równania do skrzynki; dane wierceń prowadnicy, wkręty rzeczywiście użyte i zakres ruchu pozostają unknown. Nie kopiować wzorów innych długości. Dla TIP-ON źródła [str. 536](https://publications.blum.com/2026/catalogue/pl/536/) i [537](https://publications.blum.com/2026/catalogue/pl/537/) potwierdzają odrębne SKU 560F2500T–560F6000T bez BLUMOTION, sprzęgło T51.1700.04 i zalecany synchronizator T57.1140S dla LW≤1179 mm; nie mieszać z wariantem B.

## Drewniana szuflada w Studio — wizualizacja prowadnic

- Studio pokazuje wybraną prowadnicę jako cztery renderer-only prostokątne człony: stały i ruchomy po każdej stronie skrzynki. Przekrój wizualny 6×10 mm, pionowe położenie `floorY + min(0.35 × height, 40 mm)` oraz odsunięcia X są wyłącznie czytelnym symbolem; nie są wymiarami producenta ani pozycjami montażowymi. Człony ruchome korzystają z tego samego poglądowego grafu wysuwu co skrzynka.
- Człony prowadnic nie są formatkami, operacjami, wkrętami, kolizją ani pozycjami w BOM. Zestawienie Studio wymienia SKU i znaną jednostkę pary, a brak jednostki handlowej/wkrętów oznacza jawnie; nie dopisuje pozycji na podstawie samego profilu 3D. Wszystkie dane montażowe pozostają unknown do przypięcia tabeli stacji do konkretnej lokalnej powierzchni i krawędzi szuflady.
