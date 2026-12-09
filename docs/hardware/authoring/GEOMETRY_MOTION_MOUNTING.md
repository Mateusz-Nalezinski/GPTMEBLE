# Geometria, mechanika i mocowania — wymagania wizualno-techniczne

Wszystkie diagramy poniżej są schematami koncepcyjnymi, nie rysunkami OEM ani dowodem wymiarów.

## 1. Model schematyczny, ale rozpoznawalny
Zawias musi przypominać realny zawias puszkowy: zagłębiona puszka z kołnierzem, ramię o charakterystycznym przekroju, prowadnik, widoczne sworznie i ruchome człony, śruby regulacyjne jeśli udokumentowane, wkręty puszki i prowadnika. Prowadnica: profile zagnieżdżone, odpowiednie segmenty, miejsca montażu, wkręty, opcjonalne uproszczone kulki/zaślepki jeśli wnoszą informację. Wkręt: łeb (typ jeśli znany), trzpień, uproszczony koniec, opcjonalne schematyczne zaznaczenie gwintu bez siatki śrubowej. Nie zastępować całego okucia pojedynczym pudełkiem, jeśli dokumentacja pozwala na rozpoznawalny model.

```mermaid
flowchart LR
 subgraph F["Nieruchoma płyta korpusu"]
 P["Prowadnik"] --- PS["Wkręty prowadnika"]
 end
 subgraph L["Ramię i mechanizm"]
 A["Ramię"] --- L1["Człon 1"]
 A --- L2["Człon 2"]
 end
 subgraph D["Ruchomy front"]
 C["Puszka + kołnierz"] --- CS["Wkręty puszki"]
 end
 P --- A
 L1 --- C
 L2 --- C
```
W stanie zamkniętym puszka osadzona w płycie, prowadnik przy boku. Po otwarciu nie odrywać puszki od frontu ani prowadnika od korpusu. Wkręty poruszają się z własnym komponentem. Osie współdzielone mają pokrywać się w całym zadeklarowanym ruchu (w przypadku prawdziwego modelu przegubowego). Kontrola styku nie może uznawać zamierzonego osadzenia puszki i wkrętu za błąd kolizji.

## 2. Zestaw prymitywów
| Prymityw / operacja | Zastosowanie |
|---|---|
| box, cylinder, tube, cone/frustum | korpusy, puszki, sworznie, końcówki |
| L/U profile, extruded polygon | prowadnice, ramiona, blachy |
| otwór kołowy i prosty wycięty obrys | charakterystyczne otwory, kołnierze |
| screw/fastener proxy | łeb, trzpień, długość, kierunek |
| group, repeat, transform, mirror | powtarzalne elementy i lewa/prawa strona |

Preferować proste kontury z otworami i ekstrudowanie zamiast dowolnego CSG. Ograniczyć segmenty i liczbę wierzchołków. Każda bryła ma lokalny układ, componentId, material/finish i status dokładności. Ozdobne zaokrąglenia opcjonalne, bez zmiany wymiaru technicznego. Geometria wizualna, kolizje i obróbka to różne reprezentacje wspólnej definicji. Przybliżony kontur nie tworzy automatycznie wiercenia.

## 3. Mechanika
```mermaid
flowchart TD
 S["Parametr użytkownika 0..1"] --> M["Zadeklarowany typ mechanizmu"]
 M --> R["Revolute: oś + kąt"]
 M --> P["Prismatic: oś + skok"]
 M --> T["Telescopic: segmenty + zależności"]
 M --> F["Planar multi-link: osie i długości"]
 M --> K["Keyframes: pozy + interpolacja"]
 R --> O["Pozy komponentów"]
 P --> O
 T --> O
 F --> O
 K --> O
 O --> V["Wspólne pozy 3D / kolizje / powiązane płyty"]
```
- Obrót: oś, punkt, zakres, kierunek, stan zamknięty. Przesunięcie: kierunek i skok. Prowadnica: nieruchomy segment na korpusie, środkowy i wewnętrzny na odpowiednich etapach; szuflada śledzi ostatni segment. Otwory i śruby należą do właściwego segmentu. Nie zakładać automatycznie 1/2 skoku segmentu środkowego jako wartości producenta.
- Zawias puszkowy: przynajmniej semantyka puszka/front, baza/korpus, ruchome człony. Gdy osie znane, solver planarnego mechanizmu wieloczłonowego (zamknięcie pętli, długości, wybór ciągłej gałęzi rozwiązania, brak przeskoku, zakres i wykrycie nierozwiązywalnej pozycji). Nie każda konstrukcja jest prostym czteroprętem; nie wymuszać topologii niezgodnej ze źródłem.
- Gdy brakuje osi: jawny model poglądowy z ograniczonymi pozycami/klatkami i interpolacją transformacji; rozróżnić pozy udokumentowane i autorskie przybliżenia. Zachować przymocowanie do płyt; nie udawać dokładności przegubów. Nie wyprowadzać prześwitów produkcyjnych z interpolacji.
- Osobne mechanizmy do klap, push i nóżek w przyszłości; obecny etap wymaga podstaw używanych w referencyjnych produktach. Nie budować symulatora sił, sprężyn, tłumików ani tarcia. Ruch tłumienia może być wizualny, nie certyfikuje parametrów.
- Kontrola kolizji na wielu pozycjach i konserwatywnych obwiedniach; dla modelu przybliżonego tylko diagnostyka. Nie twierdzić, że próbki dowodzą braku kolizji pomiędzy nimi.

## 4. Mocowanie — jedna definicja generuje wszystkie wyniki
```mermaid
flowchart TD
 A["Kotwa na komponencie: punkt + oś"] --> R["Rozwiązanie docelowej płyty i ramy UVN"]
 R --> S["Wkręt: pozycja łba, oś, osadzenie"]
 R --> H["Operacja: powierzchnia, wejście, kierunek"]
 S --> V["Model 3D przy komponencie"]
 S --> B["BOM: ilość + SKU lub nierozwiązane wymaganie"]
 S --> C["Kontrola zakotwienia / przebicia"]
 H --> D["Rysunek A/B/krawędzi"]
```
Przekrój ideowy (nie w skali):
```text
             łeb wkrętu
              ┌─────┐
  okucie ─────┴──┬──┴──────  powierzchnia osadzenia
  płyta A ═══════╪═════════  wejście, kierunek do wnętrza
                 │
                 │ trzpień / zakotwienie
                 ▼
  płyta B ═════════════════  kontrola pozostałej grubości
```
Kotwa wskazuje komponent, rolę rzeczywistej płyty, powierzchnię, lokalny punkt i kierunek. Wkręt posiada osobne: średnica, długość (konwencja pomiaru dla łba), geometria łba, grubość mocowanego okucia, głębokość osadzenia, zakotwienie, pilot i źródło. Średnica otworu w okuciu, średnica wkrętu i pilot to trzy różne fakty. Wymagania niepełne są jawne; wizualny proxy wkrętu (np. neutralny kolor i oznaczenie koncepcji w Lab) nie tworzy zatwierdzonego wiercenia, ilości z nieznanego wzoru ani zakupowego SKU. Nie wymyślać np. 3,5×16 tylko dlatego, że często się stosuje. Jeśli liczba i pozycje znane, pokazać je, nawet gdy długość nieznana. Jeśli nie, pokazać brak, nie wymyślać miejsc.

Zachować istniejące RH mm X/Y/Z i UVN, A=N=T, B=N=0, krawędzie U0/U1/V0/V1; lustrzane osadzenie liczyć raz. Oś wejścia w płytę nie zależy od widoku kamery. Testować lewy/prawy zawias, płytę obróconą, mocowanie z obu stron, grubość 16/18/19 tam, gdzie dopuszcza ją dokumentacja, i wykrywanie przebicia. Wszystkie operacje muszą mieć stabilne ID, wskazywać rzeczywistą formatkę i pochodzić z tych samych parametrów co mocowania.

## 5. Hardware Lab
Przy samym okuciu: 3D, rzuty front/bok/góra, osie, podział na komponenty, zoom/fit. Przy montażu: przykładowy korpus/front, przezroczystość płyty, tryb rozstrzelony (wyłącznie prezentacja), kontrolka ruchu 0..100%, widoczne wkręty i położenie otworów, panel braków i źródeł, BOM, rysunki. Porównanie zamknięte/otwarte. Akceptacja do biblioteki oznacza przyjęcie definicji do użycia w zadeklarowanym zakresie, nie zgodę produkcyjną. Nie dodawać drugiego Lab.
