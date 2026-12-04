# Raport: Cabinet Engine + GPT Benchmark

Data: 4 grudnia 2026. Gałąź: `feat/cabinet-ai-benchmark`. Zmiana rozwija istniejącą alfę, zachowując `schemaVersion: 1`, API `1.0.0` i typy `cabinet.basic` / `panel.rect`. Bazą przeglądu jest gałąź otwartego PR #1 (`feat/v0.1.0-alpha`); nowe zadanie ma oddzielny PR i nie scala automatycznie żadnej gałęzi.

## Wdrożenie

- **50 poleceń** w `benchmarks/`: 9 prostych, 6 złożonych, 7 granicznych, 12 celowo niepoprawnych, 8 modyfikacji i 8 dotyczących nieobsługiwanych funkcji. Oczekiwania obejmują pełne parametry projektu, materiały, ID, liczbę i wymiary części oraz wybrane gabaryty po transformacji. Oczekiwania geometryczne są zapisane niezależnie od generatora.
- Wersjonowany zapis surowej odpowiedzi, modelu, wersji, serii, daty, źródła i fingerprintów. Walidacja plików, atomowe łączenie prób, deduplikacja oraz raporty JSON/Markdown. CLI porównuje wspólne przypadki dwóch serii przy tym samym kontrakcie i poleceniach; raporty wielomodelowe zachowują oddzielne grupy.
- Ocena rozróżnia `ai_error`, `engine_error`, `schema_error`, `unsupported` i `stale`. Najpierw sprawdza poprawność referencji, potem ocenia AI. Archiwalne odpowiedzi wymagają jawnego replay; zachowują pierwotne metadane i nie trafiają do rankingu. Niezgodność starego kontraktu w replay nie jest błędem jakości modelu.
- Opcjonalny **AI Lab** pod `?aiLab=1`, ładowany dopiero po kliknięciu przycisku. Kopiowanie polecenia, wklejanie i ocena odpowiedzi, diagnostyka, zapis lokalny, import/eksport archiwum oraz pobieranie raportów. Ocena nie zmienia projektu. Poprawny projekt można osobno otworzyć w pracowni przez istniejące API i historię.
- Jeden generator dokumentacji AI: rzeczywiste schematy, rejestr typów, domyślne wartości, współdzielone reguły konstrukcyjne i katalog możliwości. Przycisk kopiowania, pobierany `GPTMEBLE-AI.md`, `docs/AI_CONTRACT.md` i zgodnościowy `docs/CHATGPT_PROMPT.txt` używają tego samego tekstu. `npm run schema` odtwarza również manifest i referencje benchmarku; CI sprawdza ich zgodność z Git.
- Wspólne obliczenia szafki w `src/domain/cabinet.ts` są wykorzystywane przez walidator, silnik i kontrakt AI. Zachowano dotychczasowe formuły oraz identyfikatory części. Trzy publiczne schematy projektu, komend i presetów nie uległy zmianie.
- [Architektura uniwersalnej szafki](UNIVERSAL_CABINET.md): 17 modułów, dziedziczenie i lokalne nadpisania, stabilne klucze sekcji/części, rozwiązywanie zależności, jawna migracja v1 oraz etapy P0–P8. To plan wdrożenia; szuflady, sekcje, cokoły i pozostałe nowe moduły nie są przedstawiane jako działające.

Nie dodano zależności, backendu, SDK OpenAI, kont ani kluczy API. Normalny edytor nie pobiera zestawu benchmarkowego przy starcie.

## Weryfikacja

Środowisko lokalne: Windows 10, Node 24.23.0, npm 11.21.3; Chromium Playwright. Sprawdzono dotychczasową alfę oraz nowe przepływy. Wykonano `npm run schema`, `lint`, `typecheck`, `test`, `build`, `benchmark`, `measure`, `e2e` oraz `git diff --check`. Workflow GitHub Actions wykonuje te same kontrole po czystym `npm ci`, sprawdza generowane pliki i zachowuje artefakty przeglądarkowe.

| Kontrola                             | Wynik                                                          |
| ------------------------------------ | -------------------------------------------------------------- |
| Generowanie schematów i dokumentacji | Odtwarzalne artefakty; publiczny kontrakt v1 bez zmian         |
| Lint / TypeScript strict             | Poprawnie                                                      |
| Jednostkowe i integracyjne           | 49/49, w tym 20 testów kontraktu, benchmarku i raportów        |
| Chromium E2E                         | 13/13: 9 dotychczasowych i 4 nowe przepływy AI Lab             |
| Benchmark referencyjny               | 50/50 kontroli: 42 `pass`, 8 poprawnie wykrytych `unsupported` |
| Build i budżet początkowego JS       | Poprawnie, poniżej 500 KiB gzip                                |
| Serwer deweloperski                  | HTTP 200 dla `http://127.0.0.1:5173/?aiLab=1`                  |

Testy obejmują błędne JSON i parametry, niezależne oczekiwania geometryczne, celowo uszkodzony generator, błędną referencję, nieobsługiwane funkcje, wersje kontraktu, replay bez mutacji danych, porównanie wspólnych przypadków, konflikty importu oraz rozdzielenie źródeł. Przeglądarka sprawdza pobieranie dokumentacji zgodnej z generatorem, kopiowanie promptu, ręczne wklejenie i ocenę, zapis po odświeżeniu, raporty i eksport, unieważnienie oceny po zmianie tekstu, atomowy import i brak zmiany projektu. Zachowano testy geometrii, formatek, importu/eksportu i undo/redo alfa. Zrzut AI Lab obejrzano wizualnie.

Pomiary lokalne: Intel Core i5-6300U, 4 logiczne CPU, 23,4 GiB RAM. Dla 1000 części mediana silnika wyniosła **0,271 ms**, p95 **0,677 ms**; lista formatek **0,342 ms**, p95 **0,944 ms**. Początkowy JS wyniósł około **247 KiB gzip** przy limicie 500 KiB. Osobny chunk AI Lab ma około **13,7 KiB gzip** JS i **0,82 KiB gzip** CSS. Informacyjne ostrzeżenie Vite o chunku większym niż 700 kB bez kompresji pozostaje; kontrola budżetu mierzy faktyczny początkowy JS gzip. Interakcja 1000 płyt: **7,38 FPS**, mediana klatki **133,4 ms**, p95 **233,3 ms**, viewport 902 × 703, DPR 1, 60 klatek, programowy SwiftShader. To pomiar środowiska, nie potwierdzenie progu sprzętowego.

**Nie przeprowadzono pomiaru żadnego zewnętrznego modelu AI.** Referencje w Git są deterministyczną kontrolą narzędzia (`source: reference`), a próby w testach przeglądarkowych są oznaczone `synthetic`. Wynik 50/50 nie oznacza 100% skuteczności ChatGPT. Zwykłego ChatGPT można teraz sprawdzić ręcznie według [instrukcji benchmarku](../benchmarks/README.md).

## Ograniczenia

- Ocena jest deterministyczna: sprawdza kontrakt, wskazane dane i geometrię. Nie ocenia językowo prawdziwości uzasadnienia odmowy ani jakości analizy obrazu. Testy są ustandaryzowane i wymagają ID/palety wskazanych w poleceniu; nie mierzą dowolnych równoważnych rozwiązań konstrukcyjnych.
- Nazwa i wersja modelu oraz źródło `external` są deklarowane ręcznie. Fingerprint FNV-1a jest identyfikatorem zmiany, nie podpisem pochodzenia. Nie zastępuje udokumentowanej procedury pomiaru.
- Zapis AI Lab jest lokalny dla przeglądarki/origin; eksport JSON jest kopią przenośną. Awaria lub limit LocalStorage jest raportowany, a dane pozostają w pamięci. Pole tekstowe normalizuje CRLF do LF zgodnie z zachowaniem przeglądarki; import pliku zachowuje zapisany `rawResponse`.
- Replay służy wykrywaniu zgodności po zmianie kontraktu. Do nowego rankingu trzeba zebrać nowe odpowiedzi na aktualne polecenia. Wszystkie próby liczą się do wyniku; porównanie pokazuje pokrycie i liczbę prób.
- Nowe moduły szafki pozostają planem. Nadal obowiązują ograniczenia technologiczne alfa: brak doboru okuć, korekty oklein, wierceń, CNC, szuflad i kontroli kolizji.
- Pomiary 1000 płyt w headless Chromium używają SwiftShader. Nie potwierdzono celu 30 FPS na sprzętowym GPU. Firefox/WebKit i rzeczywiste urządzenia dotykowe nie były w tym zadaniu testowane.

## Następne etapy

1. Zebrać ręczne, opisane metadanymi odpowiedzi kilku modeli na tych samych 50 poleceniach i zapisać archiwa/raporty w Git. Porównać wspólne przypadki bez mieszania wersji i serii.
2. Wdrożyć resolver domyślnych modułów i profili oraz adapter zgodności v1; najpierw testy zachowania geometrii, formatek i ID. Nowy publiczny format wymaga osobnego schematu i migratora.
3. Rozwijać moduły etapami według P0–P8, zaczynając od korpusu/pleców/wieńców i podziałów/sekcji; dopiero potem fronty, szuflady i elementy podstawy. Dodawać obsługę do katalogu możliwości oraz ponawiać benchmark przy każdej zmianie kontraktu.
4. Zmierzyć rzeczywistą interakcję na docelowych GPU i rozszerzyć testy przeglądarek, zanim zostanie zadeklarowany odbiór wydajności i pełna zgodność urządzeń.
