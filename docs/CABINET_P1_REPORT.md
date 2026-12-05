# Raport wdrożenia P1 — uniwersalny silnik szafki

Data: 5 grudnia 2026. Gałąź: `feat/cabinet-engine-p1`, utworzona z `feat/cabinet-ai-benchmark` (`0e3997c`). Publiczne wersje aplikacji, projektu i API pozostają bez zmian. Oddzielny PR ma bazę w poprzednim etapie; bez automatycznego scalania i wdrożenia.

## Wykonane funkcjonalności

1. Działający wewnętrzny `ResolvedCabinet`: głęboko zamrożony stan modułów, efektywne parametry, metryki, transformacja, przypięty profil, pochodzenie ustawień, trwałe klucze i wiązania produkcyjne części.
2. Zamknięte schematy wejścia i dziedziczenie `defaults -> rodzice profilu -> profil -> projekt -> instancja`. Jawne `false` i `0`, brak niezweryfikowanego deep merge. Walidacja zależności korzysta z istniejących definicji konstrukcyjnych.
3. Siedem profili @1: basic, base, wall, tall, dresser, bookcase, wardrobe. Dane z wersją i opcjonalnym rodzicem, brak automatycznego przejścia na nowszą wersję; odrzucanie konfliktów, cykli, brakujących referencji i nadmiernej głębokości. Jeden generator dla wszystkich konfiguracji.
4. Adapter `cabinet.basic v1`, przez który przechodzi obecna aplikacja. Przepisuje kompletny stary stan i zachowuje identyfikatory `objectId/role/index`. UI, importer, formaty projektu/presetu, historia i eksporter pozostają zgodne.
5. Generator podzielony na moduły korpusu, wieńców, półek, pleców i frontów. Wspólna budowa formatki/XYZ. Usunięto dawną monolityczną gałąź szafki; nie utrzymujemy drugiej implementacji matematyki v1. Domyślne v1 mają jedno zamrożone źródło, współdzielone z rejestrem i dokumentacją AI.
6. Mechanizm rodzimych ID `objectId/root/role/key`, stan kluczy z licznikami, zachowanie ID przy zmianie wymiarów i kolejności, brak ponownego użycia usuniętych kluczy przy zachowaniu stanu. Nadpisania materiału, słojów, nazwy i poszczególnych oklein; zakaz nadpisywania geometrii. Nieaktywne, wcześniej przydzielone klucze nie przenoszą nadpisania na nowe elementy.
7. Benchmark 1.1.0: pierwotne **50 przypadków bez zmian** oraz **15 nowych poleceń `user-*`**. Zwykły język, centymetry i metry, pomijanie domyślnych, zmiany względne, błędne wymaganie i rozpoznawanie nieobsługiwanych modułów. AI Lab korzysta z większego katalogu bez nowych kontrolek lub usług.
8. [Osobny plan benchmarku wizualnego](../benchmarks/VISUAL_PLAN.md): ujęcia i sekwencje ruchu, powtarzalność środowiska, niezależne kontrole liczbowe, wzorce i raportowanie. Nie dodano jeszcze porównywania obrazów ani rankingu podobieństwa.

Szczegóły kontraktu wewnętrznego, kod użycia i granice etapów: [CABINET_P1.md](CABINET_P1.md). Nie dodano zależności, backendu, płatnego API ani zmian w schematach publicznych. Generowana instrukcja AI pozostaje identyczna, bo importer nadal przyjmuje wyłącznie dotychczasowe dane v1.

## Testy i zachowanie v1

Przed usunięciem starego generatora zapisano `tests/fixtures/cabinet-v1.golden.json`: kompletne `Part[]` i listy formatek wszystkich 30 poprawnych projektów pierwotnego zestawu oraz fingerprinty wszystkich 50 przypadków. Fixture wskazuje źródłowy commit i fingerprint zestawu. Nie jest odtwarzany przez generator schematów ani aktualizowany automatycznie nowym silnikiem.

Wykonano na Windows 10, Node 24.23.0, npm 11.21.3:

| Kontrola | Wynik |
|---|---|
| `npm run lint`, `npm run typecheck` | Poprawnie |
| `npm test` | **78/78**: dotychczasowe 49 oraz 29 testów resolvera, profili, kluczy i zgodności |
| `npm run schema`, `npm run build` | Poprawnie; generowane materiały odtworzone |
| `npm run benchmark` | **65/65** kontroli referencyjnych, 55 pass i 10 unsupported; poza rankingiem AI |
| `npm run e2e` | **14/14** Chromium: dotychczasowe 13 i nowy przepływ zwykłego opisu -> ocena -> import v1 -> undo |
| Schematy v1, instrukcja AI i lockfile względem bazy | Bez zmian |

Pomiary `npm run measure`: Intel Core i5-6300U, 4 logiczne CPU, 23,4 GiB RAM; 200 szafek / 1000 płyt, 100 powtórzeń. Silnik: mediana **8,408 ms**, p95 **18,857 ms**; formatki: **8,464 ms**, p95 **17,158 ms**. Początkowy JS: **249,85 KiB gzip** przy limicie 500 KiB, około 2,8 KiB więcej niż poprzedni etap. AI Lab nadal ładuje się osobno, około **15,70 kB gzip** JS po rozszerzeniu katalogu; UI i zależności pozostają bez zmian. Vite zachowuje informacyjne ostrzeżenie o dużym chunku bez kompresji, natomiast kontrolowany budżet gzip przechodzi.

Koszt silnika jest wyższy niż w P0 (poprzedni pomiar około 0,27 ms dla 1000 płyt), ponieważ obecnie powstaje także kompletny, walidowany i zamrożony model dziedziczenia, pochodzenia i kluczy. Pierwszą implementację P1, około 35 ms, poprawiono przez jednokrotne przygotowanie wbudowanego katalogu i usunięcie podwójnego budowania wiązań w adapterze. Pozostawiono pełne przeliczanie geometrii bez cache projektów. Renderer działa na żądanie i nie rozwiązuje modeli przy każdej klatce ruchu drzwi. Dalsza optymalizacja dużych edycji zbiorczych wymaga profilowania; nie deklarujemy identycznej wydajności z P0.

Końcowy pomiar interakcji Chromium: **7,12 FPS**, mediana klatki **150 ms**, p95 **216,6 ms**, 60 klatek, viewport 902 × 703, DPR 1, SwiftShader. Jest to rasteryzacja programowa, bez potwierdzenia progu 30 FPS na sprzętowym GPU.

Testy pokrywają kolejność dziedziczenia i pochodzenie pól, minimalne wejście, wersje i cykle profili, nieznane moduły i wartości, brak materiałów także w nieaktywnych częściach, zamrożenie i brak mutacji, przemieszczanie elementu po stabilnym kluczu, usuwanie/dodawanie bez ponownego użycia klucza, włączanie/wyłączanie frontów oraz pojedyncze krawędzie. Pełne porównania golden obejmują geometrię, kolejność i ID części, zawiasy, materiały, słoje, okleiny oraz wszystkie pola listy formatek. Zachowano testy eksportów, historii, importu, granic i rendererów.

Referencje są oznaczone `source: reference`; testy ręcznego przepływu używają `synthetic`. Nie zebrano odpowiedzi żadnego rzeczywistego zewnętrznego modelu. Wynik referencyjny nie jest skutecznością ChatGPT. Zmieniła się wersja/fingerprint zestawu; istniejące odpowiedzi z poprzedniego katalogu wymagają jawnego replay albo nowego pomiaru, bez przepisywania metadanych.

## Ograniczenia i kolejne etapy

- Nowe wejście, profile i nadpisania są **wewnętrznym API TypeScript**. Nie są polami importu/exportu JSON v1 ani nowym edytorem w UI. Własne pliki presetów v1 działają tak jak przed P1; wersjonowany katalog profili silnika jest odrębnym mechanizmem.
- Stabilność nowych kluczy wymaga przekazywania zwróconego stanu przy kolejnych zmianach. P1 nie zapisuje go w projekcie v1. Stare ID zachowują starą semantykę indeksów. Dodatkowe katalogi profili muszą być utrzymywane przez wywołującego jako niezmienne definicje wersji; automatyczny magazyn wersji nie jest jeszcze częścią UI.
- Sekcje, podziały, inne rodzaje pleców/wieńców, osobne grubości części, szuflady, cokoły, nóżki i okucia pozostają dalszymi etapami. Nie rozszerzono capability list o funkcje nieobecne w publicznym kontrakcie.
- Bez katalogu `materialIds` resolver sprawdza format referencji, a ich obecność jest obowiązkiem integratora. Publiczne API v1 nadal sprawdza wszystkie materiały przed generowaniem.
- Wizualny benchmark jest planem, a nie wdrożoną metryką. Cel 30 FPS na sprzętowym GPU nadal wymaga osobnego pomiaru. Chromium używa programowego SwiftShader; brak osobnej weryfikacji Firefox/WebKit i dotyku.

Następny etap P2: kontrakt i integracja zapisu danych produkcyjnych oraz kontrolowanego edytowania nadpisań. Następnie nowy schemat i jawny migrator z mapą ID przed przyjęciem modułowych danych w importerze (P3), potem podziały i sekcje (P4). Nie dodawać osobnych generatorów wariantów szafek.
