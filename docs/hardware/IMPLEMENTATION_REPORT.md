# Hardware Engine + GTV — raport wdrożenia

Data: 2026-12-05. Gałąź: `feat/hardware-engine-gtv`, baza `feat/ai-testing-lab` (4c8c760). Kod, źródła definicji, schematy, przykłady, dokumentacja i wyniki podsumowane poniżej są wersjonowane. Oryginały katalogu i modeli nie są materiałem do redystrybucji w tym PR. Gałąź nie jest automatycznie scalana.

## Wykonane funkcje

- Audyt tekstowy wszystkich 788 stron katalogu, hashe stron, mapa wszystkich rozdziałów i rodzin, szczegółowa weryfikacja rysunków wybranego zestawu oraz uzupełniających oficjalnych kart. Raport odróżnia rozpoznanie oferty od zatwierdzenia danych technicznych.
- Własny, niezależny od producenta silnik TypeScript z pięcioma generatorami rodzin. Biblioteka GTV zawiera pięć wersjonowanych konfiguracji: DCHCB H0, PRESTIGE H45 L450, G1 128, wkręt4×16 i konfirmat7×50. Pozostałe osiem kodów rodzin ma mapę architektoniczną i kolejność rozwoju, bez pozorowanej implementacji.
- Zamknięte schematy biblioteki, planu, operacji oraz punktów i płaszczyzn montażowych. Istotne wartości mają źródło/status albo unknown. Wymiary nominalne, rysunkowe i rzeczywiście zmierzone są rozróżniane. Obciążenie ma osobne warunki i jednostkę odniesienia; sama liczba35 kg nie jest zatwierdzeniem nośności.
- Intencje montażu do stabilnych ID płyt i root; trwałe klucze zawiasów, niezależność od kolejności tablicy, montaż lewy/prawy. Sprawdzenie nałożenia/K, grubości frontu i geometrii gniazda. Rozstawy punktów pochodzą z jednego generatora rodziny.
- Prowadnica ma nieruchomy, ruchomy i opcjonalnie pośredni człon. Nominalne wymiary współpracujące szuflady wynikają z rzeczywistego światła szafki i profilu prowadnicy; zmiana szerokości szafki przelicza szufladę, za szeroka/płytka konfiguracja jest odrzucana.
- Uchwyt ma rozstaw, obrys i wysunięcie; otwory i wymagania śrub są częścią planu. Brak średnicy, gwintu i zazębienia pozostaje unknown. Wymagania mocowań są liczone na każdą rzeczywistą sztukę zawiasu. Wybrany producent/SKU/wersja mocowania jest oddzielnym faktem; zgodność nominalnych wymiarów nie wystarcza do automatycznego doboru.
- Jeden system operacji technologicznych, kontrola lokalnych powierzchni/UVN, przebicia grubości, obrysu, promienia i rowków, brakujących danych oraz stabilnych ID. Niekompletne operacje można analizować, ale nie otrzymują gotowości produkcyjnej. Brak wykonywania kodu lub arbitralnego CSG z JSON.
- Oddzielne własne bryły podglądu, bryły kontrolne i operacje. OBB SAT, tolerancje, ograniczone zamierzone kontakty, kontrola otworów i wkrętów, obwiednie całego ruchu, zewnętrzne ściany/meble i uchwyty podążające za frontem.
- Jawne przybliżenie ruchu wieloczłonowego zawiasu i segmentów prowadnicy. Próbkowanie obejmuje końce zakresu, obwiednia zawiasu ma naddatek pomiędzy próbkami. Wynik nie udaje certyfikowanej rzeczywistej kinematyki.
- Działające opcjonalne `?hardwareLab=1`: Three.js, ruch0–100%, walidacja wklejanego planu bez utraty poprzedniego wyniku przy błędzie, kontrola zakresu, diagnostyka, nominalne wymiary szuflady, eksport wyniku JSON, pobranie jednego generowanego pliku dokumentacji AI i źródła.
- Aktualizacja `npm run schema`, testów i GitHub Actions. Bez nowej zależności runtime, backendu, kont i płatnego API. Generator rodziny nie importuje biblioteki konkretnego producenta.

Publiczny JSON v1, komendy, eksporty, historia, formatki i złoty zestaw geometrii P1 pozostały zgodne. Hardware jest osobnym wewnętrznym kontraktem. Stara aplikacja nie zapisuje go po cichu w swoim projekcie. Nie powstał drugi generator cabinet.

## Wyniki kontroli lokalnych

Windows10, Node24.23.0, Intel i5-6300U, 4 logiczne CPU, ok.23,4 GiB RAM. Wszystkie polecenia bez zewnętrznego modelu AI i bez kluczy/API.

| Kontrola | Wynik |
|---|---|
| `npm run schema` | Poprawny, odtwarzalne artefakty; test kontroluje zgodność plików z definicjami |
| `npm run lint` | Poprawny |
| `npm run typecheck` | Poprawny |
| `npm test` | **228/228**, 9 plików; w tym **51 nowych testów okuć**, dotychczasowe177 zachowane |
| `npm run test:geometry` | **103/103** istniejących testów geometrii/P1/warstwy benchmarku |
| `npm run benchmark -- --out test-results/hardware-legacy` | 65 referencji:55 pass,10 rozpoznanych unsupported,0 błędów; zachowane oryginalne50 i dodatkowe15 |
| `npm run test:ai -- --out test-results/hardware-ai` | Domyślny zestaw:60 pass,0 fail,10 scenariuszy poza tym uruchomieniem |
| `npm run test:ai -- --suite SMOKE --out test-results/hardware-smoke` | 8 pass,0 fail |
| `npm run test:ai -- --suite EXTENDED --out test-results/hardware-extended` | 70 scenariuszy,237 prób:234 pass,3 skip,0 fail; H03 wymaga brakującego rzeczywistego zdjęcia |
| `npm run test:report -- --responses test-results/hardware-extended.history.json --out test-results/hardware-comparison` | Poprawny odczyt archiwum i raport porównawczy z zachowanym pochodzeniem |
| `npm run build` | Poprawny; standardowa informacja Vite o dużym surowym chunku, budżet gzip spełniony |
| `npm run e2e` | **21/21**; cały stary interfejs, historia/import/eksport oraz nowy przepływ hardware |
| Końcowy ukierunkowany test przeglądarkowy okuć | Ponowiony po doprecyzowaniu wersji mocowań i regeneracji schematów |
| `npm run measure` | Początkowy JS ok.251 KiB gzip, limit500 KiB spełniony; Hardware Lab ładowany osobno, ok.15,6 KiB gzip |

Benchmarki są **reference/synthetic**, nie pomiarem jakości ChatGPT. Lokalna historia i artefakty są ignorowane w Git, CI zachowuje wyniki testów. Podsumowanie z istotnymi liczbami jest wersjonowane tutaj. Końcowy pełny zestaw w CI wykonuje się również dla PR.

W testach niezależnie sprawdzono m.in. centra puszek20,5/99 i20,5/619 mm, piloty o rozstawie45, prowadnik z otworami24/56 od przedniej krawędzi (nie pionowo), prawą stronę, sprzeczne K/nałożenie, otwory uchwytu128, projekcję26, nominalną szufladę388,6/356,6 mm dla korpusu450, wysuw segmentów, kontakt uchwytu ze ścianą, transformację szafki dokładnie raz, niekontrolowaną interpolację, brakujące średnice, przecięcia wkręt/otwór i odrzucanie kodu w planie JSON. Obejrzano lokalne zrzuty obu trybów 3D.

Test dotychczasowego dużego viewportu na1000 płyt w headless Chromium/SwiftShader zmierzył ok.6,79 FPS. To renderowanie programowe, nie potwierdzenie celu30 FPS na sprzęcie z GPU. Nie powstała nowa obietnica wydajności sprzętowej ani fizycznej dokładności symulacji.

## Znane ograniczenia i następne kroki

1. **Nie zatwierdzono żadnego kompletnego montażu do produkcji.** Dane wymiarowe mają weryfikację dokumentacyjną; brak pomiarów fizycznych. Dobór mocowań, piloty, tolerancje, warunki nośności i część odniesień wierceń są niekompletne. Pełny wykaz: [MISSING_DATA.md](MISSING_DATA.md).
2. DCHCB H0 nie obsługuje pustych pól NF15/NF16 i nie pasuje automatycznie do domyślnej szczeliny3 mm szafki v1. Silnik odrzuca tę kombinację. DCHCB nie jest starszym DCHC SOLID PLUS. Nie przenosimy danych między SKU.
3. Rzeczywista kinematyka ogniw zawiasu i kolejność wysuwania segmentów nie są udokumentowane. Przybliżenia, obwiednie i wykryte kontakty nie certyfikują fizycznego braku kolizji. Ruchy kontrolowane są pojedynczo, pozostałe mechanizmy zamknięte.
4. Szuflada ma wymiary współpracujące i obwiednię, ale nie produkcyjne płyty/sekcje nowego modułu szuflad. Brak wierceń ruchomego elementu szuflady bez stabilnych ID tych płyt i potwierdzonych odniesień.
5. Laboratoryjny sidecar nie ma jeszcze zapisu i undo/redo w publicznym edytorze ani eksportu wierconych siatek, CNC, DXF czy STEP. Eksporty v1 zachowują poprzedni zakres. Wdrożenie publiczne wymaga jawnego kontraktu/migracji, a nie dodania pola do v1.
6. Pozostałe rodziny i większość katalogowych SKU są planem. W pierwszej kolejności trzeba uzupełnić brakujące karty i mocowania, pomierzyć zestaw startowy, wdrożyć moduł szuflad/sekcji jednego cabinet i dopiero rozszerzać katalog.
7. Oryginalne modele GTV nie są w repozytorium: sprawdzony regulamin nie daje potwierdzonego prawa do takiej publicznej redystrybucji. Własne generowane uproszczenia są oddzielone od dokumentacji produkcyjnej. [Analiza i uzasadnienie](GTV_CATALOG_ANALYSIS.md).

Instrukcja uruchomienia, API i plan dalszych modułów: [HARDWARE_ENGINE.md](HARDWARE_ENGINE.md). Instrukcja dla innych producentów: [ADDING_PRODUCTS.md](ADDING_PRODUCTS.md).
