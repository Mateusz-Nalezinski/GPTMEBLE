# PRODUCT UI 1.0 — zatwierdzony kierunek: kontekstowe kafelki
Data: 2026-12-07. Decyzja produktowa użytkownika. Dokument ma pierwszeństwo przed wcześniejszymi propozycjami UI (drzewo, pływająca paleta, inspektor po prawej). Zachować pozostałe zasady [strategii UX z PR #10](https://github.com/Mateusz-Nalezinski/GPTMEBLE/blob/1525819/docs/PRODUCT_UX_STRATEGY.md).
Baza: PR #14, feat/studio-custom-fronts. Przed implementacją sprawdzić aktualną rewizję i wykorzystać istniejący kod.

## 1. Wzorzec wyglądu
![Zatwierdzony kierunek interfejsu — makieta](design/product-ui-reference.svg)
SVG jest odtworzeniem wizualnym zaakceptowanego interaktywnego prototypu z rozmowy, a nie rzeczywistym screenshotem aplikacji ani dokładnym zrzutem widżetu. Pokazuje główny tryb 2D i stan zaznaczonej pustej przestrzeni. Przy pełnej szerokości obok 2D umieścić zwijany live 3D. Kafelki Szuflady/Drążek/Więcej są przykładami docelowej biblioteki, nie potwierdzeniem implementacji.
Hasło produktu: „Zaawansowane meble projektowane w banalnie prosty sposób”. Doświadczenie gry budowlanej (wizualny wybór elementu i bezpośrednia manipulacja), logika kontekstowa inspirowana Archicadem, ale bez jego pływającej palety. Nie kopiować cudzych grafik ani UI. Mebel jest głównym bohaterem.

## 2. Bezwzględne zasady UX
- Brak widocznego drzewa projektu w podstawowym interfejsie, brak pływających palet i rozbudowanych toolbarów. Nie usuwać wewnętrznego grafu danych ani istniejących dostępnych alternatyw zaznaczania.
- Najpierw kliknij obiekt/przestrzeń, następnie wybierz czynność. Wszystkie główne operacje i parametry w jednym stałym lewym panelu. Można również przeciągnąć kafelek do poprawnego celu.
- Domyślnie 4–6 najistotniejszych kafelków w dwóch kolumnach. Pozostałe w „Więcej” lub krótkich podkategoriach. Nie eksponować funkcji niedostępnych ani atrap. Jeśli istotna operacja jest zablokowana przez ograniczenie geometrii, pokaż zrozumiały powód, nie ukrywaj problemu.
- Kliknięcie kafelka może uruchomić operację bezpośrednio lub zastąpić zawartość panelu wariantami/parametrami. Jasne Wstecz, nagłówek i krótka instrukcja. Zmiana zaznaczenia resetuje kontekst; niezapisane zmiany nie mogą być po cichu zatwierdzane. Brak wielu równoległych menu.
- Wskazanie krawędzi/narożnika: uchwyty bezpośredniej edycji, a nie nowe menu. Kursor, hover, podświetlenie i dynamiczne wymiary wyjaśniają rezultat.
- Technologia stolarska pozostaje w opcjach zaawansowanych danego modułu. Błędy, niezgodności i brak kwalifikacji produkcyjnej nadal muszą być jawne.
- Użytkownik bez CAD ma zrozumieć przeznaczenie narzędzia z samej miniatury i krótkiej nazwy. Nie uczyć go identyfikatorów, współrzędnych czy nomenklatury okuć.

## 3. Układ
Góra: logo, nazwa projektu, podstawowe operacje plikowe (Nowy/Otwórz/Zapisz), undo/redo, język i ustawienia. Rzadkie akcje w menu, stan zapisu czytelny. Nie wymuszać konta.
Lewy panel: stałe miejsce kafelków oraz kontekstowych parametrów. Proponowana szerokość 280–340 px desktop; regulacja i zwijanie z możliwością ponownego otwarcia. Jasna nazwa zaznaczenia. Podkategorie na maksymalnie dwóch poziomach dla typowych zadań. Nie duplikować inspektora po prawej.
Środek: największy obszar, front 2D, lekka siatka, Wnętrze/Fronty oraz wyłącznie istniejące widoki. Zoom/pan/fit. Zaznaczenie elementu, przestrzeni, korpusu lub tła. Uchwyty, podgląd dozwolonego położenia, klikalne wymiary. Utrzymać istniejącą edycję izolowanego korpusu i powrót do całego projektu.
Prawy panel: live 3D, orbit/zoom/fit, powiększenie, zwijanie; nie duplikować kafelków. Na węższych ekranach 2D/3D jako zakładki, kafelki w dostępnej szufladzie/dolnym panelu. Najpierw desktop, następnie ergonomia tabletu i telefonu w obsługiwanym zakresie. Nie obiecywać pełnej edycji dotykowej bez testów.
Puste stany i start: edytowalny korpus, bez obowiązkowego samouczka. Podpowiedź: „Kliknij miejsce w meblu, aby dodać element”.

## 4. Macierz kontekstów (docelowe etykiety, nie obietnica implementacji)
| Zaznaczenie | Kafelki podstawowe |
|---|---|
| Tło / projekt | Dodaj korpus, Gotowy mebel, Płyta uniwersalna |
| Korpus | Wymiary, Wyposażenie, Materiał, Plecy, Podstawa, Więcej |
| Wolne pole | Półka, Przegroda, Szuflady, Drzwi, Drążek, Więcej |
| Półka | Przesuń, Powiel, Równy podział, Wymiary, Materiał, Usuń |
| Przegroda | Przesuń, Powiel, Podziel po równo, Wymiary, Materiał, Usuń |
| Drzwi / klapa | Otwórz/Zamknij, Wymiary, Sposób otwierania, Uchwyt, Materiał, Więcej |
| Szuflada | Wysuń/Wsuń, Wymiary, Powiel, Front, Uchwyt, Więcej |
| Podstawa/cokół | Wysokość, Rozmieszczenie, Zmień typ, Materiał, Więcej |
| Blat/blenda | Wymiary, Przesuń, Materiał, Powiel, Usuń |
Na bieżącym etapie jedynie istniejące i poprawnie działające operacje. Nie implementować nowych typów modułów tylko po to, aby wypełnić macierz. Równy podział ma działać na rzeczywistych relacjach przestrzeni, nie na wizualnych prostokątach. Usuwanie z zależnościami wymaga podglądu konsekwencji. Po usunięciu wskazać sensowny istniejący kontekst.

## 5. Biblioteka docelowa i architektura
Sześć kategorii dla użytkownika: Bryła mebla (korpus, płyta, grupa/zabudowa), Wnętrze (półki, przegrody, szuflady, garderoba, organizery), Fronty (drzwi, klapy, stałe zamknięcia, sposób otwierania), Podstawa (nóżki, cokoły, zawieszenie), Wykończenie (plecy, blaty, blendy, dekoracje), Dodatki (światło, przepusty, wentylacja). Materiał jako właściwość, gotowe meble jako presety, okucia jako zależności/technologia. Plecy dostępne również bezpośrednio w kontekście korpusu. Kategorie są planem, nie bieżącym katalogiem.
Wspólny rejestr prezentacji modułów i akcji (adapter istniejącego rejestru domeny, nie drugi silnik): stabilne id, categoryId/subcategoryId, titleKey/descriptionKey, icon/thumbnail, target types, reguły dostępności, parametry, handler wspólnej komendy, kolejność i poziom widoczności. Zaznaczenie: project/cabinet/space/module/front/part w zakresie istniejącego kontraktu, z rzeczywistym ID i rozróżnieniem trafienia w środek/krawędź/uchwyt. UI kontekstowe korzysta z capabilities i walidacji silnika. Nowy moduł wymaga zarejestrowania definicji, grafiki, tłumaczeń, komendy i testów; nie kopiowania osobnego panelu. Nie zakładać magicznej obsługi niezaimplementowanego modułu.
Jeden silnik Cabinet, dotychczasowe Space i API, preview/commit, kontrola rewizji, stabilne ID, jawne wersje, kompatybilność v1/v2/v3 oraz stare projekty. UI 2D/3D i później GPT są adapterami tych samych intencji. Nie zmieniać publicznych kontraktów ze względu na nowy UI. Jeden gest = jeden undo; anulowanie i nieprawidłowy drop nie zmieniają projektu. Stan kamery, panelu, zaznaczenia i języka nie jest geometrią projektu.

## 6. Design system
Wzorzec: jasny, przestronny i spokojny. Graficzne kafelki z własnymi lekkimi SVG/miniaturami geometrycznymi, bez emoji i przypadkowych zdjęć. Wspólna perspektywa, proporcje, kreska, cienie i neutralny kolor. Akcje modyfikacji mają proste czytelne ikony, elementy miniaturę rzeczywistej funkcji. Nazwa zawsze tekstem, nie wypalona w grafice. Hover, focus, selected, active, pressed, disabled/error. Kafelek dostosowuje wysokość do tłumaczenia; 2 kolumny, równe odstępy. Subtelne animacje 100–180 ms jako sugestia, reduced motion. Bez zbędnego ciężkiego renderingu.
Tokeny bazowe: canvas #F5F7FA, surface #FFFFFF, text #17212B, muted #526273, primary #1D4ED8, selected #DBEAFE, border #D8E0E8, success #166534, warning #92400E, error #B91C1C. Makieta używa bliskich odcieni; tokeny są źródłem prawdy implementacji. Inter lub systemowy font lokalny, 14–16 px główne kontrolki, 12–13 px opisy, 18–22 px nagłówki; tabular nums. Odstępy 4/8/12/16/24/32, radius 6–10. WCAG AA: testować rzeczywiste kontrasty, fokus, klawiaturę, nazwy dostępności, cele dotykowe preferowane 44 px. Kolor nie jest jedynym nośnikiem informacji. Nie deklarować zgodności bez audytu.

## 7. i18n — obowiązkowe
Kompletne pl/en dla głównego Studio i wszystkich dostępnych z niego funkcji (w tym komunikaty walidacji, tooltips, aria-label, dialogi, puste stany, kategorie, warianty, parametry, eksport i opisy technologiczne). Zachować wcześniejsze tryby legacy/lab i jawnie raportować zakres ewentualnych pozostających tłumaczeń; nie ogłaszać kompletności całej aplikacji, jeśli nie jest osiągnięta.
- Jeden provider/adapter tłumaczeń, pliki locales/pl.json i en.json lub równoważne uporządkowane zasoby. Typowane stabilne klucze, np. module.shelf.name, action.resize.label, error.spaceTooSmall. Brak tekstów UI hardcoded w nowych komponentach. Bez składania zdań z fragmentów; interpolacja i pluralizacja według locale.
- Język wybierany nazwą własną (Polski, English), nie samą flagą. Przy pierwszym uruchomieniu preferencje przeglądarki, później zapamiętany wybór; fallback pl dla nieobsługiwanej lokalizacji i brakującego klucza (diagnostyka deweloperska). Zmiana bez przeładowania, utraty projektu, historii i zaznaczenia. Aktualizacja document.lang.
- Intl do formatowania liczb, jednostek i liczby mnogiej. Wprowadzanie wymiarów zgodne z separatorem locale (np. 18,5 i 18.5 w odpowiednich językach); wewnętrzne wartości liczbowe w mm bez lokalizowanych stringów. Nie zmieniać semantyki JSON, komend, id materiałów, danych użytkownika ani nazw własnych.
- Błędy silnika mapować po stabilnym kodzie i parametrach na komunikat UI; zachować surowe dane do diagnostyki. Nie zmieniać istniejącego publicznego formatu błędów bez potrzeby.
- Grafiki neutralne językowo, layout odporny na dłuższe napisy (test pseudolokalizacji +30–50%). Dodawanie języka ogranicza się do zasobów i deklaracji locale w jednym miejscu. Dokumentacja krok po kroku. Test parytetu kluczy, placeholderów, pluralizacji, formatowania i fallback. Brak obowiązkowych usług tłumaczeniowych i backendu.

## 8. Zakres i kryteria odbioru
Nie rozwijać nowych modułów, okuć, AI, rozkroju ani backendu. Używać najnowszej implementacji, zachować istniejące funkcje i klasyczny edytor. Ujednolicić już działające operacje, w tym przeciąganie/rozciąganie z alternatywą kliknięcia i wpisania wymiaru. Przetestować 2D/3D i historię. Nie usuwać zaawansowanych możliwości pod pozorem uproszczenia. Funkcje niedostępne nie mogą być reklamowane.
1. Audyt aktualnej gałęzi: istniejące komponenty, akcje, selekcja, teksty i testy. Plan małych kroków.
2. Wspólny design system, układ, kafelki, rejestr kontekstu i podstawowy mechanizm i18n.
3. Przeniesienie wszystkich obsługiwanych kontekstów i funkcji; bez regresji.
4. PL/EN, kompletność kluczy, test długich tekstów, klawiatura i dotyk w deklarowanym zakresie.
5. Playwright: 1920×1080, 1366×768, tablet/telefon; kliknięcie tła/korpusu/przestrzeni/półki/przegrody/frontu zmienia zestaw kafelków; brak pływającego menu i drzewa; prawidłowe przejścia Wstecz, drag, cancel, resize, zapis/reload, przełączanie języka w trakcie pracy, historia, identyczny dokument i geometria przed/po języku. Nie tworzyć nowych testów tylko ze snapshotów.
6. Lint/typecheck/schema/build, pełne testy unit/e2e, budżety wydajności i benchmarki. Raportować pomiary i sprzęt; feedback docelowo p95 <100 ms, 60 FPS docelowo, bez deklaracji gdy niezmierzone. Zachować limit 500 KiB gzip początkowego pakietu.
7. Rzeczywiste zrzuty przed/po, krótki film z interakcji jeśli środowisko umożliwia, PL i EN. Odbiór z użytkownikami (5 początkujących jako runda jakościowa), nie udawać wykonania. Gotowość komercyjna dopiero po weryfikacji.
Pracować na osobnej gałęzi, PR do odbioru, bez automatycznego scalenia i wdrożenia. Dokumentować decyzje i ograniczenia.
