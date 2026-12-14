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

## Blum TANDEM 560F — znaczniki montażu w Studio

- Tabela montażu prowadnic na drukowanej stronie 477 katalogu Blum 2027/28 podaje osobne wzdłużne stacje dla grup NL250–270, 300–350, 400, 450, 500–550 i 600. W kodzie odwzorowano dokładne stacje z `docs/hardware/selected/local-drawing-audit.md`; rysunek w Studio przypisuje je do stabilnych ID boków korpusu. Wariant A tabeli określa wkręt do płyty wiórowej Ø4×15 mm.
- Przyjęto po jednym oznaczeniu na każdą zapisaną stację i stronę. Nie generujemy wierceń pilotujących ani operacji CNC. Nominalny rozmiar wkrętu jest pokazany w BOM, ale producent/SKU pozostają nieprzypisane; brak dokładnej geometrii łba nie zmienia tego wyboru.
- Katalog na stronie 454 wskazuje sprzęgła T51.1700.04 jako akcesoria zamawiane osobno L/P. BOM zawiera dwie sztuki. W 3D są symbolem przy przedniej części boków; szczegółowej osi ich wkrętów nie przenosimy z wymiaru55 ani bez osobnej weryfikacji szablonu T65.1000.02.
- Stacje U są liczone od przedniej krawędzi boku korpusu. Pionowa współrzędna korzysta z istniejącej reguły ustawienia schematycznej prowadnicy (`floorY + min(0,35 × wysokość skrzynki, 40 mm)`). To baza projektu dla podglądu/znacznika, nie wymiar Blum ani dokładna oś konkretnego otworu w profilu.
- 3D pokazuje po jednym uproszczonym wkręcie na oznaczenie; średnica nominalna i długość są znane, kształt łba oraz rzeczywiste osadzenie w profilu i drewnie są wizualnym przybliżeniem. Nie obliczamy przebicia na podstawie nieznanej konwencji długości producenta wkrętu; konfiguracja wymaga boku korpusu co najmniej16 mm.
- To wystarcza do praktycznego rysunku znakowania i BOM dla wybranego TANDEM 560F, ale pozostawia `productionReady=false`. Rzeczywista wysokość otworów względem korpusu, profil prowadnicy, otwory pod sprzęgła oraz fizyczna próba pozostają poza tym uproszczonym zakresem.

## AVENTOS HS top — wkręty zestawu i rysunki montażowe

- Dla montażu z pozycjonowaniem przyjmujemy osiem wkrętów do płyty wiórowej Ø4×35 mm (cztery na bok). Katalog Blum 2027/28, drukowana strona 26, podaje ten wymiar dla zestawu wkrętowego 22S2500. Obecny arkusz TD-144/4 identyfikuje wariant mechanizmu jako 22S2501; przypisanie wymiaru zestawu 22S2500 do tej aktualnej pozycji jest jawne i wymaga potwierdzenia SKU przy zakupie.
- Zwymiarowane punkty mechanizmu są rysowane jako miejsca wkręcania; nie tworzymy otworów pilotujących, bo źródło ich nie wymaga ani nie wymiaruje. W BOM podajemy liczbę i nominalny rozmiar, a 3D pokazuje symboliczne łby wkrętów. Oś/penetracja nie jest modelowana, dopóki grubość mocowania i rzeczywisty tor nie są potwierdzone.
- Wymiary ustawienia mechanizmu pochodzą z planowania HS; ruch pozostaje podglądowy, a `productionReady=false`. Wkrętów 4×35 nie traktujemy jako potwierdzenia braku przebicia w każdej płycie.
- W ramach złagodzonego kryterium właściciela przyjmujemy przeniesienie rozmiaru Ø4×35 z katalogowego zestawu 22S2500 na bieżący 22S2501 jako **założenie warsztatowe**, nie parametr producenta. Runtime ujawnia to w BOM, stosuje tylko standardowy front18 mm i pokazuje znaczniki zamiast pilotów/trzpieni. W standardzie 600×600×350 mm dobór, BOM, rysunki, zapis i poglądowy ruch do105° działają w Studio; status praktyczny PASS nie podnosi `productionReady`.

## Blum AVENTOS HK-XS — mocowanie standardowe MD0/K0

- **Źródła montażu:** [katalog Blum PL 2027/28, s.56](https://publications.blum.com/2026/catalogue/pl/56/) oraz [instrukcja standardowego HK-XS, s.2](https://d2.blum.com/services/BEC003/aventoshk-xsnarrowalum_ma_dok_bus_%24sen-us_%24aof_%24v1.pdf). Wartości lokalnych punktów są przeniesione z `docs/hardware/selected/local-drawing-audit.md`, bez odczytu proporcji z obrazka.
- W głównym Studio resolver wybiera 20K1101/1301/1501 według dwustronnego LF, a zestaw rysuje dwa miejsca mocowania 20K5101 na każdym boku: d=37, t=137+MD+K+SOB oraz t+32. Dla tej konfiguracji obowiązuje MD0, K0, SOB18. Na drewnianym froncie 20K4101 ma dwa miejsca na stronę: x=SFA+15,5, y=125,5+MD+K oraz y+32. LT100 i K9,5/18 nie są obsługiwane tym wzorem.
- Do czterech punktów na bok i front wybieramy warsztatowo MATRIX GP3517SBO Ø3,5×17 mm, 8 sztuk łącznie. Są to znaczniki miejsca wkręcania; nie tworzymy niepotwierdzonych pilotów. Rysunki formatki i BOM pokazują ten sam układ. Schematyczne korpusy, ramiona i ograniczenie ruchu do 105° działają w Studio; przebieg jest przybliżony i nie potwierdza kolizji ani dokładnej pozycji końcowej.
- Zawiasy 71B3550 i płytki 175H3100 są teraz wpięte na poziomej osi klapy w tym samym planie: puszka 35×11,7 mm przy K4, raster mocowania puszki 45/9,5, płytka 20/32 na spodzie wieńca. Rozstaw stacji po szerokości przyjmuje warsztatowo 100 mm od końców i równy podział; liczba 2/3/4 wynika z planu szerokości/LF. MATRIX GP3516SBO 3,5×16 jest wyborem projektu dla puszki, GP3517SBO 3,5×17 dla płytki; rozmiary są widoczne na rysunkach i BOM, piloty pozostają nieznane. 3D pokazuje symboliczne puszki/płytki, a puszka porusza się z frontem przy wspólnym poglądowym ruchu do105°. Praktyczny PASS dotyczy standardowego wariantu 600×300×350 mm, grubość18 mm, MD0/K0/SOB18. Nie jest to kinematyka OEM ani kwalifikacja produkcyjna; `productionReady=false`.

## GTV MODERN SLIDE PRO — praktyczny montaż prowadnicy do drewnianej skrzynki

- **Źródło:** [oficjalna karta GTV, strony 1–2](https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/PB-3D0SHX18PRO_H_karta%20techniczna_PL_EN_RU.pdf). Potwierdza parę prowadnic, parę sprzęgieł L/P ze śrubami, wymiary skrzynki i rysunek otworów prowadnicy. Obsługiwany katalog obejmuje NL300–550.
- Wspólny Drawer wyświetla po trzy znaczniki na każdej formatce boku, w odległościach 37, 165 i 261 mm od przedniej krawędzi. To wybór jednego punktu montażowego na każdą z trzech stacji wymiarowanych jako 37 mm + 128 mm + 96 mm. Rysunek pokazuje również raster 32 mm i 12 otworów Ø6; nie interpretuje ich jako 12 obowiązkowych wierceń w korpusie.
- Przyjmujemy warsztatowo pionowy datum środka uproszczonej prowadnicy `floorY + grubość dna + 20 mm` oraz wkręt MATRIX GP3516SBO Ø3,5×16 do boku18–19 mm. Karta GTV nie określa tego pionowego datum ani wkrętu do boku; oba wybory są jawnie oznaczone jako warsztatowe. Znaczniki nie tworzą otworów pilotujących ani operacji CNC.
- BOM rozróżnia wkręty MATRIX od sprzęgieł L/P dołączonych do zestawu prowadnic. Model 3D pokazuje uproszczone stałe i ruchome człony oraz sprzęgła przypięte do ruchomej skrzynki. Przesuw jest poglądowy. `productionReady=false`; przed produkcją trzeba sprawdzić wysokość prowadnicy, wybrany otwór montażowy i wkręty z fizycznym zestawem.

## Blum TANDEM 560F TIP-ON — ręczny wybór i podgląd nacisku

- Oficjalne pozycje `560F{NL}0T`, dopasowanie skrzynki i zalecenie synchronizatora pochodzą z katalogu Blum 2027/28, strony drukowanej536–537; mapa stacji korpusu używa wspólnej tabeli 560F s.477. SKU TIP-ON jest dostępne w ręcznym wyborze Drawer, ale automatyczny dobór go nie proponuje bez intencji użytkownika.
- W aplikacji po wybraniu wariantu pokazujemy jego parę prowadnic oraz osobną parę sprzęgieł T51.1700.04, znaczniki wariantu A Ø4×15, rysunki formatki i podgląd 3D. Przycisk „naciśnij front” jedynie uruchamia poglądowy wspólny wysuw do 100% i pozwala go zamknąć.
- Pozycje pionowe prowadnic i punkty na skrzynce dla sprzęgieł pozostają warsztatowe/unknown. Nie tworzymy pilotów. Ruch nie odwzorowuje sprężyny, odskoku ani skoku OEM i nie jest kontrolą kolizji. `productionReady=false`.


## GTV MODERN BOX A/B/C — praktyczny zakres Studio v5

- **Źródło danych katalogowych:** [GTV 2020, karta MODERN BOX, PDF s. 6–8](https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/Karta_techniczna_2020_190-197.pdf). Wspólny resolver wykorzystuje bok NL−3, dno (LW−86)×(NL−24), tył (LW−97)×H, płytę 16 mm i minimalną głębokość NL+5; H tyłu A/B/C wynosi 84/135/199 mm. Minimalne otwarcia A/B/C wynoszą 96,5/160/224 mm. Zakres długości A/C: NL250–550; B: NL300–550.
- **Zestawianie:** `PB-D-KPL{NL}{A|B|C}` jest raportowany jako jeden komplet L/P. Wkręty do korpusu nie są przypisane przez kartę do jednoznacznego SKU i pełnego układu otworów.
- **Założenia warsztatowe widoczne w aplikacji:** pierwszy punkt 37 mm od przedniej krawędzi pochodzi z rysunku. Drugi punkt NL−37 mm i pionowy środek boku są czytelnie oznaczone jako wybór warsztatowy. Przyjęto po dwa znaczniki na bok oraz MATRIX GP3516SBO Ø3,5×16 mm dla korpusu 18 mm. Znaczniki nie tworzą otworów pilotujących ani CNC.
- **Mocowanie frontu:** Ø2×12 mm i pionowe 47,5/79,5 mm pochodzą z karty. Poziome 15,5 mm odwzorowano od krawędzi frontu jako założenie; SVG pokazuje markery z etykietą, bez operacji CNC.
- **Szerokość:** formatki używają LW z formuł OEM jako wewnętrznej szerokości korpusu. Sformułowanie ograniczenia szerokości względem NL nie ma w użytym rysunku jednoznacznego datum; implementacja zgłasza to w ograniczeniach, zamiast wymyślać niezależny wymiar zestawu.
- **3D i ruch:** boczne profile metalowe są lekką bryłą podglądową 14×wysokość boku×(NL−3) mm; ich grubość 14 mm jest reprezentacją wizualną, nie wymiarem OEM. Dno, tył, front, wkręty, profile i front przesuwają się wspólnym grafem; wysuw jest ilustracyjny i nie deklaruje skoku producenta.
- **Ograniczenia odbioru:** rysunki pokazują pozycje wkrętów na stabilnych ID boków, ale nie generują pilotów/CNC. Dostępność kolorów i wariantów poza standardowym szarym SKU nie jest rozszerzana. Brak pomiaru egzemplarza oraz pełnej mapy montażowej OEM; `productionReady=false`.


## GTV AXIS PRO A/B/C/D — praktyczny zakres Studio v5

- **Źródła:** karta GTV AXIS PRO, s. 3/6/8/9 oraz instrukcja katalogowa. Wykorzystano istniejący `resolveAxisProPanels`: płyta 16 mm, bok wysokości 86/120/168/200 mm i długości NL−7, dno (LW−75)×(NL−24), tył (LW−87)×H 84/116/167/199 mm, minimalna głębokość NL+10 i wysokość 115/147/198/230 mm. Zestaw to `PB-AXISPRO-KPL{NL}{A|B|C|D}` w domyślnym wariancie szarym.
- **BOM:** komplet producenta jest jedną pozycją L/P. Wkręty typów A/B w liczbie 4+18 dla A/B i 8+18 dla C/D pokazano jako zawartość zestawu; wymiary typów A/B pozostają unknown. Cztery MATRIX GP3516SBO Ø3,5×16 mm to odrębny wybór warsztatowy mocowania do boku korpusu 18 mm.
- **Punkty korpusu:** dwa znaczniki na każdą stronę, 37 mm od frontu oraz NL−37 mm z pionowym środkiem boku, są rozmieszczeniem warsztatowym; nie są pełną mapą wierceń OEM i nie generują pilotów/CNC.
- **Punkty frontu:** pionowy układ źródłowy to 47,5/79,5 mm dla A/B oraz 47,5/79,5/143,5/175,5 mm dla C/D, Ø2×12 mm. Ponieważ rysunek odnosi pozycję poziomą do linii NF, Studio pokazuje markery przyjęte 15,5 mm od krawędzi panelu jako założenie warsztatowe. Dla C/D wysokość frontu automatycznie podnosi się do 192 mm, aby pozostawić margines przy górnym punkcie. SVG zawiera oznaczenia, nie program CNC.
- **3D/ruch:** boki 14 mm mają zwymiarowaną szerokość wg karty; uproszczone człony/klipsy są schematyczne. Wysuw do NL jest poglądowy; fizyczny skok i pełna kinematyka są niepotwierdzone. `productionReady=false`.
