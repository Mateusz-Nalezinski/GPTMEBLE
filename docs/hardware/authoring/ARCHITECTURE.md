# Architektura — jedna definicja, wiele wyników

## Audyt stanu bazowego
Na ce87edc istnieją `src/hardware/catalogue/schema.ts` (zamknięte rodziny i fakty known/unknown), `catalogue/models.ts` (uproszczone bryły, adapter do legacy), `catalogue/templates.ts` (szablony operacji), `catalogue/library.ts` (loadCatalogue, zamrożony snapshot), `families.ts`, `assembly.ts`, `motion.ts`, `technology/resolve.ts`, `technology/frames.ts`, `technology/paired-mount.ts`, `technology/drawing.ts`. W motionFrame aktualny zawias to obrót i umowne przesunięcie 3*sin(kąta), nie rzeczywisty solver przegubów. Profile mają linkage jako tekst. Wiele danych fastenings pozostaje unknown, a v2 w części deleguje do legacy. Obecne instrukcje ADDING_PRODUCTS.md wymagają zmian/odtworzenia katalogu dla wbudowanych wpisów. Nie mylić tego z pełnym importem runtime do Studio.

Agent ma ustalić rzeczywistą przyczynę niewidocznych wkrętów (brak rozwiązanego produktu, brak bryły, zła transformacja, zasłonięcie płytą, brak przekazania do Studio). Nie przyjmować bez dowodu jednej przyczyny. Wykazać przed/po na tym samym okuciu.

## Przepływ
```mermaid
flowchart TD
 PDF["PDF: karta SKU, rysunki, montaż"] --> GPT["Zwykły ChatGPT + eksportowany kontrakt"]
 GPT --> JSON["Przenośny hardware JSON"]
 JSON --> V["Walidacja struktury, referencji, limitów i jednostek"]
 V -->|błędy| FIX["Raport ścieżek i instrukcja korekty"]
 FIX --> GPT
 V -->|poprawny| C["Kompilacja szablonu i normalizacja"]
 C --> L["Hardware Lab: testowe płyty + ruch + rysunki"]
 L --> A["Jawna akceptacja do lokalnej biblioteki"]
 A --> S["Studio: istniejący resolver okuć"]
 S --> R["Jeden wynik montażu"]
 R --> G["3D + ruch"]
 R --> M["Mocowania + wiercenia UVN"]
 R --> B["BOM + diagnostyka + kolizje"]
```

Dwie warstwy: kompaktowy plik authoring dla człowieka/AI, wewnętrzny ujednolicony model wynikowy. Kompilator rozwija szablony, domyślne wartości wizualne, identyfikatory i odwołania. Nie tworzyć dwóch niezależnych obliczeń geometrii i operacji. Po kompilacji oba źródła (wbudowane i importowane) przechodzą wspólną ścieżkę montażu, technologii, renderowania oraz ruchu. Historyczne definicje mają adapter i jawnie przypiętą wersję; bez zmiany ich znaczenia.

## Model danych
```mermaid
flowchart LR
 P["Product: producent/SKU/wersja"] --> T["Template + wersja"]
 P --> F["Fakty i źródła"]
 P --> C["Komponenty / lokalne ramy"]
 C --> M["Punkty osadzenia / role płyt"]
 C --> J["Mechanizm / przeguby"]
 M --> X["Mocowania + wymagania"]
 X --> O["Operacje na konkretnych płytach"]
 X --> B["Ilości i pozycje BOM"]
 J --> G["Pozy komponentów / płyt"]
 O --> D["Rysunki A/B/krawędzie"]
```
Parametr ma jedno źródło prawdy: np. średnica puszki zasila bryłę i potwierdzony otwór puszki; średnica otworu w metalu NIE jest średnicą pilota w płycie. Identyfikatory stabilne i lokalne; odwołania rozwiązywane raz; jednostki mm/deg jawne. Funkcje w TS są zaufane, import jest wyłącznie danymi.

## Kontrakt i bezpieczeństwo
- Szablon rodziny z wersją: typowy SKU wymaga parametrów i źródeł, nie ręcznego budowania wszystkich śrub. Niestandardowa kompozycja może używać obsługiwanych brył, kotew i mechanizmów. Nie każdy nowy typ mechaniki musi być możliwy bez zmiany silnika.
- Wyrażenia tylko jako ograniczony AST (stała, ref, add/sub/mul/div, min/max; kontrola dzielenia przez zero, skończoności, jednostek, cykli i głębokości). Bez eval, skryptów, dynamicznego importu, automatycznego pobierania URL, dowolnego HTML/SVG i kodu z JSON.
- Walidacja ścisła, limity rozmiaru dokumentu, liczby brył/punktów/klatek, głębokości grafu i czasu kompilacji; komunikaty machine-readable z path/code/expected; atomiczne odrzucanie. Testy złośliwych wejść.
- Nieznana wartość ma status unknown i powód. Dane udokumentowane, pomierzone, obliczone, przybliżone wizualnie i warsztatowe mają oddzielną proweniencję. Nie przenosić wymiarów pomiędzy SKU. Nie wymuszać pełnej dokumentacji, by zapisać szkic wizualny; blokować niepotwierdzoną gotowość produkcyjną.
- Pozycje gotowości: visual, placement, motion (conceptual/approximate/documented model), machining, fastening, production (konkretne zastosowanie). Statusy wynikają z walidacji, nie z flag AI. Nie potwierdzają nośności, fizycznej bezkolizyjności ani CNC bez osobnej kwalifikacji.
- Katalog lokalny (np. istniejący storage/IndexedDB po audycie); stabilny klucz manufacturer/SKU/version + fingerprint. Konflikt tej samej wersji i różnej treści nie może nadpisać projektów. Akceptacja nowej wersji jawna. Zapis projektu przenosi definicje użytych okuć lub wersjonowany pakiet zależności; brak definicji blokuje rozwiązywanie, nie podmienia SKU. Migracja publicznego formatu tylko gdy potrzebna, jawna i testowana.
- Bez obowiązkowego konta, serwera i API AI. Nie dystrybuować oryginalnych PDF/STEP/OBJ bez praw. Źródła URL lub nazwa lokalna, hash gdy dostępny, numer strony PDF/drukowanej, data, zakres dowodu. Nie wymyślać hashy i numerów stron.

## Wydajność i utrzymanie
Kompilacja przy imporcie, cache po fingerprint, lazy-load Lab, współdzielone geometrie, ograniczony tessellation. Aktualizować wyłącznie transformacje mechanizmu przy animacji. Nie importować ciężkiego CAD/CSG bez wykazania potrzeby i budżetu. Zachować obecne progi i zmierzyć start oraz graf z live3D/Lab; brak automatycznych deklaracji FPS na GPU. Jedna implementacja językowa PL/EN z istniejącym i18n.
