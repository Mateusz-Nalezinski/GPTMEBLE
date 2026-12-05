# AI Testing Lab — raport implementacji

Data: 2026-12-05. Gałąź: `feat/ai-testing-lab`, baza `feat/cabinet-engine-p1`, commit bazowy `81e4ceafdc33ab17031374934b54ede3f73b93ce`. Raport opisuje rzeczywiście wykonane lokalne kontrole drzewa roboczego tej implementacji; rekordy uruchomień zawierają bazowy commit i `dirty: true`. Rewizję opublikowaną i wynik CI wskazuje PR tej gałęzi. Nie scalano gałęzi.

## Wdrożone

- Pięć warstw testowych, wspólne mechanizmy oceny w przeglądarce i terminalu, bez drugiego generatora mebli.
- 70 scenariuszy A–I / 79 kroków z niezależnymi liczbowymi oczekiwaniami części i geometrii. SMOKE 8, STANDARD 60, EXTENDED 237 kroków przy trzech niezależnych powtórzeniach.
- AI Testing Lab dostępny przez `?aiLab=1` → AI Lab → AI Testing Lab: wszystkie/jeden/kategoria/błędne, kolejka, powtórzenia, publiczny prompt, ręczny ChatGPT, załączniki, ocena, statystyki, podgląd oczekiwanego/uzyskanego 3D, import do pracowni z undo, historia i porównania.
- Dopuszczenie równoważnych nazw materiałów, ID i kolejności obiektów przy tworzeniu. Przy zmianach kontrola zachowania rzeczywistych ID i niezmienianych danych. Osobne kontrole JSON, struktury, referencji, domeny, wymiarów/intencji, geometrii, produkcji, położenia i importu.
- Kody błędów oraz poprawne odmowy/pytania: UNSUPPORTED, REJECTED, NEEDS_CLARIFICATION są PASS, kiedy tego wymaga test. Braki środowiska nie są błędami generatora.
- Nowa publiczna instrukcja pytania o brakujące dane, generowana z istniejącego kontraktu. Zachowane `schemaVersion: 1`, API 1.0.0 i projekt v1. Starsze wygenerowane referencje dostały aktualny fingerprint, ich polecenia i surowe rozwiązania pozostały takie same.
- IndexedDB i przenośne archiwum JSON v2, atomowy import/deduplikacja, ochrona istniejących rekordów, pełne metadane pochodzenia i historyczne hashe. JSON/HTML raport, obserwacyjne porównanie rzeczywistych serii i diagnostyczny replay bez zmiany historii.
- Sześć własnych ilustracji SVG/PNG, manifesty SHA-256 i kontrola zgodności źródeł rastra. H03 wymaga oddzielnej rzeczywistej fotografii.
- Opcjonalny Node-only adapter oficjalnego Responses API: jawne opt-in, datowany model, zweryfikowane ceny, limit wejścia/wyjścia/żądań, trwały ledger rezerwacji kosztu przed generacją, brak automatycznych ponowień, klucz poza przeglądarką/historią/Git. Nie wykonano płatnych wywołań.
- GitHub Actions rozszerzone o wszystkie nowe zestawy referencyjne, kontrolę geometrii, raporty i zgodność wygenerowanych materiałów. Playwright ma osobny katalog `test-results/playwright`, dzięki czemu nie usuwa raportów benchmarku przy starcie.
- [Instrukcja](AI_TESTING.md), [konfiguracja Chrome i stan dostępu](BROWSER_SETUP.md), [architektura](TESTING_ARCHITECTURE.md), [generowany katalog](TEST_CASES.md) i [pełna specyfikacja użytkownika](AI_TESTING_REQUEST.md) zapisane w repo.

## Rzeczywiste wyniki lokalne

Środowisko: Windows 10, Node 24.23.0, Chromium Playwright 159, WebGL SwiftShader. Zestawy A/B częściowo współdzielą testy resolvera, więc nie sumujemy ich liczebności jako odrębnych testów.

| Kontrola | Wynik |
|---|---|
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm test` | **177/177 PASS**, 8 plików |
| `npm run test:unit` | **83/83 PASS** |
| `npm run test:geometry` | **103/103 PASS** |
| `npm run build` | PASS; informacyjny warning Vite o głównym minifikowanym chunku powyżej 700 kB |
| `npm run measure` | PASS; początkowy JS **250,29 KiB gzip**, budżet 500 KiB |
| `npm run test:e2e` | **20/20 PASS**, w tym 6 nowych przepływów laboratorium |
| Starszy `npm run benchmark` | 65 przypadków: **55 pass + 10 poprawnych unsupported**, 0 błędów |
| SMOKE, provider reference | **8 PASS**, 0 FAIL, 0 SKIP; pozostałe 62 poza zakresem |
| STANDARD, provider reference | **60 PASS**, 0 FAIL, 0 SKIP; 10 poza zakresem |
| EXTENDED, provider reference | **234 kroki PASS, 0 FAIL, 3 SKIP**; scenariusze: **69 PASS, 1 SKIP**, 0 nieuruchomionych |
| Generator raportu i replay | PASS; archiwalne surowe dane niezmienione, replay poza rankingiem |
| Publiczne zadanie API | PASS; przygotowanie SMOKE bez oczekiwań i bez wywołań modelu |
| Rzeczywisty konsumencki ChatGPT | **NOT_RUN — brak działającego połączenia narzędzi z prywatną przeglądarką** |
| Rzeczywiste płatne API | **NOT_RUN — brak świadomie skonfigurowanego konta/modelu/cen/budżetu do tego uruchomienia** |

Wyniki reference są sprawdzeniem oceniającego na wzorcach, **nie skutecznością zewnętrznego AI**. Nie opisujemy ich jako 100% skuteczności ChatGPT. Trzy pominięcia EXTENDED to H03 bez rzeczywistej fotografii w każdym z trzech powtórzeń. Rzeczywiste pliki historii, HTML i JSON znajdują się lokalnie w `test-results/`; CI zachowuje własne artefakty uruchomienia. Źródła przypadków, schematy, obrazy, hashe i istotne wyniki są w Git.

Kontrole mutacyjne wykazały wykrywanie przesuniętej półki mimo poprawnych gabarytów, wspólnego błędu materiału części/formatek, wyjątków generatora, awarii walidatora/importera i wadliwego testu. Nowe E2E sprawdziły izolację promptu, bramkę potwierdzenia ręcznej sesji, trwałość po odświeżeniu, atomowe odrzucenie konfliktu archiwum, filtr kategorii/błędnych, pominięcia środowiskowe, fotografię H03, podglądy 3D i wieloetapowe rozmowy. Dotychczasowy silnik P1, domena, publiczne JSON Schema projektu i zamrożony golden sprzed P1 pozostają niezmienione.

Pomiar 1000 części: silnik mediana 11,462 ms / p95 25,111 ms, formatki mediana 12,557 ms / p95 23,913 ms. Początkowy JS wzrósł z wcześniejszych 249,85 do 250,29 KiB gzip; nowy panel to dodatkowo około 18,69 kB gzip ładowane na żądanie. Zależności runtime nadal cztery, bez nowych paczek. Pomiar orbitowania 1000 płyt w programowym SwiftShaderze: 7,22 FPS, mediana klatki 149,9 ms, p95 266,6 ms. To obserwacja tej maszyny pod obciążeniem, nie potwierdzenie celu 30 FPS na sprzętowym GPU.

## Blokady i ograniczenia

Chrome jest zainstalowany. `browser-act` i `uv` nie są dostępne. Computer Use i CUA zatrzymują się na `failed to write kernel assets ... (os error 3)`. Nie można było zinwentaryzować kart, sprawdzić profilu Mateusz, logowania ani rozszerzenia. Nie czytano danych logowania/pliku profilu ani nie ingerowano w karty. Obecność profilu i zalogowanie pozostają deklaracją użytkownika, nie wynikiem pomiaru. Szczegóły i oficjalna procedura konfiguracji: [BROWSER_SETUP.md](BROWSER_SETUP.md).

Ręczne kopiowanie do ChatGPT i automatyczna ocena działają; źródło i izolację odpowiedzi poświadcza operator. Nie ma kryptograficznego dowodu pochodzenia ręcznego tekstu. Jakość uzasadnienia odmowy/pytania wymaga dodatkowego przeglądu człowieka. Obroty i geometria objęte tym zestawem mają celowo skończony zakres. H04/H06 mają syntetyczne odpowiedniki; nie udają fotograficznego benchmarku. Płatny adapter sprawdzono na atrapach sieci (limity, auth/rate limit, timeout, incomplete i niezgodne zużycie/model); rzeczywista dostępność wybranego modelu oraz aktualność cen wymagają konfiguracji użytkownika.

Historia ma limity 2 MiB na prompt/odpowiedź, 2000 rekordów i 20 MiB na archiwum. Załącznik użytkownika jest identyfikowany hashem, lecz nie kopiowany do archiwum. Zmiana origin/profilu wymaga przeniesienia archiwum. Wyniki porównujemy tylko dla wspólnych niezmienionych przypadków i kompletnych rozmów; różne modele/warunki nie dowodzą skutku zmiany kontraktu.

## Najbliższy etap

Użytkownik powinien otworzyć GPTMEBLE i ChatGPT w profilu Mateusz, przeprowadzić rzeczywisty ręczny SMOKE i wyeksportować odpowiedzi. Potem trzy powtórzenia STANDARD w tych samych warunkach, fotografie z potwierdzonymi wymiarami i świadome porównanie dwóch kontraktów. Opcjonalnie można naprawić połączenie oficjalnego rozszerzenia Chrome lub skonfigurować API z limitem. Kolejny etap techniczny to osobny [benchmark wizualny](../benchmarks/VISUAL_PLAN.md) i dopiero moduły uniwersalnej szafki wskazane w planie P1/P2. Pomiarów brakującej warstwy E nie zastępujemy danymi referencyjnymi.
