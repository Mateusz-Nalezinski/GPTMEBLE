# Technologia montażu — jawny kontrakt v2

Rozwinięcie zlecenia: [GTV_EXPANSION_REQUEST.md](GTV_EXPANSION_REQUEST.md). Baza nowej gałęzi to Hardware Engine z PR#5, po naprawie kodowania UTF-8. Publiczny projekt v1 pozostaje bez zmian. Istniejące schematy biblioteki/operacji/planów hardware v1 nadal obowiązują w ich dotychczasowym API.

Nowe operacje mają `schemaVersion:2`. Jawny adapter `migrateOperationV1` zachowuje ID i fizyczne punkty wejścia, nieznane tolerancje i warunki pozostawia unknown. Nie jest to migracja publicznego projektu. Model rysunku ma odrębną `drawingVersion:1`. Zmiana konwencji powierzchni nie jest ukryta pod numerem starego kontraktu.

## Jednoznaczna formatka

U odpowiada szerokości formatek, V długości, N=U×V. Układ jest zawsze prawoskrętny. B oznacza N=0, A oznacza N=T. Krawędzie U0/U1/V0/V1 mają nazwy wynikające z fizycznych współrzędnych, niezależne od pozycji kamery.

| Płaszczyzna części | U | V | N | Początek w lokalnym meblu |
|---|---|---|---|---|
| XY | +X | +Y | +Z | narożnik części |
| YZ | +Z | +Y | −X | narożnik części +T w X |
| XZ | +X | +Z | −Y | narożnik części +T w Y |

Widok A oglądamy od +N ku −N: U w prawo, V do góry. Widok B oglądamy od −N ku +N: fizyczne U=0 jest po prawej. Renderer lustrzanie odwzorowuje jedynie pozycję na papierze (`screenU=W−U`), nigdy nie zmienia zapisanych współrzędnych wykonania. Dla widoków krawędzi analogicznie odwrócone poziomo są U0 i V1; UV dla krawędzi U jest parą V,N, dla krawędzi V parą U,N.

Punkt wejścia i kierunek wiercenia wynikają z fizycznej powierzchni i lokalnego UV. Walidator odrzuca sprzeczne zadeklarowane punkty/kierunki. Obrót i przesunięcie całego mebla wpływają na transformację do świata, ale nie na dane formatek. Usłojenie i okleiny zachowują lokalne znaczenie.

W v1 oś grubości YZ/XZ miała przeciwny znak, a nazwy front/back oznaczały +N/−N starego układu. Migrator przelicza także współrzędną N wierceń krawędziowych; nie zamienia po prostu nazwy powierzchni. Testy obejmują wszystkie18 kombinacji płaszczyzn i stron.

## Szablony i wykonanie

Szablon ma stabilny klucz, rolę płyty, powierzchnię, lokalne odsunięcie i fakty technologiczne. Silnik wiąże go z istniejącą płytą oraz intencją rozmieszczenia. Dopuszczone są tylko ograniczone działania arytmetyczne na liczbach, bez wyrażeń i kodu z JSON. Brak płyty lub odniesienia wymaga deklaratywnego wymagania, a nie fikcyjnej formatki.

Operacje obejmują13 typów: through, blind, edge, pilot, cup, cam, dowel, confirmat, counterbore, countersink, groove, pocket, cutout. Zawierają wejście narzędzia, kierunek, przelotowość, tolerancję, ograniczenia krawędzi/pozostałego materiału, źródła i powiązanie z mocowaniem. Unknown nie jest zerem ani warsztatową wartością domyślną. Reguła warsztatowa ma jawne odrębne pochodzenie; nie zastępuje potwierdzenia producenta.

Geometria procesu jest sprawdzana niezależnie od SVG/Three.js. `machiningReady` opisuje kompletną kontrolę procesu na danej płycie. Nie jest to zatwierdzenie mebla ani nośności; `productionReady` dla konkretnego montażu musi dodatkowo uwzględniać kompatybilność, mocowania i pozostałe wymagane dowody.

## Rysunek

`buildSheetDrawing` dostarcza wymiary, układy, materiał, okleiny, słoje, wszystkie operacje oraz sześć widoków. `renderSheetSvg` jest prostym adapterem podglądu: pokazuje obie powierzchnie, krawędzie, wymiary od punktu zerowego, numery i tabelę operacji. Nieznana średnica jest znacznikiem z pytajnikiem, nie wymyślonym okręgiem. Nieznane współrzędne trafiają do tabeli, bez fałszywego otworu w0,0. Wszystkie teksty są escapowane. Nie powstaje drugi edytor, ciężki CAD ani wykonawczy eksport CNC.

## Decyzje katalogowe

Selekcja wynika z typowości zastosowań i dostępności dokumentacji, nie ze statystyk sprzedaży. Numery650/750 są obecne na rysunku PRESTIGE, ale bez SKU w tabeli tego wydania — nie utworzymy produktów na podstawie samego wzorca nazwy. Katalog zawiera tylko dwa warianty nominalne konfirmatów, co nie uzasadnia wymyślenia pięciu. Trzpienie WK-DOW są elementami mimośrodu, a nie drewnianymi kołkami; kołki KOL-DREW mają osobną oficjalną kartę.

Karty MODERN SLIDE PRO podają 35 kg i regulację głębokości 0–5, a bieżąca strona SKU 30 kg i 0–2,5. Zachowujemy konflikt. Oględziny powiększonego przekroju potwierdziły, że SKW=LW−49 oznacza **wewnętrzną** szerokość szuflady. Zewnętrzna = SKW+2×grubość jej boku. Długość skrzynki = NL−10; minimalna głębokość korpusu = NL+10+frontSetback. Nie odejmujemy 49 od szerokości zewnętrznej. Zakres 16–19 mm dotyczy boku szuflady, nie płyty korpusu. Nie utożsamiamy średnicy otworu w metalowej płytce z pilotem w drewnie.

## API v2 i zgodność

Nowe punkty wejścia w src/hardware: loadCatalogue, resolveTechnology, createTechnologySession, buildSheetDrawing, renderSheetSvg. Katalog ma catalogueSchemaVersion:2, produkt schemaVersion:2, plan hardwareSchemaVersion:2. Stary katalog pięciu SKU, jego schematy oraz resolveHardware pozostają v1. migrateProductV1/toLegacyProduct zachowują stare fakty, a migratePlanV1 jawnie umieszcza intencje w legacyIntents. Nowe wejście nie jest dopuszczane przez publiczny projekt v1 ani window.gptmeble.

loadCatalogue waliduje i zamraża własną kopię danych, kompiluje modele/szablony i buduje indeks. get zwraca zamrożony wpis; search filtruje producenta, rodzinę, SKU, długość, rozstaw, montaż, grubość, kąt, funkcję i kompletność. Unknown nie przechodzi filtra wymagającego znanej wartości. Stary resolver otrzymuje przygotowaną, zamrożoną bibliotekę; mutable wejście nie trafia do cache. Modele starej rodziny są współdzielone pomiędzy kolejnymi przeliczeniami tej biblioteki.

Snapshot katalogu jest ograniczony do 500 definicji i 100 źródeł, zgodnie z zachowanym adapterem biblioteki v1. Większe zbiory wymagają jawnego podziału katalogu lub kolejnej zmiany wersji mechanizmu ładowania, zamiast niejawnego przekroczenia ograniczeń starego kontraktu.

Plan v2 zawiera cabinetId, legacyIntents, mounts oraz opcjonalne workshopOperations. Mounts: attach, row, joint, undermount. Szczegóły w generowanym plan.v2.schema.json i instrukcjach public/hardware/ai/. Komendy replace-plan i resize w createTechnologySession wspólnie obsługują UI i import AI. Walidacja jest transakcyjna; dostępne są undo/redo. Obliczenia szafki wykonuje wyłącznie istniejący pipeline resolveHardware → generateResolvedCabinet.

Attach stosuje fizyczną kotwicę anchor (ułamki rozmiaru powierzchni) i offset w mm. Szablon opisuje odsunięcia widziane **od zewnątrz powierzchni montażowej**. Dla B/U0/V1 odwracamy znak odsunięcia U szablonu przed obrotem; nie odwracamy zapisanych UV ani kotwicy. mountFrame stosuje dokładnie tę samą transformację. Otwory uchwytu wiercimy od strony śruby, a bryłę umieszczamy po przeciwnej stronie. Dodatkowy uchwyt/gałka na istniejącym ruchomym froncie dziedziczy jego motionId.

Joint obsługuje styk boku YZ i poziomej płyty XZ; osie stacji biegną wzdłuż Z. Środkowa oś w grubości łączonej płyty jest jawną polityką przykładu, nie potwierdzonym wymiarem produkcyjnym GTV. Brak pilota, tolerancji lub osadzenia nadal blokuje wykonanie. Dla mimośrodu nie wyprowadzamy osi w płycie z osi samego elementu: UV pozostają unknown, dopóki brak bazowania. Row jawnie oddziela siatkę użytkownika od parametrów podpórki. Nie wprowadzamy nieudokumentowanego domyślnego systemu 32/37 mm jako wymagania producenta.

Mechanizm push wpuszczany jest obecnie obsługiwany na przedniej krawędzi U1 pionowego boku. Sprawdzamy przestrzeń docisku względem rzeczywistego frontu; brak skoku i pozycji spoczynkowej pozostaje unknown, bez pozornej animacji. W innych orientacjach resolver zgłasza nieobsługiwany montaż.

## Kompletność i rysunek

Katalog nie zawiera ręcznej flagi productionReady. Readiness jest liczony z faktycznych szablonów, modeli i dowodów; raport każdej pozycji: CATALOGUE_COMPLETENESS.md. Placement w indeksie jest konserwatywnym skrótem gotowości wzoru, nie deklaracją ukończonego montażu. Gotowość konkretnego zastosowania uwzględnia rzeczywiste operacje, mocowania, mechanikę, wymagania i kolizje; kontakt intended o ograniczonej przestrzeni nie jest kolizją blokującą. Obecne produkty nie mają pełnego kompletu danych wykonawczych.

Drawing DTO zawiera również encje wymiarów coordinate/pitch, legendę okuć/mocowań oraz transformację do świata. Przekroje, PDF, DXF i CNC to przyszłe adaptery, nie wdrożone eksporty. Demonstracyjny SVG pokazuje sześć powierzchni, wymiary, rozstawy, oznaczenia, tabelę i legendę. Limit podglądu to 500 operacji, silnika 5000; UI przy większej liczbie pokazuje komunikat i nadal umożliwia eksport pełnego JSON.

## Uruchomienie

npm ci, npm run dev; otwórz /?hardwareLab=1 i przycisk „Technologia i katalog (v2)”. Domyślnie panel wykorzystuje bieżącą szafkę i plan v1; lista 15 przykładów to jawne scenariusze testowe. Wybierz formatkę, pobierz SVG/dane rysunku, zmień szerokość lub wklej plan AI. Katalog i panel są ładowane na żądanie. Nie zapisujemy automatycznie nowego sidecar w starym projekcie; pobierz technologię osobno.

Z głównego projektu prowadzi link „Okucia i technologia”. W panelu można wybrać rzeczywistą szafkę projektu i wczytać jej parametry, materiały, położenie oraz istniejące ID przez resolveCabinetV1. createTechnologySessionFromResolved zachowuje identityMode legacy-v1 podczas kolejnych przeliczeń. Jest to kopia robocza do osobnego planu; zmiana szerokości w technologii nie zapisuje po cichu zmiany w źródłowym projekcie. Eksport technologii zawiera również cabinet i identityMode do odtworzenia wejścia przez createTechnologySession(cabinet, plan, katalog, identityMode).

Po wyborze rodziny można skopiować lub pobrać instrukcję zawierającą tylko jej generowany przewodnik, rzeczywiste ID płyt oraz aktualny plan tej szafki. Odpowiedź zwykłego ChatGPT wklej do „Plan JSON i import AI”. Nie są wysyłane żadne dane do usług AI. Brak uprawnień przeglądarki do schowka nie blokuje pobierania Markdown.
