# GPTMEBLE · v0.1.0-alpha

Główny interfejs: **[PRODUCT UI 1.0 — kontekstowe kafelki, PL/EN i live 3D](docs/PRODUCT_UI_IMPLEMENTATION.md)**.
Kliknij korpus lub przestrzeń, a następnie wybierz czynność w lewym panelu.
Klasyczny edytor pozostaje pod `?legacy=1`.

Aktualne rozszerzenie: [wspólne i niestandardowe fronty, wpust, klapy góra/dół](docs/STUDIO_CUSTOM_FRONTS.md). Jawny frontVersion2, jeden Cabinet i wspólne komendy. Niepotwierdzone okucia pozostają wymaganiami.

Aktualna kontynuacja: [drzwi przestrzeni w Studio](docs/STUDIO_DOORS.md). Zakładki Wnętrze/Fronty, pojedyncze/podwójne drzwi, kierunek, materiał, istniejące zawiasy i uchwyt, ruch oraz wspólne rysunki. Nieznane mocowania pozostają jawne.


Lekki, lokalny konfigurator mebli parametrycznych: **2D-first, 3D-live, AI-ready**.
Zmieniaj korpus bez znajomości CAD, wpisując wymiary lub przeciągając uchwyty.
Podgląd 3D korzysta z tych samych formatek i aktualizuje się na żywo. Bez konta,
backendu, klucza OpenAI, telemetrii i sieciowych CDN.

Aktualny etap: **projekt → korpus → półki i przegrody → fronty**. Kliknij korpus, aby
wyświetlić tylko jego wnętrze, wybierz przestrzeń i dodaj moduł. „Cały projekt”
wraca do wszystkich korpusów. [Instrukcja i kontrakt układu wnętrza](docs/STUDIO_INTERIOR.md).
Nowe moduły mają [automatyczne mocowania na konfirmaty/kołki](docs/INTERIOR_MOUNTING.md),
podgląd3D, zestawienie i rysunki obu łączonych płyt. Nieznane dane wiercenia
pozostają oznaczone; brak kwalifikacji produkcyjnej.
[Instrukcja, audyt ponownego użycia kodu,
wyniki testów i ograniczenia Studio P1](docs/STUDIO_P1.md).
Strategia produktu: [PR #10](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/10).
Kontynuacja wnętrza została zlecona przez użytkownika. Obecne zlecenie obejmuje także drzwi przestrzeni; nie rozwijamy teraz szuflad ani AI.

Aktualny kierunek rozwoju: **jeden uniwersalny generator szafki**. Wdrożony rdzeń P1 zawiera `ResolvedCabinet`, dziedziczenie, wersjonowane profile, stabilne klucze i adapter v1. Szafki podblatowe, wiszące, słupki, komody, regały i szafy są konfiguracjami tego samego generatora. Publiczny format projektów zachowuje zgodność z alfą; wcześniejszy interfejs pozostaje pod `?legacy=1`. Witryny i nowe moduły konstrukcyjne pozostają dalszym etapem. Stoły, krzesła, łóżka i inne kategorie nie są rozwijane.

Rozwój według [MASTER_PLAN](docs/MASTER_PLAN.md): [stan realizacji](docs/IMPLEMENTATION_STATUS.md).
Wcześniejsza integracja **E1 PARTIAL**, zachowana w edytorze klasycznym, obejmuje wyposażenie drzwi,
rysunki i jawny zapis projektu v2, zachowując v1. [Instrukcja i ograniczenia](docs/CABINET_E1.md),
[generowany kontrakt AI v2](docs/AI_CONTRACT_V2.md).
Kontynuacja E1 dodaje jawne `cabinet-core@1`/katalog2.1.0: zestaw FCHC090 H0
dla18/3/NF15, półki stałe/regulowane, połączenia korpusu i podgląd konsekwencji.
[Obsługa, dane i ograniczenia](docs/CABINET_E1_CONSTRUCTION.md),
[krótki Quick Start ChatGPT](docs/CHATGPT_QUICK_START.md).
Starsze wersje pozostają przypięte. Brak zatwierdzenia montażu produkcyjnego.

## Uruchomienie

Wymagany Node.js **24 LTS** i npm (`.nvmrc` wskazuje 24). W Windows PowerShell, jeżeli polityka blokuje `npm.ps1`, użyj `npm.cmd` zamiast `npm`.

```sh
npm ci
npm run dev
```

Otwórz adres wyświetlony przez Vite, domyślnie `http://127.0.0.1:5173`. Studio uruchamia [korpus 800 × 1800 × 550 mm](examples/studio-carcass.v1.json), płyta18 mm, bez półek/frontów, z plecami3 mm. Istniejący zapis lokalny ma pierwszeństwo. Referencyjna szafka API/edytora klasycznego 900 × 2100 × 400 mm pozostaje bez zmian. Wszystkie wymiary projektu są w milimetrach.

```sh
npm run build
npm run preview
```

Katalog `dist/` jest gotowy do dowolnego statycznego hostingu przez HTTPS, również w podkatalogu (`base: './'`). Nie uruchamiaj przez `file://`. Nie ma automatycznego publicznego wdrożenia. Po pobraniu zasobów aplikacja nie wysyła żądań do zewnętrznych usług; ponowne otwarcie bez sieci wymaga lokalnego serwera lub wcześniejszego dostarczenia zasobów (alfa nie instaluje service workera).

## Pierwszy projekt w Studio

1. Zaznacz korpus na rysunku lub liście. Przeciągnij krawędź/narożnik, aby zmienić wymiar; przeciwległa krawędź zostaje na miejscu. Przeciągnięcie środka przesuwa korpus. Kliknij tło, aby zobaczyć kafelek „Dodaj korpus”; nowy korpus pojawi się obok istniejących.
2. Kliknij niebieską liczbę na rysunku i wpisz wartość w mm. Enter zatwierdza, Escape anuluje. Po lewej wybierz „Wymiary”, „Materiał” lub „Plecy”. Wymiary zmieniasz w tym samym panelu. Escape i opuszczenie pola porzucają szkic; Enter go zatwierdza.
3. Kółko powiększa wokół kursora, Spacja + przeciągnięcie lub środkowy przycisk przesuwa widok. „Dopasuj” obejmuje cały projekt. Przyciąganie ma krok5 mm i linie sąsiednich korpusów; Alt wyłącza je. Strzałki przesuwają o1 mm (Shift10 mm), Delete wyświetla skutki usunięcia i prosi o potwierdzenie.
4. Zobacz zmianę w live 3D; przeciągnij podgląd, aby go obrócić. Możesz powiększyć podgląd i dopasować kamerę. Na telefonie przełączaj zakładki2D/3D i korzystaj z pól wymiarów.
5. Cofnij/ponów przyciskami lub Ctrl/Cmd+Z / Ctrl/Cmd+Shift+Z. Jeden gest to jedna operacja historii. Nieprawidłowy rozmiar i anulowane przeciągnięcie nie zmieniają dokumentu.
6. Projekt zapisuje się lokalnie po350 ms. „Pobierz projekt” tworzy przenośny plik JSON, „Otwórz projekt” waliduje plik przed potwierdzeniem zastąpienia. „Nowy projekt” również wymaga potwierdzenia; zmianę można cofnąć. Na telefonie Nowy/Otwórz są w „Ustawieniach”.

7. Kliknij korpus bez przeciągania albo wybierz go z listy/„Otwórz korpus”.
   W odizolowanym widoku wybierz wolną przestrzeń na rysunku lub z listy.
   Kafelek „Półka” dzieli ją w poziomie, „Przegroda” w pionie. Możesz też
   przeciągnąć kafelek myszą do przestrzeni; na ekranie dotykowym dotknij kafelka.
   Zaznacz moduł i wybierz „Przesuń”, „Wymiary”, „Materiał” lub „Mocowania”. Nowe elementy zachowują proporcję po zmianie
   rozmiaru korpusu; możesz wybrać stałą odległość. „Cały projekt” przywraca widok
   pozostałych korpusów. Zapis pliku zawsze obejmuje cały projekt.
8. Pierwszy moduł włącza jawny format zapisu v3. Dotychczasowe pliki v1/v2 nadal
   się otwierają; dawne równomierne półki zachowują formatki i ID podczas migracji.
   Brak automatycznego downgrade. [Przykład wnętrza](examples/cabinet-interior.v3.json).

9. W korpusie przełącz **Fronty**, wybierz przestrzeń, kafelek „Drzwi” i pojedyncze lub
   podwójne drzwi; „Drzwi na cały korpus” zakrywają całe wnętrze. Panel zmienia
   kierunek, materiał, szczelinę i uchwyt. „Otwórz / zamknij” oraz suwak w
   „Sposób otwierania” sterują podglądem wszystkich frontów korpusu. Rysunki i braki
   montażu są w „Więcej”. Zapis używa jawnego layoutVersion3.
   [Instrukcja i ograniczenia](docs/STUDIO_DOORS.md).

Język zmienisz w nagłówku: Polski / English. Projekt, historia i zaznaczenie
pozostają zachowane; nazwy i identyfikatory danych nie są tłumaczone.
[Raport, film i ograniczenia PRODUCT UI](docs/PRODUCT_UI_IMPLEMENTATION.md).

## Zachowany edytor klasyczny

Wejście: odnośnik „Edytor klasyczny” lub `?legacy=1`. Współdzieli dokument
LocalStorage ze Studio. Poniższe wcześniejsze funkcje są tam nadal dostępne;
nie są nowymi modułami Studio P1.

1. Wybierz szafkę w scenie lub na liście. Zmieniaj wymiary, grubość, półki, fronty i materiały w prawym panelu. Wartość zatwierdza Enter lub opuszczenie pola; błędna zmiana nie modyfikuje projektu.
2. Przeciągnij scenę, aby ją obrócić. Kółko przybliża, prawy przycisk przesuwa. Przyciski Przód/Bok/Góra/3D i Dopasuj ustawiają kamerę. „Otwórz fronty” oraz suwak pokazują wnętrze bez zmiany formatek.
3. „Instrukcja dla ChatGPT” kopiuje pełny schemat, dostępne typy i poprawny przykład. Wklej ją do swojego ChatGPT wraz z opisem/obrazem i wymiarami odniesienia. Poproś o sam JSON. Oszacowania powinny znaleźć się w `assumptions`. Gotowy [prompt zapisany w repozytorium](docs/CHATGPT_PROMPT.txt) i [instrukcja krok po kroku](docs/CHATGPT.md) są dostępne również bez uruchamiania aplikacji.
4. „Importuj JSON” obsługuje wklejenie lub plik, również pojedynczy blok Markdown `json`. Zobacz błędy, liczbę części i założenia przed zastąpieniem projektu. Import można cofnąć.
5. „Eksportuj” zapisuje projekt JSON, formatki CSV, model GLB (metry) albo OBJ (mm, bez MTL). JSON zachowuje parametry; formaty 3D nie odtwarzają semantyki projektu. Eksport 3D domyślnie zamyka fronty.
6. Własny preset zachowuje parametry typu; można go dodać, usunąć, importować i eksportować. W projekcie docelowym muszą istnieć wskazane materiały. Zapisany preset przetrwa odświeżenie przeglądarki.

Przycisk „↓ MD” pobiera [kompletną dokumentację AI](docs/AI_CONTRACT.md) jako jeden plik Markdown: typy, parametry, domyślne wartości, jednostki, zależności, ograniczenia i instrukcje modyfikowania projektu. Jest generowana z rzeczywistych definicji i jest również tekstem kopiowanym dla ChatGPT.

## GPT Benchmark i AI Lab

Otwórz `http://127.0.0.1:5173/?aiLab=1` i kliknij „AI Lab”, aby ręcznie skopiować polecenie do dowolnego modelu i ocenić wklejoną odpowiedź. Tryb jest opcjonalny i ładowany na żądanie. Nie zmienia projektu podczas oceny. Próby można zapisywać, importować, łączyć i porównywać według modelu, wersji i serii, a raport pobrać w JSON/Markdown.

[Benchmark](benchmarks/README.md) zawiera **65 poleceń**: pierwotne 50 i 15 nowych opisów zwykłego użytkownika. Ma niezależne oczekiwania parametrów i geometrii, również modyfikacje, błędne wymagania i nieobsługiwane funkcje. Rozdziela błędy AI, silnika i kontraktu oraz archiwalne odpowiedzi. Referencje są oznaczone jako kontrola narzędzia, nie pomiar zewnętrznego AI.

```sh
npm run benchmark
npm run benchmark -- --responses benchmarks/responses/model-A.json --out benchmarks/reports/model-A
npm run benchmark -- compare benchmarks/reports/model-A.json benchmarks/reports/model-B.json --out benchmarks/reports/A-vs-B
```

Pełny opis formatu, raportowania i powtarzania po zmianie schematu: [benchmarks/README.md](benchmarks/README.md). Plan dziedziczenia, stabilnych ID, modułów i przejścia z v1: [docs/UNIVERSAL_CABINET.md](docs/UNIVERSAL_CABINET.md).

[Raport wdrożenia Cabinet Engine + GPT Benchmark](docs/CABINET_BENCHMARK_REPORT.md) zawiera wyniki testów, ograniczenia i kolejne etapy.

[Działający rdzeń P1](docs/CABINET_P1.md), [raport wdrożenia P1](docs/CABINET_P1_REPORT.md) oraz [plan osobnego benchmarku wizualnego](benchmarks/VISUAL_PLAN.md) opisują bieżący etap. Profile i nadpisania P1 są interfejsem wewnętrznym TypeScript; nie należy dopisywać ich do JSON v1.

Zmiany projektu zapisują się automatycznie po 350 ms. „Zapisz lokalnie” zapisuje od razu. Pamięć jest związana z przeglądarką i adresem witryny; JSON jest przenośną kopią zapasową. Historia do 100 operacji działa w bieżącej sesji i nie jest zapisywana po odświeżeniu. Błędy pamięci lokalnej są sygnalizowane; eksport pliku nadal działa.

## Testy i pomiary

Nowe [AI Testing Lab](docs/AI_TESTING.md) udostępnia 70 scenariuszy/79 kroków, ręczne odpowiedzi konsumenckiego ChatGPT, historię IndexedDB/JSON, porównania i raporty HTML. Wejście: `?aiLab=1` → AI Lab → AI Testing Lab. [Chrome Mateusz — konfiguracja i stan dostępu](docs/BROWSER_SETUP.md), [architektura pięciu warstw](docs/TESTING_ARCHITECTURE.md), [katalog](docs/TEST_CASES.md), [raport wdrożenia](docs/AI_TESTING_REPORT.md).

`npm run test:geometry`, `npm run test:e2e`, `npm run test:ai`, `npm run test:ai:smoke`, `npm run test:ai:extended`, `npm run test:report` uruchamiają odpowiednie warstwy. Domyślne `test:ai` sprawdza **referencje, nie rzeczywisty model**. Oficjalne płatne API wymaga osobnej świadomej konfiguracji kosztów, lokalnego klucza i flagi `--allow-paid`; nie jest funkcją wymaganą przez aplikację ani CI. Wyniki lokalnych uruchomień są w ignorowanym `test-results/`; istotny raport i materiały odtworzenia są w Git.

```sh
npm run schema
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run e2e
npm run measure
npm run benchmark
```

Na Linuxie instalacja przeglądarki na potrzeby CI: `npx playwright install --with-deps chromium`. Testy E2E uruchamiają zbudowaną aplikację przez `preview`. GitHub Actions wykonuje komplet kontroli bez sekretów i bez wdrożenia. `npm run schema` aktualizuje schematy, oba pliki instrukcji AI, katalog, manifest i referencje benchmarku. CI odrzuca rozbieżności wygenerowanych plików i uruchamia benchmark referencyjny. `npm run measure` mierzy silnik dla 1000 części i początkowy JS gzip. Test przeglądarkowy zapisuje pomiar 60 klatek interakcji i informacje o rendererze. Wynik sprzętowy 30 FPS wymaga weryfikacji na docelowym komputerze z akceleracją.

## Architektura i API

- `src/domain` — zamknięte schematy Zod, typy, limity i reguły walidacji.
- `src/engine` — czysty TypeScript: geometria, stabilne ID, formatki i transformacje; bez DOM, Three i React.
- `src/library` — centralny rejestr typów, parametry, definicje formularzy i materiały.
- `src/api` — wspólne komendy i zapytania, transakcje, undo/redo, import, prompt GPT i zapis lokalny.
- `src/render`, `src/export`, `src/ui` — adaptery 3D, eksportery i polski interfejs.
- `public/schema/*.v1.json` — JSON Schema 2020-12 projektu, komend i presetów.

Publiczny punkt wejścia TypeScript: `import { createApi } from './src/api'`. W konsoli aplikacji ta sama instancja jest dostępna jako `window.gptmeble`. Kontrakt funkcji ma wersję `1.0.0`, dane `schemaVersion: 1`, aplikacja `0.1.0-alpha`. Przyszłe REST/MCP mogą wywoływać tę samą fasadę; alfa nie uruchamia serwera API.

Dokumentacja: [architektura](docs/ARCHITECTURE.md), [API i geometria](docs/API.md), [kryteria alfa](docs/ALPHA.md), [decyzje](docs/DECISIONS.md), [raport wykonania i ograniczenia](docs/IMPLEMENTATION_REPORT.md), [instrukcje agentów](AGENTS.md).

Kod, dokumentacja, prompty AI i przykłady są na bieżąco wersjonowane i wysyłane do GitHuba. Każde zakończone zadanie obejmuje aktualizację potrzebnej dokumentacji, commit i push na gałąź roboczą. Pełne zasady zapisu i synchronizacji opisuje [AGENTS.md](AGENTS.md).

Alfa generuje nominalne wymiary płyt, bez korekty na okleiny, wierceń, kontroli kolizji, doboru okuć, CNC i certyfikacji konstrukcji. Projekt przed wykonaniem wymaga sprawdzenia. Tekstury producentów, STEP/DXF/PDF, nesting, HTTP/MCP i integracja analizy obrazu w aplikacji pozostają poza zakresem.


## Hardware Engine i GTV (wewnętrzny kontrakt)

Uruchom `npm run dev`, następnie otwórz `http://127.0.0.1:5173/?hardwareLab=1`. Laboratorium umożliwia podgląd własnych uproszczonych okuć, ruch frontu i prowadnicy, sprawdzenie planu montażu, kontrolę zakresu ruchu oraz pobranie wyniku i generowanej dokumentacji AI. Pięć konfiguracji GTV: zawias DCHCB H0, PRESTIGE H45 L450, uchwyt G1 128, wkręt 4×16 i konfirmat 7×50. Wymagania mocowań nie są potwierdzeniem doboru konkretnego wkrętu.

To jawny osobny plan `hardwareSchemaVersion:1` oparty o istniejący `ResolvedCabinet`; JSON projektu v1 i jego eksporty zachowują dotychczasowe znaczenie. Niekompletne dane pozostają `unknown`. Ruch i bryły są przybliżone; brak zatwierdzenia produkcyjnego i certyfikacji braku kolizji. Oryginałów PDF/STEP/OBJ nie dołączamy do publicznego repozytorium.

- [Silnik, schemat i API](docs/hardware/HARDWARE_ENGINE.md), [analiza wszystkich 788 stron i licencja GTV](docs/hardware/GTV_CATALOG_ANALYSIS.md).
- [Raport wdrożenia](docs/hardware/IMPLEMENTATION_REPORT.md), [brakujące dane](docs/hardware/MISSING_DATA.md), [dodawanie innych producentów](docs/hardware/ADDING_PRODUCTS.md).
- [Jeden generowany plik AI Markdown](public/hardware/AI_GUIDE.md), [biblioteka](public/hardware/gtv.v1.json), [przykłady](examples/hardware/).

`npm run test:hardware` uruchamia testy okuć. Zwykłe `npm test` i `npm run e2e` zawierają je w pełnej regresji; `npm run schema` odtwarza wszystkie artefakty okuć. Nie dodano zależności runtime.

W tym samym laboratorium przycisk **„Technologia i katalog (v2)”** otwiera bibliotekę 95 konfiguracji GTV, wybór rzeczywistej formatki, szablony montażu, import planu AI, przeliczenie szerokości z undo/redo oraz podgląd/pobieranie SVG i danych rysunku. Dostępnych jest 15 scenariuszy odbiorowych. Brakujące dane montażowe pozostają unknown, a nieistniejące płyty skrzynki szuflady są wymaganiami. Żaden SKU nie jest obecnie zatwierdzony do produkcji.

[Kontrakt technologii v2 i użycie](docs/hardware/TECHNOLOGY_V2.md), [kompletność każdego SKU](docs/hardware/CATALOGUE_COMPLETENESS.md), [raport rozbudowy](docs/hardware/EXPANSION_REPORT.md), [mały indeks](public/hardware/index.v2.json), [instrukcje AI według rodzin](public/hardware/ai/). Nowy katalog i panel są ładowane dopiero na żądanie. Oryginały modeli i PDF pozostają poza repozytorium. `npm run measure:hardware` mierzy ładowanie katalogu, przeliczenie, filtrację i SVG.

## Okucia z pliku JSON bez rekompilacji

W istniejącym `/?hardwareLab=1` wybierz **Authoring: dodaj okucie z JSON**. Pobierz
jednoplikową instrukcję dla zwykłego ChatGPT, dołącz stronę PDF dokładnego SKU,
zaimportuj odpowiedź i sprawdź podgląd. Zawias/uchwyt można przypisać do istniejącego
frontu po jawnym podglądzie. Projekt eksportuje dokładne definicje w wersjonowanym
opakowaniu. Prowadnica jest poglądowym przykładem Lab, bez nowego modułu Drawer.
[Instrukcja i raport P0](docs/hardware/authoring/IMPLEMENTATION_REPORT.md).
Brak kwalifikacji produkcyjnej; nieznane długości wkrętów i mechanika są jawne.


FRONT COMPLETE (w trakcie, **PARTIAL**): [stan i macierz funkcji](docs/FRONT_COMPLETE_IMPLEMENTATION.md),
[Quick Start frontów dla ChatGPT](docs/FRONT_QUICK_START.md),
[tworzenie zestawu okuć JSON](docs/hardware/authoring/FRONT_SYSTEM_AI_CONTRACT.md).
Nowe klapy mają jawnie koncepcyjny ruch; nie jest to gotowość produkcyjna OEM.
