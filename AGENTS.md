# Wspólne instrukcje dla agentów AI

## Start i zakres

Przeczytaj [REPOSITORY_WORKFLOW](docs/REPOSITORY_WORKFLOW.md) oraz najnowszy wpis
w [IMPLEMENTATION_STATUS](docs/IMPLEMENTATION_STATUS.md). Sprawdź gałąź, SHA,
niezapisane zmiany, `origin/main`, otwarte PR-y tego tematu i ich CI. Kontynuuj
istniejący PR; nie nadpisuj pracy innego wykonawcy. Szczegółowe dokumenty
techniczne czytaj **tylko dla zmienianego zakresu**. Przy zmianie kodu zacznij
od jego kontraktu i testów; README, architekturę, API, ALPHA i przykład szafki
czytaj wtedy, gdy są potrzebne do tej zmiany. Archiwalne raporty nie są
aktualnym zleceniem.

Wybierz najmniejszy bezpieczny tryb z workflow: **QUICK** (drobny fix),
**FEATURE** (jedna funkcja), **CORE** (wspólny silnik/kontrakt), **RELEASE**
(integracja/wydanie). Zakres odczytu, testów i raportu wynika z ryzyka zmiany,
nie z długości historii projektu. Nie powtarzaj audytu bez nowej przyczyny.

## Niezmienniki produktu

- 2D-first, 3D-live, AI-ready. Główny UI ma jeden lewy panel kontekstowy,
  bez drzewa i pływających palet. Zachowaj `?legacy=1` i istniejące laboratoria.
  Strategia: [UX](docs/PRODUCT_UX_STRATEGY.md), [UI](docs/PRODUCT_UI_1_0.md).
- Jeden Cabinet/ResolvedCabinet, resolver i Hardware Engine. Profile szafek są
  konfiguracjami tego generatora; `panel.rect` pozostaje zgodnością alfa.
  TypeScript wyznacza geometrię, BOM i technologię; React/SVG/Three/eksport to
  adaptery. Nie naprawiaj wyłącznie mesha.
- Jednostka danych to mm; X = szerokość, Y = wysokość, Z = głębokość, front +Z.
  Lokalny początek: lewy dolny tylny narożnik. Metry tylko na granicy renderera.
  Stabilne ID części. Preview nie zapisuje historii; zatwierdzony gest to jedna
  transakcja z kontrolą rewizji. Kamera i selekcja pozostają poza dokumentem.
- Zachowaj semantykę publicznych v1/v2, dawnych layoutów/frontów i zapisanych
  projektów. Rozszerzenia jawnie wersjonuj. `validateProject`/`parseProject`
  pozostają strict v1. Nie regeneruj golden, fingerprintów ani odpowiedzi dla
  ukrycia regresji. Zachowaj archiwalne benchmarki 50+15.
- Dane producenta, reguły warsztatowe i przybliżenia mają osobne źródła i
  statusy. `unknown` nie staje się wymiarem produkcyjnym, nośnością, otworem,
  wkrętem ani potwierdzoną mechaniką OEM. Nie zgaduj z obrazu bez skali.
  Nie publikuj źródłowych PDF/STEP/OBJ bez praw redystrybucji.
- Kod po angielsku, UI typed i18n PL/EN; język nie zmienia danych użytkownika.
  Zapis/JSON nie zależą od panelu ani kamery. W Studio Enter zatwierdza,
  blur/Escape anulują szkic, zmiana selekcji resetuje podkategorię.
- Bez backendu, kont, telemetrii, płatnego API, ciężkiego CAD/WASM, `eval` lub
  nowych zależności bez uzasadnienia i zgody. Nie dodawaj sekretów, danych
  klientów ani prywatnych profili przeglądarek do repo.

## Dokumenty według zmiany

Czytaj tylko właściwą pozycję i jej bezpośrednie zależności:

- Cabinet/ID: [CABINET_P1](docs/CABINET_P1.md), [UNIVERSAL_CABINET](docs/UNIVERSAL_CABINET.md).
- Studio/wnętrze/fronty: [STUDIO_INTERIOR](docs/STUDIO_INTERIOR.md),
  [STUDIO_DOORS](docs/STUDIO_DOORS.md), [STUDIO_CUSTOM_FRONTS](docs/STUDIO_CUSTOM_FRONTS.md).
- Mocowania/E1: [INTERIOR_MOUNTING](docs/INTERIOR_MOUNTING.md),
  [CABINET_E1](docs/CABINET_E1.md), [CABINET_E1_CONSTRUCTION](docs/CABINET_E1_CONSTRUCTION.md).
- Okucia/technologia: [HARDWARE_ENGINE](docs/hardware/HARDWARE_ENGINE.md),
  [TECHNOLOGY_V2](docs/hardware/TECHNOLOGY_V2.md); przy dodawaniu produktów
  [ADDING_PRODUCTS](docs/hardware/ADDING_PRODUCTS.md) i właściwa karta SKU.
- Authoring/ruch: właściwe pliki w [authoring](docs/hardware/authoring/README.md)
  i [macierz frontów](docs/FRONT_COMPLETE_IMPLEMENTATION.md).
- AI Lab: [AI_TESTING](docs/AI_TESTING.md), [TESTING_ARCHITECTURE](docs/TESTING_ARCHITECTURE.md).

`FRONT COMPLETE` pozostaje **PARTIAL**. Nie rozpoczynaj publicznego Drawer E2
bez odbioru frontów; nie nazywaj ruchu koncepcyjnego ruchem OEM. Historyczny
[AGENTS](docs/history/AGENTS_BEFORE_RECOVERY.md) służy wyłącznie jako archiwum.

## Koniec pracy

Stosuj Git, testy i bramki wybranego trybu z workflow. `npm run schema`
generuje kontrakty i prompty — nie edytuj ich ręcznie. Zapisz istotne zmiany
w Git, sprawdź diff, commit, push i zdalne SHA; brak push zgłoś. Nie scalaj,
nie wdrażaj, nie kasuj gałęzi/tagów, nie używaj force push, reset --hard ani
clean -fd. Raportuj tylko wynik, adekwatne testy, ograniczenia i następny krok;
`NOT_RUN` nie jest `PASS`.
