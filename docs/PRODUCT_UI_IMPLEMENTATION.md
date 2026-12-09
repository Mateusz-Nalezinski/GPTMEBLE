# PRODUCT UI 1.0 — implementacja i odbiór

Data: 2026-12-07. Specyfikacja: [PRODUCT_UI_1_0.md](PRODUCT_UI_1_0.md),
[zaakceptowany wzorzec](design/product-ui-reference.svg), PR #15.
Baza implementacji: `0b945ac7` z `docs/product-ui-context-tiles`, zawierająca
implementację PR #14 (`2c530cb`). Osobna gałąź: `feat/product-ui-1-0`.
Nie zastępuje wymagań technicznych ani braków opisanych w dokumentacji silnika.

## Rzeczywista aplikacja

Główny adres `/` otwiera istniejące Studio z jednym stałym lewym panelem.
Środek pozostaje interaktywnym SVG od frontu, prawy panel zawiera wyłącznie
zsynchronizowany Three.js. Podgląd można zwinąć lub powiększyć; na mniejszych
ekranach są zakładki 2D/3D. Lewy panel można zwijać, rozszerzać myszką albo
klawiaturą na separatorze. Telefon ma przewijany panel dolny i menu ustawień
z akcjami Nowy/Otwórz. Kamera, język i stan paneli nie trafiają do projektu.

Nie ma widocznego drzewa, osobnego prawego inspektora ani pływającej palety.
Zachowano dostępny wybór alternatywny: zwinięta lista obiektów, przestrzeni,
modułów, frontów i płyt korpusu. Lista nie jest drugim modelem projektu.

| Zaznaczenie | Dostępne kafelki |
|---|---|
| Tło/projekt | Dodaj korpus, Gotowy mebel, Płyta uniwersalna |
| Korpus | Wymiary, Wyposażenie, Materiał, Plecy, Więcej |
| Przestrzeń | Półka, Przegroda, Drzwi, Więcej |
| Półka/przegroda | Wymiary, Przesuń, Materiał, Wyśrodkuj, Mocowania, Usuń |
| Front/klapa | Otwórz/zamknij, Wymiary, Sposób otwierania, Materiał, Uchwyt, Więcej |
| Formatka | Wymiary, Materiał, Więcej |

Wyśrodkowanie jest istniejącą proporcją `0.5` w rzeczywistej przestrzeni.
Nie obiecuje równoczesnego wyrównywania wielu niepowiązanych modułów.
Wymiary płyt konstrukcyjnych są pochodne i tylko do odczytu; panel wyjaśnia,
który parametr nadrzędny należy zmienić. Nie dodano indywidualnych nadpisań
kontraktu, nowych presetów konstrukcyjnych, szuflad, podstaw, SKU ani AI.
Presety korzystają z istniejącej definicji szafki i zapisanej biblioteki użytkownika.

Wymiary, przeciąganie krawędzi i narożników, klikalne liczby, przesuwanie,
przyciąganie, zoom, fit, cofanie, ponawianie, zapis i import używają wcześniejszego
API. Pozostają wnętrza, wspólne i własne fronty, wpust, klapy, materiały,
wyposażenie, mocowania i rysunki. Rozbudowane właściwości frontu są w „Więcej”.
Technologia wnętrza jest pod kafelkiem „Mocowania”. Klasyczny edytor `?legacy=1`
pozostaje dostępny wraz z dotychczasowymi laboratoriami.

## Gesty, historia i bezpieczeństwo zmian

Kafelki półki, przegrody i drzwi można kliknąć lub przeciągnąć do przestrzeni.
Przeciągnięcie drzwi dodaje pojedyncze skrzydło; kliknięcie otwiera warianty.
Zielonego „gotowe do produkcji” nie wyprowadzamy z poprawnego dropu.
Podgląd celu pochodzi z rzeczywistych przestrzeni silnika. Obie drogi korzystają
z `makeContextAddition`, istniejących builderów i `api.preview/execute`.
Zatwierdzenie sprawdza rewizję; jeden gest tworzy jeden wpis historii.
Escape, niepoprawny cel, anulowanie wskaźnika i nowsza komenda nie zapisują gestu.

Zmiana zaznaczenia resetuje panel i jego przewinięcie, również po powrocie
do wcześniejszego elementu. Cofnięcie utworzenia zaznaczonego modułu wraca
do poprawnego kontekstu korpusu i kafelków, zamiast pozostawiać panel nieistniejącej części.
Wpisany wymiar zatwierdza **Enter**; **Escape lub opuszczenie pola** porzuca szkic.
Ta sama zasada dotyczy nazwy projektu i własnych danych wiercenia. Nie zapisujemy
przypadkowo szkicu przy klikaniu innego elementu. Niepoprawny zatwierdzony wymiar
zostawia dokument bez zmian i wyświetla błąd.

Usuwanie ma podgląd skutków, liczbę usuwanych formatek i osobne potwierdzenie.
Potwierdzenie także sprawdza rewizję. Zależne moduły/fronty blokują usunięcie;
widoczny powód pochodzi z walidacji, nie z prostokątów SVG. Po usunięciu pozostaje
istniejący kontekst korpusu albo projektu. Undo przywraca stabilne ID.

## Kod i Design System

- `src/ui/studio/context-registry.ts`: stabilne ID akcji, kategorie, konteksty,
  klucze opisów, miniatury, kolejność i rodzaj istniejącego handlera.
- `ContextPanel`, `TileGraphic`, `ProductDetails`: wspólny panel, własne neutralne
  SVG i adaptery parametrów; brak osobnego generatora mebli.
- `useTileDrag`: podgląd/commit, zamrożony dokument początku gestu, rewizja i cancel.
- `Studio`, `FrontCanvas`, `InteriorOverlay`, `Viewport`: zachowane adaptery
  dotychczasowego silnika. Zaznaczenie płyty ma podświetlenie 2D i 3D.
- `studio.css`: tokeny zgodne ze specyfikacją, wspólne kafelki i kontrolki,
  focus/hover/pressed/disabled, układ responsywny i reduced motion.
- `render/fit.ts`: dopasowanie kamery do narożników istniejących brył, zamiast
  nadmiernego oddalenia kamery w wysokim, wąskim podglądzie. Bez zmiany geometrii.

Nowa akcja wymaga wpisu rejestru, grafiki, tłumaczeń, istniejącej lub jawnie
wdrożonej komendy oraz testów dostępności i historii. Rejestr jest adapterem
prezentacji; nie wylicza grubości płyt, otworów ani konstrukcji. Niedostępne
operacje pokazują powód. Nie dodajemy kafelków dla funkcji planowanych.

## Języki

`src/ui/i18n/index.tsx` zawiera jeden adapter/provider; `config.ts` jest jedynym
miejscem rejestracji locale wraz z zasobami UI i technologii.
Typowane zasoby `locales.ts` obejmują semantyczne klucze nowych komponentów,
`copy.ts` zachowuje stabilne klucze tekstów przeniesionego Studio. Klucza nie
zmieniamy przy korekcie tekstu. `labels.ts` używa getterów, więc etykiety wcześniejszych
kontrolek nie zamrażają języka w momencie importu modułu.

Pierwszy start korzysta z preferencji przeglądarki; następnie z
`gptmeble.locale.v1`. Niepoprawny zapis preferencji pomijamy. Nieobsługiwany język przeglądarki
lub brak wpisu tłumaczenia oznacza fallback PL,
z diagnostyką deweloperską. Wybór Polski/English nie przeładowuje strony.
Provider aktualizuje `document.lang`. Liczby i odmiana ilości używają Intl;
wymiary przyjmują przecinek lub kropkę, a silnik nadal otrzymuje liczby w mm.
Nazwy projektu, materiałów, presetów użytkownika, SKU i ID pozostają danymi.

`validation.ts` mapuje publiczne kody i ścieżki diagnostyczne na komunikaty UI;
oryginalny błąd nie jest mutowany. Część historycznych błędów ma ogólny
`code: command` i tekst bez osobnych parametrów; adapter zachowuje ich źródło
oraz znane tłumaczenia/szablony, nie zmienia formatu publicznej diagnostyki. `technology.tsx` tłumaczy prezentację
technologii i teksty SVG po bezpiecznym rendererze. JSON technologiczny,
źródła producenta i surowa diagnostyka pozostają oryginalne. Angielski widok
udostępnia oryginalne komunikaty w zwiniętych szczegółach. Nieznana nowa
diagnostyka nie otrzymuje wymyślonej interpretacji technicznej.

Dodanie języka:
1. Dodać zasoby z tym samym zestawem kluczy i placeholderów co PL, także teksty
   przeniesionych kontrolek i adapter technologii.
2. Zadeklarować zasoby, nazwę własną/Intl locale oraz słownik i szablony
   technologiczne w jednym wpisie `config.ts`. Komponenty i adapter nie mają
   osobnych warunków dla konkretnego języka.
3. Uruchomić testy parytetu, interpolacji, pluralizacji i wartości liczbowych;
   rozszerzyć przypadki liczby mnogiej dla kategorii danego języka.
4. Sprawdzić UI w danym języku oraz `/?uiPseudo=1` (+około 36% długości tekstów).
5. Nie tłumaczyć wartości dokumentu ani nie zmieniać publicznych JSON/komend.

Zakres PL/EN dotyczy głównego Studio i dostępnych z niego paneli. Klasyczny
edytor i laboratoria pozostają przede wszystkim polskie. Nie ogłaszamy
przetłumaczenia całej aplikacji ani danych źródłowych producentów.

## Odtworzenie kontroli

Node 24, `npm ci`, następnie kolejno `npm run lint`, `npm run typecheck`,
`npm test`, `npm run build`, `npm run benchmark -- --out test-results/ui-benchmark`,
`npm run measure`, `npm run measure:hardware`, `npm run e2e`.
`npm run schema` jest częścią builda; wygenerowane kontrakty i stare archiwa
muszą pozostać bez różnic. CI uruchamia istniejący pełny zestaw, w tym nowe testy.
`npm run dev` uruchamia aplikację lokalnie, bez backendu lub kluczy API.

Nowe testy: `tests/product-ui.test.ts`, `tests/browser/product-ui.spec.ts`
oraz osobny `product-ui-recording.spec.ts` (opcja video na poziomie pliku).
Wcześniejsze testy Studio/wnętrza/frontów/mocowań przeniesiono na nawigację
kafelkową, zachowując ich asercje geometrii, historii i danych. Nie przekierowano
ich do klasycznego edytora. Nie wyłączono starych testów ani złotych danych.

Wyniki końcowego przebiegu, pomiary i identyfikatory zapisujemy w
[IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md).

## Materiały wizualne i ograniczenia odbioru

Zrzuty po implementacji: [desktop PL](screenshots/product-ui/desktop-pl.png),
[desktop EN](screenshots/product-ui/desktop-en.png),
[1366×768](screenshots/product-ui/laptop-pl.png),
[tablet](screenshots/product-ui/tablet-pl.png),
[telefon EN](screenshots/product-ui/phone-en.png).
Są to obrazy aplikacji z Playwright, a nie render wzorca SVG.
Porównywalny front694×1694 w [3,103,532]: [nowy PL](screenshots/product-ui/front-pl.png),
[nowy EN](screenshots/product-ui/front-en.png), [poprzedni UI](screenshots/custom-fronts/custom-size.png).
[Film z rzeczywistych operacji](screenshots/product-ui/walkthrough.webm) obejmuje drag/drop,
edytowanie, undo, język i ustawienie tego frontu.
[Telefon3D](screenshots/product-ui/phone-3d.png), [parametry modułu EN](screenshots/product-ui/module-en.png).
Przed zmianą: [rzeczywisty widok frontu z PR #14](screenshots/custom-fronts/custom-size.png),
[wnętrze wcześniejszego UI](screenshots/interior/desktop.png). Zachowujemy historyczne zrzuty,
nie udajemy ponownego pomiaru wcześniejszej wersji.

Testy dotykowe obejmują emulowane tapnięcia, przewijanie panelu palcem,
formularze i przejście 2D/3D. Przeciąganie kafelków jest operacją myszy;
na ekranie dotykowym używamy dotknięcia i natywnego przewijania.
Nie zastępują fizycznego tabletu/telefonu, testów pinch ani pełnego audytu WCAG.
**Runda z 5 początkującymi użytkownikami: NOT_RUN** — wymaga rzeczywistych osób.
Nie deklarujemy na tej podstawie gotowości komercyjnej, 60 FPS na dowolnym GPU,
kwalifikacji produkcyjnej ani ukończenia technicznych etapów E1/P3.
Braki danych okuć, rzeczywistej kinematyki, obciążeń i procesu produkcyjnego
pozostają zgodne z wcześniejszą dokumentacją.

## Wynik dostarczonego etapu

Kod bazowy: `aca0df6` + **`1eda00c6188baadec3accb8c960ac81206021da8`**.
Końcowa poprawka kontekstu po undo i jej regresja: **`99cb9b98a2631371f1092e1233d08ac0dea36c67`**.
PR: [#16](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/16).
Rewizja `aca0df6` przeszła pełne82 lokalne E2E i CI. Po domknięciu obsługi
dotyku, locale i anulowania gestów wykonano ponownie458 unit,11 E2E Studio,
osobny rozszerzony test gestów i nagrania; wszystkie zakończyły się PASS.
Pełne CI końcowego kodu `99cb9b9`: **SUCCESS**,458/458 unit i82/82 E2E (3,4 min),
[run47886292215](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/47886292215).
Przeszły także lint/typecheck/schema/build, benchmarki i budżety wydajności.
Końcowy test nagrania po poprawce undo: 1/1 PASS,36,5 s; lint/typecheck/schema/build PASS.
Pozostałe10 scenariuszy UI przeszło przed ponownym nagraniem tej samej poprawki.
Szczegóły rewizji, czasu i urządzenia są w rejestrze realizacji.

| Kryterium | Stan i dowód |
|---|---|
| Konteksty, kafelki, jeden panel, brak drzewa/prawego inspektora | PASS — testy przejść i oględziny rzeczywistych PNG |
| 2D/3D, resize, wymiary, historia i zapis | PASS — zachowane scenariusze Studio i wspólny API/engine |
| Drag, invalid drop, cancel, rewizje, usuwanie | PASS — także Escape przed ruchem, krótki ruch nad kafelkiem i następna aktywacja klawiaturą |
| PL/EN, parytet, Intl, fallback, długie etykiety | PASS — unit i browser; geometria, wiercenia i historia bez zmian po języku |
| Telefon/tablet | PASS w zakresie emulowanych kliknięć/tapnięć, przewijania i formularzy; fizyczne urządzenia NOT_RUN |
| Kontrast i fokus | PASS dla sprawdzonych kafelków/separatora; nie jest to pełny audyt WCAG |
| Budżet500 KiB gzip początkowego JS | PASS —165,10 KiB |
| Materiały wizualne | PNG PL/EN,4 rozdzielczości, front przed/po i film26,76 s,1280×720; film zdekodowany w Chromium |
| Runda5 początkujących użytkowników | NOT_RUN — brak rzeczywistej rundy z ludźmi |
| Akceptacja kolejnego etapu | Oczekuje odbioru użytkownika; bez automatycznego scalenia/wdrożenia |
