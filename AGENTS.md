# Instrukcje dla Codexa

## Obowiązkowy start każdej sesji — organizacja repozytorium

Zanim zaczniesz jakiekolwiek zmiany, przeczytaj [docs/REPOSITORY_WORKFLOW.md](docs/REPOSITORY_WORKFLOW.md). To stałe zasady Git, CI, odbioru, bezpieczeństwa i publikacji, niezależne od etapu produktu. Sprawdź aktualną gałąź, SHA, otwarte PR i niezapisane zmiany. Kontynuuj istniejący PR tego samego tematu; nie twórz kolejnego stosu gałęzi. Nie scalaj, nie wdrażaj, nie kasuj refs ani nie zmieniaj ustawień bez wyraźnej zgody właściciela.

**Przejściowo: naprawa struktury.** Przeczytaj [docs/REPOSITORY_RECOVERY_PLAN.md](docs/REPOSITORY_RECOVERY_PLAN.md). Main jeszcze nie zawiera całego najnowszego kodu. Nie rozpoczynaj nowych funkcji na starej bazie; najpierw kontrolowana integracja i odbiór. Po zakończeniu R4 usuń wyłącznie tę przejściową notę, zachowując stałe zasady. Aktualny rejestr realizacji czytaj, jeśli istnieje w danej rewizji. Poniższe instrukcje techniczne pozostają w mocy, z uwzględnieniem rzeczywistego aktualnego zakresu i wersji.


## FRONT COMPLETE (2026-12-08)

Aktualne zlecenie rozszerza zakres frontów zgodnie z docs/FRONT_COMPLETE_PLAN.md
i docs/FRONT_COMPLETE_IMPLEMENTATION.md. FrontVersion3 jest jawnym rozszerzeniem
layout3; starsze fronty i v1/v2 zachowują semantykę. Jeden Cabinet i wspólne
motionFrame/poseAssembly. HF-type ma dwie rzeczywiste formatki i ruchomą oś
środkową, nie dwa fronty wokół stałej osi. Nie nazywaj koncepcji kinematyką OEM.
Pracuj P0 potem P1; bez szuflad, auto merge/deploy. Realne próby ChatGPT i laika
raportuj oddzielnie od fixture/Playwright. Nie zgaduj mas, osi i mocowań.


## Podparcie obrysu frontu (2026-12-08)

Zgłoszenie użytkownika: półki/przegrody otaczające front mają dochodzić do czoła
korpusu, zamiast dziedziczyć globalne cofnięcie wnętrza. Czytaj aktualną sekcję
głębokości w docs/STUDIO_CUSTOM_FRONTS.md. Efektywna głębokość jest per moduł
w resolveCabinetLayout; nie poprawiaj samego mesha. Płyty za frontem wpuszczanym
pozostają cofnięte, aby nie przecinały frontu. Zachowuj ID, jeden generator,
format v1/v2 i layout1/2 oraz rzeczywiste wymiary formatek/mocowań/rysunków.


## Hardware Authoring P0 (2026-12-07)

Aktualne zlecenie rozszerza zakaz okuć dla tego zakresu. Czytaj wszystkie dokumenty
w docs/hardware/authoring oraz IMPLEMENTATION_REPORT.md. Trzy szablony danych,
jeden istniejący silnik. Opakowanie hardwareProjectVersion1 jest jawne; bazowe
projekty v1/v2/v3 i katalogi pozostają zamrożone. Nie usuwaj zależności przy
ponownej walidacji/historii/filtrze widoku. Instrukcję dla GPT i schema generuje
npm run schema. Unknown nie staje się wymiarem proxy w technologii. Konceptualne
łączniki nie są sztywną kinematyką OEM. Prowadnica pozostaje Lab bez nowego Drawer.
Nie dodawaj kolejnych rodzin/modułów przed odbiorem użytkownika i niezależnym
testem zwykłego ChatGPT; NOT_RUN nie jest PASS.


## Aktualne zlecenie PRODUCT UI 1.0 (2026-12-07)
Najpierw przeczytaj [docs/PRODUCT_UI_1_0.md](docs/PRODUCT_UI_1_0.md) i obejrzyj [wzorzec SVG](docs/design/product-ui-reference.svg). To zatwierdzony przez użytkownika kierunek UI, nadrzędny wobec wcześniejszych propozycji drzewa, pływającego menu i układu inspektora. Wykorzystaj aktualny kod PR #14 lub jego nowszą kontynuację. Jeden lewy panel kontekstowy z graficznymi kafelkami, duży edytor 2D, zwijany live 3D po prawej. Tylko istniejące akcje; nie rozwijaj nowych modułów, okuć ani AI. Wspólny rejestr prezentacji i akcji, pełne i18n PL/EN głównego Studio, język niezależny od danych projektu. Zachowaj wszystkie wcześniejsze funkcje i kontrakty; niżej są historyczne etapy i obowiązujące ograniczenia techniczne. Wykonaj kryteria odbioru z dokumentu; osobny PR, bez automatycznego scalenia.


## Rozszerzenie frontów (2026-12-06)
Użytkownik zlecił wspólny front na kilka pól, własne rozmiary/przeciąganie, wpust i klapy góra/dół. Czytaj docs/STUDIO_CUSTOM_FRONTS.md. Jawne frontVersion2 w projekcie3/layout3; stare fronty oraz v1/v2 zachowują znaczenie. Nie przypisuj zawiasów nakładanych do wpustu lub klap; brak zweryfikowanego zestawu pozostaje wymaganiem. Ruch koncepcyjny nie jest rzeczywistą kinematyką. Nie rozszerza to zlecenia na szuflady lub AI.


## Zlecenie drzwi przestrzeni (2026-12-06)

Użytkownik zaakceptował następny krok: drzwi pojedyncze/podwójne przypisane do
przestrzeni, kierunek, materiał, istniejący dobór zawiasów/uchwytu i technologia.
Czytaj docs/STUDIO_DOORS.md. Ten zakres zastępuje wcześniejszy zakaz rozwijania
drzwi, zachowując zakaz szuflad/AI i brak deklaracji produkcyjnej. Jeden generator,
jawny layoutVersion3 w projekcie3; układy1/2 i kontrakty v1/v2 bez zmiany semantyki.


## Aktualny priorytet produktu (2026-12-06)

Użytkownik zaakceptował działanie wnętrza i zlecił jego automatyczne mocowania:
półki stałe/przegrody na konfirmaty i klasyczne kołki. Przed zmianami czytaj
[docs/INTERIOR_MOUNTING.md](docs/INTERIOR_MOUNTING.md). Nowe layoutVersion2
w projekcie3 używa fixed-joints@1 i katalogu2.1.0. Stare layoutVersion1 nie
migrują przy odczycie. Szablon montażu jest wspólnym źródłem operacji i podglądu,
a nie odcisk meshów. Nie uzupełniaj unknown nominalną średnicą lub długością.
Dane własnego procesu mają oddzielne źródło warsztatowe. Ten zakres zastępuje
wcześniejszy zakaz rozwijania mocowań tylko dla tych modułów; inne funkcje nadal
pozostają poza bieżącym zleceniem. Nie deklaruj kwalifikacji produkcyjnej.

Kontynuacja zaakceptowana przez użytkownika: kliknięcie korpusu otwiera jego
odizolowany widok, a moduły pierwszego przekroju to **półki i przegrody**.
Aktualny zakres i kontrakt opisuje [docs/STUDIO_INTERIOR.md](docs/STUDIO_INTERIOR.md).
Używaj jawnego projektu v3/layoutVersion1; schematy v1/v2 i stare prompty pozostają
zamrożone. Przestrzenie są rozwiązywane w domain/layout, a płyty powstają w jednym
generateResolvedCabinet. Filtr widoku nie jest dokumentem do zapisu/komend.
Nie rozwijaj teraz drzwi, szuflad, okuć ani integracji AI. Nie ogłaszaj pełnego
P2, technologii mocowań ani gotowości produkcyjnej jako ukończonych.
Poniższy opis P1 i jego bramki pozostaje zapisem historycznego zakresu.

**2D-first, 3D-live, AI-ready.** Strategia UX/UI jest w
[PR #10, docs/PRODUCT_UX_STRATEGY.md](https://github.com/Mateusz-Nalezinski/GPTMEBLE/blob/1525819/docs/PRODUCT_UX_STRATEGY.md).
Przed zmianami interfejsu przeczytaj [docs/STUDIO_P1.md](docs/STUDIO_P1.md).
Aktualny zakres to wyłącznie prosty konfigurator korpusu: front 2D, manipulacja,
wymiary, materiał, live 3D, historia i zapis. Nie przechodź do P2 bez akceptacji
użytkownika. Dawny MASTER_PLAN nadal opisuje zależności techniczne i braki,
ale jego kolejność nie zastępuje nowej strategii produktu. Zachowuj istniejące
moduły oraz edytor klasyczny `?legacy=1`; nie rozwijaj teraz wyposażenia ani AI.
Nie zmieniaj domyślnych parametrów kontraktu v1 dla nowego startowego projektu UI.
SVG i Three mają korzystać z części wspólnego silnika; preview nie mutuje historii,
zatwierdzenie gestu jest jedną komendą z kontrolą rewizji. Kamera i zaznaczenie
nie należą do dokumentu. Testy starego UI uruchamiaj na jego jawnym adresie;
nowy główny przepływ ma własne testy pod `/`.

Przeczytaj README.md, docs/ARCHITECTURE.md, docs/API.md, docs/ALPHA.md oraz examples/cabinet.json przed zmianami. Dokumenty stanowią specyfikację; wersja v0.1.0-alpha ma już działającą implementację. Instrukcja użytkownika dotycząca ChatGPT jest w docs/CHATGPT.md, a pełny prompt w docs/CHATGPT_PROMPT.txt.
Priorytety: prostota obsługi, API-first, deterministyczne parametryczne modele, mała liczba zależności, szybkość, lokalne działanie. UI i renderer są adapterami, nie źródłem prawdy. Jedno źródło geometrii i BOM: czysty silnik TypeScript. Każda operacja UI przechodzi przez tę samą warstwę komend co import AI. Nie wykonuj kodu pochodzącego z importu (eval, dynamiczne skrypty). Nie dodawaj backendu, płatnej integracji AI, kont, telemetrii, ciężkiego CAD/WASM bez uzasadnienia i zgody.
Aktualny kierunek: dopracowujemy jeden uniwersalny generator szafki; warianty szafek są profilami/presetami tego samego generatora. Nie rozwijaj stołów, krzeseł, łóżek ani innych kategorii. panel.rect utrzymujemy dla zgodności alfa. Przyszłe moduły, dziedziczenie i migrację opisuje docs/UNIVERSAL_CABINET.md; nie przedstawiaj planowanych modułów jako wdrożonych. Kontrakt v1 pozostaje obsługiwany, nowy kontrakt i migracje muszą być jawne.
P1 jest wdrożony wewnętrznie: przeczytaj docs/CABINET_P1.md przed zmianą resolvera, profili, kluczy i modułów. W publicznym JSON v1 nie zapisuj wejścia P1. Nie twórz drugiego generatora dla profilu ani adaptera. Zamrożony tests/fixtures/cabinet-v1.golden.json pochodzi sprzed P1; nie regeneruj go nowym silnikiem w celu ukrycia regresji. Zachowaj pierwotne 50 przypadków i 15 dodatkowych poleceń user-*; benchmark wizualny ma osobny plan benchmarks/VISUAL_PLAN.md.
Jednostki mm, osie X szerokość, Y wysokość, Z głębokość; front +Z, lokalny początek lewy dolny tylny narożnik. Konwersja do metrów na granicy eksportu/renderera. Stabilne ID, jawne wersje schematu, walidacja, transakcje, undo/redo. Materiał, usłojenie i okleiny są danymi produkcyjnymi, nie tylko grafiką. Nie zgaduj wymiarów ze zdjęć bez skali: oznacz założenia.
Kod po angielsku, UI i komunikaty po polsku, architektura gotowa na i18n. TypeScript strict, npm lockfile, testy jednostkowe silnika i kontraktów, test przeglądarkowy głównego przepływu. Uruchom lint, typecheck, test, build i e2e; raportuj rzeczywiste wyniki i ograniczenia, nie deklaruj nieistniejących funkcji. Aktualizuj dokumentację kontraktu wraz z kodem. Nie nadpisuj pracy użytkownika. Preferuj małe commity i PR; nie publikuj ani nie zmieniaj widoczności repo bez zgody.

## Obowiązkowy zapis pracy w Git

AI Testing Lab: przed zmianami przeczytaj docs/AI_TESTING.md, docs/TESTING_ARCHITECTURE.md i docs/BROWSER_SETUP.md. Nowe 70 scenariuszy jest w src/benchmarks/testing/catalog.ts, artefakty generuje npm run schema; starszy benchmark 65 przypadków zachowujemy. Nie przekazuj orakli ani archiwów modelowi — publicPrompt ma jawną allowlistę. Reference/synthetic i replay nigdy nie są pomiarami AI. Nie zmieniaj historycznych hashy/odpowiedzi przy imporcie. Zdjęcie H03 bez rzeczywistego pliku oznacza SKIPPED. Płatny adapter Node uruchamiaj wyłącznie po świadomym zleceniu użytkownika i konfiguracji ceny/limitu/--allow-paid; lokalne testy/CI używają atrap i referencji. Nie czytaj danych uwierzytelniających ani plików prywatnego profilu Chrome.

- Kod, dokumentacja, schematy, instrukcje dla AI, przykłady i inne materiały potrzebne do odtworzenia projektu muszą być zapisane w repozytorium. Istotna specyfikacja lub instrukcja przekazana w czacie ma również otrzymać odpowiedni plik lub aktualizację dokumentacji.
- Przy każdej zmianie zachowania aktualizuj powiązaną dokumentację, przykłady i raport rzeczywiście wykonanych kontroli. Pełny prompt GPT jest generowany z bieżącego kontraktu przez `npm run schema`; nie edytuj go ręcznie. Jego zgodność sprawdza CI.
- Dokumentacja AI w docs/AI_CONTRACT.md oraz tekst zgodności docs/CHATGPT_PROMPT.txt pochodzą z tych samych definicji co przycisk kopiowania i pobierania w aplikacji. Polecenia i niezależne oczekiwania benchmarku są w benchmarks/cases.source.ts; npm run schema generuje katalog i referencje. Po zmianie kontraktu lub instrukcji ponów benchmark, zachowaj fingerprinty archiwalnych odpowiedzi i odróżniaj replay od nowego pomiaru modelu. Reference/synthetic nie są wynikami rzeczywistego AI.
- Po zakończeniu zadania sprawdź diff, wykonaj właściwe kontrole, zrób commit i push na aktualną gałąź roboczą oraz zaktualizuj istniejący PR. Na zakończenie zweryfikuj synchronizację gałęzi z GitHubem i podaj commit lub PR. Gdy push jest niemożliwy, zgłoś konkretną blokadę zamiast deklarować zapis w GitHubie.
- Git przechowuje źródła i materiały projektu. Sekrety i dane klientów nie trafiają do repo. Odtwarzalne katalogi `node_modules/`, `dist/`, `.tools/`, cache, lokalne logi i wyniki testów pozostają ignorowane; istotne wyniki są podsumowane w dokumentacji, a artefakty testowe przechowuje CI.
- Korzystaj z gałęzi i PR; scalanie oraz wdrażanie wykonuj zgodnie z zakresem zlecenia.


## Hardware Engine

Kontynuacja E1: przed zmianami przeczytaj docs/CABINET_E1_CONSTRUCTION.md.
basic-door@1 i katalog2.0.0 pozostają przypięte; cabinet-core@1 używa2.1.0.
MR-TDL@2 ma nominalny styk derived, a nie zmierzone pasowanie. Nie zmieniaj
NF/K FCHC090 w oparciu o podobny FCHC09. Nowe UI poprzedza komendę podglądem
api.previewEquipment; stary podgląd nie może nadpisać nowszej rewizji.
occupiedRows liczy tylko rzeczywiście obsadzone podpórki, nie każdy otwór.
Drawer jest wewnętrznym przygotowaniem E2, bez zapisu projektu/UI/wierceń/ruchu;
nie ogłaszaj go jako gotowej szuflady i nie dodawaj go do JSON bez jawnego kontraktu.

Rozbudowa biblioteki: przeczytaj docs/hardware/TECHNOLOGY_V2.md i EXPANSION_REPORT.md. Katalog/produkt i plan/operacje v2 są jawnym sidecar; v1 pozostaje obsługiwany. Nie przenoś starych konwencji N do UVN v2 bez migrateOperationV1. Definicje w src/hardware/catalogue generują public/hardware/gtv.v2.json, index.v2.json, ai/*.md, CATALOGUE_COMPLETENESS.md oraz przykłady/SVG. Katalog walidujemy przy loadCatalogue, wpisy są zamrożone. Ruchome części otrzymują motionId istniejącego frontu. Unknown i konflikty nie mogą awansować do productionReady. Testy: test:hardware, tests/browser/technology.spec.ts, measure:hardware; zachowaj stare złote testy i archiwa AI.

Przed zmianami okuć przeczytaj docs/hardware/HARDWARE_ENGINE.md, GTV_CATALOG_ANALYSIS.md i ADDING_PRODUCTS.md. Zachowuj jeden cabinet, publiczny JSON v1 i stare złote testy. Hardware to jawny osobny kontrakt v1, obecnie wewnętrzny; nie ogłaszaj planned jako implemented ani nie zapisuj go po cichu w projekcie. Każdy istotny parametr ma dowód/status lub unknown. Nie zgaduj pilotów, śrub, obciążeń ani rzeczywistej kinematyki. Profile SKU są wersjonowane, generator wspólny dla rodziny. Nie publikuj oryginałów PDF/STEP/OBJ bez potwierdzonej zgody redystrybucji. Obecny GTV PDF jest lokalnie ignorowany, ale jego hash/audyt i własny kod są w Git. Artefakty public/hardware, examples/hardware i docs/hardware/MISSING_DATA.md generuje npm run schema; pełna regresja obejmuje test:hardware i browser/hardware.spec.ts.

## Nadrzędny plan rozwoju

Przed kolejnymi zmianami przeczytaj [docs/MASTER_PLAN.md](docs/MASTER_PLAN.md) i [docs/IMPLEMENTATION_STATUS.md](docs/IMPLEMENTATION_STATUS.md). Priorytet: jakość obecnych okuć i podstawowych inteligentnych podobiektów oraz prostota dla użytkownika i zwykłego ChatGPT. Realizuj pionowe przekroje w głównym edytorze; aktualizuj rejestr stanu po każdym etapie. Nie rozbudowuj liczby SKU kosztem poprawności i integracji.
# Przekrój E1 (2026-12-05)

Przed zmianami integracji wyposażenia przeczytaj docs/CABINET_E1.md i bieżący
docs/IMPLEMENTATION_STATUS.md. Projekt v2 jest jawnym rozszerzeniem; nie zmieniaj
v1 walidatorów/benchmarków ani historycznych fingerprintów. `validateProject` i
`parseProject` są nadal strict v1; główny edytor/import/localStorage używają
wariantów Supported. Instrukcję docs/AI_CONTRACT_V2.md i schematy v2 generuje
`npm run schema`. Zachowaj politykę basic-door@1 i przypiętą wersję katalogu;
zmiana tych definicji wymaga nowej wersji. Reguła poglądowa nie kwalifikuje nośności
ani mocowań. Nie deklaruj E1 DONE przed zamknięciem opisanych braków18/3,
podparcia półek i połączeń korpusu. Właściwe wznowienie jest w rejestrze realizacji.


## Implementacja PRODUCT UI 1.0

Przed kolejnymi zmianami Studio przeczytaj docs/PRODUCT_UI_IMPLEMENTATION.md.
Rejestr prezentacji i kontekstowe kafelki zastępują drzewo/prawy inspektor.
Enter zatwierdza szkic pola; blur i Escape anulują. Zmiana zaznaczenia resetuje
podkategorię również przy powrocie do wcześniejszego elementu. Zapis i JSON
pozostają niezależne od panelu, języka i kamer. PL/EN są w ui/i18n; nie dodawaj
hardcoded tekstów nowych komponentów ani nie tłumacz danych użytkownika.
Zachowuj raw diagnostyki i produkcyjne DTO. Nowe testy: product-ui.test.ts oraz
browser/product-ui.spec.ts. Human usability i pełny WCAG nie są wykonane przez
same testy automatyczne; nie oznaczaj ich jako PASS bez rzeczywistej weryfikacji.
