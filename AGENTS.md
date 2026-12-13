# Wspólne instrukcje dla agentów AI

## Decyzja właściciela 2026-12-13 — praktyczny odbiór okuć (nadrzędna)
Dla zawiasów i kolejnych okuć obowiązuje [praktyczny standard MATRIX i odbioru](docs/hardware/selected/qualification.md#praktyczny-standard-właściciela--2026-12-13). W razie konfliktu ma pierwszeństwo przed wcześniejszymi wymaganiami dotyczącymi dokładności wizualnej, ruchu, osadzenia wkrętów i odbioru pojedynczego okucia. Nie zmienia ochrony main, wymaganych bramek CI przed merge ani zgodności historycznych projektów.
- Wykorzystaj istniejące modele i kod; nie przerysowuj ani nie przebudowuj bez rzeczywistej potrzeby. Najpierw odbierz to, co już działa.
- MATRIX@1: GP3516SBO 3,5×16 do puszek, GP3517SBO 3,5×17 do prowadników, jeśli kompatybilne; specjalne mocowania zgodnie z OEM. Dokładne punkty montażowe, nominalne wymiary wkrętu, konserwatywna kontrola przebicia i kolizji. Brak dokładnego łba, gwintu lub opcjonalnego pilota nie blokuje PASS.
- Ruch poglądowy do katalogowego kąta maksymalnego wystarcza; nie wymagaj osi OEM ani pomiaru pozycji otwartej dla odbioru poglądowego. Nie gwarantuj rzeczywistych kolizji na podstawie animacji.
- Aktualne zlecenie właściciela z 2026-12-13 obejmuje sukcesywne zamknięcie wybranych 46 okuć na PR #26: pozostałe zawiasy → podnośniki → drewniane prowadnice i szuflady → szuflady systemowe → PUSH/TIP-ON. Nie wymagać osobnej zgody przy przejściu między tymi rodzinami. Odbieraj tylko potwierdzone konfiguracje, ogranicz zakres jawnie, nie zgaduj krytycznych współrzędnych; zapisz bloker raz w docs/hardware/HARDWARE_ASSUMPTIONS.md i kontynuuj.
- Testy celowane podczas pracy, pełna regresja na bramce integracyjnej CI. Bez powtórnego pełnego lokalnego E2E, audytów, benchmarków i kontroli Pages niezwiązanych z zadaniem. Bez osobnego commita tylko z wynikiem CI. Zmiany dokumentacyjne nie wymagają lokalnych testów produktu.

## Obowiązkowy start każdej sesji

Przeczytaj w całości [docs/REPOSITORY_WORKFLOW.md](docs/REPOSITORY_WORKFLOW.md).
Te zasady Git, CI, odbioru i publikacji obowiązują przy każdym zadaniu.
Sprawdź gałąź, SHA, worktree, remote, najnowsze commity, otwarte PR-y i CI.
Kontynuuj istniejący PR tego samego tematu. Nie nadpisuj niezapisanej pracy.

Aktualną bazą jest origin/main po integracji #23. Historyczny [plan naprawy](docs/REPOSITORY_RECOVERY_PLAN.md) i [raport](docs/REPOSITORY_INTEGRATION_REPORT.md) nie są nowym zleceniem. Przed pracą sprawdź stan w aktualnym IMPLEMENTATION_STATUS.

Przeczytaj [IMPLEMENTATION_STATUS](docs/IMPLEMENTATION_STATUS.md) i dokumenty zakresu.
Przed zmianami kodu: README.md, docs/ARCHITECTURE.md, docs/API.md, docs/ALPHA.md,
examples/cabinet.json oraz lokalne AGENTS.md, jeśli istnieją.

## Aktualne zadanie i bramka

Integracja #23/#24 i porządki R4 DONE operacyjnie, stan i źródła w IMPLEMENTATION_STATUS.md. R5 rozpoczęto na polecenie właściciela w zakresie FRONT HARDWARE CORE: geometria z kart katalogowych, poprawny ruch i kotwy/wkręty, bez pełnego CAD. Pages workflow jest ręczny; potwierdź wersję i działanie przed odbiorem. FRONT COMPLETE pozostaje PARTIAL; nie rozpoczynać szuflad.

Codex, Copilot, Antigravity i inni agenci stosują te same zasady. Jeden aktywny wykonawca na zadanie; nie zmieniaj architektury lub zakresu bez decyzji właściciela. Przy przekazaniu pracy zapisz branch, PR, SHA, pliki, testy, braki i jeden następny krok. Nie twórz drugiego PR dla tego samego zadania. Nie zakładaj dostępu do poprzedniego czatu. Jeżeli narzędzie nie odczytuje AGENTS.md automatycznie, właściciel poleca odczyt ręcznie przed startem.

FRONT COMPLETE pozostaje **PARTIAL**. Aktualne zlecenie właściciela jawnie
autoryzuje publiczny etap okuć/szuflad z listy 46 bez zmiany statusu FRONT
COMPLETE; zachowaj zależności i nie deklaruj innych etapów jako DONE. Historyczne
bramki nie ograniczają aktualnego zakresu. Zgodnie z docs/FRONT_COMPLETE_PLAN.md oraz
[macierzą funkcji, danych i bramek](docs/FRONT_COMPLETE_IMPLEMENTATION.md).
Nie nazywaj ruchu koncepcyjnego kinematyką OEM. NOT_RUN nie jest PASS.
Szuflady wymienione w aktualnej liście 46 okuć są autoryzowane; nie rozpoczynaj funkcji poza tą listą.

## Stałe reguły produktu i silnika

- 2D-first, 3D-live, AI-ready. [Strategia](docs/PRODUCT_UX_STRATEGY.md),
  [PRODUCT UI 1.0](docs/PRODUCT_UI_1_0.md), [wdrożenie UI](docs/PRODUCT_UI_IMPLEMENTATION.md).
  Jeden lewy panel kontekstowych kafelków, bez drzewa i pływających palet.
  Zachowaj edytor klasyczny `?legacy=1` oraz istniejące laboratoria.
- Jeden Cabinet/ResolvedCabinet, jeden resolver i Hardware Engine. Profile szafek
  to konfiguracje tego samego generatora. Nie rozwijaj innych kategorii mebli.
  panel.rect pozostaje typem zgodności alfa.
- Czysty deterministyczny TypeScript jest źródłem geometrii, BOM i technologii.
  React, SVG, Three i eksport są adapterami. Nie poprawiaj wyłącznie mesha.
  Wszystkie operacje przez wspólne API; preview nie mutuje historii, zatwierdzenie
  gestu jest jedną transakcją z kontrolą rewizji. Kamera i selekcja poza dokumentem.
- mm; X szerokość, Y wysokość, Z głębokość, front +Z, lokalny początek lewy dolny
  tylny narożnik. Metry tylko na granicy renderera/eksportu. Stabilne ID części.
- Publiczne v1/v2 i dawne layouty/fronty zachowują semantykę. Rozszerzenia jawnie
  wersjonowane, bez migracji przy odczycie. Supported parsers obsługują aplikację;
  validateProject/parseProject pozostają strict v1. Nie zapisuj wejścia P1 w v1.
- Nie regeneruj golden, historycznych fingerprintów ani odpowiedzi dla ukrycia
  regresji. Zachowaj pierwsze 50+15 benchmarków i archiwa. Unknown nie awansuje
  do produkcyjnego wymiaru, pasowania, nośności, otworu lub wkrętu.
- Dane producenta, reguły warsztatowe i przybliżenia mają osobne źródła/statusy.
  Bez zgadywania danych ze zdjęcia bez skali, śrub, pilotów, osi i tolerancji.
  Nie publikuj oryginałów PDF/STEP/OBJ bez praw redystrybucji.
- Bez eval/skryptów importu, backendu, kont, telemetrii, płatnego API, ciężkiego
  CAD/WASM lub nowych zależności bez uzasadnienia i zgody. Sekrety i dane klientów
  nie trafiają do repo. Nie czytaj prywatnego profilu Chrome ani uwierzytelnień.
- Kod po angielsku, UI typed i18n PL/EN; język nie zmienia danych użytkownika.
  Zapis i JSON niezależne od panelu i kamer. Studio: Enter zatwierdza, blur/Escape
  anulują szkic; zmiana selekcji resetuje podkategorię. Nie tłumacz raw DTO.

## Dokumenty techniczne wymagane dla danego zakresu

| Zakres zmiany | Czytaj przed zmianą | Niezmienniki |
| --- | --- | --- |
| Resolver/profil/ID | docs/CABINET_P1.md, docs/UNIVERSAL_CABINET.md | Jeden adapter/generator, zamrożony tests/fixtures/cabinet-v1.golden.json |
| Studio i wnętrze | docs/STUDIO_P1.md, docs/STUDIO_INTERIOR.md | Filtr izolacji nie jest dokumentem; layout w domain/layout |
| Mocowania wnętrza | docs/INTERIOR_MOUNTING.md | layout2/fixed-joints@1/katalog2.1.0; wspólny szablon, nie odcisk meshów |
| Drzwi i obrys frontu | docs/STUDIO_DOORS.md, docs/STUDIO_CUSTOM_FRONTS.md | Jawny layout3/frontVersion2/3; indywidualna głębokość podpór w resolverze; płyty za wpustem cofnięte |
| Wyposażenie E1 | docs/CABINET_E1.md, docs/CABINET_E1_CONSTRUCTION.md | basic-door@1/2.0.0 i cabinet-core@1/2.1.0 przypięte; previewEquipment z rewizją; occupiedRows tylko obsadzone podpórki |
| Katalog i technologia | docs/hardware/HARDWARE_ENGINE.md, docs/hardware/GTV_CATALOG_ANALYSIS.md, docs/hardware/ADDING_PRODUCTS.md, docs/hardware/TECHNOLOGY_V2.md, docs/hardware/EXPANSION_REPORT.md | Sidecar v2 jawny; N v1 tylko przez migrateOperationV1; loadCatalogue waliduje i zamraża; MR-TDL@2 styk derived, NF/K FCHC090 nie z FCHC09 |
| Authoring i ruch | wszystkie docs/hardware/authoring/*.md, docs/FRONT_COMPLETE_IMPLEMENTATION.md | Jeden evaluator/poseAssembly; unknown nie jest proxy technologicznym; osadzone zależności przetrwają historię/import; fronty ruchome mają motionId |
| AI Testing Lab | docs/AI_TESTING.md, docs/TESTING_ARCHITECTURE.md, docs/BROWSER_SETUP.md | publicPrompt allowlista, bez orakli/archiwów; H03 bez pliku SKIPPED; synthetic/reference/replay nie są AI |

Drawer E2 było wcześniejszym ograniczeniem; aktualne zlecenie właściciela dopuszcza
wdrożenie wymaganych szuflad z listy 46 w istniejącym Cabinet i Hardware Engine.
Pełna wiedza o poprzednich etapach jest zachowana w
[historycznym AGENTS](docs/history/AGENTS_BEFORE_RECOVERY.md); dawne polecenia
nie zastępują aktualnego zlecenia. MASTER_PLAN opisuje zależności techniczne,
nie zgodę na następny moduł.

## Kontrole i zapis pracy

Uruchom właściwe skrypty aktualnej bazy: schema i drift, lint, typecheck, unit,
geometrię, benchmark, AI smoke/reference/extended/report, build, pomiary, hardware,
authoring i e2e. Stare UI testuj pod jawnym legacy, główny przepływ pod `/`.
Rzeczywiste próby ChatGPT, laika i sprzętowego GPU raportuj oddzielnie.
Płatny adapter Node tylko po świadomym zleceniu, cenie/limicie i --allow-paid.

Kod, kontrakty, dokumentacja, źródła, przykłady i istotne ustalenia mają być w Git.
`npm run schema` generuje instrukcje AI, schematy i katalogi; nie edytuj ich ręcznie.
Nie commituj node_modules, dist, cache, lokalnych logów ani źródłowych PDF.
Podsumuj rzeczywiste wyniki w dokumentacji; surowe wyniki i media testowe w CI.
Sprawdź diff, zrób commit/push istniejącego PR i zweryfikuj remote SHA oraz CI.
Raportuj blokadę push zamiast deklarować zapis. Nigdy automatycznie nie scalaj,
nie publikuj, nie kasuj gałęzi/tagów, nie używaj force push/reset --hard/clean -fd.

### Wybrana biblioteka GTV / Blum
Przed doborem lub modelowaniem nowych wybranych okuć przeczytaj [karty i bramki kwalifikacji](docs/hardware/selected/README.md) oraz [audyt wdrożenia 46 kart](docs/hardware/selected/implementation-audit.md). PRESTIGE H04 zamiast SILEX; karty dokumentacyjne PARTIAL, a ograniczone poprawki runtime nie zezwalają na rozpoczęcie E2 ani na zgadywanie osi/wierceń. W razie konfliktu danych rozwiąż go na podstawie dokładnego SKU i źródła, nie ukrywaj unknown.
