# GPTMEBLE — rozbudowa biblioteki GTV i systemu technologii montażu

## 1. Stan początkowy

Kontynuuj pracę na podstawie aktualnej gałęzi rozwojowej `feat/hardware-engine-gtv` lub jej nowszego następcy.

Przeczytaj:
- AGENTS.md
- docs/UNIVERSAL_CABINET.md
- docs/hardware/HARDWARE_ENGINE.md
- docs/hardware/GTV_CATALOG_ANALYSIS.md
- docs/hardware/MISSING_DATA.md
- docs/hardware/ADDING_PRODUCTS.md

Wykorzystaj lokalny katalog:

`E:\gptmeble\Furniture-Accessories-2025-PL-EN-UA-HU-6.pdf`

oraz oficjalne karty techniczne, instrukcje montażu i rysunki producenta GTV.

## 2. Cel nadrzędny

Rozbudowujemy uniwersalną bibliotekę okuć meblowych, która będzie wykorzystywana do projektowania, wizualizacji oraz przygotowania dokumentacji wykonawczej mebli.

Każde okucie powinno posiadać nie tylko reprezentację graficzną, ale również komplet możliwych do potwierdzenia informacji o sposobie jego zamontowania.

Najważniejszym rezultatem jest powiązanie konkretnego okucia z operacjami technologicznymi wykonywanymi na konkretnych płytach.

Docelowo użytkownik wybiera formatkę i otrzymuje rysunek pokazujący, gdzie dokładnie należy wykonać każdy otwór, rowek lub frezowanie.

## 3. Rozbudowa biblioteki produktów

Przeanalizuj katalog i wybierz najbardziej typowe, uniwersalne rodziny okuć stosowane w produkcji mebli z płyt 16, 18, 19, 22 i 25 mm.

Jeżeli brak danych sprzedażowych, wybieraj produkty według typowości zastosowania, dostępności dokumentacji i uniwersalności. Nie przedstawiaj wyboru jako zweryfikowanego rankingu popularności.

Proponowany zakres:

| Rodzina | Cel początkowy |
|---|---:|
| Zawiasy nakładane | 5 |
| Zawiasy bliźniacze | 3 |
| Zawiasy wpuszczane | 3 |
| Zawiasy kątowe i szerokokątne | 4 |
| Prowadniki zawiasów | 5 |
| Prowadnice kulkowe H45 | 10 |
| Prowadnice ukryte | 10 |
| Uchwyty | 20 |
| Gałki | 5 |
| Wkręty i śruby | 10 |
| Konfirmaty | 5 |
| Kołki | 5 |
| Mimośrody i trzpienie | 5 |
| Podpórki półek | 5 |
| Nóżki regulowane | 5 |
| Zawieszki meblowe | 3 |
| Push-to-open | 3 |

Docelowo około 100 konfiguracji.

Realizuj zadanie partiami według rodzin. Priorytetem jest jakość i kompletność danych montażowych, a nie osiągnięcie liczby produktów za wszelką cenę.

Nie twórz osobnego kodu generatora dla każdego SKU.

## 4. Uniwersalny standard opisu okucia

Każda definicja produktu powinna zawierać:

### Dane identyfikacyjne
- Producent.
- Nazwa.
- SKU.
- Rodzina.
- Wariant.
- Wersja definicji.
- Wersja generatora.
- Jednostki.
- Źródło i numer strony dokumentacji.

### Geometria
- Gabaryty.
- Wymiary montażowe.
- Lokalny układ współrzędnych.
- Punkty bazowe.
- Płaszczyzny montażowe.
- Kierunek montażu.
- Wariant lewy i prawy, jeżeli występuje.
- Uproszczone bryły wizualne.
- Osobne bryły kolizyjne.

### Warunki montażu
- Dopuszczalne grubości płyt.
- Wymagane szczeliny.
- Odległości od krawędzi.
- Głębokość osadzenia.
- Minimalna ilość materiału pozostająca po wierceniu.
- Luzy montażowe.
- Zakres regulacji.
- Kompatybilność z innymi okuciami.
- Warunki obciążenia.

### Mechanika
- Elementy nieruchome i ruchome.
- Osie i punkty obrotu.
- Zakres otwarcia.
- Zakres wysuwu.
- Zależności ruchu.
- Obwiednia przestrzeni zajmowanej podczas ruchu.
- Status dokładności mechaniki.

## 5. Najważniejsze zadanie — otwory technologiczne

Rozbuduj istniejący system machining i operations.

Każde okucie musi mieć możliwość definiowania szablonu operacji technologicznych, z którego silnik automatycznie wygeneruje operacje na rzeczywistych płytach.

Obsługiwane typy:

- Otwór przelotowy.
- Otwór nieprzelotowy.
- Otwór krawędziowy.
- Otwór pilotujący.
- Otwór pod puszkę zawiasu.
- Otwór pod mimośród.
- Otwór pod kołek.
- Otwór pod konfirmat.
- Pogłębienie walcowe.
- Pogłębienie stożkowe.
- Rowek.
- Kieszeń frezowana.
- Wycięcie montażowe.

Każda operacja powinna posiadać:

- Stabilne ID operacji.
- ID okucia, które ją wygenerowało.
- ID konkretnej formatki.
- Typ operacji.
- Powierzchnię formatki.
- Lokalne współrzędne U/V.
- Punkt wejścia narzędzia.
- Kierunek wiercenia.
- Średnicę.
- Głębokość.
- Długość i szerokość dla operacji frezowania.
- Kąt pogłębienia.
- Tolerancję, jeżeli jest znana.
- Informację o przelotowości.
- Informację o stronie wykonywania.
- Powiązanie z mocowaniem.
- Status weryfikacji.
- Źródło danych.

Nie zastępuj nieznanych średnic, głębokości i tolerancji wymyślonymi wartościami.

## 6. Układ współrzędnych formatki

Opracuj jeden spójny i jednoznaczny standard lokalnych współrzędnych produkcyjnych.

Każda formatka musi posiadać:
- Szerokość.
- Długość.
- Grubość.
- Punkt zerowy.
- Osie U, V i N.
- Oznaczenia dwóch powierzchni głównych.
- Oznaczenia czterech krawędzi.
- Kierunek usłojenia.
- Transformację lokalnych współrzędnych do położenia w meblu.

Dokumentacja musi jednoznacznie określać stronę, z której patrzymy na formatkę, oraz sposób przeliczania współrzędnych podczas obrotu i odwrócenia płyty.

Nie dopuść do lustrzanego wykonania otworów wskutek pomylenia powierzchni.

Otwory pozostają powiązane z lokalnymi współrzędnymi formatki, a nie wyłącznie ze współrzędnymi globalnymi sceny 3D.

## 7. Powiązanie operacji z okuciami

Zawias powinien generować operacje na co najmniej dwóch płytach:
- Froncie.
- Boku korpusu lub przegrodzie.

Prowadnica powinna generować operacje na:
- Boku korpusu.
- Boku szuflady.
- Ewentualnie dnie lub tylnej ściance szuflady.

Uchwyt powinien generować operacje na froncie.

Konfirmat, kołek i mimośród powinny generować skoordynowane operacje na wszystkich łączonych płytach.

Nóżka powinna generować operacje na wieńcu dolnym.

Podpórki półek powinny generować operacje na bokach i przegrodach.

Push-to-open powinien uwzględniać położenie mechanizmu i współpracującego elementu na froncie.

Wszystkie operacje muszą automatycznie aktualizować położenie po zmianie parametrów szafki.

Jeżeli określona płyta nie istnieje jeszcze w generatorze cabinet, pozostaw deklaratywne wymaganie montażowe i diagnostykę. Nie generuj fikcyjnej formatki ani fikcyjnych danych produkcyjnych.

## 8. Mocowania

Powiąż okucia z wymaganymi śrubami, wkrętami, kołkami i pozostałymi elementami montażowymi.

Uwzględnij:
- Typ mocowania.
- Liczbę sztuk.
- Średnicę.
- Długość.
- Typ i średnicę łba.
- Rodzaj gwintu.
- Grubość mocowanego okucia.
- Głębokość osadzenia.
- Minimalne zakotwienie.
- Wymagany otwór pilotujący.
- Materiał docelowy.
- Informację, czy mocowanie znajduje się w komplecie.

Rozdziel mocowania wymagane przez producenta od opcjonalnych reguł warsztatowych.

Nie dobieraj wkrętów wyłącznie na podstawie nominalnych średnic.

## 9. Kolizje i poprawność montażu

Rozbuduj testy sprawdzające:
- Przebicie płyty.
- Otwór poza obrysem.
- Zbyt małą odległość od krawędzi.
- Przecinające się otwory.
- Przecinające się wkręty.
- Kolizję wkrętu z puszką zawiasu.
- Kolizję okucia z półką.
- Kolizję prowadnicy z przegrodą.
- Kolizję ruchomego frontu z sąsiednimi elementami.
- Kolizję uchwytu z innym frontem lub ścianą.
- Brak wymaganej przestrzeni montażowej.
- Niezgodność z grubością płyty.

Sprawdzaj cały zakres ruchu, a nie wyłącznie pozycje krańcowe.

Rozróżniaj potwierdzoną kolizję, potencjalną kolizję, zamierzony kontakt i brak wystarczających danych.

## 10. Fundament dokumentacji wykonawczej

Przygotuj niezależny od renderera 3D model danych rysunku technologicznego pojedynczej formatki.

Model powinien umożliwiać przyszłe generowanie:
- Rzutu głównego.
- Widoku przeciwnej powierzchni.
- Widoków krawędzi.
- Przekrojów.
- Wymiarowania otworów od krawędzi.
- Wymiarowania rozstawów otworów.
- Oznaczeń średnic i głębokości.
- Numeracji operacji.
- Tabeli współrzędnych otworów.
- Oznaczenia materiału i oklein.
- Oznaczenia kierunku usłojenia.
- Legendy okuć i mocowań.

Przygotuj prosty generator podglądu SVG pojedynczej formatki z otworami i wymiarowaniem.

Na obecnym etapie nie buduj pełnego edytora dokumentacji technicznej ani rozbudowanego systemu arkuszy.

Wystarczy poprawny, skalowalny rysunek demonstracyjny i model danych przygotowany do przyszłego eksportu SVG, PDF, DXF oraz CNC.

## 11. Graficzna reprezentacja okuć

Zachowaj lekkość aplikacji.

Stosuj:
- Prostopadłościany.
- Cylindry.
- Uproszczone profile.
- Proste bryły parametryczne.
- Współdzieloną geometrię.
- Instancjonowanie powtarzalnych elementów.

Nie modeluj gwintów, kulek łożysk ani drobnych detali ozdobnych bez rzeczywistej potrzeby.

Uproszczona grafika nie może zastępować dokładnych danych montażowych.

## 12. Zarządzanie biblioteką

Przygotuj indeks produktów umożliwiający filtrowanie według:
- Producenta.
- Rodziny.
- SKU.
- Długości.
- Rozstawu.
- Typu montażu.
- Grubości płyty.
- Kąta otwarcia.
- Funkcji dodatkowych.
- Stopnia kompletności dokumentacji.

Waliduj bibliotekę podczas wczytania, a nie przy każdej operacji na szafce.

Przygotuj możliwość dodawania kolejnych producentów i własnych okuć użytkownika.

## 13. Status kompletności danych

Nie traktuj produktu jako kompletnego tylko dlatego, że istnieje jego model 3D.

Rozróżnij:
- Gotowy do wizualizacji.
- Gotowy do parametrycznego rozmieszczenia.
- Posiada potwierdzone współrzędne otworów.
- Posiada kompletne dane wierceń.
- Posiada potwierdzone mocowania.
- Posiada zweryfikowaną mechanikę.
- Gotowy do określonego zastosowania produkcyjnego.

Ostatni status musi wynikać z kompletności danych i kontroli konkretnego montażu, a nie z ręcznie ustawionej flagi produktu.

Przygotuj raport braków dla każdego SKU.

## 14. Integracja z ChatGPT

GPT powinien wskazywać:
- Rodzinę lub SKU.
- Płytę albo sekcję docelową.
- Sposób montażu.
- Intencję użytkownika.
- Opcjonalne parametry rozmieszczenia.

Silnik powinien samodzielnie obliczać rzeczywiste współrzędne otworów, pozycje okuć, wymagane mocowania i zależności geometryczne.

Nie zmuszaj ChatGPT do podawania współrzędnych każdego wkrętu.

Przygotuj skrócony, maszynowy indeks produktów i dokumentację AI podzieloną według rodzin. Nie przesyłaj całej biblioteki technicznej w każdym promptcie.

## 15. Testy odbiorowe

Przygotuj rzeczywiste przykłady:
1. Front z dwoma zawiasami.
2. Front z trzema zawiasami.
3. Zawias zamontowany po prawej stronie.
4. Uchwyt poziomy i pionowy.
5. Szuflada z parą prowadnic.
6. Zmiana szerokości szafki i automatyczne przeliczenie montażu.
7. Łączenie dwóch płyt konfirmatami.
8. Łączenie płyt mimośrodami i kołkami.
9. Rząd otworów pod podpórki półek.
10. Montaż nóżek.
11. Celowa kolizja otworów.
12. Celowe przebicie płyty.
13. Rysunek formatki z otworami z obu powierzchni.
14. Rysunek formatki z wierceniem krawędziowym.
15. Zachowanie poprawności współrzędnych po obróceniu mebla w przestrzeni.

Każda nowa rodzina musi posiadać niezależne testy zgodności z dokumentacją techniczną.

Zachowaj wszystkie dotychczasowe testy regresji.

## 16. Rezultat końcowy

Przygotuj:
- Rozszerzoną bibliotekę GTV.
- Raport liczby produktów według rodzin.
- Raport kompletności danych montażowych.
- Parametryczne generatory nowych rodzin.
- Powiązania okuć z formatkami.
- Operacje technologiczne.
- Listę mocowań.
- Model danych rysunku technicznego.
- Demonstracyjne rysunki SVG.
- Testy kolizji.
- Instrukcję dodawania kolejnych produktów.
- Dokumentację dla ChatGPT.
- Raport rzeczywistych wyników testów i pomiarów wydajności.

Nie dodawaj backendu, płatnego API ani ciężkich bibliotek CAD.

Nie rozbudowuj kolejnego niezależnego edytora kosztem integracji z uniwersalnym cabinet.

Zachowaj kompatybilność publicznego JSON v1. Jeżeli potrzebny jest nowy kontrakt, zaprojektuj go jawnie wraz z wersjonowaniem i migracją.

Pracuj na osobnej gałęzi. Wykonaj commit, push i przygotuj Pull Request. Nie scalaj automatycznie.