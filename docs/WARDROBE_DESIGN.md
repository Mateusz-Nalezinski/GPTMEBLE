# Szafy na wymiar w GPTMEBLE

Opracowanie techniczne na podstawie poradnika Tomasza Wasiaka *Jak zrobić szafę na wymiar* (2022). Odsyłacze wskazują strony drukowane. W analizowanym PDF dodaj 2 do numeru strony. Wszystkie długości w mm.

Dokument służy do projektowania i pisania testów. Nie opisuje stanu wdrożenia. Wnioski dla GPTMEBLE i przypadki graniczne są własnym opracowaniem. Wzory geometryczne obowiązują dla wskazanej konstrukcji. Zakresy ergonomiczne traktuj jako podpowiedzi. Wymiary montażowe zależą od konkretnego okucia, wariantu i karty producenta. Zachowaj zasady [kwalifikacji okuć](hardware/selected/qualification.md).

## 1. Od pomiaru do gabarytu

**POM-01 · Pomiar z lokalizacją** (s. 22–28, 34–42, 115–117, 275–276). Przy każdym pomiarze zapisz miejsce, kierunek, bazę i stan wykończenia. Zmierz szerokość na kilku wysokościach z przodu i z tyłu, sprawdź pion ścian oraz poziom posadzki i sufitu. Zapisz grubości przyszłych warstw. Dla każdej części sprawdź najmniejszy dostępny wymiar w zajmowanym obszarze i na drodze montażu. Przy wspólnej poziomej podstawie porównaj najniższy sufit z najwyższą podłogą we wspólnym układzie wysokości. Mogą wypaść w różnych miejscach.

**POM-02 · Przeszkody** (s. 39–41, 126–127, 132–134, 275–280). Rozróżnij objętość przeszkody, obszar potrzebny do obsługi oraz obszar ruchu. Uwzględnij opaski drzwi, parapet, listwy, oprawy, włączniki, rewizje i zawory. Wycięcie opisz względem lokalnego narożnika formatki. Sprawdź dostęp po zamontowaniu półek. W przykładzie włącznik 603 od ściany ogranicza projekt do 600. Pozostałe 3 wymagają sprawdzenia na miejscu.

**GAB-01 · Łańcuch wymiarów** (s. 17–19, 118–126, 304–309). Dla osobnych korpusów sumuj ich pełne szerokości oraz dołożone boki i blendy. W zabudowie ze wspólnymi przegrodami każdą płytę licz raz. Dla pleców nakładanych dodaj ich grubość, dla wpuszczanych sprawdź pozycję rowka i rzeczywistą przestrzeń za szufladą. Głębokość całkowita obejmuje również odstęp od ściany i system zamknięcia. Sprawdź osobno wystający uchwyt.

| Układ | Kontrola rachunkowa | Wniosek |
|---|---|---|
| Boki dekoracyjne | 19 + 2402 + 19 = 2440 | Fronty rozlicz względem przykrywanego pola |
| Zabudowa z siedziskiem | 50 + 3 × 600 + 20 = 1870 | Przy dostępnych 1903 pozostają 33 do zagospodarowania |
| Plecy nakładane | 7 + 3 + 570 + 2 + 18 = 600 | Kolejno dystans, HDF, korpus, luz i front |
| Wnęka z torami | 600 − 90 = 510 | Sprawdź ubrania na wieszakach przy zamkniętych drzwiach |

## 2. Rozplanowanie wnętrza

**ERG-01 · Wymiary orientacyjne** (s. 12–18, 45, 50, 88, 128–131). Przy drążku równoległym do frontu zacznij od 560–600 głębokości wnętrza. Przy mniejszej sprawdź szerokość wieszaka z ubraniem i rozważ wysuwany drążek prostopadły. Dla krótkiej odzieży przewiduj 1000–1100 wysokości, dla długiej 1300–1800. Przy rozpiętości drążka powyżej 1200 sprawdź dodatkową podporę i obciążenie. Typowe odstępy półek to 280–350, w górnym schowku 450–550. Dla deski do prasowania zmierz złożony przedmiot i sprawdź drogę wyjęcia.

**POL-01 · Równe pola** (s. 129, 316). X to światło pomiędzy istniejącymi ograniczeniami. Dla n dodatkowych półek otrzymujesz n+1 prześwitów. Wysokość prześwitu wynosi (X − suma grubości półek)/(n+1). Nie odejmuj ponownie wieńców. Dla jednakowej grubości t i prześwitu a spód półki i licz od dołu jako i×a + (i−1)×t, od i=1. Sprawdź dodatnie światło, a po zaokrągleniu ponownie zsumuj wszystkie pola.

## 3. Fronty i dostęp do wyposażenia

**FR-01 · Szczeliny** (s. 118–120, 144–145, 152–154). Dla k równych frontów w polu B odejmij oba luzy skrajne i k−1 szczelin wewnętrznych, następnie podziel przez k. Dla 2402 i czterech frontów 597 zostaje 14 na pięć szczelin. Przy równym podziale wychodzi 2,8. Gdy wymagane jest dokładnie 3 na każdej szczelinie, szerokość frontu wynosi 596,75. Wskaż jawnie, który wymiar można zmienić. Dla wspólnej przegrody suma dwóch nałożeń i szczeliny musi odpowiadać jej grubości, np. 7 + 3 + 8 = 18.

**FR-02 · Drzwi rozwierane** (s. 23–27, 45–47, 132–134, 222–227). Sprawdź tor narożnika i uchwytu względem ściany, lampy i sąsiedniego frontu. Przy szufladach wewnętrznych sprawdź wystawanie otwartego skrzydła i ramienia zawiasu w światło. Możliwe korekty to dystans od strony zawiasu lub zawias o odpowiedniej geometrii. Sam kąt otwarcia nie potwierdza prześwitu. Po dodaniu dystansu przelicz szerokość skrzynki. Dobierz liczbę zawiasów z uwzględnieniem masy, wysokości i szerokości frontu. Porównaj położenie puszek i prowadników z półkami oraz wieńcami.

**PRZ-01 · Skrzydło i wypełnienie** (s. 228–239). Przykład Sevroll Gemini 18 z profilem Faworyt II i płytą 18. Dla otworu 2415 × 2584, trzech skrzydeł i tabelarycznej korekty Z=36 obliczenia dają szerokość (2415−3+36)/3 = 816 i wysokość 2584−42 = 2542. Wypełnienie ma 816−19 = 797 szerokości i 2542−2 = 2540 wysokości. Nie mnoż ponownie Z przez liczbę styków. Dla innych profili, liczby torów lub lustra pobierz właściwe dane systemu. Zmierz oddzielnie rozstaw ścian u góry i na dole, dobierz wózki do toru.

**PRZ-02 · Dostęp po przesunięciu** (s. 54–55, 277–279). W układzie z rysunku na s. 278 dwa skrzydła zasłaniają łącznie 2d. Zostaje S−2d = 1764−2×611 = 542. Po przykładowej rezerwie 18 zostają 524. Dla innych układów wyznacz rzeczywiste przedziały odsłonięcia po przesunięciu skrzydeł. Sprawdź, czy cały obrys wysuwu z luzem mieści się w jednym dostępnym przedziale przy osiągalnym ustawieniu drzwi. Powtórz dla pantografu, kosza i wysuwanej półki. Dwa rozłączne prześwity nie sumują się użytkowo.

## 4. Szuflady i formatki

**SZ-01 · Prowadnice boczne** (s. 139–145, 166–169, 202–205). W przykładzie światło modułu wynosi 574, para prowadnic zajmuje 27, boki skrzynki mają po 18. Skrzynka na zewnątrz ma 547, a element pomiędzy bokami 511. Dla głębokości skrzynki 550 i cofnięcia nakładanego dna po 2 z każdej krawędzi HDF ma 543 × 546. Front wewnętrzny przy luzach po 3 ma szerokość 568. Rozróżniaj wszystkie cztery szerokości w zestawieniu.

**SZ-02 · Dolny montaż** (s. 146–150, 309). Dla opisanego wariantu TANDEM z bokami 18 rachunek daje 600−36−13−36 = 515 między bokami szuflady. Na s. 147 występuje omyłka w opisie sumy luzów. Dwa razy 6,5 daje 13, co potwierdza s. 309. Nie kopiuj wartości 11. W przykładzie z s. 150 przy głębokości 580 po odjęciu 25 i 3 pozostaje 552 (w druku 557). Prowadnica nominalna 550 nadal się mieści, bok w tym wariancie ma 540. Przed rozkrojem potwierdź kod prowadnicy, grubość boków, położenie dna, zaczepy i wymagane miejsce za szufladą.

**ROZ-01 · Zamówienie** (s. 137–138, 155–176). Zachowaj identyfikator modułu i części, liczbę sztuk, dekor, rzeczywistą grubość, kierunek usłojenia, wymiary gotowe i opis czterech krawędzi. Przy dekorze kierunkowym pierwszy wymiar w konwencji poradnika biegnie wzdłuż słojów. Nie sortuj wymiarów według długości. Potwierdź z zakładem, czy oczekuje wymiaru gotowego czy surowego i kto kompensuje obrzeże. Odróżnij elementy lustrzane, wycięcia oraz strony wierceń. Grupuj dopiero po porównaniu obróbki.

## 5. Montaż i odbiór

1. **Przygotowanie** (s. 179–221). Dla każdej formatki zaznacz przód, dół i stronę obróbki. Osie podawaj od jednej bazy. Przykład półki o spodzie na 428 i trzpieniu w osi płyty 18 daje 437. Przy obustronnym wierceniu wspólnej przegrody sprawdź głębokości i kolizje trzpieni. Rozstawów pojedynczego złącza nie przenoś na inne modele.
2. **Korpus** (s. 202–205, 245–257, 313–324). Sprawdź miejsce na montaż, poziom podstawy, pion boków, szerokości u góry i u dołu oraz przekątne przed ostatecznym zamocowaniem pleców. Zweryfikuj cofnięcie prowadnic względem frontu. Dopasuj blendy do rzeczywistych ścian i płaszczyzny zamkniętych frontów.
3. **Zabudowa z siedziskiem** (s. 301–336). Rozróżnij segmenty stojące i wiszące. Położenie szyny wyznacz z konkretnej zawieszki i odsunięcia od sufitu. Sprawdź dostęp do regulacji i możliwość zawieszenia. Sam rozkrój nie potwierdza nośności siedziska ani mocowań.
4. **Próba funkcjonalna** (s. 258–272, 331–336). Ustaw szczeliny, sprawdź domykanie, skok mechanizmu naciskowego, pełny wysuw każdego elementu i dostęp do instalacji przy założonych drzwiach. Brak danych o ruchu oznacz jako wymagający sprawdzenia.

## 6. Przypadki kontrolne dla przyszłych testów

Dane przykładowe w mm. Ostatnie dwa przypadki sprawdzają tę samą szerokość przy różnym położeniu. Przedział ruchu zawiera wymagany luz. Są to dane do testów geometrii, bez kwalifikacji montażowej i bez zmian formatu projektu.

```json
[
  {"id":"POL-01","clear":984,"thickness":[18,18],"expectedGaps":[316,316,316],"expectedBottoms":[316,650]},
  {"id":"FR-01","field":2402,"count":4,"gaps":[3,3,3,3,3],"expectedWidth":596.75},
  {"id":"SZ-01","opening":574,"pair":27,"side":18,"expectedOuter":547,"expectedInner":511},
  {"id":"SZ-02","depth":580,"frontReserve":25,"rearReserve":3,"expectedAvailable":552},
  {"id":"PRZ-02a","free":[0,542],"moving":[9,533],"expectedFits":true},
  {"id":"PRZ-02b","free":[0,542],"moving":[25,549],"expectedFits":false}
]
```
