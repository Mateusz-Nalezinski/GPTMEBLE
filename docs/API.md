# API v1 · wdrożone w v0.1.0-alpha

Aktualne rozszerzenie: [wspólne i niestandardowe fronty, wpust, klapy góra/dół](STUDIO_CUSTOM_FRONTS.md). Jawny frontVersion2, jeden Cabinet i wspólne komendy. Niepotwierdzone okucia pozostają wymaganiami.

**Drzwi przestrzeni:** [layoutVersion3](STUDIO_DOORS.md) w projekcie3 i `await api.resolveSectionDoors(cabinetId)`. Stabilne fronty, wspólne części, technologia i rysunki; v1/v2 bez zmian.


**Mocowania wnętrza:** [kontrakt layoutVersion2](INTERIOR_MOUNTING.md),
`await api.resolveInteriorMounts(cabinetId)` zwraca powiązane z rewizją operacje,
BOM, geometrię mocowań, diagnostykę i Drawing DTO, bez mutacji/historii.

**Studio interior v3:** [kontrakt i użycie](STUDIO_INTERIOR.md). Nowe funkcje
`getSchemaV3`, `validateProjectV3`, `resolveLayout` oraz komendy
`upgrade_project_v3`/`set_cabinet_layout` są jawnym rozszerzeniem. Dotychczasowe
schematy v1/v2 i generowane instrukcje AI pozostają bez zmian. `Project`/import
Supported obsługuje także v3; strict `validateProject` nadal oznacza v1,
a `validateProjectV2` akceptuje tylko dotychczasowe v1/v2.

API jest publicznym kontraktem danych i funkcji TypeScript. Nie wymaga serwera. Wszystkie zmiany projektu z UI i importu przechodzą przez `ProjectApi.execute`. Wersja funkcji: `API_VERSION = '1.0.0'`; wersja danych projektu i typów: `1`.

## Fasada

```ts
import { createApi } from '../src/api';
const api = createApi(); // albo createApi(validatedProject)

// Podgląd bez mutacji snapshotu, historii, subskrypcji ani zapisu:
const command = { op: 'update_params', payload: { id: 'cabinet-1', params: { width: 1000 } } };
const preview = api.preview(command);
if (preview.ok) api.execute(command, { expectedRevision: preview.revision });

api.execute({ op: 'update_params', payload: { id: 'cabinet-1', params: { width: 1000 } } });
api.query({ op: 'get_parts' });
api.query({ op: 'generate_cutlist' });
api.serializeProject(); // string JSON z wcięciami
api.importText(json); // limit, usunięcie pojedynczego ogrodzenia, parse, walidacja, commit
api.validateProject(unknownInput); // wynik walidacji bez mutacji
api.getSchema(); // { apiVersion, project, command }
api.listTypes();
api.describeType('cabinet.basic');

const stop = api.subscribe(() => console.log(api.getSnapshot().revision));
stop();
const glb = await api.query({ op: 'export_model', payload: { format: 'glb' } });
```

W przeglądarce `window.gptmeble` udostępnia bieżącą instancję. `getSnapshot()` zwraca zamrożony snapshot dla `useSyncExternalStore`: `{project, revision, canUndo, canRedo, doorAngles}`. Zapytania projektu i wyniki komend zwracają niezależne kopie. Klienci nie modyfikują snapshotu.

Komendy i zapytania zwracają `{ok:true, revision, data, warnings}` lub `{ok:false, errors:[{code,path,message}], warnings}`. `validateProject` i `parseProject` zwracają taki sam wynik walidacji bez `revision`. `export_model` i `exportModel(format, opened?)` są asynchroniczne i zwracają `ApiResult<Blob>`; pozostałe zapytania są synchroniczne. Niepoprawny stan początkowy konstruktora zgłasza wyjątek. Jest to kod źródłowy w repo, bez osobnego pakietu npm w alfa.

`preview(input)` jest synchronicznym, addytywnym rozszerzeniem fasady. Przyjmuje
te same komendy mutacji i atomowy `batch` co `execute`, przez ten sam prywatny
etap `prepare` i `validateSupportedProject`. Zwraca niezależny zamrożony projekt
oraz bieżącą rewizję; odrzuca `undo`, `redo` i stan widoku `set_door_angle`.
Nie publikuje snapshotu ani nie zmienia historii. `execute(input,
{expectedRevision})` odrzuca przestarzały wynik przed mutacją. Opcjonalny argument
nie jest polem JSON ani nową wersją schematu komendy. Starzy klienci mogą nadal
wywoływać `execute(input)`. JSON v1/v2 i domyślne `createApi()` pozostają zgodne.
Studio tworzy osobny dokument startowy przez `studioProject()`; nie zmienia
domyślnych wartości rejestru dla innych klientów.

## Dane i walidacja

Projekt: `schemaVersion:1`, `units:'mm'`, `id`, `name`, `materials[]`, `objects[]`, `assumptions[]`. Obiekt: `id`, `type`, `typeVersion:1`, `position:[x,y,z]`, `rotationYDeg`, `params`. Materiał: `id`, `name`, `color:'#rrggbb'`, opcjonalnie `textureAsset:'asset:local-id'`. Alfa zachowuje referencję asset, nie pobiera URL i nie renderuje tekstur; zwraca ostrzeżenie. Nowe materiały i presety są wyłącznie danymi.

Schematy strukturalne Zod są źródłem [schematu projektu](../public/schema/project.v1.json), [komend](../public/schema/command.v1.json) i [presetu](../public/schema/preset.v1.json). Generowanie: `npm run schema`. Test sprawdza zgodność opublikowanego schematu i Zod oraz walidację przykładu przez AJV 2020-12. JSON Schema opisuje strukturę i granice pól. Reguły między polami, referencje, unikalność ID i limit wynikowych części są dodatkowo sprawdzane przez `validateProject` i stanowią obowiązkową część kontraktu.

To samo polecenie generuje [jeden kontrakt AI w Markdown](AI_CONTRACT.md) i tekst zgodności [CHATGPT_PROMPT.txt](CHATGPT_PROMPT.txt). `createAiDocumentation()` w `src/ai/contract.ts` odczytuje rejestr typów i jego defaults, schemat projektu, wspólne definicje reguł `src/domain/cabinet.ts` oraz capability list. Zawiera też instrukcje modyfikacji, przykłady i jawne ograniczenia. `createGptInstructions()` pozostaje aliasem zgodności tego samego dokumentu. UI kopiuje ten tekst albo pobiera go jako `GPTMEBLE-AI.md`. CI odrzuca rozbieżność plików z generatorem. [Instrukcja użytkownika](CHATGPT.md) opisuje import, a [benchmark](../benchmarks/README.md) ocenę odpowiedzi zwykłego ChatGPT bez API.

Limity: import 2 MiB (UTF-8), maksymalnie 200 obiektów, 5000 wynikowych części, 100 materiałów, 100 założeń po 1000 znaków. Wymiary dodatnie do 20000 mm, grubości do 100 mm, plecy od 0 mm, współrzędne od -100000 do 100000 mm, obrót od -360 do 360°, półki całkowite 0–100, fronty 0/1/2, szczeliny 0–50 mm. Wszystkie liczby muszą być skończone. ID mają 1–80 znaków, pierwszy alfanumeryczny, pozostałe alfanumeryczne oraz `._-`; ID obiektów i materiałów są unikalne w swoich kolekcjach. Nazwa projektu ma 1–150 znaków, materiału 1–100. Nieznane typy, wersje i dodatkowe pola są odrzucane. Nie ma niejawnej migracji: jedyną obsługiwaną wersją jest 1.

Import nie wykonuje kodu. Obsługuje sam JSON lub dokładnie jeden blok ogrodzony znacznikiem `json` (także bez etykiety). Błąd importu pozostawia projekt, rewizję i historię bez zmian. Poprawny import jest pojedynczą operacją undo. UI pokazuje założenia i ostrzeżenia przed zatwierdzeniem.

## Geometria i formatki

Jednostki: mm. X = szerokość, Y = wysokość, Z = głębokość; front +Z. Początek obiektu: lewy dolny tylny narożnik. Dodatni obrót Y jest prawoskrętny; np. `[x,y,z]` przy 90° staje się `[z,y,-x]`, potem dodawana jest pozycja obiektu.

`cabinet.basic` wymaga `width, height, depth, thickness, backThickness, shelfCount, doorCount, gap, materialId, frontMaterialId, backMaterialId`. Wymiary W/H/D obejmują nakładane plecy i fronty. Bez cokołu i nóżek. Wszystkie trzy referencje materiałów muszą istnieć, nawet gdy dany element jest wyłączony.

- Głębokość korpusu `C = D - backThickness - (doorCount > 0 ? thickness : 0)`.
- Boki: `C × H`, grubość T, pełna wysokość. Ich Z zaczyna się za plecami.
- Góra i dół między bokami: `(W - 2T) × C`, grubość T.
- Półki: `(W - 2T) × C`, grubość T. Światło między płytami `S = (H - (shelfCount + 2)T)/(shelfCount + 1)`; półka i (od 0) zaczyna się na `Y = T + (i+1)S + iT`.
- Plecy, jeśli grubość > 0: `W × H`, na Z=0.
- Fronty, tylko gdy n > 0: szerokość `(W-(n+1)gap)/n`, wysokość `H-2gap`, grubość T, tylna płaszczyzna na Z=`backThickness+C`.
- Dodatnie muszą pozostać szerokość wnętrza, C, S i wymiary frontu. Testy obejmują również wartości tuż ponad granicami.
- Zawias lewego/jedynego frontu jest na lewej krawędzi przedniej płaszczyzny; prawego na prawej. Zakres podglądu 0–110°. Obrót nie zmienia projektu ani BOM.

Przykład 900 × 2100 × 400, T=18, plecy=3, półki=5, fronty=2, gap=3 generuje dokładnie 12 części: boki ×2, wieńce ×2, półki ×5, plecy, fronty ×2. Front: 445,5 × 2094 mm, korpus: 379 mm głębokości.

`panel.rect` wymaga `width, height, thickness, materialId, grainAxis, edges`. `grainAxis`: `width | height | none`; `edges` jest zamkniętym obiektem z opcjonalnymi `top,bottom,left,right` (etykiety obrzeża do 80 znaków). Grubość jest w Z. Położenie dotyczy lewego dolnego tylnego narożnika, nie środka.

`Part` ma `id, objectId, role, name, width, height, thickness, plane, position, size, materialId, grainAxis, edges`, opcjonalnie `hinge:{pivot,direction,maxAngleDeg}`. Wymiary i pozycja są lokalne względem obiektu. ID: `objectId/role/index` (np. `cabinet-1/shelf/0`), stabilne przy zmianie wymiarów i parametrów pozostałych części. `size` podaje gabaryty XYZ, a `width/height/thickness` lokalny prostokąt formatki:

| plane | lokalna szerokość | lokalna wysokość | grubość | użycie |
|---|---|---|---|---|
| xy | +X | +Y | +Z | front, plecy, panel |
| yz | +Z | +Y | +X | bok |
| xz | +X | +Z | +Y | półka, góra, dół |

Top/bottom dotyczą dodatniego/zerowego końca lokalnej wysokości, left/right zerowego/dodatniego końca lokalnej szerokości. Dlatego przednia krawędź boku to `right`, a półki `top`. Korpus ma okleinę przedniej krawędzi `ABS 1 mm`; front wszystkie cztery. Kierunek słojów: boki/fronty wzdłuż wysokości, poziome części wzdłuż szerokości, plecy bez kierunku. W alfa są to jawne domyślne dane generatora; własne ustawienia słojów i oklein udostępnia panel prostokątny. Opisy ABS są przykładowymi etykietami.

Lista formatek ma po jednym wierszu na stabilne ID, `quantity:1`, materiał (ID i nazwa), grubość, słoje, cztery okleiny. Długość kolumny CSV/UI = lokalne `height`, szerokość = lokalne `width` (bez sortowania wymiarów). Wymiary nominalne, bez korekty pod grubość obrzeża. Transformacja obiektu i otwarcie drzwi nie zmieniają wymiarów produkcyjnych.

## Komendy

Każda komenda ma dokładnie `{op, payload}`. Pełne warianty i granice są w schemacie komend.

| op | payload |
|---|---|
| create_project | `{id,name}`; pusty projekt z wbudowanymi materiałami |
| import_project | pełny projekt v1 |
| add_object | pełny obiekt danego typu |
| update_params | `{id,params}`; częściowe, znane parametry właściwego typu |
| set_transform | `{id,position:[x,y,z],rotationYDeg}` |
| remove_object | `{id}` |
| duplicate_object | `{id,newId}`; przesunięcie kopii o szerokość + 100 mm w X |
| set_material | pełny materiał; dodaje lub zastępuje po ID |
| batch | tablica 1–200 komend modyfikujących; bez batch, undo/redo i stanu drzwi |
| undo / redo | `{}` |
| set_door_angle | `{id,angle}`; stan widoku szafki, 0–110°, poza historią projektu |

Batch pracuje na kopii, sprawdza wynik całego zestawu i zatwierdza jedną rewizję. Błąd dowolnej komendy lub walidacji wycofuje wszystko i nie usuwa redo. Poprawna mutacja projektu usuwa redo. Historia obejmuje ostatnie 100 stanów i jest sesyjna. Undo/redo zwiększa monotoniczną rewizję i zamyka fronty. Błędne operacje nie powiadamiają subskrybentów. Stan drzwi powiadamia UI, ale nie zwiększa rewizji projektu. Aliasy `add_panel/add_cabinet` nie są dodatkowymi komendami; UI używa `makeObject` + `add_object`.

Zapytania `{op}`: `get_project`, `get_parts`, `generate_cutlist`, `list_types`. `validate_project` przyjmuje `payload:unknown`, `describe_type` `payload:'cabinet.basic'|'panel.rect'`, `export_model` `payload:{format:'glb'|'obj',opened?:boolean}`. Obiekty żądań query są typowane w TypeScript; runtime JSON Schema dotyczy mutacji. Przyszły transport musi dodatkowo walidować opakowanie zapytań i zapewnić autoryzację.

## Biblioteki, zapis i eksport

Rejestr opisuje typ, wersję, polską etykietę, kategorię, schemat parametrów, defaults, UI hints, zaufany generator, walidator strukturalny i identyfikator podglądu. Formularz inspektora powstaje z tych definicji. Nowy typ wymaga dodania zaufanego modułu i rozszerzenia zamkniętego kontraktu; JSON nie rejestruje wykonywalnych generatorów.

Preset v1: `{id,label,type,typeVersion,params}`. Import/eksport dotyczy pojedynczego presetu, biblioteka lokalna ma limit 100 presetów/2 MiB i unikalne ID. Preset nie zawiera transformacji ani definicji materiałów; odwołania materiałów i całą konstrukcję sprawdza API przy dodaniu do projektu. Brakujący materiał jest błędem, bez cichej podmiany presetów. Wbudowane materiały: biały, krem, HDF i przykładowy dąb (bez deklaracji zgodności z dekorem producenta). Własne kolory są edytowalne.

LocalStorage: `gptmeble.project.v1`, `gptmeble.presets.v1`. Zapis po 350 ms od zmiany, ręczny natychmiast. Wyjątki i limity są obsłużone. Historia/stany otwarcia nie są utrwalane. Uszkodzony projekt przy uruchomieniu powoduje wczytanie przykładu z komunikatem; stary zapis jest zachowany do pierwszej zmiany lub ręcznego zapisu.

JSON zachowuje cały model parametryczny. CSV: separator `;`, UTF-8 z BOM, CRLF, każda komórka cytowana, podwojenie cudzysłowów; początkowe `=,+,-,@` także po białych znakach/kontrolnych otrzymują apostrof przeciw formułom arkusza. GLB: metry, kolory materiałów, osobne nazwane części i transformacje. OBJ: mm, geometria bez MTL. Eksportery ładowane dopiero na żądanie. Domyślne eksporty mają zamknięte fronty; opcjonalny stan otwarty jest dostępny przez API (`opened:true`). Render i eksport przeliczają jednostki na swojej granicy, silnik pozostaje w mm.

## Kolejne adaptery

Docelowe REST `/v1/types`, `/v1/schema`, `/v1/projects`, `/v1/projects/{id}/commands`, `/validate`, `/cutlist`, `/export` i MCP tools powinny delegować do tego samego API. W alfa nie ma HTTP/MCP, autoryzacji sieciowej ani zależności od konkretnego klienta AI. Okucia, wiercenia, relacje, złącza i kontrola konstrukcyjna wymagają kolejnych jawnych wersji kontraktu.

Obowiązujący plan rozwoju: [jeden uniwersalny cabinet](UNIVERSAL_CABINET.md). Nowe moduły są na tym etapie architekturą, nie polami akceptowanymi przez v1. Nie zmieniono znaczenia ani wymaganych pól `cabinet.basic` i `panel.rect`.

### Wewnętrzny rdzeń P1

`src/engine/cabinet` udostępnia `resolveCabinet`, `resolveCabinetV1`, `generateResolvedCabinet`, `listCabinetPresets` i `reconcileCabinetKeys`. To działający interfejs TypeScript silnika, nie rozszerzenie publicznych komend ani formatu projektu. Każda szafka alfa już korzysta z resolvera i tych samych modułów geometrii. Profile P1 mają odrębne wersje definicji; publiczny plik presetu v1 i UI pozostają zgodne. Dziedziczenie, pochodzenie, klucze, dozwolone nadpisania i przykłady: [CABINET_P1.md](CABINET_P1.md). Publiczne schematy v1 i dokumentacja AI pozostają bez zmian, ponieważ nowe wejście modułowe nie jest jeszcze formatem importu.

## Ocena AI — osobny kontrakt benchmarku

`src/benchmarks` udostępnia katalog, `createBenchmarkPrompt`, `evaluateResponse`, `verifyCase`, `createBenchmarkReport`, `compareReports` i `parseResponseFile`. Wspólne funkcje działają w przeglądarce i CLI, nie wymagają DOM, Three ani backendu. Format próby i wyniki są osobnym wersjonowanym kontraktem benchmarku i nie dodają pól do projektu v1. JSON Schema pliku odpowiedzi: [benchmarks/response.schema.json](../benchmarks/response.schema.json).

Zwrócone przez model `{status:'unsupported',features:[...],reason}` lub `{status:'rejected',reason}` są oceniane przez AI Lab, a nie importowane jako projekt. Poprawny projekt nadal przechodzi przez zwykły walidator i API. Wykrycie błędnego JSON/parametru w odpowiedzi modelu jest błędem AI; błąd referencji zestawu lub nieaktualnych oczekiwań jest błędem schematu benchmarku; nieprawidłowa geometria poprawnego wzorca jest błędem silnika. Każdy rekord przechowuje oryginalny kontrakt, zestaw, model/wersję/serię i surowy tekst. Replay nie zmienia tych metadanych i nie tworzy bieżącego rankingu.


## Wewnętrzne API okuć — osobny kontrakt

`src/hardware` udostępnia zamknięte schematy biblioteki, planu i operacji, `generateFamily`, `resolveHardware`, `poseAssembly`, `inspectMotionRange`, `inspectOperations`, `inspectMachining`, `checkFastening` i `checkCollisions`. To czysty TypeScript bez Three/DOM, komponowany z jednym generatorem cabinet P1. Adapter `src/render/hardware.ts` i opcjonalne `?hardwareLab=1` prezentują wynik. JSON projektu v1, jego komendy, historia i eksporty pozostają zgodne; plan hardwareSchemaVersion:1 nie jest akceptowany jako pole projektu. Szczegóły, ograniczenia i instrukcje: [Hardware Engine](hardware/HARDWARE_ENGINE.md), [GTV](hardware/GTV_CATALOG_ANALYSIS.md), [raport](hardware/IMPLEMENTATION_REPORT.md).
# Rozszerzenie E1 — jawny projekt v2

Dotychczasowy kontrakt v1 opisany poniżej pozostaje obsługiwany i zamrożony.
Wyposażenie w głównym edytorze używa jawnego projektu v2 i nowych komend:
[CABINET_E1.md](CABINET_E1.md). Schematy wejścia:
`public/schema/project.v2.json`, `public/schema/command.v2.json`;
przykład `examples/cabinet-equipment.v2.json`. `validateProject`/`parseProject`
pozostają walidatorami v1; aplikacja korzysta z `validateSupportedProject`/
`parseSupportedProject`. `api.getSchemaV2()`, `previewUpgradeV2()` i
`resolveEquipment(cabinetId)` udostępniają nowy zakres bez backendu.

Kontynuacja [CABINET_E1_CONSTRUCTION.md](CABINET_E1_CONSTRUCTION.md):
`api.previewEquipment(intent)` oblicza bez mutacji/historii wymagania, poprzedni
i nowy BOM, zmienione części i liczbę operacji. Zwrócona rewizja musi odpowiadać
projektowi przed zastosowaniem komendy. Nowe półki/połączenia wymagają jawnych
`policy:"cabinet-core@1"`, `catalogueVersion:"2.1.0"`; starszy basic-door@1
zachowuje2.0.0. Zapis Drawer nie jest jeszcze publiczną funkcją.


## FRONT COMPLETE — jawne frontVersion3 i runtime zestawu v2

Nowe pola wymagają schemaVersion3/layoutVersion3/frontVersion3.
[Quick Start](FRONT_QUICK_START.md), [pełny kontrakt](FRONT_AI_CONTRACT.md)
i [raport](FRONT_COMPLETE_IMPLEMENTATION.md). v1/v2 i stare fronty nie migrują
przy odczycie. set_cabinet_layout pozostaje wspólną komendą zmian, z preview,
kontrolą rewizji i undo. api.setFrontOpening(partId|assemblyId,0..1) zmienia tylko
stan widoku; bez rewizji, historii i zmiany formatek. HF otwiera się jako zespół;
dwa skrzydła niezależnie. Stary set_door_angle obejmuje cały korpus i czyści
lokalne nadpisania.

resolveSectionDoors zwraca dodatkowo frontAssemblies (masa, płyty bazowe, braki,
cztery poziomy gotowości) i frontHardware (wybór z uzasadnieniem, operacje,
komponenty, mocowania i źródła). front-hardware@1 jest polityką częściowego
doboru, nie kwalifikacją nośności. Ruch nowych klap jest koncepcyjny.

hardwareSystem z mode manual osadza dokładną definition authoringVersion2,
front.system@1. Tryby auto/generic/none nie zawierają definicji. Import jest
zamknięty, walidowany i przenośny. Stare opakowanie hardwareProjectVersion1
oraz Hardware Authoring v1 pozostają obsługiwane. Schemat:
public/schema/hardware-front-system.v2.json. [Instrukcja generowana](hardware/authoring/FRONT_SYSTEM_AI_CONTRACT.md).
