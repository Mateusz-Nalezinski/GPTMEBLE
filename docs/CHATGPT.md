# Od ChatGPT do edytowalnego mebla

Od Studio P1 domyślny ekran to konfigurator korpusu 2D. Opisane tu przyciski AI,
wklejanie JSON i eksporty są zachowane w **Edytorze klasycznym** (`?legacy=1`,
odnośnik na dole lewego panelu). Główne Studio otwiera/pobiera lokalne projekty
v1/v2 jako pliki; nie rozwijamy integracji AI w tym etapie.

GPTMEBLE przyjmuje kompletny projekt JSON. Zdjęcie lub szkic przekazujesz do własnego ChatGPT wraz z instrukcją formatu; otrzymany JSON importujesz do aplikacji. Nie potrzebujesz klucza OpenAI ani płatnej integracji z API.

## Gotowy prompt

Otwórz [AI_CONTRACT.md](AI_CONTRACT.md) albo tekst zgodności [CHATGPT_PROMPT.txt](CHATGPT_PROMPT.txt), skopiuj całą zawartość i wklej ją do ChatGPT. W GitHubie można użyć widoku „Raw”, aby skopiować sam tekst. Ten sam dokument jest kopiowany przez „Instrukcja dla ChatGPT” i pobierany przyciskiem „↓ MD” jako jeden plik Markdown.

Prompt zawiera aktualne typy `cabinet.basic` i `panel.rect`, ich parametry, pełny JSON Schema 2020-12 projektu, reguły konstrukcji, jednostki i poprawny przykład. Plik jest generowany z kodu aplikacji, więc nie wymaga ręcznego przepisywania schematu.

Dodaj poniższy opis i zastąp pola w nawiasach własnymi danymi. Możesz dołączyć zdjęcie lub szkic.

```text
Przygotuj kompletny projekt do GPTMEBLE zgodny z instrukcją powyżej.

Mój mebel: [np. szafa z półkami i dwoma frontami].
Wymiary zewnętrzne w mm: szerokość [900], wysokość [2100], głębokość [400].
Grubość płyty: [18] mm. Grubość pleców: [3] mm.
Liczba półek: [5]. Liczba frontów: [2]. Szczeliny frontów: [3] mm.
Materiały i kolory: [biały korpus, kremowe fronty, naturalny kolor HDF].
Dodatkowe wymagania lub informacje o zdjęciu: [wpisz albo usuń tę linię].

Jeśli brakuje podstawowych wymiarów, najpierw mnie o nie zapytaj.
Nie uznawaj proporcji ze zdjęcia za dokładne pomiary.
Jawnie zapisz przyjęte założenia i oszacowania w assumptions.
Po ustaleniu danych zwróć wyłącznie kompletny JSON projektu,
bez komentarzy, Markdown i dodatkowego tekstu.
Używaj tylko typów z instrukcji. Nie dodawaj osobnych płyt dla części,
które szafka parametryczna generuje automatycznie.
```

W przypadku obrazu bez skali podaj przynajmniej znany wymiar i potwierdź pozostałe wymiary przed przygotowaniem projektu do wykonania. Założenia w JSON pomagają je wychwycić podczas importu; nie zastępują pomiaru.

## Import odpowiedzi

1. Skopiuj odpowiedź JSON z ChatGPT.
2. W GPTMEBLE kliknij „Importuj JSON”.
3. Wklej tekst albo wybierz zapisany plik `.json`.
4. Sprawdź nazwę projektu, liczbę obiektów i formatek oraz założenia i ostrzeżenia.
5. Jeśli walidacja jest poprawna, kliknij „Zastąp projekt”. Operację można cofnąć.
6. Edytuj wymiary i materiały, sprawdź wnętrze przy otwartych frontach, a następnie wyeksportuj projekt JSON jako kopię zapasową.

Można od razu zaimportować [examples/cabinet.json](../examples/cabinet.json), aby sprawdzić przepływ bez korzystania z ChatGPT. Poprawny przykład daje szafę 900 × 2100 × 400 mm, 5 półek, 2 fronty i 12 formatek.

Jeśli ChatGPT zwróci `status: unsupported`, `status: rejected` lub `status: needs_clarification`, nie jest to projekt do importu. Odpowiedź wskazuje ograniczenie, błędne wymaganie lub pytania o niezbędne dane. Do automatycznej oceny służy opcjonalny [AI Testing Lab](AI_TESTING.md), uruchamiany przez `?aiLab=1` → AI Lab → AI Testing Lab; starszy [benchmark](../benchmarks/README.md) nadal działa. Nieobsługiwane dziś moduły przyszłej szafki są opisane osobno w [planie architektury](UNIVERSAL_CABINET.md).

## Gdy import zgłasza błąd

Przekaż ChatGPT komunikat z aplikacji i poproś o poprawienie całego JSON zgodnie z pełną instrukcją. Nie zmieniaj ręcznie numerów wersji w celu obejścia walidacji. Błąd nie usuwa bieżącego projektu.

Najczęstsze przyczyny to brak wymaganych pól, nieznany typ, dodatkowe pola, nieistniejący materiał, powtórzone ID lub półki niemieszczące się w korpusie. Alfa obsługuje maksymalnie 200 obiektów, 5000 wynikowych części i import do 2 MiB. Nie przyjmuje dowolnych modeli CAD, skryptów ani geometrii opisanej innym formatem JSON.

## Aktualizacja instrukcji w repozytorium

```sh
npm run schema
```

Polecenie odtwarza `docs/AI_CONTRACT.md`, `docs/CHATGPT_PROMPT.txt`, schematy w `public/schema/` i materiały benchmarku. Po zmianie kontraktu lub rejestru typów zapisz te pliki razem z kodem w tym samym zadaniu i wypchnij commit. CI sprawdza zgodność generatora i wersjonowanych plików. Zasady pracy określa [AGENTS.md](../AGENTS.md), a pełny kontrakt [API.md](API.md).
Wyposażenie w głównym edytorze korzysta z jawnego projektu v2:
[instrukcja użycia](CABINET_E1.md), [generowana dokumentacja AI v2](AI_CONTRACT_V2.md).
Główne przyciski kopiowania/pobierania dobierają instrukcję do wersji aktualnego
projektu. Poniższa instrukcja v1 i historyczne benchmarki pozostają zachowane;
nie rozszerzaj ich po cichu o pola okuć.


Fronty: [Quick Start](FRONT_QUICK_START.md), [rozszerzony kontrakt](FRONT_AI_CONTRACT.md).
Tworzenie zestawu okuć z PDF bez zmiany kodu SKU: [generowana instrukcja v2](hardware/authoring/FRONT_SYSTEM_AI_CONTRACT.md).
To jawne rozszerzenia projektu3/frontVersion3. Zamrożony prompt v1 zachowuje znaczenie.
Ograniczenia i niewykonane próby rzeczywistego ChatGPT: [raport](FRONT_COMPLETE_IMPLEMENTATION.md).
