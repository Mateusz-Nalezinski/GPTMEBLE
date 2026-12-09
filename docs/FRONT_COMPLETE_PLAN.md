# FRONT COMPLETE — plan domknięcia frontów GPTMEBLE

Data: 2026-12-08. Zlecenie użytkownika: zamknąć moduł frontów przed szufladami, włącznie z frontami uchylno-składanymi (np. AVENTOS HF). Dokument jest specyfikacją, nie raportem wdrożenia. Baza audytu: PR #19, fix/front-support-depth, b584f8029c43d5a098ac1a3771f09d89952f54bd; zawiera #18 i wcześniejsze warstwy. CI bazy: https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/48152651283 — SUCCESS. Przed implementacją pobrać najnowszy stan wszystkich zależnych gałęzi, nie wracać do starego main, nie nadpisywać nowszej pracy. Bez automatycznego merge/deploy. 

## 1. Stan i cel

Działają: pojedyncze i podwójne drzwi, prostokątna grupa przestrzeni, własne rozmiary/przesunięcia, overlay/inset, klapy góra/dół w koncepcji, live 2D/3D, historia, formatki, BOM/rysunki, runtime JSON okuć. PR #19 koryguje głębokość obramowania i płyt za wpustem. ZM-FCHC090BEO H0/K4/NF15 dla 18/3 ma źródło; nie dowodzi wszystkich nałożeń, nośności, mocowań ani rzeczywistej kinematyki. Wpust i klapy pozostają niekompatybilne z obecnym solverem zawiasów nakładanych. Zawias authoring @2 ma widoczne proxy niepełnych wkrętów i koncepcyjne zmiennodługościowe łączniki; uchwyt i prowadnica referencyjna P0 są syntetyczne. Domyślna liczba zawiasów 2 (zakres 2–6) nie jest doborem nośności. Suwak wspólny dla korpusu; przypisywanie runtime w Lab, nie docelowym Studio. Niezależny test zwykłego ChatGPT z nowym PDF: NOT_RUN.

Cel: użytkownik wybiera front i sposób otwierania graficznie, reszta jest automatyczna, edytowalna i wyjaśnialna. Jeden Cabinet/ResolvedCabinet, jeden resolver formatek i okuć, jeden wynik technologii, jeden mechanizm preview/commit/import. Nie tworzyć osobnych generatorów korpusów dla rodzaju frontu. Nie rozbudowywać katalogu ilościowo kosztem poprawności. Rozróżnić gotowość projektową, mechaniczną, zakupową i produkcyjną. Unknown pozostaje jawne.

## 2. Macierz frontów i ruchu

| Wariant | Geometria / ruch | Priorytet |
|---|---|---|
| Drzwi lewe/prawe, pełne nałożenie | pojedyncza płyta, zawias puszkowy odpowiedniej konfiguracji | P0 |
| Dwa fronty / wspólna przegroda | niezależne skrzydła, nałożenie częściowe/bliźniacze, kolizje wzajemne | P0 |
| Wpuszczany | właściwe zawiasy, cofnięcie wnętrza i prześwit | P0 |
| Klapa górna prosta, np. HK top/HK-S/HK-XS | pojedyncza płyta, ruch uchylny, podnośnik | P0 |
| Klapa dolna | zawias + podpora/ogranicznik, bez udawania mechanizmu górnego | P0 |
| Klapa łamana górna, np. HF/HF top | dwie rzeczywiste płyty poziomo dzielone, sprzężone przeguby i podnośniki | P0 |
| Front uchylno-nachodzący, np. HS top | jednoczęściowy, złożony ruch ponad korpusem | P1 |
| Front unoszony równolegle, np. HL top | jednoczęściowy, ruch translacyjny lub mechanizm zachowujący orientację | P1 |
| Front stały/blenda | bez ruchu, mocowanie do rzeczywistych płyt | P1 |
| Zawias szerokokątny (np. 165°) | odpowiednia obwiednia i ograniczenia producenta | P1 |
| Przesuwne, kieszeniowe, roletowe, składane boczne | osobne przyszłe rodziny; nie rozszerzać tego etapu | P2 / poza zakresem |

Blum to przykład producenta, nie nazwa typu w domenie. Nie mylić HF z HS/HL/HK. Nie hardkodować producenta w Cabinet. Nie deklarować kompatybilności każdej kombinacji osadzenia, wymiaru, materiału i ruchu; macierz zgodności z dokumentacji i jawne ograniczenia. Źródła do dalszego opracowania konkretnych konfiguracji, nie dowód ukończonego doboru:
- https://www.blum.com/pl/pl/products/liftsystems/aventos/overview/
- https://www.blum.com/pl/pl/products/liftsystems/aventos/assembly-information/
- https://publications.blum.com/2026/catalogue/pl/
Dla każdego konkretnego SKU zebrać instrukcję planowania/montażu, numer dokumentu, stronę, wersję, jednostkę, zakres i warunki. Nie kopiować grafiki OEM ani redystrybuować PDF/STEP bez uprawnienia. Własne uproszczone modele.

## 3. P0 FRONT HARDWARE CORE — osadzenie i montaż

- Rozwiązywać rzeczywisty typ i rozmiar nałożenia na każdej krawędzi w oparciu o Part i obrys, nie nazwę szafki. Automatycznie znaleźć płytę bazową (bok, przegroda, wieniec/półka), jej grubość, stronę A/B i lokalny układ UVN. Wspólna przegroda może mieć okucia z obu stron.
- Dobór pełnego zestawu: zawias, prowadnik, puszka, podnośnik, łączniki, mocowania i akcesoria zgodne z rodzajem frontu, K/H/NF i wymiarami. Obecny 18/3 ma pozostać regresją. Auto/manual/generic/none z uzasadnieniem; manual nie podmieniać bez zgody. Ręczne niezgodne wybory jawnie raportować. Nie zmieniać wymiarów mebla dla dopasowania SKU.
- Liczba i pozycja zawiasów: masa z materiału (gęstość z udokumentowanego źródła lub jawny input) i objętości, uchwyty/akcesoria, szerokość/wysokość i reguły producenta. Nie ekstrapolować nieznanej nośności. Umożliwić jawne nadpisanie z diagnostyką. Odsuwać pozycje od kolizji tylko w dozwolonych zakresach; nie naruszać mocowań.
- Jedno źródło instalacji: montażowe węzły i osie -> modele okuć/wkrętów -> BOM -> operacje obu płyt -> rysunki UVN/A/B/krawędzie i eksport. Wspólne stabilne ID, wkręty rzeczywiście zakotwiczone w poprawnej płycie. Kontrola wejścia, głębokości, przebicia, minimalnego marginesu i kolizji otworów, w tym z obu stron przegrody. Brak danych = unknown/proxy wyłącznie wizualne, brak fikcyjnego wiercenia.
- Minimalny zestaw rzeczywistych referencji: zawias nakładany, bliźniaczy, wpuszczany; klapa górna, dolna, łamana; podnośnik gazowy, jeśli potrzebny do udokumentowanej konfiguracji. P1: HS/HL, szerokokątny, uchwyt 1- i 2-punktowy, push-to-open. Nie traktować podnośnika gazowego jako obowiązkowego dodatku do każdego systemu.

## 4. P0 klapa łamana — osobna bramka odbiorowa

Dwie płyty górna/dolna w jednym logicznym FrontAssembly, nie dwa niezależne fronty. Podział poziomy, konfigurowalna wysokość lub stosunek podziału, szczelina środkowa, zewnętrzne szczeliny, grubość i materiał obu płyt (nierówne tylko w udokumentowanych granicach). Stabilne ID każdej formatki, oddzielne okleiny, słoje, wiercenia, masa; obie w cutlist/rysunkach. Front na jedną lub kilka prostokątnych przestrzeni, niezależnie od półek. Uchwyt zwykle na dolnym członie, pozycja według konfiguracji.

```mermaid
flowchart TD
  F[Front assembly: fold-up] --> A[Górna płyta]
  F --> B[Dolna płyta]
  C[Korpus: rzeczywiste boki / wieniec] --> J[Połączenie korpus - górny człon]
  A --> J
  A --> K[Przegub środkowy]
  B --> K
  C --> L[Zespół podnośników i ramion]
  L --> M[Udokumentowane punkty mocowania do członów]
  M --> A
  M --> B
  J --> P[Wspólny resolver ruchu i montażu]
  K --> P
  L --> P
  P --> Q[3D / kolizje / BOM / UVN / formatki]
```

Schemat zależności, nie dokładny układ montażowy HF. W rzeczywistej konfiguracji mocować tylko do elementów wskazanych dokumentacją. Jeden parametr otwarcia zespołu 0–1 steruje wszystkimi przegubami i ramionami. Górna płyta połączona z korpusem zgodnie z mechanizmem; dolna obraca się względem ruchomej osi środkowej, a ramię ma prawidłowe punkty końcowe. Nie obracać obu płyt wokół tej samej nieruchomej osi; nie rozciągać sztywnych ramion; teleskop tylko jeśli rzeczywiście występuje. Stany closed/mid/open, płynność, brak przeskoku gałęzi rozwiązania, zachowanie długości ogniw i zamknięcie pętli dla udokumentowanej mechaniki. Przy nieznanych osiach dopuszczalny ruch poglądowy z jawnym statusem, bez kwalifikacji prześwitu czy produkcji. Nie prezentować go jako działającej mechaniki OEM.

Dobór zestawu HF: komplet części producenta, liczba i strony podnośników, konfiguracja ramienia, zawiasy górne i środkowe oraz wymagane mocowania; wyliczenie mas obu płyt + uchwytów według konkretnej metody producenta, zakres wysokości/szerokości/głębokości i współczynnika mocy, pozycje montażowe, maksymalny kąt i przestrzeń nad korpusem. Nie mieszać HF z HF top ani danych innych wariantów. Bez zgadywania. Rysunki dla korpusu i obu frontów. Kontrola kolizji z półkami, uchwytami, wieńcem, sąsiednimi frontami, sufitem/ścianą jeśli modelowane; jeśli otoczenia brak, zaznaczyć ograniczony zakres.

HS i HL w P1 korzystają z tego samego grafu; HS nie jest zwykłą klapą na stałym pivocie, HL nie jest obrotem o 90°. Dla każdego udokumentowany ruch i obwiednia, ograniczenia i mocowania.

## 5. HARDWARE AUTHORING P1 — nowe okucia z PDF, bez kodowania każdego SKU

Rozszerzyć istniejący compiler/adapter, nie tworzyć drugiego silnika i kolejnego Lab. Odczytać docs/hardware/authoring/ i aktualny wygenerowany kontrakt. Zachować P0 (hinge.cup, handle.bar, slide) i istniejące definicje. Wersjonowane szablony/rodziny dla zawiasów wpuszczanych/bliźniaczych, podpór/klap, podnośnika, zawiasu środkowego i zespołu wieloczłonowego; push-to-open w P1. Rozdzielić:
- dane źródłowe, zakresy, jednostki, unknown/conflict;
- parametry kompatybilności i dobór pełnego zestawu, zależności SKU;
- instancje płyt, kotwice i relacje montażowe;
- uproszczoną geometrię, osobne collidery, graf członów i przegubów;
- operacje wiercenia, wkręty, BOM, statusy.
Nowe mechanizmy jako deklaratywny ograniczony graf/zwalidowane szablony o skończonych limitach, bez eval/skryptów i bez pobierania kodu. P0 konceptualne proxy nadal jawne. Rozszerzenia mają być przyrostowe, kompatybilne; jeśli nowy kontrakt nie da się opisać bez zmiany semantyki, nowa jawna wersja, migracja i fixture starych projektów. Nie aktualizować SKU niejawnie. Runtime import, walidacja atomowa, konflikty wersji, rollback, cache, zapisy przenośne, ten sam Lab i Studio. Automatyczny wybór nowych zatwierdzonych definicji przez resolver, manual także dostępny z kontekstu frontu. Schemat i instrukcje AI generowane z kodu, w jednym łatwym do pobrania pakiecie.

Bramka: osoba używająca zwykłego ChatGPT dostaje wyłącznie aktualny kontrakt i wcześniej niewykorzystaną stronę PDF; generuje JSON bez Codexa, importuje do Lab, sprawdza zamknięty/otwarty stan, przypisuje do istniejącego frontu w Studio, eksportuje i odtwarza w czystej przeglądarce. Minimum trzy niezależne przypadki (zawias, podnośnik/klapa, uchwyt lub mechanizm składany); oddzielnie raportować wynik syntetycznych fixture od realnego AI. Jeśli brak dostępu do realnego AI, NOT_RUN i instrukcja odbioru ręcznego, nie fałszować wyniku.

## 6. FRONT GEOMETRY COMPLETE (P0/P1)

- P0: zachować korektę #19; płyty obramowania przy rzeczywistej krawędzi sięgają czoła, płyty za wpustem kończą się za frontem; testy układów mieszanych. Przeliczać wszystko po zmianie korpusu, wnętrza, osadzenia, grubości i wymiarów. Rozdzielić grubość frontu od korpusu oraz zachować historyczne defaults. Wspólny model szczeliny/nałożenia z poprawnymi granicami.
- P1: indywidualne szczeliny górna/dolna/lewa/prawa i między skrzydłami, nierówny podział skrzydeł, własne pozycje uchwytu X/Y i obrót; jawna kontrola dopuszczalnego wystawania poza obrys (blendy), w tym sąsiednie korpusy; możliwość jawnego cofnięcia półek, nigdy ciche zmiany. Przód, głębokość i gabaryt mają jasną semantykę. Nie rozszerzać do dowolnych wieloboków, chyba że osobno zlecone.
- Wszystkie warianty: formatki odpowiadają geometrii zamkniętej; ruch nie zmienia BOM/cutlist. Stabilne ID podczas resize, zmian położenia, przestawienia podziału i undo. Usuwanie frontu usuwa lub jawnie odłącza jego okucia w jednej transakcji; brak osieroconych bindings. Brak cichej utraty danych lub nadpisania manual.

## 7. FRONT MOTION (P0/P1)

Niezależne otwieranie pojedynczego skrzydła, całego mechanizmu łamanego (sprzężone człony), grupy i całego korpusu, także kilka frontów otwartych jednocześnie. Wspólny poseAssembly/motionFrame dla 3D, okuć, uchwytów, kontroli i eksportu. Wymiary ogniw stałe dla sztywnego mechanizmu; brak wymyślania osi OEM. Rozróżnić znane dokładne, przybliżone i konceptualne trajektorie. Testy z próbkowaniem całej drogi, adaptacyjnym w miejscach zmian i z jasno opisanym ograniczeniem: próbki nie dowodzą braku kolizji pomiędzy nimi. Kontrola front–front, front–korpus, zawias–półka, ramiona–płyty, front–uchwyt, z sąsiednimi korpusami i modelowanym otoczeniem. Kontakty montażowe tylko jawnie dozwolone. Nie wymuszać pełnej symulacji sił; dobór obciążeń według udokumentowanych tabel. Ruch poglądowy nie jest certyfikacją mechaniki. Zamknięty eksport domyślny zachować; otwarty tylko świadomie wybrany.

## 8. FRONT UX (P0/P1)

Zachować PRODUCT UI 1.0: jeden stały lewy panel kontekstowy, graficzne kafelki, 2D centrum + live 3D, bez drzewa projektu i pływających palet. PL/EN i rozszerzalne i18n. Po kliknięciu przestrzeni dostępne kafelki: lewe, prawe, podwójne, góra, dół, łamany (HF-type), stały; w P1 nachodzący i unoszony równolegle. Kafelki osadzenia, jeśli dopuszczalne: nakładany/wpust, nałożenie automatyczne. Po wyborze frontu graficzne kierunki, wymiary, szczeliny, materiał/grubość, uchwyt/push-to-open/krawędź, ustawienia podziału łamanego, otwórz/zamknij. Dostęp do okuć (auto + alternatywy z wyjaśnieniem, manual) z panelu bez Lab. Lab służy tworzeniu/diagnostyce, nie normalnemu projektowaniu. Szczegóły technologii zwinięte. Niezgodne kombinacje wyjaśnione, bez martwych atrap. Wszystko przez dotychczasowe komendy z preview, kontrolą rewizji, cancel i jedną operacją undo. Mobilny panel dolny i klawiatura zachowane. W P1 rzeczywisty push-to-open (TIP-ON jako przykład marki) z kompatybilnym zawiasem, skokiem i luzem; nie tylko usunięcie uchwytu. Front stały: technologia mocowania bez zawiasów.

## 9. Plan pracy i bramki

1. Audyt aktualnej gałęzi, macierz statusów per wariant i reguły montażowe; zachować istniejące regresje.
2. FRONT HARDWARE CORE + AUTHORING P1 (P0): rzeczywiste referencje pełne/bliźniacze/wpust, wspólny montaż i dobór; przyrostowy szablon klap. Dane brakujące nie blokują pracy nad innymi wariantami, ale blokują pełne DONE odpowiedniej konfiguracji.
3. FRONT GEOMETRY + MOTION (P0): klapy góra/dół i łamana w pełnym przekroju formatki–okucia–ruch–BOM–UI–zapis; pozostałe poprawki geometrii i ruchu. Każdy przekrój samodzielnie testowalny. Nie odkładać HF jako kosmetyki.
4. P1: HS/HL, szerokokątne, stałe, push-to-open, nierówne podziały, szczeliny i wystawanie, ergonomia. Nie rozpoczynać szuflad bez osobnego zlecenia.
5. Odbiór całości. Odróżnić design-ready od production-ready i opisać uzasadnione braki. Nie oznaczać FRONT COMPLETE, jeżeli P0/P1 nie spełniają przyjętych bramek; zapisać PARTIAL/BLOCKED i plan.

## 10. Testy i definicja DONE

- Przykładowe projekty: płyta 18 / szczelina 3, 16/18/19 mm tylko w dozwolonych konfiguracjach, wspólna przegroda z dwoma okuciami, pełny wpust i mieszany układ #19, kilka pól pod jednym frontem, niskie/szerokie/ciężkie fronty, obie strony i nierówny podział. Klapy górna/dolna/łamana; HF równe i nierówne człony jeśli dopuszczalne, różna masa i granice zakresów, półka za frontem, sąsiadujące otwarte drzwi, modelowany sufit. HS/HL w P1. Push-to-open i front stały w P1.
- Dla każdego: closed/mid/open, bounds rzeczywistego Three, pozycje mocowań obu stron, UVN, BOM, cutlist, SVG, resize, undo/redo, export/import z dokładnymi zależnościami, czysta przeglądarka, duplikowanie/usunięcie, błędny import atomowy, niezgodne manual, PL/EN i telefon. Testy negatywne: przekroczenie zakresu masy, nieznane fakty, brak płyty montażowej, przebicie, kolizja, niezgodna wersja, brak SKU.
- Niezależne kryteria mechaniki: sztywne ogniwa i zgodność punktów przegubów na całej trajektorii dla zweryfikowanej geometrii; nie uznawać samego płynnego filmu za dowód. Dla każdej rodzinnej referencji kompletne udokumentowane mocowania, znane ograniczenia i status nośności; unknown nie może produkować fikcyjnych wymiarów.
- Testy UX: laik tworzy typowy front i klapę łamaną przez kafelki bez Lab i znajomości SKU; rzeczywisty test odnotowany oddzielnie od Playwright. Test AI wg §5.
- Pełne lint/typecheck/schema/build, Vitest, Playwright, dotychczasowe benchmarki i budżet initial JS <=500 KiB gzip, pomiary na GPU oddzielnie od SwiftShader. Utrzymać zgodność projektów v1/v2/v3 i wcześniejszych layoutów oraz historycznych golden; ewentualna świadoma zmiana semantyki wyłącznie jawna. Nie obniżać istniejących asercji.
- Raport: commit bazowy/wynikowy, PR, rzeczywiste wyniki z linkami Actions, zrzuty/film, lista SKU i źródeł, macierz supported/conceptual/unsupported, osobno design/mechanics/ordering/production, braki, punkt wznowienia. Aktualizować docs/IMPLEMENTATION_STATUS.md i odpowiednie dokumenty, nie kasować historii. Bez automatycznego merge/deploy.

## 11. Poza zakresem

Szuflady, nowe typy korpusów, masowa biblioteka, backend, płatne AI, elektryczne SERVO-DRIVE, pełna fizyka sprężyn, obliczenia bezpieczeństwa/certyfikacja producenta, dowolne nieprostokątne fronty i przebudowa UI. Nie budować ich jako warunku frontów.
