# Produkt i architektura

Strategia produktu: [2D-first, 3D-live, AI-ready](PRODUCT_UX_STRATEGY.md).
Kompozycję interfejsu określa późniejszy [PRODUCT UI 1.0](PRODUCT_UI_1_0.md).

Aktualne rozszerzenie: [wspólne i niestandardowe fronty, wpust, klapy góra/dół](STUDIO_CUSTOM_FRONTS.md). Jawny frontVersion2, jeden Cabinet i wspólne komendy. Niepotwierdzone okucia pozostają wymaganiami.

Drzwi przestrzeni: [STUDIO_DOORS.md](STUDIO_DOORS.md). Jawny layout3 dodaje niezależną nakładkę frontów. Adapter części/podpór/ustawień wykorzystuje dotychczasowy resolver zawiasów, technologię i jeden generator Cabinet; rysunki łączą operacje frontów i mocowań wnętrza.


Mocowania wnętrza: [INTERIOR_MOUNTING.md](INTERIOR_MOUNTING.md). Nowy resolver
styku płyt zasila wspólny `technology/paired-mount`, używany także przez dawny
joint. Operacje i nominalne bryły pochodzą z jednego montażu; SVG i Three są
adapterami. Nie odejmujemy meshów w celu zgadywania technologii. Jawny layout2
przypina politykę/katalog, bez zmiany layout1 lub kontraktów v1/v2 projektu.

## Obecny interfejs: 2D-first, 3D-live, AI-ready

Kontynuacja: [Studio interior](STUDIO_INTERIOR.md) dodaje widok pojedynczego
korpusu oraz półki/przegrody. `domain/layout.ts` rozwiązuje zamknięty układ
przestrzeni i zależności; ten sam wynik służy walidacji, overlay SVG, inspektorowi
i modułowi interior w istniejącym `generateResolvedCabinet`. Nie powstał drugi
generator mebla. `engine/cabinet/layout.ts` adaptuje dawne półki z rzeczywistych
części, zachowując ich ID przy jawnej migracji. Projekt v3 zawiera intencję,
nie współrzędne wygenerowanych płyt. `isolateCabinet` filtruje jedynie adaptery
widoku; komendy i zapis zawsze używają pełnego API. Współrzędne lokalne modułu
są przeliczane do świata z transformacją właściciela, bez jego przesuwania.

Strategia z [PR #10](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/10)
zastępuje wcześniejszy priorytet AI-first w warstwie produktu. Domyślne wejście
to Studio P1, opisane w [STUDIO_P1.md](STUDIO_P1.md). AI i technologia pozostają
zachowane w kodzie i edytorze klasycznym, bez rozwijania ich w tym etapie.

`src/interaction/carcass.ts` zawiera wyłącznie matematykę widoku, snap i budowę
istniejących komend. `frontProjection` rzutuje osiem narożników rzeczywistych
`Part` z `generateParts`/`transformPoint`; nie generuje drugiego korpusu.
React/SVG są adapterem frontu, istniejący Three.js jest adapterem live 3D.
`ProjectApi.prepare` współdzieli wykonanie i walidację dla preview/commit.
W czasie gestu lokalny projekt podglądu zasila oba adaptery, a dokument API,
LocalStorage i historia pozostają bez zmian. Pointer-up zatwierdza jedną
transakcję z rewizją; Escape/cancel odrzuca projekt podglądu.

Start UI to osobny projekt 800×1800×550 mm, T18, bez półek/frontów, z plecami3 mm.
Nie zmienia domyślnego v1 ani istniejących projektów. `/` ładuje Studio,
`?legacy=1` dawny App; wcześniejsze flagi laboratoriów zachowują wejścia.
Three i klasyczny App są ładowane leniwie. Dla niezmienionej topologii prostego
korpusu `createModel.updateProject` ponownie używa siatek, geometrii i materiałów;
przy instancjach/frontach/zmianie ID stosowany jest dawny pełny przebieg.

## Obowiązujący kierunek — jeden cabinet
Rozwijamy jeden uniwersalny generator szafki. Szafki podblatowe, wiszące, słupki, komody, szafy ubraniowe, regały i witryny są docelowymi konfiguracjami tego generatora. Nie rozwijamy stołów, krzeseł, łóżek ani innych kategorii. Istniejący `panel.rect` pozostaje pomocniczym typem zgodności alfa. Szczegółowe moduły, resolver, dziedziczenie, stabilne ID, graf zależności i jawne przejście z v1: [UNIVERSAL_CABINET.md](UNIVERSAL_CABINET.md).

Kontrakt AI powstaje z rejestru, schematów, capability list i wspólnych definicji obliczeń walidatora/silnika. Jeden Markdown służy do kopiowania, pobierania i wersjonowanej dokumentacji. [Benchmark](../benchmarks/README.md) i opcjonalny AI Lab współdzielą ocenę odpowiedzi, ale nie są częścią generatora produkcyjnego; dane zestawu są ładowane dopiero na żądanie. Nie ma backendu ani obowiązkowej integracji API AI.

P1 jest zaimplementowany w `src/engine/cabinet`: resolver zamkniętych modułów, przypięte profile, głęboko zamrożony model, stan stabilnych kluczy oraz wiązania produkcyjne części. `generateObject` kieruje każdą szafkę v1 przez adapter do jednego generatora korpusu/wieńców/półek/pleców/frontów. `Part` i sposób budowy XYZ są wspólne w `src/engine/parts.ts`; domyślne v1 w `src/domain/cabinet-defaults.ts`. Publiczne dane nie zawierają nowego stanu. [Kontrakt wewnętrzny i ograniczenia P1](CABINET_P1.md).
## Wizja
Zwykły Kowalski wysyła wizualizację, zdjęcie, opis lub szkic do swojego ChatGPT, przekazuje mu specyfikację GPTMEBLE i otrzymuje deklaratywny JSON, który wkleja/importuje w aplikacji. Może poprawić wymiary, otworzyć drzwi, dodać półki i eksportować wynik. Nie potrzebuje API OpenAI. Docelowo także własne biblioteki, bezpośrednia integracja HTTP/MCP (zależna od możliwości klienta AI), projekty DIY, rysunki, montaż i rozkrój. Obraz bez wymiarów nie jest dokumentacją produkcyjną.
## Stack proponowany dla alfa
Vite + React + TypeScript strict, Three.js bezpośrednio przez adapter (OrbitControls, GLTFExporter, OBJExporter); CSS bez ciężkiego frameworka; Zod do walidacji runtime i generowania/utrzymania JSON Schema 2020-12 (test zgodności); Vitest, Playwright, ESLint. Stan projektu przez prosty reducer/command store; bez Redux na start. Node LTS zgodny z wybranymi wersjami, lockfile. Nie dodawać React Three Fiber, silnika CAD, Pythona, bazy ani backendu bez potrzeby. IndexedDB docelowo dla projektów i tekstur; alfa zapis lokalny małych JSON z obsługą błędów limitu. Statyczny hosting, wszystkie zasoby lokalne, brak obowiązkowych usług sieciowych. Wersje zależności wybierz aktualne kompatybilne stabilne i przypnij.
## Moduły
- src/domain: typy, jednostki, schematy, walidacja, migracje.
- src/engine: czyste generatory, pozycje, części, transformacje, reguły, BOM; bez React/Three/DOM.
- src/library: rejestr typów, definicje parametrów i materiałów, wbudowane przykłady, bezpieczne własne presety.
- src/api: fasada command/query, import/export JSON, diagnostyka, historia, publiczna wersjonowana specyfikacja.
- src/render: adapter Three.js, picking, kamera, animacje, materiały i UV.
- src/ui: toolbar, viewport, drzewo, inspektor, biblioteka, lista formatek, import GPT.
- src/export: JSON, CSV, GLB, OBJ; później SVG/DXF, PDF, STEP przez osobny adapter CAD.
- tests, examples, public/schema, docs.
## Model
Project -> instances (typ + wersja + parametry + transformacja) -> deterministyczne części (płyty, okucia itd.) -> renderer/BOM. Źródłem prawdy jest projekt, nie mesh. Stabilne ID części (instanceId/role/index). Wymiary zewnętrzne, grubość, szczeliny, HDF, obrzeża, kierunek słojów, cokoły, półki, fronty, materiały. Oś zawiasu i zakres ruchu jako dane; otwarcie widoku nie zmienia formatek. W przyszłości podzespoły, złącza, wiercenia, relacje, zależności bez cykli. Nie wykonuj obcych skryptów w bibliotece; własne presety JSON, nowe generatory jako zaufane moduły kodu.
## UX i wydajność
Polski interfejs Studio: centralny front 2D, korpusy po lewej, live 3D i pięć podstawowych właściwości po prawej, góra otwieranie/zapis/undo. Dawny centralny widok 3D, import AI, wyposażenie i eksporty pozostają w edytorze klasycznym. Render na żądanie z wyjątkiem animacji, cache/reuse geometrii i materiałów, dispose zasobów, limit DPR, brak ciężkich tekstur i efektów. Cel pomiarowy alfa: 1000 prostych płyt, interakcja >=30 FPS na typowym komputerze z akceleracją; pomiar opisać wraz ze sprzętem, nie obiecywać bez testu. Cel JS <=500 KiB gzip początkowego ładowania, eksportery lazy.
## Produkcja i dalszy rozwój
Lista formatek: ID, nazwa, ilość, długość/szerokość/grubość, materiał, kierunek słojów, okleiny czterech krawędzi. Alfa wymiary nominalne bez korekty pod grubość obrzeża, wyraźnie oznaczone; brak certyfikacji konstrukcji i wierceń. GLB zachowuje wygląd, OBJ alfa geometria bez MTL (ograniczenie standardowego eksportera), JSON zachowuje parametry. STEP, DXF, nesting, CNC, zaawansowane okucia, instrukcje montażu i własne typy parametryczne później. Docelowe HTTP/MCP tylko cienkie adaptery wspólnego API, z autoryzacją i zgodą na zmiany. Nie wymagać dostępu do MCP w zwykłym ChatGPT.
## Implementacja alfa
Warstwy opisane powyżej są zaimplementowane. API jest udostępnione jako moduł TypeScript i `window.gptmeble`, bez serwera. Snapshoty projektu są zamrożone, batch atomowy, historia sesyjna do 100 stanów, zapis LocalStorage z obsługą błędów. Dla dużych scen statyczne płyty są instancjonowane według materiału; eksport zachowuje osobne części. Szczegóły: [API](API.md), [decyzje](DECISIONS.md), [raport](IMPLEMENTATION_REPORT.md).

## Dokumentacja użytych narzędzi
https://vite.dev/guide/
https://threejs.org/docs/pages/GLTFExporter.html
https://threejs.org/docs/pages/OBJExporter.html
https://modelcontextprotocol.io/


## Wewnętrzny Hardware Engine

`src/hardware` udostępnia zamknięte schematy biblioteki, planu i operacji, `generateFamily`, `resolveHardware`, `poseAssembly`, `inspectMotionRange`, `inspectOperations`, `inspectMachining`, `checkFastening` i `checkCollisions`. To czysty TypeScript bez Three/DOM, komponowany z jednym generatorem cabinet P1. Adapter `src/render/hardware.ts` i opcjonalne `?hardwareLab=1` prezentują wynik. JSON projektu v1, jego komendy, historia i eksporty pozostają zgodne; plan hardwareSchemaVersion:1 nie jest akceptowany jako pole projektu. Szczegóły, ograniczenia i instrukcje: [Hardware Engine](hardware/HARDWARE_ENGINE.md), [GTV](hardware/GTV_CATALOG_ANALYSIS.md), [raport](hardware/IMPLEMENTATION_REPORT.md).
# Integracja wyposażenia E1

Aktualny przekrój i decyzje migracji opisuje [CABINET_E1.md](CABINET_E1.md).
Jawna intencja projektu v2 → `resolveCabinetV1` → jeden generator części →
`resolveCabinetEquipment` → istniejące technology v2, Drawing DTO i adapter 3D.
Dobór i montaż korzystają ze wspólnego `resolveHingeFit`. UI używa tych samych
transakcji co import JSON; niemutowalne wyniki są leniwie obliczane i cache'owane.
Pełna hierarchia, szuflady i podstawy pozostają kolejnymi etapami planu.

Kontynuacja: [CABINET_E1_CONSTRUCTION.md](CABINET_E1_CONSTRUCTION.md).
`equipment-construction` kompiluje intencje półek i połączeń do istniejących
row/joint. Jeden `generateResolvedCabinet` uwzględnia luz półki w geometrii,
rendererze i cutliście. `equipment-selection` wersjonuje ranking i jego ślad.
Podgląd API poprzedza zapis UI. Wewnętrzny moduł Drawer generuje pięć płyt w tym
samym pipeline, a `resolveBallSlideFit` współdzieli dotychczasowe obliczenia
prowadnic; publiczna integracja szuflad nadal jest następnym etapem.


## PRODUCT UI 1.0

[Implementacja UI](PRODUCT_UI_IMPLEMENTATION.md) zachowuje jeden silnik i publiczne
kontrakty. Rejestr `ui/studio/context-registry.ts` jest adapterem prezentacji
istniejących komend. `useTileDrag` i kliknięcia używają tych samych builderów,
preview i rewizji. Technologia pozostaje w opcjach kontekstowych lewego panelu;
prawy panel zawiera wyłącznie 3D. Typed i18n w `ui/i18n` tłumaczy prezentację,
nie dokumenty projektu ani oryginalne diagnostyki/DTO. Wersje v1/v2/v3 pozostają
obsługiwane. Nowa kompozycja UI nie dodaje wersji JSON.
