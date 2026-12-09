# Cabinet P1 — wdrożony rdzeń wewnętrzny

Status: implementacja P1. Publiczny projekt i API nadal używają v1. `cabinet`, modułowe wejście resolvera i jego profile nie są nowymi typami JSON akceptowanymi przez importer. Użytkownik pracuje w dotychczasowym UI; każda jego szafka już przechodzi przez nowy rdzeń.

## Jeden przebieg

`cabinet.basic v1 -> resolveCabinetV1 -> resolveCabinet -> ResolvedCabinet -> generateResolvedCabinet -> Part[] -> renderer / formatki / eksport`.

Resolver scala parametry i sprawdza zamknięte schematy, przypięte presety, referencje oraz konstrukcję. Wynik jest głęboko zamrożony i zawiera wersję modelu/generatora, profil, transformację, kompletne moduły, efektywne parametry, metryki, stan kluczy, wiązania części i pochodzenie nadpisań. Nie zawiera meshów. Wynikowe `Part[]` są niezależnymi danymi; ich zmiana nie modyfikuje modelu rozwiązanego.

Moduły geometrii: `carcass`, `crowns`, `shelves`, `back`, `fronts`. Jedna funkcja koordynuje je w dotychczasowej kolejności. Profile podblatowy/wiszący/słupek/komoda/regał/szafa nie mają osobnych generatorów. `panel.rect` pozostaje istniejącym pomocniczym typem zgodności, bez dalszej rozbudowy.

Obliczenia wnętrza, głębokości korpusu, świateł, frontów i liczby części pochodzą wyłącznie z `src/domain/cabinet.ts`. Korzysta z nich walidator v1 oraz resolver. Położenia części i zawiasów obliczają pojedyncze moduły. Wspólna funkcja `createPart` przelicza lokalny prostokąt na XYZ. Domyślne wartości v1 mają jedno zamrożone źródło: `src/domain/cabinet-defaults.ts`; używa go także rejestr typu i generowana dokumentacja AI.

## Użycie TypeScript

Wewnętrzny punkt wejścia, bez nowych komend `window.gptmeble`:

```ts
import { resolveCabinet, generateResolvedCabinet } from '../src/engine/cabinet';

const resolved = resolveCabinet({
  id: 'cabinet-1',
  profile: { id: 'base', version: 1 },
  project: { modules: { materials: { carcass: 'white' } } },
  instance: { modules: { dimensions: { width: 800 }, shelves: { count: 2 } } },
}, { materialIds: ['white', 'cream', 'hdf'] });
const parts = generateResolvedCabinet(resolved);
```

Samo `{ id: 'cabinet-1' }` tworzy szafkę według zgodnych z alfą wartości domyślnych. Poziomy dziedziczenia: `defaults@1 -> rodzice presetu -> wybrany preset -> project -> instance`. Nadpisania konkretnej części mają pierwszeństwo przed ogólną polityką modułu; między sobą podlegają tej samej kolejności warstw. Pochodzenie jest dostępne w `provenance`, np. `modules.dimensions.width: instance`.

Brak pola lub `undefined` w wewnętrznym wywołaniu oznacza dziedziczenie. `false` i `0` są wartościami, nie brakiem danych. Puste `modules` i `partOverrides` oznaczają brak zmian. `null` jest odrzucane poza jawnie nullable krawędzią nadpisania części, gdzie usuwa odziedziczoną okleinę. Żadna lista nie jest scalana według indeksu przez ogólny deep merge.

`back.enabled:false` rezerwuje 0 mm, zachowując skonfigurowaną grubość. `fronts.enabled:false` wyłącza fronty i rezerwę ich grubości, zachowując liczbę i klucze. `count:0` jest jawnym usunięciem elementów. Jedyny tryb wieńców w P1 to `between-sides`. Nowe tryby, inne grubości półek/frontów, sekcje i podziały nie są akceptowane jako dodatkowe pola.

## Presety przypięte do wersji

`listCabinetPresets()` zwraca kopie definicji `{schemaVersion:1,id,version,label,extends?,settings}`. Są to nowe **wewnętrzne profile silnika**, odrębne od dotychczasowego publicznego formatu pliku presetu v1 `{id,label,type,typeVersion,params}`. Publiczny format i biblioteka UI nie zmieniają znaczenia.

| Profil @1 | Gabaryty mm | Półki | Fronty | Znaczenie |
|---|---|---|---|---|
| basic | 900 × 2100 × 400 | 5 | 2 | Zamrożona zgodność alfa |
| base | 600 × 720 × 560 | 1 | 1 | Korpus podblatowy, bez nóżek i blatu |
| wall | 800 × 720 × 320 | 2 | 2 | Korpus wiszący, bez zawieszek |
| tall | 600 × 2200 × 600 | 6 | 2 | Słupek |
| dresser | 900 × 800 × 450 | 1 | 2 | Komoda z drzwiami, bez szuflad |
| bookcase | 800 × 1800 × 300 | 5 | wyłączone | Regał |
| wardrobe | 900 × 2100 × 400 | 5 | 2 | Szafa z półkami, bez drążka |

Wspólne: płyta 18, plecy 3, szczeliny 3 mm, materiały jak w alfie. Warianty dziedziczą `basic@1`. Nowa wersja jest nową definicją; nie istnieje niejawne „latest”. Dodatkowe zaufane dane profili przekazuje się w `options.presets`; schema jest walidowany, maksymalnie 100 dodatkowych definicji i 16 poziomów dziedziczenia. Duplikaty id+version, zastępowanie wbudowanego profilu, brak rodzica i cykle są błędami. Struktura i referencje całego katalogu są walidowane; reguły konstrukcyjne sprawdzają końcową konfigurację wybranego profilu po nadpisaniach. Profil bez rodzica dziedziczy domyślne modułów.

## Klucze i nadpisania części

Rodzime ID: `objectId/root/role/partKey`, np. `cabinet-1/root/shelf/s-0`. Stałe części mają `main`, półki `s-N`, fronty `d-N`. `keys` zawiera uporządkowane listy i monotoniczne liczniki. Resolver zwraca go wraz z modelem; **wywołujący musi zachować go i przekazać przy kolejnej zmianie**. Wywołanie bez poprzedniego stanu tworzy nową tożsamość początkową, nie rekonstruuje historii.

Przy zmniejszeniu liczby usuwane są końcowe aktywne klucze, licznik pozostaje. Dodanie przydziela nowe, a zmiana kolejności przenosi istniejące elementy wraz z ich ID i nadpisaniami. Cofnięcie operacji powinno odtwarzać cały poprzedni stan. Generator nie używa UUID, zegara ani globalnego licznika. Liczniki mają techniczny limit miliona i nie zawijają się.

`project.partOverrides` i `instance.partOverrides` są mapami po stabilnym kluczu, np.:

```json
{
  "root/shelf/s-0": {
    "materialId": "cream",
    "grainAxis": "none",
    "name": "Półka specjalna",
    "edges": { "top": null, "left": "ABS 2 mm" }
  }
}
```

Nadpisanie obejmuje wyłącznie materiał, słoje, nazwę i poszczególne krawędzie. Brak krawędzi dziedziczy ją; pusty string jest zachowywany jako jawna etykieta, `null` usuwa. Szerokość, grubość, pozycja, zawias i mesh nie mogą być nadpisane. Błąd nigdy nie jest cicho pomijany. Klucz musi być stałym slotem lub elementem przydzielonym w stanie kluczy. Nadpisanie wcześniej przydzielonego, nieaktywnego klucza pozostaje nieaktywne i jest wymienione w `inactiveOverrideKeys`; nie przechodzi na nową półkę.

`options.materialIds` pozwala sprawdzić wszystkie odwołania, również wyłączone moduły i nieaktywne nadpisania. Bez katalogu resolver sprawdza format ID; obecność materiałów jest zadaniem wywołującego. Dla projektu v1 robi to istniejący `validateProject` przed generowaniem.

## Adapter i granice P1

Adapter v1 jawnie przepisuje wszystkie parametry starego obiektu na warstwę instancji, przypina `basic@1` i wybiera ID `objectId/role/index`. Nie przyjmuje otoczenia projektu, nowszego profilu ani nadpisań P1. Nie migruje projektu i nie dopisuje pól. Stare zasady numerowania po usunięciu/ponownym dodaniu półek zachowują semantykę v1; nie obiecujemy dla nich nowych gwarancji historycznych kluczy.

Publiczny import nadal sprawdza dotychczasowe granice transformacji. Wewnętrzny silnik lokalnych części przyjmuje dowolne skończone transformacje, co zachowuje działanie istniejących pomiarów/adapterów dużych scen bez zmiany limitów importera. Pozycja/obrót pozostają własnością instancji, nie geometrii lokalnej części.

P1 nie publikuje schematu v2, migratora, edytora nadpisań ani zapisu profilu/kluczy w publicznym projekcie. Obsługa sekcji i ich dziedziczenia jest etapem P4. Nadpisania produkcyjne mają działający rdzeń do dalszej integracji P2, ale nie są jeszcze zapisywane przez UI v1. Kolejne etapy: [plan modułów](UNIVERSAL_CABINET.md). Testy regresji używają zamrożonego `tests/fixtures/cabinet-v1.golden.json` z wyniku silnika sprzed refaktoryzacji; nie regenerujemy tego pliku z nowego generatora.
