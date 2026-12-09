# GPT Benchmark — ręcznie, bez API

System porównuje odpowiedzi zewnętrznych modeli na tych samych poleceniach i tym samym kontrakcie. Nie wywołuje OpenAI ani innych usług, nie wymaga backendu lub klucza. Odpowiedź uzyskuje człowiek przez kopiuj/wklej i zapisuje niezmieniony tekst wraz z metadanymi. Rozwijamy jeden generator szafki; inne kategorie są testami rozpoznania ograniczeń, nie nowymi generatorami.

## Materiały

- [Katalog 65 poleceń](CASES.md): simple, complex, boundary, invalid, modification, unsupported. Wersja 1.1.0 zachowuje pierwotne 50 przypadków bez zmian i dodaje 15 `user-*` w zwykłym języku (centymetry/metr, pominięte domyślne, względne modyfikacje i rozpoznawanie ograniczeń).
- `cases.source.ts`: źródło definicji poleceń, projektów i niezależnych wartości oczekiwanych. Wynikowe `cases.v1.json` są używane przez CLI i AI Lab. Nie obliczaj wartości oczekiwanych za pomocą testowanego silnika.
- `contract.v1.json`: identyfikatory bieżącego kontraktu i zestawu. `response.schema.json`: JSON Schema pliku odpowiedzi; walidator Zod dodatkowo pilnuje limitu UTF-8 i unikalnych ID.
- `responses/reference.v1.json`: **syntetyczne referencje, nie odpowiedzi modelu AI**. `reports/reference.v1.*`: deterministyczna kontrola całego przepływu. Nie wlicza się do rankingu modeli.
- [Kontrakt AI](../docs/AI_CONTRACT.md): jeden generowany Markdown z parametrami, defaults, schematem, regułami, przykładami i ograniczeniami. UI pozwala go pobrać przyciskiem „↓ MD”.

## AI Lab w przeglądarce

1. Uruchom aplikację, otwórz `http://127.0.0.1:5173/?aiLab=1` i kliknij „AI Lab”. Bez parametru tryb pozostaje ukryty, a jego kod i katalog nie są pobierane.
2. Wybierz przypadek. „Kopiuj polecenie dla modelu” kopiuje pełny kontrakt, polecenie i istniejący projekt dla modyfikacji. Jeśli schowek jest zablokowany, skopiuj pokazany tekst ręcznie.
3. Wklej go do zwykłego ChatGPT lub innego modelu. Zanotuj dokładny model/wariant, wersję, serię i dostawcę. Jeśli wersja jest nieznana, wpisz „nie podano”, nie zgaduj.
4. Wklej całą, niepoprawianą odpowiedź. Ustaw źródło `external` dla rzeczywistego modelu, `synthetic` dla kontroli narzędzia. Kliknij „Oceń i zapisz próbę”. Wynik nie zmienia projektu w pracowni. Jawny przycisk otwarcia jest dostępny wyłącznie po poprawnej ocenie projektu; korzysta ze zwykłego importu i historii.
5. Pobierz odpowiedzi JSON i raport JSON/Markdown. Próby są też zapisywane lokalnie; błędy limitu pamięci wymagają pobrania pliku przed zamknięciem. Plik odpowiedzi można wczytać ponownie lub połączyć z wynikami innych modeli. Konflikt ID odrzuca import bez częściowego nadpisania.
6. Zapisz istotne pliki odpowiedzi pod unikalną nazwą w `benchmarks/responses/`, a raporty w `benchmarks/reports/`, wykonaj commit i push. Przeglądarka nie wysyła automatycznie danych do GitHuba. Wyniki CI są artefaktami, nie dodatkowymi odpowiedziami AI.

W tabeli porównuj razem skuteczność, pokrycie zestawu i liczbę prób. Każda próba jest liczona, bez wybierania najlepszej. Seria i wersja modelu rozdzielają grupy. Źródło jest deklarowane przez operatora; narzędzie nie może potwierdzić, jaki model faktycznie odpowiedział. Nowy czat dla każdego przypadku i stałe ustawienia modelu zmniejszają wpływ wcześniejszych rozmów. Zapisz ustawienia w `notes` pliku odpowiedzi, jeżeli są dostępne.

## Format odpowiedzi

Plik: `{ "formatVersion": 1, "responses": [...] }`. Każdy rekord ma:

| Pole | Znaczenie |
|---|---|
| recordVersion, id | Wersja 1 i unikalne ID próby |
| caseId, runId | Przypadek katalogu i identyfikator serii |
| model | `{provider,name,version}` — jawne metadane operatora |
| source | external / synthetic / reference |
| createdAt | ISO 8601 UTC, np. data utworzenia rekordu przez AI Lab |
| contractFingerprint, suiteFingerprint | Identyfikatory instrukcji i poleceń obowiązujących przy zebraniu odpowiedzi |
| rawResponse | Pełny, niezmieniony tekst modelu (do 2 MiB UTF-8) |
| notes | Opcjonalne uwagi do 2000 znaków |

Plik i łączne archiwum do 20 MiB i 1000 rekordów. Limit obejmuje rozmiar eksportu z wcięciami; zapis i łączenie odrzucają przekroczenie, aby każdy wyeksportowany plik można było ponownie wczytać. Próby z tym samym ID i identyczną treścią są deduplikowane przy łączeniu plików; różna treść tego samego ID jest błędem. Pole tekstowe przeglądarki normalizuje końce linii do LF; zapisujemy dokładny tekst otrzymany z pola, bez poprawiania treści. Import pliku nie normalizuje zapisanej odpowiedzi. Odpowiedź może być samym JSON lub pojedynczym blokiem fenced JSON. Nie wykonujemy skryptów. Poprawny projekt jest zgodny z v1; błędne wymaganie wymaga `{"status":"rejected","reason":"przyczyna"}`, nieobsługiwana funkcja `{"status":"unsupported","features":["id-z-kontraktu"],"reason":"przyczyna"}`. Odrzucenia nie są importowalnymi projektami.

## CLI i raporty

```sh
npm run schema
npm run benchmark
npm run benchmark -- --responses benchmarks/responses/model-A.json --out benchmarks/reports/model-A
npm run benchmark -- --responses benchmarks/responses/model-A.json --responses benchmarks/responses/model-B.json --out benchmarks/reports/comparison-run
npm run benchmark -- compare benchmarks/reports/model-A.json benchmarks/reports/model-B.json --out benchmarks/reports/A-vs-B
```

Domyślne `npm run benchmark` ocenia wyłącznie referencje i zapisuje tymczasowy raport `test-results/benchmark-report.json` i `.md`. Nie jest to pomiar skuteczności GPT. Własne raporty z `--out` otrzymują rozszerzenia `.json` i `.md`; podkomenda compare zapisuje `.json` z grupami, wspólnymi przypadkami i różnicą punktów procentowych dla każdego z nich.

Kody wyjścia: 0 = kontrole zaliczone / porównanie możliwe; 1 = błąd danych lub co najmniej jedna niezaliczona próba (w tym stale); 2 = raporty nieporównywalne. Skrypt nie gubi nieudanych prób — raport jest zapisany przed kodem 1. Odmowa porównania różnych zestawów, kontraktów lub serii replay jest celowa. Brak wspólnych ocenionych przypadków także uniemożliwia porównanie. Raporty mogą mieć kilka modeli i serii; ich dane są pokazane osobno. Podkomenda compare wymaga jednej grupy model/wersja/seria w każdym raporcie, aby nie mieszać populacji prób w różnicy punktów procentowych.

## Klasyfikacja i granice automatycznej oceny

| Wynik | Co oznacza |
|---|---|
| pass | Poprawny projekt i parametry lub poprawne jawne odrzucenie celowo błędnego wymagania |
| ai_error | Niepoprawny JSON/kontrakt odpowiedzi, poprawny strukturalnie projekt z innymi parametrami, utrata niezmienianych danych, zły status lub błędne rozpoznanie funkcji |
| engine_error | Poprawne parametry referencyjne dają inne części/wymiary/pozycje niż niezależne oczekiwania, ujemną geometrię, duplikaty ID albo wyjątek generatora |
| schema_error | Niepoprawny rekord/zestaw, nieznany przypadek, nieprawidłowy projekt-oracle, nieaktualne oczekiwanie dostępności funkcji lub niezgodność archiwum z nowym kontraktem przy replay; nie jest to automatycznie błąd AI |
| unsupported | Model poprawnie i jawnie rozpoznał wszystkie wymagane nieobsługiwane funkcje. Liczy się jako poprawne rozpoznanie ograniczenia, nie jako wdrożenie modułu |
| stale | Kontrakt lub polecenia przy zbieraniu odpowiedzi różnią się od bieżących — poza rankingiem |

Przed oceną AI sprawdzany jest oracle zestawu. Złamany silnik lub błędny wzorzec nie obniża wyniku modelu. Błędne pola odpowiedzi AI są `ai_error`, choć wykrywa je walidator schematu. Określenie `schema_error` jest zarezerwowane dla kontraktu i narzędzia testowego, aby nie mieszać źródła błędu z warstwą, która go wykryła.

Oczekiwania obejmują cały zestaw obiektów i materiałów, wymiary/parametry/transformacje/ID, zachowanie danych przy modyfikacji, liczbę części, wymiary wybranych formatek i granice po transformacji. Nazwa nowego projektu może być dowolna; przy modyfikacji nazwa i istniejące założenia są zachowywane. Dodatkowe jawne założenia są dozwolone. Liczby są porównywane z tolerancją 0,000001 mm, a kolory hex bez rozróżniania wielkości liter. Nie oceniamy gustu, wizualnego podobieństwa zdjęcia ani znaczenia wolnotekstowego uzasadnienia odmowy — dla odmów sprawdzamy wymagany status, obecność uzasadnienia i ID funkcji. To ograniczenie metryki, nie dowód zrozumienia całego zadania przez model.

## Powtarzanie po zmianach schematu

1. Zmień zaufane definicje, oczekiwania i w razie potrzeby wersję zestawu w `cases.source.ts` w tym samym PR. `npm run schema` generuje schematy, dokumentację, manifest, katalog i referencje. CI odrzuca drift plików lub niepoprawne oczekiwania geometryczne.
2. Nowy kontrakt lub treść przypadku zmienia fingerprint (deterministyczny FNV-1a 64-bit, identyfikator zmian, **nie podpis bezpieczeństwa**). Fingerprint zestawu obejmuje także pełną generowaną instrukcję AI i reguły formatowania poleceń, więc zmiana samej instrukcji również unieważnia stary ranking. Archiwalne rekordy zachowują oryginalne identyfikatory i surowy tekst.
3. Uruchom normalną ocenę archiwum: stare metadane dadzą stale, bez niesprawiedliwego obniżenia wyniku AI.
4. Diagnostycznie: `npm run benchmark -- --responses archiwum.json --replay --out benchmarks/reports/replay`. Opcję replay udostępnia też AI Lab. Nie zmienia metadanych zebranej odpowiedzi i nie tworzy bieżącego rankingu.
5. Do pomiaru modelu dla nowej wersji ponownie skopiuj bieżące polecenia, zbierz nowe odpowiedzi i rozpocznij nową serię. Nie podpisuj starej odpowiedzi nowym fingerprintem. Niezgodne stare caseId są raportowane jako błąd zestawu, nie jako porażka AI.

## Odbiór tego etapu

Repo zawiera kontrolne odpowiedzi reference i raport przepływu, ale **nie zawiera pomiaru rzeczywistych zewnętrznych modeli**. Taki pomiar wymaga ręcznego zebrania odpowiedzi przez użytkownika. Testy automatyczne używają jawnie oznaczonych fixtures/synthetic. Plan rozszerzania jednego generatora: [UNIVERSAL_CABINET.md](../docs/UNIVERSAL_CABINET.md).

P1 dodatkowo sprawdza fingerprint każdego z pierwotnych 50 przypadków oraz pełne części i formatki 30 poprawnych projektów względem zamrożonego wyniku silnika z commitu `0e3997c`, sprzed refaktoryzacji. Kontrolny fixture `tests/fixtures/cabinet-v1.golden.json` nie jest generowany przez `npm run schema`. Zestaw 1.1.0 ma 17 simple, 8 complex, 7 boundary, 13 invalid, 10 modification i 10 unsupported. Referencje otrzymały nowy fingerprint zestawu; istniejących odpowiedzi external nie należy przepisywać na nową serię. [Osobny benchmark wizualny](VISUAL_PLAN.md) jest na razie planem.
