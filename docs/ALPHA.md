# Zadanie Codex – v0.1.0-alpha
Zbuduj rzeczywistą działającą aplikację, nie sam mockup. Przeczytaj AGENTS.md i wszystkie dokumenty. Zainicjalizuj Vite/React/TypeScript, wdroż opisany kontrakt, skoryguj wyłącznie sprzeczności techniczne z udokumentowaniem decyzji.
## Kolejność
1. Repo, npm, TS strict, lint, test, build. Domenowy schemat, przykłady i test walidacji.
2. Czysty silnik panel.rect/cabinet.basic, stabilne identyfikatory części, materiały, reguły, BOM i testy wymiarów. Wspólna fasada komend, atomowość, historia undo/redo.
3. Three.js: scena, światło, kamera, orbit, fit, zaznaczanie, grid, osie, płynne otwieranie frontów wokół zawiasów, prawidłowe zwalnianie zasobów.
4. UI PL: dodaj/usuń/duplikuj szafkę i panel, edytuj parametry z rejestru, przesuwaj przez pola XYZ i obrót, ustaw materiał, widok formatek, otwórz/zamknij. Startowy przykład, zapis lokalny, nowy projekt z potwierdzeniem.
5. Import/wklejenie JSON, walidacja, komunikaty, kopiowanie promptu GPT ze schematem, eksport projektu i własnych presetów. GLB, OBJ, CSV z poprawnym escapingiem i ochroną przed formułami arkusza, odpowiednie jednostki. Ustawienie frontów zamkniętych przy eksporcie domyślnym.
6. Testy Playwright, pomiary, README z npm ci, npm run dev, npm run build, npm run preview, statyczny hosting. Dodaj CI GitHub Actions (lint, typecheck, test, build, e2e) bez sekretów. Nie wdrażaj publicznie automatycznie.
## Akceptacja
- npm ci i npm run dev uruchamiają aplikację bez API key i backendu; npm run build działa.
- Import examples/cabinet.json daje model 900x2100x400 mm, płyta 18, HDF 3, 5 półek, 2 fronty; 12 części (2 boki, góra/dół, 5 półek, plecy, 2 fronty), wymiary frontu 445.5 x 2094 mm, głębokość korpusu 379 mm.
- Zmiana szerokości na 1000 przelicza wszystkie zależne części, BOM i widok; zmiana liczby półek działa, undo/redo przywraca stan.
- Otwarcie frontów nie zmienia BOM; drzwi nie obracają się wokół środka. Model i eksport zachowują skalę; GLB w metrach, OBJ w mm z udokumentowaną konwencją.
- Import błędnego JSON/nieznanego typu/ujemnych wymiarów odrzucany bez utraty bieżącego projektu. Import po eksporcie zachowuje projekt. Własny preset działa po odświeżeniu.
- Interfejs obsługiwalny bez wiedzy CAD; brak obowiązkowej rejestracji, sieciowych CDN, API AI. Obsługa braku WebGL z komunikatem.
- Testy obejmują zero frontów/pleców, minimalne wymiary, powtórzone ID, złą referencję materiału, transformację, historię, batch rollback, przykład i eksport.
- Raport końcowy: zmienione pliki, uruchomione polecenia i faktyczne wyniki, znane ograniczenia, dalsze kroki. Nie oznaczaj niewykonanych testów jako zaliczone.
Po implementacji otwórz PR z podsumowaniem. Zakres poza alfa: HTTP/MCP, wizja AI w aplikacji, STEP/DXF/PDF, CNC, optymalizacja rozkroju, kompletna biblioteka okuć, automatyczna kontrola konstrukcyjna.

## Stan implementacji
Etapy 1–6 mają implementację w gałęzi wersji `v0.1.0-alpha`. Szczegółowe faktyczne wyniki, ograniczenia i warunki pomiarów: [raport wykonania](IMPLEMENTATION_REPORT.md). Kontrakt funkcji i semantyka geometrii: [API](API.md); rozstrzygnięte drobne niejasności: [decyzje](DECISIONS.md). Cel >=30 FPS na komputerze z akceleracją pozostaje do weryfikacji sprzętowej; pomiar SwiftShader nie jest potwierdzeniem tego celu.
Aktualny rozwój według [MASTER_PLAN](MASTER_PLAN.md): przekrój
[E1 PARTIAL](CABINET_E1.md) integruje intencję wyposażenia i rysunki z głównym
edytorem przez jawny projekt v2. Poniższe wymagania i zamrożony kontrakt v1
pozostają obsługiwane. Stan bramek i wyniki kontroli są w
[IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md).
