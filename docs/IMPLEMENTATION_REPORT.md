# Raport implementacji · v0.1.0-alpha

Data: 4 grudnia 2026. Gałąź: `feat/v0.1.0-alpha`. Przed zmianami przeczytano wszystkie sześć plików repozytorium: README, AGENTS, ARCHITECTURE, API, ALPHA i przykład szafki. Specyfikacja została podstawą kontraktów i testów.

## Wykonane funkcjonalności

| Etap ALPHA | Wdrożenie |
|---|---|
| 1. Fundament i kontrakt | Vite/React/TypeScript strict, cztery zależności runtime, przypięte wersje i lockfile, ESLint/Vitest/Playwright; Zod i publikowane JSON Schema 2020-12 projektu, komend i presetów |
| 2. Silnik i API | Niezależny od DOM/Three/React generator szafki i panelu, stabilne ID, parametry konstrukcyjne, materiały/słoje/okleiny, lista formatek; wspólne komendy, walidacja, batch z rollback, historia undo/redo, subskrypcje, wersjonowane API TypeScript i `window.gptmeble` |
| 3. Renderer | Kamera, światła, siatka/osie, orbit/pan/zoom, widoki i dopasowanie, raycasting obiektów/części, zawiasy na krawędziach, animowane otwieranie 0–110°, render na żądanie, wspólne geometrie/materiały, instancjonowanie dużych scen, dispose i komunikat przy braku WebGL |
| 4. Polski UI | Biblioteka szafki/panelu, dodawanie/usuwanie/duplikowanie, formularz parametrów z rejestru, XYZ/obrót Y, edycja palety i własne kolory, lista formatek, historia, nowy projekt z potwierdzeniem, zapis ręczny i automatyczny, responsywny układ |
| 5. Integracja i eksport | Import JSON z pola/pliku oraz pojedynczego bloku Markdown, podgląd diagnostyki i założeń przed zatwierdzeniem, instrukcja GPT z pełnym schematem/typami/przykładem; eksport/import projektu i własnych presetów, CSV zabezpieczony przed formułami, GLB w metrach i OBJ w mm, eksport z zamkniętymi frontami |
| 6. Weryfikacja i dostarczenie | Testy jednostkowe/integracyjne/przeglądarkowe, pomiary silnika/rozmiaru JS/interakcji 1000 płyt, instrukcja uruchomienia i statycznego hostingu, GitHub Actions bez sekretów i bez automatycznego wdrożenia |

## Wyniki kontroli

Polecenia wykonano na Windows 10 (10.0.19045), Node 24.23.0, npm 11.21.3. Lokalny Node LTS w ignorowanym `.tools/` został pobrany z nodejs.org i sprawdzony przez SHA256. Systemowej instalacji Node 18 nie zastąpiono.

| Polecenie | Faktyczny wynik |
|---|---|
| `npm ci` | Zakończone poprawnie; 196 pakietów, audit: 0 podatności w chwili instalacji |
| `npm run schema` | Wygenerowane trzy schematy; test porównuje schemat projektu i komend z generatorem |
| `npm run lint` | Poprawnie, bez błędów |
| `npm run typecheck` | Poprawnie, TypeScript strict |
| `npm test` | **29/29** testów, 3 pliki; jednostkowe i integracyjne |
| `npm run build` | Poprawnie; katalog `dist/`, eksportery w osobnych chunkach |
| `npx playwright install chromium` | Zainstalowano Chromium 159.0.8154.6 dla Playwright |
| `npm run e2e` | **9/9** testów Chromium, w tym test pomiarowy; jedna instancja worker |
| `npm run measure` | Zmierzone 1000 części i budżet początkowego JS gzip; budżet spełniony |
| `npm run dev -- --port 5173 --strictPort` | Serwer wystartował; żądanie strony zwróciło HTTP 200 |
| `git diff --check` | Bez błędów białych znaków |

Build emituje informacyjne ostrzeżenie Vite o pojedynczym chunku większym niż 700 kB bez kompresji. Rzeczywisty początkowy JS gzip jest poniżej wymaganego limitu 500 KiB. Nie dołączono CDN ani dodatkowych zależności runtime w celu obejścia budżetu.

Testy potwierdzają:

- Referencja: 900 × 2100 × 400 mm, płyta 18, HDF 3, 5 półek, 2 fronty, **12 części**, front **445,5 × 2094 mm**, korpus **379 mm**.
- Zmiana szerokości na 1000 przelicza front na 495,5 mm i półki na 964 mm, zachowując ID części. Zmiany grubości, materiałów, frontów i liczby półek działają przez to samo API.
- Przypadki bez frontów/pleców, dodatnie wartości graniczne, brak prześwitu, NaN/Infinity, duplikaty ID, błędne materiały, nieznane typy/wersje/pola i przekroczenie limitów.
- Transformacje, zamrożone snapshoty, jedna rewizja na batch, pełny rollback, undo/redo, zachowanie redo po błędzie, brak mutacji przy błędnym imporcie.
- Eksport/import JSON bez utraty danych, zapis i odczyt pliku w przeglądarce, lokalne przywracanie projektu i presetów po odświeżeniu, obsługa wyjątku limitu pamięci.
- Otwarcie nie zmienia JSON ani BOM; osie zawiasów pozostają nieruchome. GLB odczytany przez GLTFLoader ma gabaryty **0,9 × 2,1 × 0,4 m**, mimo otwartych frontów widoku. OBJ ma wartości w mm. Asynchroniczny eksport zachowuje snapshot i właściwą rewizję podczas równoległej edycji.
- Cytowanie CSV, podwojenie cudzysłowów, separator/nowa linia, zabezpieczenie formuł arkusza, dane produkcyjne i okleiny.
- Zaznaczenie w scenie, sterowanie materiałami i konstrukcją, poprawne ID i transformacje 1000 instancjonowanych płyt, działanie bez WebGL, brak żądań do zewnętrznych usług podczas startu/kopiowania promptu, brak poziomego przepełnienia przy szerokości 390 px.

Testy zapisują zrzuty desktopowego widoku z otwartymi drzwiami, mobilnego interfejsu i sceny 1000 płyt. Widok desktopowy i mobilny dodatkowo obejrzano wizualnie. Artefakty są w `test-results/` i są przekazywane przez workflow GitHub Actions; pliki wynikowe nie są częścią kodu produkcyjnego.

## Pomiary i granice wniosków

Komputer: Intel Core i5-6300U 2,40 GHz, 4 logiczne CPU, 23,4 GiB RAM. Scena pomiarowa: 200 szafek, każda z jedną półką, bez pleców i frontów = 1000 płyt. Pomiar silnika: 100 powtórzeń, mediana i p95; nie jest to gwarancja dla każdego projektu.

- Silnik: mediana **0,432 ms**, p95 **0,990 ms**.
- Lista formatek: mediana **0,567 ms**, p95 **1,102 ms**.
- Początkowy JS: **242,69 KiB gzip** przy budżecie 500 KiB; lazy chunków eksporterów nie wliczano do początkowego pobrania. Skrypt kontroluje statyczne importy manifestu i kończy się błędem po przekroczeniu budżetu.
- Ostatni pomiar interakcji: **7,25 FPS**, mediana klatki **133,4 ms**, p95 **216,7 ms**, 60 klatek, viewport 902 × 703 px, DPR 1, Chromium headless, **ANGLE/SwiftShader (programowy Vulkan)**. Pojedynczy worker eliminuje równoległą pracę innych testów przeglądarkowych.

**Nie potwierdzono celu >=30 FPS na komputerze z akceleracją sprzętową.** Środowisko testowe wymusza SwiftShader, dlatego nie wolno przenosić wyniku na sprzętowy GPU. Instancjonowanie ogranicza statyczne draw calle według materiału, ale nie usuwa kosztu programowej rasteryzacji. Test pomiarowy sprawdza poprawne wykonanie i zapisuje wynik, nie udaje testu zaliczenia progu sprzętowego. Powtórzenie pomiaru na docelowych GPU jest następnym etapem odbioru wydajności.

## Zmienione i dodane pliki

- Konfiguracja: `.gitignore`, `.nvmrc`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `playwright.config.ts`, `index.html`.
- Kontrakt: `src/domain/schema.ts`, `public/schema/project.v1.json`, `command.v1.json`, `preset.v1.json`, `scripts/schema.ts`.
- Silnik i biblioteka: `src/engine/index.ts`, `src/library/index.ts`.
- API: `src/api/index.ts`, `commands.ts`, `prompt.ts`, `storage.ts`.
- Render i eksport: `src/render/model.ts`, `viewport.ts`, `src/export/csv.ts`, `model.ts`.
- UI: `src/main.tsx`, `src/ui/App.tsx`, `Viewport.tsx`, `style.css`, `i18n.ts`.
- Testy/pomiary: `tests/api.test.ts`, `engine.test.ts`, `export-storage.test.ts`, `tests/browser/app.spec.ts`, `construction.spec.ts`, `performance.spec.ts`, `scripts/measure.ts`.
- CI i dokumentacja: `.github/workflows/ci.yml`, `README.md`, `docs/API.md`, `docs/ARCHITECTURE.md`, `docs/ALPHA.md`, `docs/DECISIONS.md`, ten raport.

## Znane ograniczenia

- Alfa nie jest zatwierdzoną dokumentacją produkcyjną. Wymiary nominalne bez korekty na okleiny; brak wierceń, złączy, okuć, kontroli kolizji/wytrzymałości, cokołów, nóżek i technologii montażu.
- Tylko `cabinet.basic` i `panel.rect`, wersja 1. Nieznane wersje odrzucane; brak historycznych formatów wymagających migracji. Nowy generator wymaga zaufanego modułu kodu i aktualizacji kontraktu.
- Kolory zamiast tekstur. Kierunek słojów/okleiny szafki wynikają z generatora; panel pozwala je edytować. Referencje tekstur są tylko zachowywane z ostrzeżeniem.
- Preset nie przenosi definicji materiałów. Brakujący materiał przy dodawaniu jest raportowany, a projekt pozostaje bez zmian.
- LocalStorage dotyczy jednej przeglądarki/origin; historia sesyjna nie przetrwa odświeżenia. Alfa nie zapewnia PWA i zimnego startu offline. Bezpieczna przenośna kopia to JSON.
- OBJ bez MTL; GLB/OBJ zachowują geometrię/transformacje, ale nie zastępują JSON parametrycznego. CSV to formatki, bez rozkroju i korekt technologicznych.
- Testy przeglądarkowe uruchomiono w Chromium. Firefox/Safari, urządzenia dotykowe i sprzętowy GPU nie zostały osobno zweryfikowane. Mobilny układ sprawdzono przy 390 px.
- Słownik PL rozpoczyna przygotowanie i18n; pełne wydzielenie wszystkich tekstów i dodatkowe języki pozostają kolejnym zadaniem.
- Brak REST/MCP, backendu, kont, telemetrii, OpenAI SDK i analizy obrazu w aplikacji. Instrukcja GPT pozwala używać własnego ChatGPT przez kopiuj/wklej.

## Zalecane kolejne etapy

1. Odbiór UX przez osoby projektujące meble i pomiar 1000 płyt na kilku sprzętowych GPU; profilowanie przed dalszą rozbudową rendererów.
2. Rozszerzenie testów o Firefox/WebKit i dotyk; pełny katalog i18n, dopracowanie dostępności i skrótów klawiaturowych.
3. Wersjonowane okucia/połączenia/wiercenia, cokoły i reguły konstrukcyjne uzgodnione z wykonawcami; jawne migracje przy zmianie kontraktu.
4. IndexedDB, pakiety materiałów/tekstur i przenośne biblioteki presetów; następnie dokumentacja SVG/DXF/PDF i rozkrój jako oddzielne adaptery.
5. Osobne cienkie REST/MCP z walidacją transportu, autoryzacją i zgodą na mutacje, wywołujące istniejące API. Bez uzależnienia podstawowego edytora od tych usług.

## Uzupełnienie dokumentacji i zasad zapisu

Dodano `docs/CHATGPT.md` z opisem przepływu od zdjęcia/opisu do importu JSON oraz `docs/CHATGPT_PROMPT.txt` z pełną instrukcją, rejestrem typów, aktualnym schematem i poprawnym przykładem. Prompt pochodzi bezpośrednio z `createGptInstructions()` i jest regenerowany przez `npm run schema`, identycznie jak treść kopiowana przez aplikację. README i dokumentacja API zawierają odnośniki do tych materiałów.

CI sprawdza, czy plik promptu jest śledzony w Git i zgodny z generatorem, obok dotychczasowej kontroli schematów. `AGENTS.md` wymaga utrwalania istotnych materiałów z czatu, bieżącej aktualizacji dokumentacji oraz commitu, push i sprawdzenia synchronizacji gałęzi na zakończenie zadania. Dokumentacja wskazuje, które odtwarzalne katalogi i lokalne artefakty pozostają poza repozytorium.

Po uzupełnieniu ponownie uruchomiono lokalnie `npm run schema`, `npm run lint`, `npm run typecheck`, `npm test` (29/29) i `npm run build` — wszystkie zakończyły się poprawnie. Aktualizacja gałęzi PR uruchamia również pełny workflow GitHub Actions, w tym testy przeglądarkowe i kontrolę wersjonowanego promptu.
