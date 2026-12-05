# AI Testing Lab

Laboratorium rozszerza dotychczasowy AI Lab. Nie zmienia generatora P1 ani projektu JSON v1. Działa lokalnie, bez backendu, konta aplikacji i obowiązkowego klucza API. Włącz `?aiLab=1`, otwórz **AI Lab → AI Testing Lab**.

## Co mierzymy

70 scenariuszy A–I zawiera 79 kroków: szafki, materiały, pozycjonowanie, modyfikacje, ograniczenia, błędne wymagania, język naturalny, obrazy, rozmowy wieloetapowe. [Katalog](TEST_CASES.md) jest generowany z `src/benchmarks/testing/catalog.ts`. Dotychczasowe 65 przypadków i zamrożone dane geometrii P1 pozostają osobnym zestawem regresji.

| Zestaw | Scenariusze | Kroki przy domyślnej liczbie powtórzeń |
|---|---:|---:|
| SMOKE | 8 | 8 |
| STANDARD | 60 (A–G) | 60 |
| EXTENDED | 70 | 237 (79 × co najmniej 3) |

Niezależny scenariusz i każde jego powtórzenie otrzymują nowy `conversationId`. Kroki I01–I03 zachowują rozmowę. Następny krok oceniamy względem rzeczywistej poprzedniej odpowiedzi; nie podkładamy wzorca. Błąd poprzednika blokuje zależną ocenę. Powtórzenie nie jest automatycznym ponowieniem nieudanego żądania API.

## Ręczny, rzeczywisty ChatGPT

1. Otwórz aplikację GPTMEBLE w Chrome na profilu **Mateusz**. Strona nie wybiera profilu systemowego; odnośnik otwiera ChatGPT w profilu, w którym działa laboratorium. [Konfiguracja](BROWSER_SETUP.md).
2. Wybierz zestaw, model/wersję widoczną w ChatGPT, nazwę serii, powtórzenia i tryb „Rzeczywisty ChatGPT — ręcznie”. Przygotuj wszystkie, jeden, kategorię lub błędne przypadki. Przy zmianie modelu/trybu rozpocznij nową serię i kolejkę.
3. Rozpocznij nową rozmowę, najlepiej tymczasową, bez dostępu do repozytorium i instrukcji niestandardowych. Potwierdź izolację. Dla kolejnego niezależnego testu/powtórzenia potwierdzenie zostaje wyzerowane. Stan pamięci/ustawień potwierdza operator, aplikacja nie odczytuje konta.
4. Skopiuj **Prompt testowy**. Zawiera wyłącznie publiczny kontrakt, polecenie i ewentualny wejściowy projekt. Pobierz i ręcznie załącz obraz, jeżeli jest wymagany. Nie wysyłaj oczekiwania, raportu, archiwum ani kodu źródłowego.
5. Wklej niezmienioną odpowiedź, wybierz „Oceń i zapisz odpowiedź”. Zachowujemy surowy tekst także w przypadku błędu JSON. Błąd konta, limit lub brak obrazu oznacz „Pomiń — problem środowiska”; pole odpowiedzi może zawierać opis przyczyny.
6. W I01–I03 kontynuuj tę samą rozmowę, przesyłając kolejne polecenia. Następny prompt nie wprowadza referencyjnego projektu. Nie naprawiaj odpowiedzi modelu ręcznie, jeżeli celem jest pomiar jego samodzielności.
7. Podgląd 3D zestawia oczekiwany i rzeczywisty projekt. Import do pracowni jest osobnym przyciskiem, działa przez publiczne API i można go cofnąć.
8. Pobierz historię JSON oraz raport JSON/HTML. Wyniki zapisują się także w IndexedDB danego origin/profilu. Zmiana portu/protokołu oznacza inny magazyn — przenoś dane przez eksport/import. Nie czyść danych witryny przed eksportem.

Pole oczekiwania jest narzędziem oceniającego, nie częścią promptu. Dla ograniczenia wpływu operatora najlepiej oglądać je dopiero po uzyskaniu odpowiedzi. Samo oświadczenie operatora nie stanowi kryptograficznego dowodu pochodzenia odpowiedzi.

## Obrazy

W `public/testing-assets/` są rzeczywiste pliki SVG/PNG sześciu własnych syntetycznych ilustracji: szkic z wymiarami, rysunek techniczny, render, rząd trzech szafek, szuflady i niejednoznaczny fragment. PNG można załączyć do rozmowy/API. Manifest zawiera SHA-256; `raster-sources.json` wiąże źródło SVG z PNG. Rysunki nie są fotografiami.

H03 wymaga własnego zdjęcia mebla o potwierdzonych danych 900×2100×400 mm, płyta 18, plecy 3, 5 półek, dwoje drzwi, szczeliny 3. Bez niego jest **SKIPPED**, również w referencyjnym EXTENDED. Wybór zdjęcia jest lokalny; zapisywany jest plik/hash, nie jego zawartość ani EXIF. Operator musi zachować plik do powtórzenia próby. H04 i H06 mają obecnie syntetyczne odpowiedniki obrazu bez skali i szuflad; nie stanowią jeszcze pomiaru rozpoznawania prawdziwych fotografii. Rozbudowę fotograficznego i wizualnego benchmarku opisuje [plan](../benchmarks/VISUAL_PLAN.md).

Przy zmianie ilustracji: `npm run schema`, `npm run testing:images`, ponownie `npm run schema`. Rasteryzacja używa osobnego Chromium Playwright, nigdy profilu Mateusz. Różnice fontów między systemami mogą zmienić PNG; CI sprawdza dostarczone hashe, nie regeneruje bitmap na innym systemie.

## Terminal, bez płatnych wywołań

Wymagany Node 24, `npm ci`; dla E2E/rastra `npx playwright install chromium`.

```sh
npm test
npm run test:unit
npm run test:geometry
npm run build
npm run test:e2e
npm run test:ai:smoke
npm run test:ai -- --out test-results/moja-kontrola
npm run test:ai:extended
npm run test:report -- --responses test-results/ai-extended.history.json --out test-results/raport
```

Domyślny provider **reference** ocenia zapisane wzorce. To kontrola infrastruktury, a nie test zdolności modelu do czytania kontraktu lub obrazów. Runner i raport oznaczają to jawnie, wykluczając referencje/symulacje z porównań AI. Istniejące archiwum nie zostaje nadpisane: wybierz nową ścieżkę `--out`. Dozwolone filtry: `--suite SMOKE|STANDARD|EXTENDED`, `--group A`, `--case A01`, `--repeat 3`, `--run nazwa-serii`.

```sh
npm run test:ai -- prepare --suite SMOKE --model DOKLADNY-MODEL --out test-results/publiczne
npm run test:ai -- replay --responses test-results/ai-extended.history.json --out test-results/replay
npm run test:ai -- compare historia-A.json historia-B.json --out test-results/porownanie
```

`prepare` zapisuje publiczne zadanie bez oczekiwań. `replay` to ponowna diagnostyka zapisanych odpowiedzi bieżącym kodem, poza rankingiem, bez zmiany historii i bez nowego zapytania do AI. `report` nie ocenia ponownie ani nie modyfikuje zapisanych ocen. Kody wyjścia: 0 zakończona kontrola bez FAIL, 1 wykryty FAIL, 2 konfiguracja/środowisko lub brak porównywalnych serii. Celowe SKIP H03 nie psuje CI.

## Opcjonalne oficjalne API — świadome uruchomienie

Adapter jest wyłącznie narzędziem Node `scripts/providers/openai.ts`. Nie trafia do aplikacji; nie dodaje backendu/SDK. Korzysta z oficjalnych `POST /v1/responses/input_tokens` i `POST /v1/responses`. Nie steruje konsumenckim ChatGPT i nie używa jego sesji.

1. Skopiuj `benchmarks/testing/openai.config.example.json` do `openai.local.json` (ignorowany Git). Przykład jest celowo wyłączony i nie zawiera prawdziwego modelu/cen.
2. W oficjalnym cenniku i dokumentacji sprawdź dostępny **datowany snapshot** modelu z obsługą obrazu, kontekstem i limitem wyjścia odpowiednimi dla zadania. Ustaw `model`, dodatnie stawki oraz limity. `enabled` i `pricingVerified` muszą być `true`, `pricingVerifiedAt` aktualnym czasem ISO UTC (do 7 dni).
3. `maxCostMicroUsd` to łączny lokalny limit rezerwacji: 1 USD = 1 000 000 µUSD. `worstInputMicroUsdPerMillion` i `outputMicroUsdPerMillion` oznaczają µUSD za milion tokenów. Ustaw najdroższą możliwą stawkę wejścia dla wybranego modelu/trybu/długości kontekstu; nie używaj przykładowych cen z artykułów. Ustaw także `maxRequests`, `maxInputTokens`, `maxOutputTokens`.
4. Ustaw `OPENAI_API_KEY` w lokalnej zmiennej środowiskowej, bez zapisywania w repo, promptach lub plikach raportów. W panelu można wybrać dokładny identyfikator modelu i pobrać publiczne zadanie API; musi odpowiadać konfiguracji i bieżącemu kontraktowi.

```sh
npm run test:ai -- --provider openai --suite SMOKE --config openai.local.json --ledger test-results/openai.ledger.json --allow-paid --out test-results/api-pierwsza-seria
# Alternatywnie publiczne zadanie pobrane z panelu:
npm run test:ai -- --provider openai --job gptmeble-api-job.json --config openai.local.json --ledger test-results/openai.ledger.json --allow-paid --out test-results/api-zadanie
```

Dla H03 opcjonalnie `--photo lokalne-zdjecie.png`, po osobistym sprawdzeniu zgodności ze specyfikacją przypadku. Obsługiwane PNG/JPEG/WebP do 5 MiB. Załącznik, kontrakt i rzeczywista historia rozmowy trafiają zarówno do licznika tokenów, jak i generacji. Adapter nie dodaje wzorca do kontekstu modelu, nawet po błędzie odpowiedzi. `store:false`, stały endpoint, domyślny tier, bez narzędzi i automatycznych ponowień.

Przed generacją runner liczy wejście, sprawdza limit tokenów i atomowo rezerwuje `ceil((inputTokens × worstInputRate + maxOutputTokens × outputRate) / 1e6)` µUSD. Współdziel ten sam ledger między uruchomieniami objętymi limitem. Nie usuwaj go, żeby obchodzić budżet. Timeout/HTTP/błąd/incomplete zatrzymuje serię; rezerwacja generacji pozostaje zajęta, bo koszt może być nieznany. Po przerwaniu procesu plik `.lock` może wymagać ręcznej kontroli przed następnym uruchomieniem. Bez cennika poprawnego dla konta/modelu ten mechanizm nie gwarantuje granicy rzeczywistego rachunku; nie obejmuje innych klientów API, podatków ani zmian cen. Ustaw również limity/alerty konta według dostępnych możliwości.

Zasady rezerwacji oparto na [oficjalnym kontrolerze wydatków Responses API](https://developers.openai.com/cookbook/articles/per_run_spending_controller_responses_api), format obrazów na [oficjalnym przewodniku vision](https://developers.openai.com/api/docs/guides/images-vision). W tej implementacji nie wykonano płatnych wywołań. Testy adaptera używają wyłącznie atrap sieci, nie potwierdzają dostępności konkretnego modelu na koncie.

## Historia i interpretacja

Format archiwum v2 i jego JSON Schema znajdują się w `benchmarks/testing/`. Zapis zawiera datę, ID kroku/próby/rozmowy/serii, commit i dirty, wersje aplikacji/API/schematu, hash kontraktu/całego zestawu/przypadku, model, źródło, prompt, surową odpowiedź, oczekiwanie, wynik, kontrole, kategorię, czas, załączniki oraz deklarację izolacji. API dodaje zużycie i rezerwację kosztu. Klucze, nagłówki i cookies nie są zapisywane. Archiwa zawierają dane operatora/projektu — publikuj tylko świadomie wybrane materiały bez danych klientów.

Wszystkie próby pozostają w archiwum. Tabela serii liczy procent PASS/(PASS+FAIL), podaje pokrycie i SKIP. Status scenariusza wymaga kompletu kroków i uwzględnia nieudane powtórzenia; nie ukrywa ich kolejną udaną rozmową. Widok wszystkich historii może obejmować referencje: do oceny konkretnego modelu wybierz serię. Porównanie wymaga po jednej rzeczywistej serii/modelu/kontrakcie z każdej strony, bierze wspólne niezmienione przypadki oraz ostatnią próbę każdego kroku w kompletnej rozmowie. Ocenia odsetek całych udanych rozmów. Inny model lub warunki to porównanie obserwacyjne, nie dowód skutku zmiany kontraktu.

Replay i import zachowują historyczne hashe, oczekiwania i surowy tekst. Bieżące statystyki przypadków nie nadają PASS archiwalnym odpowiedziom dla zmienionego kontraktu/przypadku. Konflikt tego samego ID z inną zawartością odrzuca cały import. Limity: 2 MiB na prompt/odpowiedź, 2000 prób i 20 MiB na archiwum. Duże serie dziel na osobne archiwa/origin; eksportuj przed osiągnięciem limitu. Brak miejsca w IndexedDB nie usuwa wcześniejszych danych — UI zachowuje nową próbę w sesji i prosi o eksport.

Kategorie i granice automatycznej oceny opisuje [architektura testów](TESTING_ARCHITECTURE.md). Poprawne UNSUPPORTED/REJECTED/NEEDS_CLARIFICATION są PASS. Ograniczenia konta/przeglądarki/sieci to SKIPPED/ENVIRONMENT_ERROR, nie błąd generatora.
