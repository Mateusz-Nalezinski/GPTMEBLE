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
- **Źródło i zakres:** katalog Blum 2027/28 (strony planning 38/40 oraz aktualny rysunek montażowy boku) i zachowana karta planowania TD-113/1. Wartości obsługuje `src/hardware/authoring/aventos-planning.ts` przez istniejący Cabinet front resolver. Odbiór ogranicza się do standardowego korpusu overlay, wymiarów i obciążeń w zakresie HK top; motion pozostaje poglądowe.
- **Ograniczenia:** śruby wkręcane w płytę, piloty i fizyczne osadzenie nie są kwalifikowane; `productionReady=false`. Przeglądarkowa kontrola głównego edytora pozostaje do wykonania.

## Blum TANDEM 560F — dopasowanie skrzynki a wariant mocowania

- Oficjalny katalog [str. 454](https://publications.blum.com/2026/catalogue/pl/454/) potwierdza SKU 560F2500B–560F6000B jako parę prowadnic BLUMOTION 30 kg; [str. 455](https://publications.blum.com/2026/catalogue/pl/455/) potwierdza ściany17–19 mm, SKW=LW−49 (+0/−1,5), SKL=NL−10 i minimalną zabudowę NL+3. [Str. 477](https://publications.blum.com/2026/catalogue/pl/477/) pokazuje warianty wkrętów A/B, ale konfiguracja produktu i długość korpusu nie wyznaczają same bezpiecznie wybranego wariantu ani wszystkich lokalnych punktów UVN.
- Wspólny wewnętrzny generator Cabinet wykorzystuje tylko powyższe równania do skrzynki; dane wierceń prowadnicy, wkręty rzeczywiście użyte i zakres ruchu pozostają unknown. Nie kopiować wzorów innych długości. Dla TIP-ON źródła [str. 536](https://publications.blum.com/2026/catalogue/pl/536/) i [537](https://publications.blum.com/2026/catalogue/pl/537/) potwierdzają odrębne SKU 560F2500T–560F6000T bez BLUMOTION, sprzęgło T51.1700.04 i zalecany synchronizator T57.1140S dla LW≤1179 mm; nie mieszać z wariantem B.
