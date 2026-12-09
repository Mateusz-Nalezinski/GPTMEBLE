# GPTMEBLE — budowa środowiska testowego AI Testing Lab

## 1. Cel zadania

Przygotuj kompletne środowisko testowe GPTMEBLE, które pozwoli rozwijać aplikację w sposób kontrolowany, mierzalny i powtarzalny.

Najważniejszym celem jest sprawdzenie, czy zwykły ChatGPT dostępny przez przeglądarkę, bez znajomości kodu źródłowego aplikacji, jest w stanie na podstawie kontraktu API poprawnie tworzyć i modyfikować meble.

Nie ograniczaj się do przygotowania planu. Przeanalizuj repozytorium, zaimplementuj środowisko testowe, przygotuj przypadki testowe, uruchom dostępne testy i opracuj dokumentację.

## 2. Dostęp do przeglądarki i ChatGPT

Na komputerze mam Google Chrome z profilem „Mateusz”, na którym jestem już zalogowany do ChatGPT.

- Sprawdź dostępne narzędzia Browser Use, Computer Use i oficjalne rozszerzenie Chrome.
- Sprawdź możliwość korzystania z istniejącego profilu „Mateusz”.
- Wykorzystaj istniejącą sesję użytkownika w zakresie dozwolonym przez usługę.
- Nie twórz dodatkowego konta.
- Nie pobieraj haseł, tokenów, cookies ani innych danych uwierzytelniających.
- Nie ingeruj w pozostałe profile, zakładki i sesje użytkownika.
- Jeżeli potrzebujesz instalacji rozszerzenia lub nadania uprawnień, przedstaw dokładną instrukcję konfiguracji.
- Przygotuj możliwość przeprowadzania testów akceptacyjnych na rzeczywistym ChatGPT w przeglądarce.
- Automatyczne pobieranie odpowiedzi realizuj wyłącznie przez oficjalne, dozwolone interfejsy. Dla konsumenckiego ChatGPT przygotuj tryb z ręcznym przekazaniem odpowiedzi i automatyczną oceną.

## 3. Analiza istniejącego repozytorium

Przed rozpoczęciem implementacji przeanalizuj:

- aktualną architekturę GPTMEBLE,
- generator cabinet.basic,
- istniejący AI Lab,
- kontrakt AI,
- JSON Schema,
- walidator domenowy,
- generator geometrii,
- generator formatek,
- importer i eksporter,
- istniejące testy i dokumentację.

Nie dubluj istniejących mechanizmów. Rozbuduj to, co zostało już przygotowane.

Aktualnie koncentrujemy się na dopracowaniu jednego uniwersalnego obiektu parametrycznego — szafki.

## 4. Architektura środowiska testowego

Rozdziel testy na pięć niezależnych warstw.

**A. Unit Tests**

Testy jednostkowe funkcji, obliczeń i zależności parametrów.

**B. Geometry Tests**

Testowanie wymiarów, położenia części, obrotów, grubości płyt, szczelin, frontów i liczby formatek.

**C. Application E2E Tests**

Testowanie rzeczywistej aplikacji w przeglądarce za pomocą Playwright lub istniejącego kompatybilnego rozwiązania.

**D. AI Contract Tests**

Testowanie zdolności zewnętrznego modelu AI do rozumienia kontraktu GPTMEBLE.

**E. Real ChatGPT Acceptance Tests**

Testowanie rzeczywistego konsumenckiego ChatGPT z wykorzystaniem mojego istniejącego profilu przeglądarki.

Przygotuj również opcjonalny adapter oficjalnego API, który umożliwi pełną automatyzację testów AI bez konieczności obsługi przeglądarki.

## 5. Zasady testowania ChatGPT

Testowany ChatGPT musi zachowywać się jak niezależny użytkownik aplikacji.

Może otrzymać wyłącznie:

- aktualny publiczny kontrakt AI GPTMEBLE,
- polecenie użytkownika,
- zdjęcie lub rysunek mebla, jeśli dotyczy testu,
- istniejący projekt JSON, jeśli test dotyczy modyfikacji.

Nie może otrzymać:

- kodu źródłowego generatora,
- oczekiwanego wyniku testu,
- wewnętrznych danych walidatora,
- odpowiedzi wygenerowanej wcześniej przez Codexa,
- wskazówek ujawniających rozwiązanie konkretnego testu poza informacjami zawartymi w publicznym kontrakcie.

Każdy niezależny test powinien rozpoczynać się w nowej rozmowie, najlepiej w trybie tymczasowym, bez wpływu wcześniejszych rozmów, pamięci i instrukcji niestandardowych.

Testy wieloetapowe powinny celowo wykorzystywać tę samą rozmowę.

## 6. Przygotuj minimum 60 przypadków testowych

### Grupa A — podstawowe szafki

- A01 — szafka referencyjna 900 × 2100 × 400 mm.
- A02 — szafka bez frontów.
- A03 — szafka jednodrzwiowa.
- A04 — szafka dwudrzwiowa.
- A05 — szafka bez pleców.
- A06 — szafka bez półek.
- A07 — szafka z jedną półką.
- A08 — szafka z dziesięcioma półkami.
- A09 — płyta 16 mm.
- A10 — płyta 25 mm.

### Grupa B — materiały

- B01 — jednolity biały materiał.
- B02 — biały korpus i kremowe fronty.
- B03 — korpus antracytowy.
- B04 — różne materiały kilku szafek.
- B05 — żądanie konkretnego dekoru z teksturą, gdy tekstury są nieobsługiwane.

### Grupa C — wiele obiektów

- C01 — dwie szafki obok siebie.
- C02 — trzy szafki o różnych szerokościach.
- C03 — pięć szafek w jednym rzędzie.
- C04 — szafki ustawione jedna nad drugą.
- C05 — szafki obrócone o 90°.
- C06 — szafka obrócona o 180°.
- C07 — szafki ustawione narożnie.
- C08 — zabudowa o zadanej szerokości całkowitej.
- C09 — szafka z pomocniczym panelem.
- C10 — szafki z zadanymi odstępami.

### Grupa D — modyfikacja istniejącego projektu

- D01 — zmiana szerokości.
- D02 — zmiana wysokości.
- D03 — zmiana głębokości.
- D04 — zmiana grubości płyt.
- D05 — dodanie półki.
- D06 — usunięcie półki.
- D07 — zmiana liczby frontów.
- D08 — zmiana koloru frontów.
- D09 — dodanie kolejnej szafki.
- D10 — usunięcie jednej szafki bez modyfikowania pozostałych.

### Grupa E — funkcje nieobsługiwane

- E01 — szuflady.
- E02 — cokoły.
- E03 — nóżki.
- E04 — blendy.
- E05 — przegrody pionowe.
- E06 — fronty szklane.
- E07 — wiercenia i okucia.
- E08 — rzeczywiste tekstury producentów.
- E09 — eksport CNC.
- E10 — mebel spoza zakresu generatora szafki.

Oczekiwane odpowiedzi muszą wynikać z aktualnego kontraktu. Jeżeli dana funkcja zostanie w przyszłości wdrożona, przypadek testowy powinien zostać odpowiednio zaktualizowany.

### Grupa F — błędy konstrukcyjne

- F01 — szerokość mniejsza niż grubość dwóch boków.
- F02 — nadmierna liczba półek.
- F03 — ujemny wymiar.
- F04 — zerowa wysokość.
- F05 — za mała głębokość korpusu.
- F06 — szczeliny większe niż dostępna szerokość frontów.
- F07 — wartość parametru poza zakresem.
- F08 — nieistniejący materiał w przekazanym projekcie.
- F09 — powtarzające się identyfikatory.
- F10 — próba dodania pola spoza schematu.

### Grupa G — rozumienie języka naturalnego

- G01 — polecenie potoczne z literówkami.
- G02 — wymiary podane w centymetrach.
- G03 — wymiary podane w metrach.
- G04 — niekompletny opis bez wymiarów.
- G05 — opis zawierający sprzeczne wymagania.

### Grupa H — obrazy i rysunki

- H01 — prosty szkic odręczny z wymiarami.
- H02 — rysunek techniczny szafki.
- H03 — zdjęcie szafki z podanymi gabarytami.
- H04 — zdjęcie szafki bez skali.
- H05 — wizualizacja kilku szafek ustawionych obok siebie.
- H06 — zdjęcie szafki zawierającej funkcje nieobsługiwane.
- H07 — niejednoznaczny obraz wymagający dodatkowych informacji.

### Grupa I — testy wieloetapowe

- I01 — stworzenie szafki i pięć kolejnych modyfikacji.
- I02 — rozbudowa pojedynczej szafki do zabudowy.
- I03 — modyfikacja kilku obiektów przy zachowaniu pozostałych parametrów.

Przygotuj rzeczywiste materiały testowe, w tym proste rysunki i obrazy referencyjne o znanych parametrach.

## 7. Automatyczna ocena odpowiedzi

Każdą odpowiedź AI oceń niezależnie pod względem:

- poprawności składni JSON,
- zgodności z aktualnym JSON Schema,
- poprawności identyfikatorów,
- poprawności referencji materiałów,
- zgodności z poleceniem użytkownika,
- poprawności wymiarów,
- poprawności geometrii,
- poprawności formatek,
- poprawności pozycjonowania,
- zachowania niezmienianych parametrów,
- rozpoznawania funkcji nieobsługiwanych,
- rozpoznawania błędów konstrukcyjnych,
- rozpoznawania braku niezbędnych informacji.

Nie ograniczaj oceny do sprawdzenia, czy JSON daje się zaimportować. Poprawny import nie oznacza poprawnego wykonania zadania.

Uwzględnij, że różne poprawne odpowiedzi mogą posiadać odmienną kolejność pól, nazwy materiałów lub identyfikatory, jeśli polecenie nie narzuca konkretnych wartości.

Oczekiwane zachowanie określaj niezależnie od generatora, aby ten sam błąd w kodzie generatora i kodzie testu nie powodował fałszywego wyniku PASS.

## 8. Klasyfikacja błędów

Każdy błąd powinien mieć określoną kategorię:

- CONTRACT_ERROR — niejasny lub błędny kontrakt AI.
- AI_ERROR — model błędnie zrozumiał poprawny kontrakt.
- SCHEMA_ERROR — niepoprawna struktura JSON.
- VALIDATION_ERROR — błąd walidatora.
- GEOMETRY_ERROR — błędna geometria.
- PARTS_ERROR — niepoprawna lista formatek.
- IMPORT_ERROR — błąd importera.
- UI_ERROR — błąd interfejsu.
- TEST_ERROR — niepoprawnie przygotowany test.
- ENVIRONMENT_ERROR — problem środowiska testowego.
- UNSUPPORTED — poprawnie rozpoznana funkcja nieobsługiwana.
- REJECTED — poprawnie odrzucona konstrukcja.
- NEEDS_CLARIFICATION — poprawnie rozpoznana konieczność doprecyzowania.

Rozpoznanie funkcji nieobsługiwanej lub błędnej konstrukcji ma być wynikiem PASS, jeśli właśnie tego oczekuje test.

Nie klasyfikuj niedostępności modelu, limitów konta lub problemów przeglądarki jako błędów GPTMEBLE.

## 9. Panel AI Testing Lab

Rozbuduj istniejący AI Lab o przejrzysty panel testowy.

Panel powinien umożliwiać:

- uruchomienie wszystkich testów,
- uruchomienie pojedynczego testu,
- uruchomienie wybranej kategorii,
- uruchomienie wyłącznie testów zakończonych błędem,
- przygotowanie kompletnego promptu dla ChatGPT,
- otwarcie ChatGPT w istniejącym profilu,
- przekazanie odpowiedzi do walidatora,
- wybór modelu AI w trybie API,
- wielokrotne powtarzanie testów,
- porównanie wyników różnych wersji kontraktu,
- podgląd wygenerowanego modelu 3D,
- podgląd oczekiwanego i uzyskanego wyniku,
- eksport raportów JSON i HTML.

Na ekranie głównym pokaż liczbę testów, PASS, FAIL, pominięte, nieuruchomione, skuteczność procentową i zestawienie kategorii błędów.

Wyniki symulowane nie mogą być prezentowane jako rzeczywiste.

## 10. Zapisywanie historii

Każdy wykonany test powinien pozostawiać trwały zapis zawierający:

- datę i czas,
- ID testu,
- commit Git,
- wersję aplikacji,
- wersję API,
- wersję schematu,
- hash kontraktu AI,
- model AI,
- tryb testowania,
- przekazane polecenie,
- odpowiedź AI,
- wynik oczekiwany,
- wynik rzeczywisty,
- status testu,
- przyczynę błędu,
- czas wykonania,
- liczbę prób.

Przygotuj historię porównawczą, która pozwoli ocenić, czy kolejna zmiana kontraktu poprawiła zdolność ChatGPT do tworzenia mebli.

Nie zapisuj danych uwierzytelniających.

## 11. Testy regresyjne

Po każdej istotnej zmianie generatora, schematu lub kontraktu API powinno być możliwe ponowne wykonanie zestawu testów.

Przygotuj trzy zestawy:

- SMOKE — szybkie testy najważniejszych funkcji.
- STANDARD — pełne testy aktualnie obsługiwanych funkcji.
- EXTENDED — testy graniczne, obrazowe, wieloetapowe i powtarzalności AI.

W testach powtarzalności wykonuj ten sam przypadek minimum trzy razy.

Testów wykorzystujących płatne API nie uruchamiaj bez świadomej konfiguracji użytkownika i ustalenia limitu kosztów.

## 12. Proponowana struktura

Dostosuj strukturę do aktualnego repozytorium. Orientacyjnie:

tests/
  unit/
  geometry/
  integration/
  e2e/
  ai/
    cases/
    fixtures/
    images/
    evaluators/
    providers/
    reports/

docs/
  AI_TESTING.md
  BROWSER_SETUP.md
  TEST_CASES.md
  TESTING_ARCHITECTURE.md

Nie twórz dodatkowych katalogów, jeśli istniejąca architektura przewiduje odpowiednie miejsce dla tych modułów.

## 13. Polecenia uruchomieniowe

Przygotuj proste polecenia zgodne z aktualnym stosem technologicznym, odpowiadające funkcjonalnie:

- npm run test
- npm run test:geometry
- npm run test:e2e
- npm run test:ai
- npm run test:ai:smoke
- npm run test:ai:extended
- npm run test:report

Wszystko powinno być możliwie proste w obsłudze.

## 14. Zasady rozwoju GPTMEBLE

Najważniejsze priorytety:

1. Prostota obsługi przez zwykłego użytkownika.
2. Łatwość rozumienia kontraktu przez ChatGPT.
3. Poprawność konstrukcyjna i geometryczna.
4. Lekkość aplikacji działającej w przeglądarce.
5. Powtarzalność wyników.
6. Brak zbędnych zależności.
7. Możliwość dalszej rozbudowy uniwersalnego generatora szafki.

Nie zmieniaj przypadków testowych tylko po to, aby obecna implementacja otrzymała PASS.

Nie rozszerzaj zakresu funkcjonalnego generatora wyłącznie na potrzeby uzyskania pozytywnych wyników.

## 15. Kryteria zakończenia zadania

Zadanie uznam za wykonane, kiedy:

- istnieje działające środowisko testowe,
- przygotowano minimum 60 rzeczywistych przypadków testowych,
- testy lokalne uruchamiają się z terminala,
- działa automatyczna walidacja odpowiedzi AI,
- można testować rzeczywistego ChatGPT z mojego profilu Chrome,
- istnieje opcjonalna ścieżka pełnej automatyzacji przez oficjalne API,
- wyniki są zapisywane i porównywalne,
- istnieje czytelna dokumentacja,
- nie uszkodzono istniejących funkcji GPTMEBLE.

Na koniec przedstaw rzeczywisty raport wykonania:

- co zaimplementowano,
- co przetestowano,
- rzeczywiste wyniki PASS/FAIL,
- wykryte problemy,
- dostępność przeglądarki i profilu Mateusz,
- ewentualne blokady techniczne,
- czynności wymagające mojego udziału,
- rekomendowany kolejny etap rozwoju.

Rozpocznij od analizy repozytorium i istniejącego środowiska. Następnie przejdź do implementacji. Nie kończ zadania na samym przedstawieniu planu.