# Hardware Engine v1 — architektura i użycie

Rozbudowa zachowująca ten kontrakt: [TECHNOLOGY_V2.md](TECHNOLOGY_V2.md). Katalog v2 zawiera 95 konfiguracji w 15 rodzinach i osobny plan/operacje v2, szablony technologiczne oraz SVG. Opis pięciu produktów i mapa planned poniżej dotyczą wyłącznie pierwotnego API v1. Nie zmieniono publicznego formatu projektu.

Zakres zlecenia: uniwersalne rodziny okuć dla jednego generatora cabinet, mała biblioteka GTV, pochodzenie i status parametrów, intencje montażu, operacje technologiczne, geometria/ruch/kolizje i testy. Osobna gałąź `feat/hardware-engine-gtv` powstała z `feat/ai-testing-lab` (4c8c760). Bez backendu, dodatkowych bibliotek runtime, płatnego API, scalania i niejawnej zmiany JSON projektu v1.

## Kontrakty

Źródło prawdy: `src/hardware/schema.ts`. Zod strict odrzuca obce pola, nieznane wersje, nieznane rodziny i dane niefinitywne. `librarySchema` sprawdza duplikaty oraz referencje źródeł; walidacja semantyczna dodatkowo sprawdza zakresy, tabele nałożeń i położenia otworów. JSON Schema jest generowany z tych samych definicji, lecz ograniczenia przekrojowe Zod są egzekwowane przez API, nie wyłącznie statyczny JSON Schema.

- `library.v1.schema.json`: producent/SKU/wersja, wersja rodziny, wariant, nominalne/rysunkowe/zmierzone wymiary, układ mm, grubość płyty z zakresem zastosowania, minimalny luz, obciążenie z jednostką odniesienia i warunkami, wymagane mocowania oraz profil rodziny. Unknown zawiera przyczynę, bez pola value. Known ma status, źródła i notatkę. Dane zmierzone pozostają unknown do czasu pomiaru.
- `plan.v1.schema.json`: **osobny dokument** `hardwareSchemaVersion:1`, cabinetId i intencje. Wersja produktu obowiązkowa. Dopuszczone są hinge/handle/slide; każda wskazuje stabilne ID płyty i sectionId. Klucze intencji/montaży są ograniczone do ASCII bez ukośnika, aby nie tworzyć kolizji ścieżek. Wersja ta obsługuje sekcję root. Import planu nie jest komendą importu publicznego projektu.
- `model.v1.schema.json`: wersjonowana, zamknięta reprezentacja wyniku generatora rodziny: własne bryły podglądu, bryły kontrolne, punkty/płaszczyzny i mechanika z osobnym statusem dokładności. Generator waliduje także wynik, w tym ortonormalność układów. Skok prowadnicy jest obliczany w jednym miejscu i używany przez assembly.
- `operation.v1.schema.json`: plan wiercenia/frezowania związany z partId, hardwareId, nazwą powierzchni i lokalnymi współrzędnymi. Każdy parametr technologiczny jest faktem; brak średnicy blokuje produkcję. Rodzaje: through, blind, edge, cup, pilot, counterbore, countersink, groove. Brak kodu, CSG i swobodnych instrukcji zmiany siatki.
- Schematy punktów/płaszczyzn montażowych obejmują stabilny klucz, pozycję/początek i jednostkową normalną z własnym statusem. `generateFamily` wyprowadza je z parametrów rodziny. Nie powtarzamy tabel rozstawów w kodzie montażu.

Parametry rodzin są zamknięte, a nie dowolnym słownikiem. Nieobsługiwane rodziny istnieją w mapie architektonicznej, ale ich SKU nie przejdzie walidacji do chwili implementacji właściwego profilu/generatora. Nowy SKU istniejącej rodziny jest wersjonowaną konfiguracją, bez nowej gałęzi kodu po SKU.

## Moduły i przepływ

```mermaid
flowchart LR
  P1[ResolvedCabinet] --> C[generateResolvedCabinet]
  L[Walidowana biblioteka SKU] --> F[Generator rodziny]
  I[Osobny plan intencji] --> A[resolveHardware]
  C --> A
  F --> A
  A --> M[Operacje i wymagania mocowań]
  A --> V[Własne bryły podglądu]
  A --> K[Bryły kontrolne i ruch]
  V --> T[Adapter Three.js]
  K --> S[SAT i przestrzeń ruchu]
```

`assembly.ts` wywołuje istniejący generator płyt raz. Zachowuje formatki, pozycje, materiały i ID, również przez adapter cabinet.basic v1. Nie zmienia starego renderera ani dotychczasowej animacji v1; nowa mechanika obowiązuje wyłącznie w jawnym laboratorium/sidecar. Projektowane szuflady są na razie wymiarami współpracującymi i obwiednią; nie dodajemy drugiego generatora szafki ani fikcyjnych produkcyjnych płyt szuflady.

`families.ts`: pięć wspólnych profili/generatorów (zawias puszkowy, prowadnica kulkowa, uchwyt, wkręt, konfirmat), oddzielne `visual`, `control`, `mounts`, `planes`. Podgląd nie jest odwzorowaniem detali OEM. Śruba to wałek nominalny; brak główki daje częściową bryłę kontrolną. Rodzina 2-/3-segmentowych prowadnic obsługuje nieruchomy, ruchomy i opcjonalnie pośredni człon.

`operations.ts`: jeden układ UVN dla płyt XY/YZ/XZ, front/back to +N/−N lokalnej grubości. Dla boku YZ: U=Z, V=Y, N=X. Otwór przelotowy otrzymuje głębokość z płyty; pozostałe sprawdzane są na przebicie. Kontrola uwzględnia promień, końce rowka, rodzaj powierzchni, nieistniejące płyty i duplikaty ID. Niekompletna operacja pozostaje w planie i diagnostyce, bez zgody na produkcję. `machining.ts` buduje osobne obwiednie operacji i porównuje je m.in. z wkrętami; nieznane wymiary raportuje osobno. Otwory współosiowe z pogłębieniem wymagają jawnego, ograniczonego kontaktu, jeżeli kontroluje się je razem.

`motion.ts`: stabilny identyfikator ruchu wiąże front, puszki i uchwyt bez względu na kolejność intencji. Zawias ma ograniczenie kąta i jawny model zastępczy obrotu z przesunięciem; brak udokumentowanych ogniw nie jest ukrywany jako dokładny obrót wokół jednej osi. Prowadnica: nominalny wysuw ruchomej części i szuflady, połowa wysuwu części pośredniej jest przybliżeniem. Model uwzględnia globalną pozycję i obrót szafki dokładnie raz na granicy świata.

`collision.ts`: sweep-and-prune, następnie 15 osi SAT dla OBB. Tolerancja 0–1 mm, domyślnie0,05; progi kontaktu nie zwiększają dozwolonej głębokości otworu. OBB płyty jest dokładnym prostopadłościanem, okucie przybliżeniem lub częściową bryłą. Wyniki: collision, potential, intended, unknown. Zamierzone kontakty mają parę ID i ograniczony region; wnętrze uproszczonego mechanizmu nie jest automatycznie zaliczane jako bezkolizyjne. Otwór jest wyłączony tylko z kolizji ze swoją płytą, nie dowolną inną.

Kontrola całego zakresu ruchu obejmuje oba końce, do360 kroków i zachowawcze AABB zamiatania z naddatkiem analitycznym między próbkami dla zastępczego zawiasu. Inne mechanizmy pozostają w pozycji zamkniętej w czasie badania jednego ruchu. Zewnętrzne ściany/meble można dostarczyć jako bryły świata; uchwyty są częścią obwiedni ruchu. Zamiatanie może zgłaszać nadmiarowe kandydaty. **Nie certyfikujemy braku kolizji rzeczywistej kinematyki, wytrzymałości ani CNC.** Dokładność bryły i mechanizmu jest jawna nawet przy braku wykrytych kontaktów.

Limity: 100 intencji, 10 zawiasów na grupę, 5000 operacji w walidatorze, 2000 brył w kontroli kolizji, do360 kroków ruchu. Większy zestaw wymaga podziału, nie cichego pominięcia brył. Laboratorium ogranicza wklejany plan do256 kB.

## Uruchomienie i przykład API

Node24, `npm ci`, `npm run dev`, adres `http://127.0.0.1:5173/?hardwareLab=1`. Domyślny adres otwiera dotychczasowy edytor. Wybierz zawias/uchwyt albo prowadnicę, zmień postęp ruchu, sprawdź zakres, wklej plan, pobierz wynik i aktualną dokumentację AI. Zły import zachowuje ostatni prawidłowy stan; laboratorium nie zapisuje sidecar w lokalnym projekcie v1.

```ts
import { resolveCabinet } from './src/engine/cabinet';
import { resolveHardware, poseAssembly, inspectMotionRange } from './src/hardware';
// Jawnie osobne wejścia; przykłady JSON są w examples/hardware/.
const cabinet = resolveCabinet(cabinetInput);
const assembly = resolveHardware(cabinet, hardwarePlan);
const posed = poseAssembly(assembly, { [assembly.motions[0].id]: 0.5 }, walls);
const range = inspectMotionRange(assembly, assembly.motions[0].id, walls, 24);
```

Dokumentacja AI, biblioteka, schematy, przykłady i raport braków: `npm run schema`. Pobierany jeden plik `public/hardware/AI_GUIDE.md` pochodzi z bieżących definicji, wszystkich faktów i schematów. Nie zmieniaj go ręcznie. Publiczne instrukcje projektu v1 nadal uczciwie wskazują okucia jako nieobsługiwane w tamtym kontrakcie.

## Kolejność dalszych prac

1. Uzyskać brakujące karty/odpowiedzi techniczne i pomierzyć produkty, szczególnie piloty, mocowania, tolerancje i kinematykę. Dodać status measured z protokołem pomiaru.
2. Wprowadzić rzeczywisty moduł szuflad i zagnieżdżone sekcje wewnątrz jednego cabinet, korzystając z istniejących stabilnych wiązań. Dopiero wtedy produkcyjne płyty i wiercenia ruchomych części prowadnic.
3. Rozszerzać rodziny etapami: inne K/H i mocowania zawiasów, pozostałe długości prowadnic, uchwyty/gałki, podpórki i złącza, nogi/zawieszki, push, prowadnice ukryte.
4. Zaprojektować jawny publiczny kontrakt projektu v2 lub wersjonowaną komendę sidecar z historią i migracją. Nie doklejać pola do JSON v1.
5. Osobny benchmark wizualny/pomiarowy kinematyki, kontrola wielu jednoczesnych ruchów i precyzyjniejsze bryły dla potwierdzonych przypadków. Oryginały modeli tylko z udokumentowaną zgodą redystrybucji.
Integracja E1: [CABINET_E1.md](../CABINET_E1.md) opisuje jawny zapis intencji
wyposażenia w projekcie v2, główny inspektor i istniejący viewport. Kontrakty
sidecar v1/v2 i publiczny projekt v1 opisane poniżej pozostają obsługiwane.
Reguła poglądowego rozmieszczenia ma własne źródło; nie zastępuje danych producenta.
