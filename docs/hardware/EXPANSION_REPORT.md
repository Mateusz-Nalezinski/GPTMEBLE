# GTV i technologia montażu — raport rozbudowy

Data: 2026-12-05. Gałąź feat/gtv-machining-library, baza feat/hardware-engine-gtv, commit a5aabb2 (PR #5). Zakres użytkownika zapisano w GTV_EXPANSION_REQUEST.md. Zmiany nie są scalane automatycznie.

## Wynik

Biblioteka zawiera **95 wersjonowanych konfiguracji w 15 rodzinach**. Jest to wybór według dokumentacji i typowości zastosowań, nie ranking popularności. Nie uzupełniano brakujących wariantów przez zgadywanie SKU. Źródła, strony, hashe kart oraz rozstrzygnięcia opisuje GTV_EXPANSION_SOURCES.md. Audyt wszystkich 788 stron źródłowego katalogu pozostaje niezmieniony.

- Katalog/produkt v2 ma zamknięte profile rodzin, dodatkowe warunki montażu i wymagania mocowań, konflikty źródeł oraz statusy poszczególnych faktów. Istniejące pięć definicji, stare API hardware v1 i publiczny projekt v1 zachowano.
- loadCatalogue waliduje własny snapshot i kompiluje modele/szablony raz, zamraża go i buduje filtrowany indeks. Konfiguracje kolejnego producenta używają tych samych generatorów. Kod nie rozgałęzia geometrii po SKU.
- Parametryczne modele nowych rodzin: gałki, kołki, mimośrody/trzpienie, podpórki, nóżki, zawieszki i push. Dla prowadników, niepełnych zawiasów i prowadnic ukrytych dostępny jest profil/szablon z jawnymi brakami; nie tworzono brył o zmyślonych wymiarach. Łącznie 74 konfiguracje mają obecnie własną bryłę podglądu; pozostałe 21 zachowują dane bez pozornej kompletności grafiki.
- Osobny plan hardware v2 i 13 typów operacji technologicznych, stabilne ID płyty/okucia/operacji, fizyczne powierzchnie A/B/U0/U1/V0/V1, prawoskrętny układ UVN, wejście narzędzia i kierunek. Jawna migracja v1 zachowuje fizyczną geometrię również na YZ/XZ; nie podmieniono starej konwencji pod tym samym numerem.
- Wzory frontu i korpusu zawiasu oraz prowadnic kulkowych korzystają z istniejących obliczeń. Attach wylicza wzór z kotwicy, row realizuje jawną siatkę użytkownika, joint koordynuje rzeczywisty styk bok–wieniec, undermount wyprowadza wymiary skrzynki z jej wewnętrznej szerokości. Nie powstaje drugi generator cabinet.
- Brakujące płyty skrzynki są deklaratywnymi wymaganiami. Nieznane osadzenie mimośrodu nie daje fikcyjnych współrzędnych ani bryły montażu. Kołek ma centrowany, częściowy proxy graficzny: nie oznacza to zatwierdzonego podziału osadzenia.
- Lista mocowań uwzględnia liczbę instancji (zawiasy, para prowadnic, rząd podpórek, stacje połączenia), źródła i kompletne pola wymaganych parametrów. Nie ma automatycznego zatwierdzania wkrętu tylko po średnicy.
- Kontrole przebicia, obrysu, marginesu i pozostałego materiału, konfliktu zadeklarowanego wejścia/kierunku oraz potencjalnych kolizji otworów i mocowań. Wykorzystano istniejący OBB SAT, ograniczone kontakty intended i kontrolę całego przybliżonego ruchu z obwiednią między próbkami. Wynik rozróżnia collision/potential/intended/unknown.
- Niezależny Drawing DTO: sześć widoków, transformacja do świata, materiał, okleiny, słoje, operacje, encje wymiarów coordinate/pitch, tabela i legenda okuć/mocowań. Adapter generuje własny, skalowalny SVG; obie strony i krawędzie nie modyfikują zapisanych UV. Limit SVG 500 operacji, silnika 5000; większy plan nadal można pobrać w JSON.
- Panel „Technologia i katalog (v2)” jest częścią istniejącego HardwareLab, ładowaną na żądanie. Wczytuje także rzeczywistą szafkę głównego projektu przez adapter v1, zachowując jej ID części, materiały i transformację. Pracuje na kopii roboczej. Wspólne komendy z importem AI obsługują resize, wymianę planu i undo/redo; nieudany import nie zmienia stanu.
- Dostępne są wybór formatki, SVG/dane rysunku/technologia do pobrania, katalog z filtrami, 15 scenariuszy odbiorowych oraz generowane instrukcje AI według rodzin. Kopiowana/pobierana instrukcja bieżącej szafki zawiera rzeczywiste ID płyt i aktualny plan, bez całej biblioteki i bez wywołania zewnętrznego API.
- npm run schema odtwarza katalog, indeks, schematy, instrukcje rodzin, raport braków każdej pozycji oraz przykłady i SVG. CI sprawdza ich zgodność i przechowuje artefakty testowe. Nie dodano zależności runtime, backendu ani płatnego AI.

## Rzeczywiście wykonane kontrole

| Kontrola | Wynik |
|---|---|
| npm run lint | PASS |
| npm run typecheck | PASS |
| npm test -- --maxWorkers=2 | **307/307 PASS**, 12 plików |
| npm run test:hardware -- --maxWorkers=2 | **130/130 PASS**, po końcowym doprecyzowaniu limitów katalogu |
| npm run test:geometry | **103/103 PASS** |
| npm run e2e | **25/25 PASS**, w tym 4 nowe przepływy technologii i stary hardware |
| npm run build | PASS; zachowane ostrzeżenie Vite o dużym bazowym chunku Three/React |
| npm run schema, powtórzenie bez różnicy artefaktów | PASS |
| Starszy benchmark 65 przypadków | 55 PASS + 10 unsupported; 0 błędów silnika/schematu/AI |
| AI Testing Lab SMOKE — reference | 8 PASS, 62 NOT_RUN |
| AI Testing Lab domyślny — reference | 60 PASS, 10 NOT_RUN |
| AI Testing Lab EXTENDED — reference | 237 prób: 234 PASS, 3 SKIP; 69 scenariuszy PASS, 1 SKIP (H03 bez rzeczywistego pliku zdjęcia) |
| Generowanie raportu EXTENDED | PASS; reference nie jest pomiarem rzeczywistego AI |

Oryginalnych 50 referencji i 15 poleceń user-* nie zmieniono, podobnie zamrożonego cabinet-v1.golden.json, historycznych odpowiedzi i hashy AI. Kontrakt AI Testing Lab nadal ma hash fnv1a64:8c1e5226c659ecbc, zestaw fnv1a64:1fe78441dfef3baa. Nie wykonywano płatnego wywołania.

Nowe testy obejmują niezależne liczby z dokumentacji wszystkich 15 rodzin, migrację wszystkich 18 kombinacji płaszczyzn/stron v1, 24 kombinacje powierzchni i obrotu szablonu, transakcje/undo/redo, zachowanie publicznych ID v1, oba kierunki frontu, trzy zawiasy, otwory uchwytów, styk połączeń, siatkę podpórek, wymagania brakujących płyt, błędne wiercenia i kolizje wkrętów/puszki/półki/przegrody. Testy przeglądarkowe sprawdzają także poprawny XML SVG bez aktywnej zawartości, pobranie danych, import błędnego AI JSON bez utraty stanu i instrukcję z rzeczywistymi ID projektu. Podgląd SVG obejrzano wizualnie.

Lokalny przebieg z domyślną liczbą 12 procesów uruchomiony równolegle z E2E i pomiarami przekroczył 5 s w dwóch istniejących testach (asynchroniczny eksport i odtwarzanie artefaktów), z komunikatami o zamykaniu procesów Vitest. Pełne powtórzenie z maxWorkers=2 przeszło 307/307 bez zmiany asercji ani zwiększania timeoutów. Pierwsze próby użycia zajętych ścieżek AI zakończyły się odmową nadpisania archiwów; poprawne nowe przebiegi zapisano osobno w test-results/gtv-expansion-ai-*.

## Pomiary

Windows 10.0.19045, Node 24.23.0, Intel i5-6300U 2.40 GHz, 4 logiczne CPU. Wyniki lokalne z uruchomienia sekwencyjnego, bez równoległych testów:

| Operacja | Próbki | Mediana | p95 |
|---|---:|---:|---:|
| Wczytanie i kompilacja katalogu 95 SKU | 10 | 48,837 ms | 104,578 ms |
| Zmiana szerokości z generacją cabinet i kontrolami | 100 | 0,655 ms | 2,413 ms |
| Filtr indeksu | 200 | 0,005 ms | 0,018 ms |
| SVG dwóch otworów | 100 | 0,320 ms | 0,620 ms |
| Generacja 1000 płyt w głównym silniku | 100 | 9,380 ms | 16,717 ms |
| Lista formatek 1000 płyt | 100 | 10,252 ms | 15,230 ms |

Początkowy JS: **251,09 KiB gzip**, budżet 500 KiB spełniony. Dodatkowy panel technologii: około 24,48 kB gzip według Vite, ładowany dopiero po kliknięciu; katalog nie trafia do początkowej ścieżki aplikacji. Brak nowych zależności runtime.

Test przeglądarkowy 1000 widocznych płyt: 7,15 FPS, mediana klatki 149,9 ms, p95 266,6 ms; Chromium 159, SwiftShader, viewport 902×703, DPR1. To renderowanie programowe, **nie potwierdzenie celu 30 FPS na sprzętowym GPU**. Pomiary Node nie obejmują React/Three/GPU. Przy równoległym przeciążeniu zmierzono również gorsze czasy (katalog p95 3132 ms, resize p95 41,927 ms), co uzasadnia osobne uruchamianie benchmarku.

Pełne lokalne logi i wyniki pozostają ignorowane; istotne liczby są powyżej, a CI zapisuje artefakty w test-results. Skrypt odtwarzalny: npm run measure:hardware.

## Ograniczenia

**Żaden SKU nie ma obecnie pełnego zatwierdzenia produkcyjnego.** Same znane nominalne wymiary, wzór rozstawu i model graficzny nie wystarczają. Nieznane piloty, tolerancje, zakotwienie, mocowanie ścienne, dokładna kinematyka i konflikty źródeł są nadal unknown. Status wynika z danych i konkretnego montażu, nie z ręcznej flagi.

Dziewięć nowych zawiasów nie dziedziczy NF/K i kinematyki DCHCB. Pełny montaż wykonuje obecnie zweryfikowany DCHCB H0; nowe warianty wpuszczane/bliźniacze wymagają kolejnych modułów cabinet i kart. Prowadnice ukryte mają poprawne nominalne zależności skrzynki, ale nie rzeczywiste części drawer-side/back/bottom, model ozdobny ani certyfikowane otwory. Prowadniki H0 bez potwierdzonych gabarytów nie otrzymały zmyślonego modelu.

Połączenie joint obsługuje styk YZ–XZ; arbitralne połączenia przestrzenne są poza zakresem. Środkowa oś połączenia i rozstaw rzędu to jawne reguły warsztatowe. Frezowania mają zamknięty model danych i kontrolę geometryczną; nie ma CSG, doboru narzędzi ani gotowego eksportu CNC. Obrót prostokątnego frezowania wymaga jawnego szablonu docelowej orientacji.

Animacja zawiasu i prowadnic pozostaje przybliżona. Push ma kontrolę orientacji i przestrzeni docisku, ale brak potwierdzonego skoku uniemożliwia rzeczywistą animację. Proste bryły i obwiednie mogą nadmiernie zgłaszać kolizje; brak kolizji nie jest certyfikatem mechanizmu/nośności.

SVG jest demonstracyjnym rysunkiem pojedynczej formatki; przy gęstych wzorach etykiety mogą się nakładać. Nie wdrożono przekrojów, arkuszy dokumentacji ani eksportów PDF/DXF/CNC. Technologia jest osobnym dokumentem do pobrania, z wejściem cabinet/identityMode; nie zapisuje się po cichu w JSON projektu v1. Edycja głównego projektu i jego trwały zapis pozostają w istniejącej warstwie komend.

Oryginalny PDF, karty techniczne, renderowane strony i modele producenta nie trafiają do publicznego repozytorium. Zamieszczono własne dane, kod i SVG, odnośniki oraz hashe. Nie deklarowano pomiaru fizycznego ani nowego pomiaru skuteczności prawdziwego ChatGPT.

## Zalecana kolejność dalszych prac

1. Uzupełnić instrukcje wiercenia i mocowania dokładnych SKU, rozstrzygnąć konflikty z GTV; walidować źródła zamiast powiększać liczbę niekompletnych rekordów.
2. Dodać rzeczywiste części skrzynki szuflady i ich stabilne ID do jednego cabinet, a następnie zamknąć montaż prowadnic ukrytych, sprzęgieł i tylnego bolca.
3. Rozwinąć podziały/przegrody i warianty frontów w tym samym generatorze, dopiero potem pełny montaż bliźniaczy/wpuszczany i szerokokątny.
4. Uzupełnić bazowanie/osadzenie mimośrodów i trzpieni, konkretne mocowania i świadomie wybierane polityki warsztatowe.
5. Osobno wdrożyć przegląd gęstych rysunków, przekroje oraz adaptery PDF/DXF, a CNC dopiero po zamknięciu wymagań procesu i kontroli produkcyjnych.
