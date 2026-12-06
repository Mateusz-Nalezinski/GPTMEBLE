# Studio P1 — konfigurator korpusu 2D-first

Data: 2026-12-06. Gałąź: `feat/studio-2d-carcass`. Zakres: pierwszy etap
zlecony przez użytkownika, **bez przejścia do P2**. To działający konfigurator,
nie makieta. Odbiór przez użytkownika i testy z osobami bez CAD pozostają do wykonania.

Implementacja do odbioru: [PR#11](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/11),
baza #9; [automatyczne kontrole](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/11/checks).

## Źródło decyzji i audyt gałęzi

Strategia: [PRODUCT_UX_STRATEGY.md, rewizja1525819 z PR#10](https://github.com/Mateusz-Nalezinski/GPTMEBLE/blob/1525819/docs/PRODUCT_UX_STRATEGY.md).
Zlecenie użytkownika zatwierdza rozpoczęcie implementacji P1; nie jest dowodem
przeprowadzenia rundy P0 z pięcioma użytkownikami. Jej status: **NOT_RUN**.
Ten raport utrwala zakres i decyzje z czatu w repozytorium.

Przed zmianami pobrano origin i sprawdzono łańcuch otwartych gałęzi/PR:

| Gałąź / PR | Sprawdzony head | Wykorzystanie |
|---|---|---|
| main |4526592| wspólna historia, nie jest najnowszą implementacją |
| feat/v0.1.0-alpha /#1 |d89bec7| silnik, publiczny v1, komendy, historia, renderer |
| feat/cabinet-ai-benchmark /#2 |0e3997c| zachowany benchmark65 i dokumentacja AI |
| feat/cabinet-engine-p1 /#3 |81e4cea| jeden resolver/generator Cabinet, profile, stabilne ID |
| feat/ai-testing-lab /#4 |4c8c760| zachowane narzędzia i archiwa testowe |
| feat/hardware-engine-gtv /#5 |a5aabb2| zachowane generatory rodzin okuć |
| feat/gtv-machining-library /#6 |0640238| zachowana technologia i rysunki |
| docs/master-plan-cabinet /#7 |c464964| zależności techniczne i rejestr ograniczeń |
| feat/cabinet-functional-core /#8 |93ec27b| wspólny projekt v2 i wyposażenie |
| feat/cabinet-shelves-joints /#9 |2387561| najnowsza implementacja, baza tej gałęzi |
| docs/ux-first-commercial-strategy /#10 |1525819| strategia UX, wyłącznie dokumentacja |

Nie resetowano ani nie scalano cudzych gałęzi. PR#10 bazuje na starszym main;
zastąpienie nim kodu utraciłoby nowszą implementację. Dlatego nowy PR jest
nakładką na #9, a kierunek UX został dopisany do aktualnych, pełnych instrukcji.
Strategię przeczytano przez `git show`. Windows zablokował jej lokalne odtworzenie
jako potencjalnie niepożądany plik; nie wyłączano zabezpieczeń. Oryginał pozostaje
w Git na wskazanej gałęzi, zamiast tworzenia rozbieżnej kopii specyfikacji.

## Co rzeczywiście działa

- Start z korpusem800×1800×550 mm, płyta18 mm, plecy3 mm, bez półek/frontów.
  Istniejący poprawny zapis lokalny ma pierwszeństwo. Osobny przykład:
  [studio-carcass.v1.json](../examples/studio-carcass.v1.json).
- Front ortogonalny SVG z rzeczywistych płyt silnika. Kliknięcie korpusu lub
  jego pozycji na liście zaznacza ten sam obiekt; kliknięcie tła usuwa zaznaczenie.
- Dodanie korpusu jednym kliknięciem; nowy element trafia200 mm na prawo od
  obecnych. To prosta obsługa dodawania/zaznaczania, bez szablonów i wyrównywania.
- Przesuwanie środka, osiem uchwytów krawędzi/narożników, dynamiczne wymiary
  zewnętrzne, kotwica przeciwległej krawędzi. Rzeczywista geometria i formatki
  są przeliczane; nie jest skalowany obraz mebla.
- Kliknięcie wymiaru otwiera pole w mm. Enter/opuszczenie pola zatwierdza,
  Escape anuluje. Obsługiwany przecinek dziesiętny. Pola i klikane wymiary
  stanowią alternatywę dla przeciągania.
- Panel: szerokość, wysokość, głębokość, grubość, materiał. Materiał dotyczy
  korpusu; plecy/fronty zachowują własne dane. Położenie od lewej/dołu jest zwinięte.
- Snap5 mm; krawędzie i środki sąsiednich nieobróconych korpusów oraz poziom0
  mają próg6 CSS px niezależny od powiększenia. Linie pomocnicze pokazują
  przyciągnięcie do obiektu. Alt/przełącznik wyłącza snap. W P1 przesuwanie
  dopasowuje lewą i dolną krawędź; resize dopasowuje przeciąganą krawędź.
- Zoom wokół kursora, przyciski ±, przesuwanie Spacja+lewy/środkowy/prawy
  przycisk lub narzędzie dłoni; dopasowanie całego projektu. Widok nie jest
  częścią historii ani JSON. Początkowe dopasowanie nie może zmienić skali
  rozpoczętego gestu; zmiana rozmiaru obszaru anuluje podgląd.
- Live 3D z istniejącego ViewportController/OrbitControls: obrót, powiększenie,
  wspólny wybór, powiększenie karty i reset kamery. Aktualizacja także podczas
  przeciągania, przed zatwierdzeniem projektu.
- Undo/redo, strzałki1 mm/Shift10 mm, Delete/Backspace. Skróty dokumentu nie
  przechwytują wpisywania tekstu. Ctrl/Cmd+S pobiera projekt poza polem tekstowym.
- Lokalny automatyczny zapis po350 ms, flush zatwierdzonego projektu przy
  `pagehide`, pobranie JSON, odczyt pliku do2 MiB i potwierdzany nowy projekt.
  Niepoprawny plik pozostawia dokument bez zmian. Import/nowy projekt można cofnąć.
- Telefon: zakładki2D/3D, lista i pola wymiarów, brak poziomego przewijania
  w sprawdzonym390×844. Pełne projektowanie dotykowe nie jest kwalifikowane.

## Ponowne użycie i bezpieczeństwo zmian

| Istniejący element | Zmiana / ponowne użycie |
|---|---|
| ProjectApi, walidacja, batch, undo/redo | wspólne `prepare`, nowy niemutujący `preview`, opcjonalna kontrola rewizji przy `execute` |
| generateParts / transformPoint | jedyne źródło geometrii SVG i Three; stabilne ID płyt pozostają |
| makeObject, materiały | osobna fabryka startu UI, bez zmiany domyślnych wartości v1 |
| createModel / ViewportController | reuse siatek przy stałej topologii, bez przebudowy modelu na każdy ruch |
| LocalStorage, serializeProject, parseSupportedProject | ten sam dokument i klucz, zgodność odczytu v1/v2 |
| dawny App i moduły technologiczne/AI | zachowane, leniwe wejście `?legacy=1`; flagi laboratoriów zachowują działanie |
| Vitest / Playwright / CI | nowe testy głównej ścieżki, wcześniejsze testy na jawnym adresie klasycznym |

Przeciąganie buduje dotychczasowe `update_params` i `set_transform`, atomowo jako
`batch` przy resize. Własny stan gestu zawiera początkowy obiekt, skalę i rewizję.
Ruchy są ograniczane przez requestAnimationFrame; podgląd przechodzi ten sam
walidator co commit. Nie ma podglądowych wpisów historii, zapisu do LocalStorage
ani mutacji publicznego snapshotu. Pointer-up zatwierdza raz; Escape,
pointercancel, utrata przechwycenia lub focusu okna wycofują projekt podglądu.
Niepoprawny ostatni rozmiar nie zatwierdza poprzedniego, poprawnego podglądu.
Starszy gest nie nadpisuje nowszej komendy API. Brak zmiany nie dodaje historii.

Publiczny JSON v1/v2 nie został rozszerzony o SVG, kamerę, zaznaczenie ani dane
gestu. Nie dodano zależności, backendu, AI, nowych produktów ani generatora Cabinet.
Kontrakt przyszłego sterowania pozostaje wspólnym command/query, bez
wprowadzania teraz nowych, nieuzgodnionych intencji AI.

## Kontrole i materiał odbiorowy

Wykonano lokalnie:

| Kontrola | Wynik |
|---|---|
| ESLint, TypeScript strict | PASS |
| Vitest | **363/363 PASS** — wcześniejsze348 i15 nowych przypadków API, matematyki interakcji i adaptera3D |
| Schema i Vite build | PASS; bez nowych zależności |
| Playwright, pełny przebieg | **44/44 PASS, 7,5 min** — wcześniejsze32 i12 nowych |
| Benchmark65, referencje |55 PASS,10 oczekiwanych unsupported,0 błędów AI/silnika/schematu; nie pomiar modelu AI |
| Schematy v1/v2, generowane prompty, archiwa i golden v1 | pusty diff |

Pierwsze przebiegi ujawniły zasłonięte dolne uchwyty i wyścig początkowej skali;
oba błędy poprawiono. Testy API starego UI czekają teraz na zakończenie lazy
mount przed importem, bez osłabienia ich sprawdzeń. Przerwany przebieg na
wcześniejszym buildzie nie jest liczony jako PASS. Po pełnej regresji drobna
zmiana etykiety listy na wymiar podglądu wymagała ponowienia testów Studio;
końcowy wynik to **12/12 PASS, 2,2 min** na buildzie commitu `752ec3b`.

Sprzęt lokalny: Windows10.0.19045, i5-6300U2,40GHz,4 wątki,23,4GiB RAM,
Node24.23.0; HeadlessChrome159.0.8154.6, SwiftShader, DPR1. Desktop1440×1000,
telefon390×844. Pomiar15 rzeczywistych ruchów myszy w jednym prostym korpusie:
mediana18,5 ms, p95 **227,8 ms** od zdarzenia do zmiany bryły Three (próbkowanie
rAF). To nie jest pomiar fizycznego paint, INP ani stabilnych60 FPS. **Cel100 ms
nie został potwierdzony dla p95.** Mała próba i programowy renderer wymagają
powtórzenia na GPU i słabszym sprzęcie. Zachowany test1000 płyt:7,58 FPS,
mediana klatki133,4 ms/p95150,1 ms; nie dowodzi celu30 FPS na GPU.
Powtórzenie15 ruchów po ostatniej zmianie UI:19,3/195,8 ms mediana/p95.
W obu przebiegach p95 przekracza cel100 ms; nie wybieramy tylko lepszego wyniku.

Dodatkowy izolowany test bez `--use-angle=swiftshader` i
`--enable-unsafe-swiftshader`: **1/1 PASS**,15 próbek,14,0/18,7 ms mediana/p95.
Debug renderer nadal zwrócił ten sam SwiftShader, więc to **nie pomiar GPU**.
Pojedyncza krótsza próba nie unieważnia wyższych p95 z pełnych przebiegów.
Odtworzenie tej diagnostyki: utwórz ignorowany `.tools/playwright.native.config.ts`
z poniższą zawartością i uruchom wskazany test przy działającym preview4173:

```ts
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "../tests/browser",
  outputDir: "../test-results/studio-native",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:4173",
    viewport: { width: 1440, height: 1000 },
    headless: true,
  },
});
```

```sh
npx playwright test --config .tools/playwright.native.config.ts studio.spec.ts -g "measures real mouse feedback"
```

Początkowy graf JS: **118,56 KiB gzip**; wraz z leniwym Viewport i jego statycznymi
zależnościami, ładowanym automatycznie dla live3D: **259,77 KiB gzip**. Limit500 KiB
spełniony również dla tego pełniejszego grafu. Dawny pomiar258,79 KiB dotyczył
innego podziału chunków; nie przedstawiamy118,56 jako dwukrotnie mniejszego
całego startu z3D. Renderery i eksportery nadal są osobnymi modułami. Dodatkowy
pomiar silnika1000 płyt uruchomiony równolegle z E2E wykazał znaczną konkurencję
CPU (p95 ponad500 ms); nie porównujemy go z dawnym izolowanym pomiarem.
Powtórzenie sekwencyjne po zakończeniu pełnej regresji: `generateParts`
9,085/20,208 ms, cutlist8,959/13,597 ms (mediana/p95,100 prób,1000 płyt).

Plan automatyczny: lint, typecheck, wszystkie testy jednostkowe, schema/build,
benchmark65, wszystkie testy przeglądarkowe, budżet JS i pomiar live feedback.
Testy SVG porównują rzeczywiste parametry/historię, a synchronizacja3D jest
sprawdzana przez Box3 aktualnych obiektów Three, nie przez kopię wymiaru w UI.
Zrzuty pochodzą z działającej aplikacji; nie są renderami koncepcyjnymi.

Materiały odbiorowe są w `docs/screenshots/studio-p1/`: desktop, przeciąganie
na żywo oraz telefon w widokach2D i3D. W czasie podglądu900 mm dokument API
pozostaje800 mm do pointer-up; rysunek, etykiety, panel i3D pokazują już900 mm.
Jest to celowa granica preview/commit, sprawdzana testem historii i LocalStorage.

[Desktop](screenshots/studio-p1/desktop.png) ·
[Resize live](screenshots/studio-p1/live-resize.png) ·
[Telefon2D](screenshots/studio-p1/mobile-2d.png) ·
[Telefon3D](screenshots/studio-p1/mobile-3d.png).

Commity implementacji: `1cec319` (API/adaptery/testy), `752ec3b` (Studio/przepływy).
Dokumentacja i zrzuty są w kolejnym commicie tej samej gałęzi. Wynik GitHub
Actions jest niezależny od kontroli lokalnych; odnośnik PR/rejestr zawierają
aktualny stan zdalnej weryfikacji.

[GitHub Actions rewizji ae6078f](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/47686001021)
zakończyło się **SUCCESS**, obejmując pełny workflow: kontrakty, testy, benchmarki,
build, budżety i E2E. Zdalny status kolejnych commitów dokumentacyjnych jest w
Checks PR#11; nie utożsamiamy wyniku wcześniejszej rewizji z bieżącą bez kontroli.

## Ograniczenia i punkt wznowienia

- Wymagana akceptacja tego etapu przed P2. Badanie5 osób, pełny audyt WCAG,
  Firefox/Safari, fizyczny tablet/telefon i pomiar na GPU: **NOT_RUN**.
- Nie kwalifikowano gotowości produkcyjnej ani wierceń. Dawne E0/E1 pozostają
  PARTIAL z listą braków w poprzednich raportach; ten etap ich nie zamyka.
- Nie ma nowych półek, podziałów przestrzeni, frontów, okuć ani integracji AI.
  Ich wcześniejsze dane i kod są zachowane w edytorze klasycznym.
- Starszy projekt z wyposażeniem jest wyświetlany i zapisywany bez usuwania
  parametrów; edycja zaawansowana pozostaje klasyczna. Rzut frontu pokazuje
  płyty, nie techniczny rysunek ukrytych linii ani okucia. Nie jest dokumentacją CNC.
- Obrócone korpusy/panel.rect są zachowane; uchwyty z kotwicą są tylko dla
  nieobróconych Cabinet. Wymiary korpusu można nadal wpisać w panelu. Ręczne
  nakładanie korpusów nie jest blokowane kontrolą kolizji w Studio.
- Brak drag/drop z biblioteki: dodawanie kliknięciem i przesuwanie na płótnie
  spełniają bieżący zakres. Brak wielokrotnego zaznaczenia, powielania i magnetyzmu
  wszystkich przeciwległych krawędzi przesuwanego obiektu.
- Wysoki korpus może wyjść poza widok po znacznej zmianie; „Dopasuj” przywraca
  cały projekt. Kamera3D nie skacze podczas resize; osobny reset dopasowuje ją.
- Zapis jest lokalny dla przeglądarki/origin; usunięcie jej danych usuwa zapis.
  Historia jest sesyjna, do100 stanów. Kopię przenośną daje plik JSON.
  Nie ma synchronizacji wielu kart ani blokady równoczesnej edycji LocalStorage.
- Materiały są istniejącymi danymi i jednolitymi kolorami. Nie dodano tekstur,
  wizualizacji fotorealistycznej ani nowych dekorów katalogowych.
- Pomiary headless/SwiftShader nie dowodzą60 FPS, p75 INP ani wyników na sprzęcie
  docelowym. Nie ma deklaracji gotowości komercyjnej na podstawie samych E2E.

Następny krok: odbiór działającego P1 i test z początkującymi osobami; poprawki
obecnego etapu według obserwacji. Dopiero po zgodzie osobne zlecenie P2.
Nie scalać ani nie wdrażać automatycznie.
