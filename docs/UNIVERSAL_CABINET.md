# Jeden uniwersalny cabinet — architektura i migracja

Status: P0 i wewnętrzny rdzeń P1 wdrożone; szczegóły P1 w [CABINET_P1.md](CABINET_P1.md). Pozostałe moduły są planem. W obecnym importerze działają wyłącznie `cabinet.basic` v1 i pomocniczy `panel.rect` v1. Nie wolno przedstawiać poniższego formatu przyszłego jako aktualnie obsługiwanego. Rozwijamy wyłącznie szafki: wariant podblatowy, wiszący, słupek, komoda, szafa, regał i witryna mają być presetami jednego generatora. Nie powstaną osobne generatory tych wariantów ani nowe kategorie stołów, krzeseł czy łóżek.

## Przepływ danych

```mermaid
flowchart LR
  V1[Projekt alfa v1] --> Adapter[Adapter zgodności v1]
  V2[Przyszły cabinet] --> Normalize[Walidacja i domyślne moduły]
  Adapter --> Resolve[ResolvedCabinet]
  Normalize --> Resolve
  Resolve --> Graph[Graf zależności i sekcji]
  Graph --> Generator[Jeden czysty generator części]
  Generator --> BOM[Formatki i okucia]
  Generator --> Render[Adapter widoku 3D]
  Generator --> Exports[Adaptery eksportu]
```

`ResolvedCabinet` jest wewnętrznym, kompletnym i niemutowalnym modelem po rozwiązaniu dziedziczenia. Publiczny zapis ma być rzadki: zapisuje zamiar użytkownika i jawne nadpisania. Renderer nie zna reguł konstrukcyjnych, a BOM nie jest wyliczany z meshów. Import projektu i komendy używają tej samej walidacji, normalizacji oraz transakcji.

Współdzielone definicje `src/domain/cabinet.ts` dostarczają walidatorowi i resolverowi obliczenia światła, korpusu, frontów i liczby części. Definicje zawierają także nazwy, zależności i opisy wzorów dla generowanej instrukcji AI. P1 w `src/engine/cabinet` wdraża niemutowalny `ResolvedCabinet`, domyślne, dziedziczenie profili/projektu/instancji, wersjonowane presety, adapter v1, stabilne klucze i rdzeń nadpisań produkcyjnych. Korpus, wieńce, półki, plecy i fronty są modułami jednego generatora w dotychczasowym zakresie geometrii v1; nowe warianty konstrukcyjne i sekcje pozostają kolejnymi etapami.

## Moduły parametrów

Każdy moduł ma wersję, zamknięty schemat wejścia, jawne wartości domyślne, listę zależności, walidator, definicje UI i deklarację wspieranych funkcji. Nie rejestruje wykonywalnego kodu z JSON. Nowe zaufane moduły kodu składają się na jeden generator. Wyłączenie modułu jest jawnym `enabled:false`; nie wymaga usuwania danych ustawień.

| Moduł | Dane i odpowiedzialność | Domyślne / dziedziczenie | Główne zależności |
|---|---|---|---|
| dimensions | Zewnętrzne W/H/D, orientacja obiektu poza params | Użytkownik podaje W/H/D; transformacja domyślnie zerowa | Brak; źródło układu lokalnego |
| carcass | Grubość, boki, sposób łączenia, odsunięcia | 18 mm, boki pełnej wysokości | dimensions, crowns, back, fronts |
| back | Brak/nakładane/wpust, grubość, odsunięcie | Nakładane 3 mm jak w v1; pozostałe tryby później | dimensions, carcass |
| crowns | Góra/dół, między bokami/nakładane, odsunięcia | Między bokami, grubość korpusu | carcass, back, fronts |
| partitions | Podziały osi X/Y, stałe lub ważone światła, grubości przegród | Brak; puste listy | Dostępne wnętrze, sekcje |
| sections | Drzewo nazwanych sekcji, lokalne światła i moduły | Jedna sekcja root | partitions, rodzic; bez referencji do potomka |
| shelves | Liczba, stabilne klucze, pozycje równomierne/stałe, odsunięcia | W profilu zgodności 5, w pustej sekcji 0; grubość/material z korpusu | Światło sekcji, back, carcass |
| fronts | Brak/drzwi, liczba, podział, szczeliny, nakładanie, zawiasy | Zgodność: 2 fronty, gap 3, T korpusu | Obrys/sekcja, karkas, typ zawiasu |
| drawers | Zestaw szuflad, skrzynki, fronty, prowadnice i prześwity | Wyłączone | Sekcja, fronts, hardware, reguły prowadnic |
| plinth | Cokół, wysokość, cofnięcie, przerwy | Wyłączony | dimensions, carcass, legs |
| legs | Pozycje, wysokość/regulacja, liczba lub siatka | Wyłączone | carcass, plinth; nie generować dwóch sprzecznych podstaw |
| fillers | Blendy boczne/górne, szerokość i reguły dopasowania | Wyłączone, jawne wymiary przed automatycznym dopasowaniem | Obrys, carcass, opcjonalne otoczenie |
| materials | Wiązania rola -> materialId, kolory/asset lokalny | Korpus biały, front krem, plecy HDF; referencje projektu | Rejestr materiałów projektu |
| edges | Polityki oklein dla roli i czterech lokalnych krawędzi | Zgodność v1: przednia krawędź korpusu i 4 krawędzie frontu ABS 1 mm | Orientacja formatki, rola, materiał |
| grain | width/height/none, możliwość lokalnego nadpisania | Boki/fronty height, poziome części width, plecy none | Lokalny prostokąt formatki |
| hardware | Jawne referencje okuć, ilości, reguły zastosowania i ograniczenia producenta | Brak pozycji; bez domyślnej deklaracji doboru | fronts, drawers, carcass, biblioteka producenta |
| extras | Jawnie nazwane dodatkowe części/akcesoria w sekcji | Pusta lista; ograniczony katalog zaufanych typów | Sekcja i wiązania produkcyjne |

Materiały to dane produkcyjne, nie sam kolor. Okleiny i słoje zachowują semantykę lokalnej formatki jak w v1. Przyszłe korekty technologiczne otrzymają osobny tryb obliczeń i wersję; nie będą cicho zmieniać wymiarów nominalnych.

Zależności w tabeli rozróżniamy na etapie implementacji na konfigurację i wyniki geometryczne. Najpierw resolver ustala niezależne parametry modułów (np. grubość frontu lub tryb pleców), potem obrys i wnętrze korpusu, a dopiero potem części pleców i wieńców. Korpus może korzystać ze skonfigurowanej rezerwy na plecy, ale nie czeka na geometrię pleców zależną od wnętrza. Zapobiega to cyklom między modułami.

## Tworzenie prostej szafki

Użytkownik nie wypełnia setek pól. UI pokazuje najpierw W/H/D oraz profil (np. regał albo szafka). Profil jest wersjonowanym presetem parametrów jednego generatora. Pozostałe moduły mają kompletne wartości domyślne, a zaawansowane pola są rozwijane na żądanie. AI dostaje wygenerowany opis domyślnych wartości i przekazuje tylko intencję oraz nadpisania nowego kontraktu.

Wyłącznie ilustracja przyszłego wejścia, **nie importować do alfa**:

```json
{
  "id": "cabinet-1",
  "type": "cabinet",
  "typeVersion": 1,
  "position": [0, 0, 0],
  "rotationYDeg": 0,
  "params": {
    "profile": { "id": "basic", "version": 1 },
    "dimensions": { "width": 900, "height": 2100, "depth": 400 }
  }
}
```

W alfa v1 JSON nadal zawiera wszystkie wymagane płaskie parametry. Generator dokumentacji pokazuje rzeczywiste wartości domyślne, dzięki czemu ChatGPT może uzupełnić je sam i nie musi wypytywać użytkownika o każde pole. Nie zmieniamy teraz interpretacji brakujących pól v1.

## Rozwiązywanie dziedziczenia

Kolejność od najniższego priorytetu: wersjonowane domyślne modułu -> wersjonowany profil -> ustawienia projektu -> nadpisania instancji -> dziedziczone ustawienia sekcji rodzica -> jawne nadpisania sekcji -> dozwolone nadpisania konkretnej części. Obliczone wymiary nie są kolejnym poziomem swobodnego nadpisania.

- Obiekty mapowane po kluczach są łączone według zamkniętego schematu. Nie wykonujemy ogólnego, niewalidowanego deep merge po nieznanych polach.
- Sekcje dziedziczą polityki materiałów, grubości, oklein i wyposażenia, a nie gotowe wymiary rodzica. Ich obrys i pozycja wynikają z podziału wnętrza. ID sekcji są unikalne w instancji, niezależne od nazw wyświetlanych.
- Brak pola oznacza dziedziczenie. `false`, `0` i pusta lista są jawnymi wartościami, jeśli schemat je dopuszcza. `null` jest dozwolone wyłącznie dla jawnie nullable pola; nie znaczy automatycznie „odziedzicz”.
- Tablice sekcji/półek/frontów są identyfikowane przez stałe klucze, nie indeksy. Komenda aktualizuje element po ID; nie scala list według pozycji.
- Każda rozwiązana wartość ma opcjonalne pochodzenie diagnostyczne (moduł, profil, instancja, sekcja lub nadpisanie części). Narzędzie „dlaczego taki wymiar?” odczytuje ten ślad zamiast zgadywać.
- Zmiana wersji profilu nie zmienia automatycznie zapisanych projektów. Profil jest przypięty do wersji; aktualizacja jest osobną, wycofywalną operacją.
- Dozwolone nadpisania części na pierwszym etapie: materiał, słoje, cztery okleiny, nazwa/opis produkcyjny. Zmiana wymiaru musi przechodzić przez parametr odpowiedniego modułu (np. cofnięcie półki), żeby zachować zależności. Nie ma arbitralnego nadpisywania meshów.

## Sekcje i stabilne ID

Root ma wnętrze wyliczone z zewnętrznych wymiarów, boków, wieńców, pleców i frontów. Podział pionowy dzieli X, poziomy Y. Dostępne światło jest pomniejszane o grubość wszystkich przegród. Najpierw przydzielamy jawne stałe wymiary, resztę proporcjonalnie do dodatnich wag. Brak reszty lub sprzeczne wymagania kończą się błędem wskazującym sekcję, bez ujemnych wymiarów i częściowego zapisu.

Projekt przechowuje stabilne klucze sekcji oraz elementów, np. `left-storage`, `upper`, `shelf-a`. Docelowe ID części: `instanceId/sectionId/role/partKey`. Usunięcie sekcji usuwa jej części, ale przesunięcie, zmiana rozmiaru lub kolejności listy nie zmienia ID części pozostałych sekcji. Generator nigdy nie wywołuje UUID ani nie używa czasu.

Komenda utworzenia elementu nadaje klucz i utrwala go w projekcie. Zwiększenie liczby równomiernych półek zachowuje klucze dotychczasowych półek i tworzy nowe tylko dla nowych elementów. Usunięte klucze nie są wtórnie używane w tej samej historii. Dla interfejsu ilościowego resolver utrzymuje tę listę; nie odtwarza jej od nowa przy każdym renderze.

ID alfa `instanceId/role/index` pozostają bez zmian w adapterze v1. Migracja wytwarza mapę starych ID na nowe klucze dla zaznaczeń i odwołań; nie obiecuje, że nowy zapis bez migracji zachowa te same stringi. Powiązanie rodzic-dziecko jest własnością drzewa, nie parsowaniem ścieżek z ID.

Proponowane granice nowego kontraktu: głębokość sekcji do 8, do 1000 węzłów i 64 dzieci na podział, nadal globalny limit wynikowych części i rozmiaru importu. Wartości wymagają pomiarów i benchmarków przed zamrożeniem kontraktu. To nie są nowe limity wdrożone do alfa.

## Zależności i przeliczanie

Każdy zaufany moduł deklaruje wejścia i wyjścia. Graf: gabaryty -> obrys korpusu -> wnętrze -> podziały i wnętrza sekcji -> półki/fronty/szuflady -> wiązania produkcyjne -> części/BOM. Moduły z parametrami wzajemnymi muszą ustalić jedno źródło prawdy: np. tryb „wysokość korpusu” albo „wysokość całkowita z podstawą”, bez jednoczesnego rozwiązywania obu niewiadomych przez iterację.

Walidator odrzuca cykle, nieznane referencje, ujemne światła, sprzeczne wiązania i przekroczenie limitów. Początkowa implementacja może przeliczać cały mebel deterministycznie; cache i częściowe przeliczanie wprowadza się dopiero po pomiarach. Klucz cache zawiera wersję generatora, znormalizowane wejścia i wersje profili/bibliotek. Nie zależy od stanu kamery ani otwarcia frontów.

Komenda lub batch: kopia projektu -> walidacja wejścia -> rozwiązanie dziedziczenia -> graf i kontrola geometrii -> komplet części i diagnostyki -> jeden commit stanu i rewizji. Błąd na dowolnym etapie wycofuje całość, nie usuwa redo. Ruch drzwi i szuflad pozostaje stanem widoku z osiami/ograniczeniami zadanymi w danych części; stan otwarty nie zmienia BOM.

## Przejście bez niekontrolowanego złamania v1

1. Zamrozić semantykę `schemaVersion:1`, `cabinet.basic` i `panel.rect`. Zachować przykłady, import/export i aktualne golden tests jako bramkę regresji.
2. Wprowadzać wewnętrzne normalizowanie oraz wspólne moduły za adapterem `cabinet.basic`, porównując wszystkie części, ID, transformacje i formatki z v1. Nie utrzymywać drugiego generatora o innej matematyce.
3. Przed akceptacją rzadkich parametrów opublikować nowy schemat projektu (propozycja `schemaVersion:2`) z nowym typem `cabinet` v1. Schemat v1 nadal odrzuca nieznane typy i moduły; dane v2 nie są podszywane pod v1.
4. Udostępnić jawną operację `migrate_v1_to_v2` z podglądem domyślnych wartości, mapą ID, raportem zmian i pojedynczym krokiem historii. Dopiero po zatwierdzeniu powstaje nowy dokument. Zachować możliwość eksportu oryginalnego v1; nie obiecywać bezstratnego eksportu v2 do v1 dla nowych modułów.
5. Migrator przypina wszystkie istotne domyślne wartości zgodności. Każdy v1 przypadek benchmarku ma po migracji równoważne nominalne części i BOM. Nietransformowalne dane dają diagnostykę, nie ciche pomijanie.
6. Kontrakt AI, capability list, schematy, biblioteki i benchmark zmieniają się w tym samym PR. Nowe funkcje przesuwają testy z unsupported do obsługiwanych. Zmiana fingerprintu unieważnia stary ranking; archiwalne odpowiedzi można przeliczyć diagnostycznie, ale nie podpisywać nowym kontraktem.

## Kolejność wdrażania

| Etap | Zakres | Bramka odbioru |
|---|---|---|
| P0 — wdrożone | Wspólne reguły v1, generowany kontrakt, pierwotne 50 testów i AI Lab, niniejsza architektura | Alfa bez regresji; rozdzielone błędy AI/silnika/schematu; archiwizacja i replay |
| P1 — wdrożone wewnętrznie | Resolver defaults, wersjonowane profile, adapter v1, stabilne klucze i rdzeń nadpisań; 15 dodatkowych opisów użytkownika | Pełna równoważność części i BOM golden v1; tylko jeden generator; publiczne v1 bez zmian |
| P2 | Materiały, okleiny, słoje i dozwolone nadpisania części | Jednoznaczne krawędzie/pochodzenie wartości; round-trip i undo |
| P3 | Moduły korpusu, pleców i wieńców; nowy kontrakt i jawny migrator | Dodatnie światła i równoważna migracja, dokumentacja AI z faktycznych definicji |
| P4 | Podziały i zagnieżdżone sekcje, półki o stabilnych kluczach | Brak cykli/przekroczeń, ID niezmienne przy zmianie kolejności, testy granic |
| P5 | Fronty przypisane sekcjom i profile wariantów szafek | Poprawne szczeliny i osie; ruch nie zmienia formatek |
| P6 | Cokoły, nóżki i blendy | Jednoznaczna wysokość całkowita; zgodność podpór i prześwitów |
| P7 | Szuflady i zaufana biblioteka okuć | Reguły producentów, prześwity, kompletność BOM; bez deklarowania CNC bez kontroli |
| P8 | Dodatkowe elementy, dokumentacja wykonawcza i transporty | Osobne adaptery; pomiary i bezpieczeństwo zmian; rozszerzone testy |

Nie wdrażamy tych etapów naraz. Każdy etap ma osobny, niewielki PR z testami i aktualizacją kontraktu. Najpierw sprawdzamy korpus i resolver; deklaracja zakresu w capability list musi odzwierciedlać rzeczywiste wdrożenie.
