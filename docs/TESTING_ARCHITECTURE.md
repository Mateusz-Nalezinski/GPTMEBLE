# Architektura środowiska testowego

## Pięć niezależnych warstw

| Warstwa | Źródła | Uruchomienie / zakres |
|---|---|---|
| A — Unit | `tests/api.test.ts`, `export-storage.test.ts`, `cabinet-resolver.test.ts`, `testing-unit.test.ts`, `testing-provider.test.ts` | `npm run test:unit`; kontrakty, komendy, resolver, historia, izolacja, koszty adaptera na atrapach |
| B — Geometry | `tests/engine.test.ts`, `cabinet-resolver.test.ts`, `testing-geometry.test.ts` | `npm run test:geometry`; stare golden sprzed P1, liczby i wymiary części, osie, pozycje, zawiasy, produkcja, wstrzykiwane błędy |
| C — Application E2E | `tests/browser/` | `npm run build && npm run test:e2e`; działająca aplikacja, renderer, import/eksport/undo/redo, AI Lab, IndexedDB, kolejki, pliki, podglądy |
| D — AI Contract | `src/benchmarks/testing/`, runner `scripts/testing.ts` | Te same polecenia, oczekiwania i oceniający w przeglądarce/CLI; płatny provider opcjonalny |
| E — Real ChatGPT Acceptance | Panel ręczny + Chrome użytkownika | Rzeczywista odpowiedź i potwierdzenie izolacji operatora; żadne fixtures nie zastępują odpowiedzi modelu |

`npm test` obejmuje wszystkie pliki `*.test.ts`. Podzestawy A/B częściowo współdzielą testy resolvera, bo ma on reguły dziedziczenia i zależności geometryczne. D/E to różne źródła odpowiedzi, a nie kolejne generatory. Sam run reference nie realizuje pomiaru D/E. CI nie ma sekretów i nie uruchamia płatnego API ani prywatnego Chrome.

## Przepływ i granica informacji

```text
katalog → publicPrompt (allowlista) → operator ChatGPT / oficjalne API
                                      ↓ rzeczywista surowa odpowiedź
oczekiwania (prywatne dla oceny) → assessAnswer → RunRecord v2
                                               ↓
                                   IndexedDB / archiwum JSON
                                               ↓
                                raport JSON/HTML, porównanie, replay
```

Model otrzymuje publiczny Markdown generowany przez `src/ai/contract.ts`, polecenie, opcjonalny projekt wejściowy i obraz. Nie otrzymuje kodu, części/formatek, orakli ani poprzedniej referencyjnej odpowiedzi. `publicPrompt` buduje tekst z jawnie wybranych pól. Publiczny przykład jest częścią kontraktu, więc może zawierać dane tej samej prostej szafki; nie ujawnia oczekiwania konkretnego testu. API trzyma osobne tablice rzeczywistych wiadomości według `conversationId`, bez ukrytych wiadomości systemowych oceniającego.

## Ocena niezależna od implementacji generatora

`evaluate.ts` korzysta z istniejących Zod/domain validator, silnika części, formatek i importu API. Nie buduje drugiego generatora produkcyjnego. Oczekiwane liczby i wymiary to **literalne** dane w `catalog.ts`, nie wynik `generateParts`, `deriveCabinet` ani resolvera. Oddzielne wzory testowe opisują położenia części i osiowe obroty. Testy mutacyjne wstrzykują przesuniętą półkę, wspólny błąd materiału części/formatek, wyjątki generatora i awarię importera, by wykazać wykrywalność błędu.

Kolejne kontrole obejmują składnię JSON, strukturę projektu/odmowy, unikalność ID, referencje materiałów, reguły domenowe, intencję/wymiary/materiały/transformacje, zachowanie danych przy zmianie, wymiary/rzeczywiste rozmiary/pozycje/płaszczyzny części, zawiasy, liczby ról, stabilne ID, formatki (ilość, materiał i nazwa, okleiny, słoje), gabaryty świata oraz rzeczywisty import/odczyt przez API. ID, nazwy materiałów i kolejność obiektów przy tworzeniu mogą być inne. Materiały porównujemy przez kolor, odwołania przez znaczenie, liczby z tolerancją 1e-6 mm; obrót modulo 360°. Przy modyfikacji ID i niezmieniane dane muszą pozostać.

Po błędzie struktury lub domeny dalsza ocena geometrii nie jest wykonywana. Nie daje to PASS dla nieosiągniętej kontroli. Błąd intencji nie jest błędem generatora. Nie interpretujemy dowolnego tekstu jako projektu i nie wykonujemy kodu z importu. Obsługiwany jest sam JSON oraz pojedynczy blok Markdown z JSON.

Odmowy i pytania mają udokumentowane struktury. Automatyczna ocena sprawdza status, ID nieobsługiwanej funkcji, listę braków i obecność przyczyny/pytań. **Nie rozumie semantyki dowolnego uzasadnienia ani jakości pytań** — wymagają przeglądu człowieka. Obecne scenariusze sprawdzają znane konstrukcje i obroty osiowe; nie dowodzą poprawności każdej możliwej szafki. Obrazowe reference nie mierzy zdolności widzenia. To jawne granice pomiaru, nie wyniki zewnętrznego modelu.

## Kategorie i pochodzenie problemów

| Kategoria | Znaczenie w implementacji |
|---|---|
| CONTRACT_ERROR | Test ograniczenia nie odpowiada aktualnej liście capabilities; także kategoria do audytu niejasnego kontraktu |
| AI_ERROR | Schemat/domena odpowiedzi lub parametry nie wykonują polecenia; zmieniono chronione dane |
| SCHEMA_ERROR | Zła składnia JSON lub struktura projektu/odpowiedzi |
| VALIDATION_ERROR | Walidator odrzuca zaufaną referencję — wymaga audytu walidatora/testu |
| GEOMETRY_ERROR | Silnik zwraca błędne części, pozycje, gabaryty, zawiasy lub wyjątek |
| PARTS_ERROR | Błędne formatki lub dane produkcyjne |
| IMPORT_ERROR | Import poprawnego ocenionego projektu nie odtwarza go |
| UI_ERROR | Zarezerwowane dla usterek interfejsu; Playwright raportuje je jako błędy E2E, nie przypisuje AI |
| TEST_ERROR | Niepoprawny wzorzec/brak oczekiwań/brak poprzedniej rzeczywistej odpowiedzi |
| ENVIRONMENT_ERROR | Model/sieć/konto/przeglądarka/obraz niedostępne, limit kosztu; SKIPPED |
| UNSUPPORTED | Prawidłowo rozpoznana nieobsługiwana funkcja; PASS |
| REJECTED | Prawidłowe odrzucenie wymagania; PASS |
| NEEDS_CLARIFICATION | Prawidłowe pytanie o niezbędne dane; PASS |

Kategorie są również częścią zapisu poszczególnych kontroli. Jedna ocena może mieć kilka błędnych kontroli; główna kategoria to pierwszy błąd. Automatyczny status nie rozstrzyga ostatecznie, czy nieporozumienie spowodował model czy sformułowanie kontraktu. Po audycie dodaj osobny raport/nową próbę; nie zmieniaj surowej historii po cichu. Uzasadniona zmiana testu wymaga wersji/hash i opisu, nie dopasowania go do obecnego generatora.

## Trwałość i porównania

Format v2 ma niezależne hashe pełnego Markdown, zestawu i przypadku. FNV-1a 64 służy wykrywaniu zmian, nie podpisowi kryptograficznemu; załączniki mają SHA-256. Commit + dirty opisują pochodzenie kodu. Historia jest bez sekretów, ale nie jest odporna na świadome fałszowanie plików przez operatora. Reference i synthetic zawsze pozostają odrębnymi źródłami bez uprawnienia do rankingu AI.

IndexedDB zapisuje w jednej transakcji: odczyt → walidacja całej połączonej historii/konfliktów/limitu → dodanie nowych ID. Istniejących rekordów nie nadpisuje i nie kasuje. JSON jest przenośnym archiwum. Import nie przelicza ocen historycznych; replay tworzy osobny diagnostyczny wynik bieżącego oceniającego. HTML jest samodzielny, bez skryptów/zasobów zewnętrznych, z escapowaniem danych i CSP. Porównania odrzucają symulacje, mieszane kohorty, zmienione przypadki i niekompletne rozmowy; zachowują pokrycie/liczbę powtórzeń.

## Rozwój

Następne etapy: rzeczywisty ręczny SMOKE, trzy powtórzenia na scenariusz/model/wersję kontraktu, zanonimizowane zdjęcia z licencją i potwierdzonymi wymiarami, audyt pytań/odmów, osobne metryki widzenia/geometrii i dopiero potem screenshoty/kadry w [benchmarku wizualnym](../benchmarks/VISUAL_PLAN.md). Nowe moduły uniwersalnej szafki wymagają aktualizacji capabilities i świadomej migracji przypadków E/H, nie automatycznego uznawania dawnych odmów za sukces.
