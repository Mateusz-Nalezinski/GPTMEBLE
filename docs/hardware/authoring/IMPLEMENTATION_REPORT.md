# Hardware Authoring System — raport P0

Baza: PR#16 `ce87edc` + specyfikacja PR#17 `8219ffd` (audyt2026-12-07,
ponowny fetch2026-12-08 bez nowszych zmian na tych gałęziach). Gałąź: `feat/hardware-authoring-p0`.
Zakres: trzy szablony istniejącego Hardware Engine. Bez nowego Cabinet,
przebudowy Product UI, Cabineteer, backendu, płatnego AI i zależności.
Wyniki końcowe i commity: rejestr na końcu tego dokumentu oraz
[IMPLEMENTATION_STATUS](../../IMPLEMENTATION_STATUS.md).

## Co działa

- Import pliku lub wklejonego JSON na działającym buildzie. Ścisły authoringVersion1,
  compiler/adapter do istniejących Product/Assembly/OperationV2 i wspólny poseAssembly.
- Parametry z dowodami, unknown, conflict, pochodnymi AST i sprawdzaniem jednostek.
  Kontrola referencji, cykli, rozmiaru, głębokości, liczby parametrów i geometrii.
  Błąd nie zmienia poprzedniego modelu. Raport path/code/expected do korekty w ChatGPT.
- Zamrożona definicja, cache kompilacji po pełnej kanonicznej treści, stabilna
  tożsamość manufacturer/SKU/version. Krótki FNV jest wyłącznie etykietą, nie
  kluczem bezpieczeństwa ani SHA256. Konflikty porównujemy pełną treścią.
- Zatwierdzanie do lokalnej biblioteki (localStorage,40 definicji,2MiB), ponowny
  wybór, eksport/import. Ta sama wersja o innej treści nie zastępuje poprzedniej.
- Zawias: puszka z kołnierzem/uszkami, prowadnik, kanał ramienia, sworznie,
  dwa konceptualne łączniki, łby/trzpienie/końce wkrętów. Puszka i jej mocowania
  poruszają się z frontem, prowadnik i jego wkręty z bokiem.
- Prowadnica: istniejący nominalny fit, trzy segmenty i profile U. Gdy nie znamy
  pionowego bazowania otworów, nie tworzymy miejsc ani wkrętów. Jest to Lab,
  nie zaimplementowana szuflada Studio. Przypisanie slide do projektu jest blokowane.
- Uchwyt: rozstaw, geometria, dwa mocowania i otwory na istniejącym froncie.
- Wspólny wynik mocowania daje pozycję/oś, modele wkrętów, BOM, operacje UVN
  i rysunki sześciu powierzchni. Brak danych nie awansuje do gotowości produkcyjnej.
- Lab: PL/EN z istniejącego i18n, izolacja, przezroczystość, rozstrzelenie,
  osie, ortogonalne rzuty, fit/zbliżenie, ruch0–100%, próbki kolizji, źródła,
  braki, rysunki i eksport Drawing JSON/SVG. Starsze narzędzia pozostają w tym Lab.
- Zawias/uchwyt można przypisać do rzeczywistych płyt istniejącego projektu,
  najpierw sprawdzić wynik, następnie zapisać z kontrolą rewizji. Przypisanie ma
  undo/redo; resize przelicza wspólny montaż. Wpust/klapa/niezgodna strona nie
  otrzymują nakładanego zawiasu. Nie podmieniamy ręcznie wybranego SKU.

## Źródła i rzeczywista przyczyna braku wkrętów

Porównanie kodu bazowego: generateFamily generuje cup/arm/plate, natomiast
resolveHardware zapisuje requirements i operacje, bez wywołania generatora wkrętów
w tych punktach. Renderer otrzymuje więc zero modeli wkrętów zawiasu, mimo że
znane są miejsca pilotów. Nie był to wyłącznie problem zasłaniania płytą.
Nowy adapter tworzy modele z tych samych wejść UVN; pomarańcz oznacza brak pełnych
wymiarów. Przezroczystość i izolacja pozwalają odróżnić brak bryły od zasłonięcia.
Zrzut „przed” używa tego samego zestawu parametrów/planów w oryginalnym rendererze
rodziny, „po” dodaje adapter authoring. Nie zmieniono historycznego katalogu.

Dokładny **GTV ZM-FCHC090BEO**, zestaw H0, zgodnie z
[kartą PDF2](https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf)
i [stroną SKU](https://gtv.com.pl/produkt/ZM-FCHC090BEO/), ponownie sprawdzone2026-12-07.
SHA256 lokalnej karty: `b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f`.
H0/NF15/K4, front16–18, cupØ35/depth12, pitch45/offset9,5, plate37/pitch32,
max96°. Nie jest to FCHC09BEO. Inne NF/K i warianty nie są domyślnie interpolowane.
Rewizja authoring produktu **@2** nie zastępuje katalogowego @1 i nie oznacza
nowego wariantu OEM. Źródła authoring są wewnętrznie nazwane przestrzenią produktu,
aby niezależni producenci mogli używać takich samych lokalnych identyfikatorów źródeł.
Lokalne źródło bez URL dostaje wyłącznie wewnętrzny URN, nigdy zmyślony adres strony.

Nieznane: długość/średnica/łeb/gwint wkrętów, głębokość pilota do wkrętu,
pełne osie/topologia mechanizmu, tolerancje, nośność i jej warunki. Ø2 to pilot,
nie średnica wkrętu; wymiar12 na przekroju Euro nie ustala pilota wersji BEO.
Żadna z tych luk nie została uzupełniona „typowym”3,5×16.
Prowadnica i uchwyt referencyjne drugiej/trzeciej rodziny są wyraźnie **syntetyczne**;
nie są nowymi produktami GTV ani sprzedażowymi SKU.
Nie publikujemy oryginałów PDF/STEP/OBJ lub grafiki OEM; podglądy są własną geometrią.

## Ruch i odpowiedzialność danych

Przy braku osi używamy jawnych konceptualnych łączników między nieruchomą bazą
oraz ruchomą puszką. Zmieniają długość jako glyphy, a nie rzeczywiste sztywne ogniwa.
Nie jest to rozwiązanie czteroprętu, rzeczywiste zamknięcie pętli ani podstawa
kwalifikacji prześwitu. Maksymalny kąt pochodzi ze źródła; droga frontu jest
poglądowa. Dokładny solver OEM: **NOT_APPLICABLE w tej referencji — brak osi**.
Prowadnica używa istniejącej konceptualnej synchronizacji segmentów, nie danych
producenta o połowie skoku. Nie modelujemy sił, sprężyn ani tłumienia.

Geometria wizualna jest oddzielona od colliderów i procesu. Cylinder/tube/cone,
L/U i ograniczony polygon są współdzielone przez Lab i Studio; kontur nie wycina
płyty ani nie tworzy technologii. Dodatkowe geometry to wyłącznie dodatki wizualne.
Nie ma wykonawczych skryptów group/repeat/CSG lub dowolnego HTML/SVG.
Dla niepełnych wkrętów domyślne3×8, łeb6×2 i osadzenie wizualne2 są tylko
wyróżnionym proxy; nie trafiają do faktów, SKU, głębokości ani średnicy pilota.
Jeżeli miejsce nie jest znane, nie powstaje proxy w losowym miejscu.
Kontrola przebicia wymaga znanej długości, konwencji łba i osadzenia.
Znany kontakt wkrętu z jego płytą jest zamierzony; pozostałe broad-phase kolizje
są diagnostyką przybliżoną. Próbki nie dowodzą braku kolizji pomiędzy nimi.
Production pozostaje false — pełne dane procesu/kwalifikacja nie są wdrożone.

## Dokument projektu i API

Publiczne schematy v1/v2/v3 oraz stare prompty/benchmarki pozostają bez zmian.
Zależności są w jawnym przenośnym opakowaniu:

```json
{"hardwareProjectVersion":1,"project":{"schemaVersion":3},"hardware":{"bundleVersion":1,"definitions":[],"bindings":[]}}
```

To skrót struktury, nie kompletny przykład mebla. `project` to pełny dotychczasowy
projekt. Definition zawiera surowe fakty i źródła, binding wskazuje dokładny produkt,
korpus i stabilne ID płyty/strony. Płyty i współrzędne rozwiązuje istniejący silnik.
Nie trzeba lokalnej biblioteki w czystej przeglądarce. Brak definicji/referencji
blokuje import atomowo; nie podstawiamy podobnego SKU.

`api.serializeProject()` eksportuje opakowanie tylko gdy istnieją zależności.
`api.importText()` obsługuje oba formaty. `applyHardware(bundle,expectedRevision)`
zapisuje jedną operację historii; `getHardwareDependencies()` zwraca kopię,
`resolveAuthoredHardware()` daje wspólny wynik/operacje. `get_project` pozostaje
zamrożonym zapytaniem bazowego projektu; do pełnej przenośności użyj serializeProject.
Surowa komenda import_project bez opakowania jest zastąpieniem projektu i usuwa
zależności; zwykłe mutacje, zmiana nazwy Studio i historia je zachowują.
Widok izolowany przenosi zależności tylko do odczytu, nigdy nie jest zapisywany.
Usunięcie powiązanej płyty wymaga wcześniejszego zdjęcia przypisania w Lab.

Rozmieszczenie zawiasów i uchwytu korzysta z istniejącej jawnej polityki
basic-door@1 (warsztatowe odsunięcia, nie dowód producenta). W P0 wybór definicji
odbywa się w istniejącym Hardware Lab; główny interfejs Product UI pozostaje ten sam.
Nie wdrożono automatycznego doboru nieznanych nowych topologii/rodzin ani Drawer.

## Użycie bez Codexa

1. Uruchom `npm ci`, `npm run dev`, wejdź `/?hardwareLab=1` → Authoring
   (lub `/?hardwareLab=1&authoring=1`).
2. Pobierz [HARDWARE_AI_CONTRACT.md](HARDWARE_AI_CONTRACT.md) przyciskiem w Lab.
   Plik zawiera aktualny schema i przykłady, bez potrzeby dostępu GPT do repozytorium.
3. W nowej zwykłej rozmowie ChatGPT załącz ten plik i stronę PDF dokładnego SKU.
   Poproś o hardware.json; zachowaj unknown i listę potrzebnych danych.
4. W Lab otwórz plik/wklej JSON, sprawdź. Przy błędach pobierz raport path/code/expected
   i odeślij wraz z plikiem do ChatGPT. Nie uruchamiaj kodu z odpowiedzi.
5. Obejrzyj model, ruch, przezroczystość, osie, BOM, źródła i rysunki. Zatwierdź
   do biblioteki, wybierz korpus/front/bok, sprawdź podgląd i zastosuj.
6. Wróć do Studio i pobierz projekt JSON. Przenosi on definicje i dokładne wersje.
   Import nowego SKU nie wymaga npm/builda; kroki developerskie są tylko instalacją.

Kontrakt, schemat i cztery przykłady generuje `npm run schema` z tych samych definicji,
z których korzysta przycisk kopiuj/pobierz. Nie edytować ich ręcznie.
Metryki bajtów: [PACKAGE_METRICS.json](PACKAGE_METRICS.json).
Niezależna próba zwykłego ChatGPT z NOWĄ stroną PDF: **NOT_RUN**. Nie mamy w tej
sesji niezależnej odpowiedzi takiego użytkownika. Syntetyczne fixture nie są
wynikiem AI. Instrukcja protokołu znajduje się w pobieranym pakiecie; należy zapisać
próby, błędy, ręczne korekty i konieczność pomocy Codexa. To bramka dalszego etapu.

## Weryfikacja końcowa — 2026-12-08

| Kontrola lokalna | Rzeczywisty wynik |
|---|---|
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm run schema` (także w buildzie) | PASS; stare schematy, katalogi, golden i archiwa bez zmian |
| `npm test` | **490/490 PASS**, 22 pliki, 49,05 s; poprzednie 458 +32 nowe |
| `npm run build` | PASS; ostrzeżenie Vite o współdzielonym statycznym/dynamicznym imporcie resolvera, bez błędu |
| Pełny `playwright test --reporter=line` | **86/86 PASS**, 15,9 min, CLI_EXIT=0; poprzednie 82 +4 nowe |
| Benchmark65 referencyjny | 55 PASS,10 oczekiwanych unsupported;0 błędów AI/silnika/schematu/stale; nie pomiar modelu |
| `npm run measure`, `npm run measure:hardware`, `tsx scripts/authoring-measure.ts` | PASS; CPU osobno od renderowania |
| PNG i film | zapisane; oględziny zbliżeń i klatki filmu PASS; Chromium odczyt/seek readyState4 |

Pierwsze3 E2E wykryły2 problemy: niejednoznaczny selektor języka oraz rzeczywistą
utratę zależności przy ponownej walidacji zapisu lokalnego. Oba poprawiono;
dodano regresję restore. W rozszerzonym przekroju sprawdzono prawdziwy front
utworzony głównym UI, przypisanie nowego SKU na działającym buildzie, zapis oraz
import przez UI w czystej przeglądarce bez lokalnej biblioteki. Nie osłabiano
starych asercji. Lint wykrył zbędne memo rysunku, a typecheck zbędny warunek
prowadnicy; po korektach powtórzono lint/typecheck/build i pełne86 E2E.
Dodatkowe testy AI/smoke/extended uruchamia również istniejący pełny workflow CI;
potwierdzony wynik GitHub Actions jest zapisany poniżej, oddzielnie od lokalnego PASS.

### Pokrycie kryteriów P0

- Import runtime, walidacja atomowa, konflikty wersji, referencje/cykle/limity:
  unit i E2E PASS. JSON nie wykonuje kodu i nie pobiera sam źródeł z sieci.
- Zamknięty/otwarty zawias, osadzenie, lustrzane i obrócone meble, wkręty oraz
  nieruchomy prowadnik: unit i E2E PASS w zakresie **mechaniki konceptualnej**.
  Dokładny solver OEM pozostaje niekwalifikowany przy brakujących osiach.
- Prowadnica i uchwyt: syntetyczne referencje rodziny PASS. Prowadnica ma Lab
  i segmenty; przypisanie do nieistniejącej szuflady Studio jest jawnie blokowane.
- Znane mocowania: wspólne modele/BOM/UVN, kontrola przebicia i rysunki rzeczywistych
  płyt PASS. Niepełne mocowania: proxy/unknown, brak fikcyjnego wiercenia PASS.
- Zależności, wersje, identyfikatory, undo/redo, resize, zapis lokalny i czysty import:
  unit/integracja/E2E PASS. Polskie i angielskie nowe przepływy PASS.
- Niezależny użytkownik + zwykły ChatGPT + NOWY PDF: **NOT_RUN**. Plik i protokół
  są gotowe. To nadal otwarta bramka odbioru procesu bez Codexa; fixture nie zastępuje testu.

### Wydajność i ograniczenia pomiaru

Windows10.0.19045, Node24.23.0, i5-6300U,4 logiczne CPU,23,4GiB RAM.
1000płyt: engine mediana/p95 **12,956/31,457 ms**, cutlist **7,545/11,293 ms**.
Początkowy JS **181,22 KiB gzip**, limit500KiB PASS. Zależności npm bez zmian.
Authoring CPU: cold compile **1,130/2,650 ms**, cache **0,398/0,676 ms**,
montaż/technologia **6,087/9,487 ms**, pose/broad collision **1,258/1,912 ms**;
referencja26brył/4mocowania, productionReady=false.

Chromium headless/SwiftShader,1000płyt: **6,68 FPS**, mediana klatki150ms,
p95 283,3ms. Nie jest to pomiar sprzętowego GPU ani dowód60FPS.
15próbek głównego Studio pointer→aktualne bounds Three: mediana16,8ms,
p95 71,8ms; nie jest to czas prezentacji piksela ani INP.

### Zrzuty i nagranie

Materiały są własnymi renderami w [docs/screenshots/hardware-authoring](../../screenshots/hardware-authoring):

- [Przed adapterem](../../screenshots/hardware-authoring/hinge-before.png),
  [zamknięty — szczegół](../../screenshots/hardware-authoring/hinge-closed-detail.png),
  [otwarty — szczegół](../../screenshots/hardware-authoring/hinge-open-detail.png),
  [rozstrzelenie](../../screenshots/hardware-authoring/hinge-exploded.png).
- [Rysunek frontu](../../screenshots/hardware-authoring/drawing-0.png),
  [rysunek boku](../../screenshots/hardware-authoring/drawing-1.png),
  [prowadnica](../../screenshots/hardware-authoring/slide-open.png),
  [uchwyt](../../screenshots/hardware-authoring/handle.png).
- [Import EN](../../screenshots/hardware-authoring/runtime-import-en.png),
  [montaż w Studio](../../screenshots/hardware-authoring/studio-mounted.png),
  [film runtime→Studio](../../screenshots/hardware-authoring/walkthrough.webm).

Film z pełnej regresji: **17,60 s,1280×720**,2,45MB. Pokazuje ruch/rozstrzelenie,
wprowadzenie nowego SKU, lokalne zatwierdzenie, pobranie kontraktu, podgląd/zapis
montażu i powrót do istniejącego Studio. Odczyt i seek w Chromium PASS.

### Granice odbioru i punkt wznowienia

Kod przekroju P0 jest wdrożony i zweryfikowany; odbiór procesu przez niezależnego
użytkownika pozostaje otwarty. Referencja zawiasu obsługuje źródłową konfigurację
krzyżowego prowadnika i jeden wiersz NF/K/H. Inne topologie i nieznane zakresy
nie są aproksymowane do gotowości produkcyjnej. Nie dodano Drawer, nowych rodzin,
STEP/CNC ani kwalifikacji otworów, nośności, tolerancji lub rzeczywistej kinematyki.
Istniejący eksport GLB/OBJ zachowuje zakres płyt; dane nowych okuć przenosi projekt
JSON, sceny i Drawing DTO. Kontrola kolizji jest diagnostyką broad-phase/próbkowaną.
Następny krok: odbiór tego PR i wykonanie protokołu zwykły ChatGPT + nowy PDF
z pobieranego kontraktu. Bez automatycznego scalenia, wdrożenia i kolejnego modułu.


## Zapis w GitHubie i CI implementacji

Commit implementacji: **825ff4de72ad45563f989387628061a83b2f7a08**.
Push i zgodność HEAD/origin0/0 potwierdzone.
[PR#18](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/18)
ma bazę `docs/hardware-authoring-system`; pozostaje otwarty, bez merge/deploy.
Pełne [GitHub Actions47993968013](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/47993968013)
dla tego commitu: **SUCCESS**. **490/490 unit,86/86 E2E (5,7min)**,
103/103 test:geometry (podzbiór490), lint/typecheck/schema drift/build,
benchmark65 oraz measure/measure:hardware/authoring PASS.
AI smoke8PASS, reference70:60PASS/10NOT_RUN; extended69PASS/1SKIP/0FAIL
(234 udane próby referencyjne,3 pominięte). To kontrole oceniającego, nie pomiar AI;
H03 bez rzeczywistego pliku pozostaje SKIP. CI początkowy JS181,24KiB gzip<500.
Artefakty rysunków, PNG, nagrań i wyników są również do pobrania z tego runu.
Ten końcowy zapis dokumentacji nie zmienia zachowania ani zakresu odbioru.
