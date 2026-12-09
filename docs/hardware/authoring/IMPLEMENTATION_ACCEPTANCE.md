# Plan wdrożenia i odbioru dla Codexa

## Zakres P0 — jeden przekrój end-to-end
1. Fetch i audyt najnowszego repo; wybrać bazę zawierającą PR16 i ten dokument. Zachować istniejące PR, nie resetować i nie scalać automatycznie. Przeczytać AGENTS i istniejące TECHNOLOGY_V2, ADDING_PRODUCTS, CABINET_E1_CONSTRUCTION, PRODUCT_UI_IMPLEMENTATION.
2. Zdefiniować finalny kompaktowy authoring + compiler/adapter do wspólnego modelu. Najpierw referencyjny zawias GTV ZM-FCHC090BEO (H0/K4/NF15, front 16–18, zgodnie ze źródłami E1; nie mylić z ZM-FCHC09BEO). Zweryfikować dokładny SKU i dokumentację; historyczny zapis pozostaje zgodny. Pokazać przed/po modelu. Brak długości wkrętów, osi czy danych montażu ma pozostać jawny.
3. Dopracować model z puszką, kołnierzem, ramieniem, prowadnikiem, członami i wkrętami. Dopracować mechanikę w zakresie udokumentowanym, z poprawnym osadzeniem i jawnym fallbackiem przybliżonym. Wykazać ruch części, nie tylko frontu.
4. Rozwiązać mocowania wspólnie z operacjami UVN i BOM; jeśli brak danych, wyświetlić schematyczne mocowanie (gdy znane miejsce) i wymaganie. Dodać przezroczystość oraz rozstrzelenie w Lab. Nie uznawać niepotwierdzonego wiercenia za gotowe.
5. Import/eksport runtime, lokalny katalog, wybór w Studio, zapis zależności/wersji, odtworzenie projektu w czystej przeglądarce. Nie rekompilować podczas dodawania SKU.
6. Sprawdzić drugą rodzinę: prowadnica kulkowa; trzecią: uchwyt. Nie rozbudowywać masowo katalogu. W razie braku źródła przygotować wyraźnie syntetyczny przykład do testów, nie produkt sprzedażowy.
7. Udostępnić pakiet HARDWARE_AI_CONTRACT.md (samodzielny, generowany z kodu), JSON Schema i minimalne/rozszerzone przykłady, przycisk kopiuj/pobierz. Przygotować instrukcję i pliki do niezależnego testu użytkownika.

## Kryteria mierzalne
| Test | Oczekiwany wynik |
|---|---|
| Import poprawnego nowego SKU na działającym buildzie | bez zmiany TS/builda, gotowy podgląd |
| Zły schema, referencje, cykl, limity | odrzucenie atomowe i raport path/code |
| Duplikat tego samego SKU/wersji z inną treścią | blokada lub jawna nowa wersja |
| Zamknięty zawias | puszka i prowadnik właściwie osadzone |
| Zawias podczas ruchu | puszka/front i ich wkręty wspólnie, baza nieruchoma, człony zgodnie z poziomem dokładności |
| Dokładny solver (jeśli dane wystarczają) | ciągłość, zamknięcie pętli i zgodność osi w tolerancji, nierozwiązywalna poza odrzucona |
| Prowadnica | segmenty i mocowania podążają za odpowiednimi ramami |
| Wkręty znane | właściwa ilość, pozycja, oś, kontrola przebicia, BOM i operacja z jednego wyniku |
| Wkręty niepełne | widoczny proxy gdy miejsce znane; brak fikcyjnego SKU i wiercenia |
| Rysunki | A/B/krawędzie zgodne z rzeczywistymi płytami i pozycją mocowania |
| Lustrzane i obrócone meble | poprawne orientacje, brak podwójnego odbicia |
| Nieznane osie/obciążenia/tolerancje | odrębne statusy, brak productionReady |
| Zapis, import, czysta przeglądarka | zachowane definicje, wersje, ruch, ID, brak cichej podmiany |
| UI PL/EN | import, diagnostyka i Lab dostępne w obu językach w zakresie nowego etapu |
| Nie zmienia się stare zachowanie | pełna regresja v1/v2/v3, dotychczasowe golden |
| Nowy SKU bez Codexa | rzeczywisty test zewnętrznego ChatGPT osobno od syntetycznego |

## Dowody
- Testy jednostkowe dla compiler/paramRefs, mechaniki, transformacji, ograniczeń, gotowości. Testy integracyjne na realnych płytach i E2E import -> Lab -> zapis -> Studio -> otwarcie -> rysunek -> eksport/odtworzenie. Testy regresji dotychczasowych funkcji, schema drift, lint, typecheck, build, measure. Nie osłabiać asercji.
- Rzeczywiste PNG przed/po: zawias zamknięty/otwarty, przezroczyste płyty ze śrubami, rozstrzelenie, rysunki obu płyt, prowadnica, uchwyt. Film pokazujący import na działającym buildzie i użycie w Studio.
- Raport źródeł, braków, decyzji, wymiarów, performance i statusów. Aktualizować IMPLEMENTATION_STATUS.md. Raport osobno od kodu: wyniki testów, dokładna rewizja, ograniczenia i następny krok.
- PR jako kontynuacja stosu, bez automatycznego merge/deploy. Następny etap dopiero po odbiorze. Jeśli pełna kinematyka konkretnego SKU nie jest możliwa z materiałów, nie blokuje samego importu wizualnego, ale musi blokować twierdzenia o dokładnej mechanice i gotowości produkcyjnej.

## Po odbiorze P0
Dopiero po potwierdzeniu procesu użytkownik + ChatGPT bez Codexa kontynuować szuflady i rozszerzanie szablonów według konkretnych potrzeb. Nie zlecać kolejnych wielkich audytów konkurencji ani masowego importu katalogu. Najważniejsza metryka: ile poprawnych nowych okuć można dodać bez zmiany kodu.
