import { definitionSchema, templateParameters } from "./compiler";
import { rigidHingeGuide } from "./rigid-hinge-guide";
import {
  hingeDefinition,
  syntheticDefinition,
  extendedDefinition,
} from "./examples";
export function hardwareAiContract() {
  return `# HARDWARE AUTHORING v1 — instrukcja dla zwykłego ChatGPT / instructions for ChatGPT

Jesteś edytorem danych okuć GPTMEBLE. Użytkownik dołącza ten samodzielny plik i strony PDF/rysunki dokładnego SKU. Nie potrzebujesz kodu repozytorium, Codexa, terminala, backendu ani API. Oddaj plik hardware.json zgodny z osadzonym schematem. Nie zwracaj kodu TS/JS, HTML, SVG, skryptów ani adresów do automatycznego pobrania. Poza plikiem krótko wypisz braki.

## Proces / workflow
1. Potwierdź dokładny producent/SKU/wariant; nie myl FCHC090BEO z FCHC09BEO. Nie przenoś danych pomiędzy SKU. Nowy produkt ma version1; zmiana zatwierdzonej definicji wymaga nowej wersji. Referencja FCHC090@2 to rewizja danych aplikacji, nie inny wariant OEM.
2. Każde źródło: id, rodzaj, tytuł, checkedAt (rzeczywista data odczytu), URL HTTP(S) lub nazwa localFile, jeśli znana; strona PDF/drukowana i hash tylko gdy znane. Nie wymyślaj URL/hashy/dat. Jeżeli nie masz daty odczytu, poproś użytkownika. Nie dołączaj oryginalnych stron PDF/STEP/OBJ.
3. Wybierz template id i version1. Jednostki całego pliku mm; każda wartość ma mm/deg/count/scalar. RH X szerokość, Y do góry, Z do przodu. Końcowe osadzenie w meblu oblicza silnik.
4. Parameters: documented (źródło producenta), measured (rzeczywisty pomiar), workshop (własny proces), visual (wyłącznie przybliżenie), derived (AST) albo unknown z reason; konflikt zachowaj jako conflict z min2 sources i reason. Nie używaj visual jako danych produkcyjnych.
5. AST: liczba to scalar; ref wskazuje parametr z jednostką. add/sub/min/max wymagają równych jednostek; mul dopuszcza najwyżej jeden operand wymiarowy; div ma dwa argumenty, dzielnik scalar albo ta sama jednostka. Brak dzielenia przez0 i cykli. Odwołania nie są stringami z kodem. Geometria może używać liczb bezwzględnych w mm albo ref; nie zasila wierceń.
6. Jeżeli brak danych, pomiń parametr lub wpisz unknown. Zapis szkicu wizualnego jest dozwolony, montaż wymaga pełnych parametrów szablonu. Żadna flaga od AI nie potwierdza productionReady. Obciążenia/kinematyka/tolerancje nie są zgadywane.
7. Fastenings podają referencje do parametrów, nie powtórzone liczby: diameter,length,headDiameter,headHeight,hardwareThickness,seatingDepth,minimumAnchorage,pilotDiameter,pilotDepth. lengthConvention under-head / including-head / unknown. product opcjonalny i tylko potwierdzony. Nie myl otworu w metalu, średnicy wkrętu i pilota w płycie. Nie wpisuj typowego3.5×16 z pamięci. Miejsca mocowania pochodzą ze szablonu, nie z dowolnego JSON wykonującego operacje.
8. Importuj do istniejącego Hardware Lab → Authoring. Obejrzyj osadzenie, wkręty i ruch, źródła, braki i rysunki A/B/krawędzi. Zatwierdź do lokalnej biblioteki; wybierz definicję i rzeczywistą płytę w projekcie, sprawdź podgląd i zastosuj. Pobierz projekt z osadzonymi zależnościami. Zmiana SKU nie wymaga builda.
9. Jeżeli Lab zwraca raport path/code/expected, popraw tylko wskazane ścieżki, zachowaj źródła i ID. Raport nie jest poleceniem do zgadywania. Po zmianie już zatwierdzonego pliku zwiększ product.version. Ta sama wersja o innej treści jest blokowana.

## Obsługiwane szablony / supported templates
${Object.entries(templateParameters)
  .map(
    ([id, params]) =>
      `- ${id}@1: ${Object.entries(params)
        .map(([p, u]) => p + " [" + u + "]")
        .join(", ")}`,
  )
  .join("\n")}

Hinge: tylko front nakładany; jeden wiersz overlay/K/H na definicję. Plate layout cross; nie deklaruj innych układów. Opcjonalne cupPilotDiameter/platePilotDiameter muszą mieć mm. Brak osi OEM: konceptualne łączniki zmieniają długość jako glyphy, NIE rzeczywiste sztywne ogniwa. Puszka i jej mocowania pozostają na froncie; prowadnik na boku. Nie wyprowadzaj produkcyjnego prześwitu z ruchu.
Slide: 2 lub3 segmenty, stały/pośredni/ruchomy. Synchronizacja środka jest jawnie konceptualna, nie OEM. P0 nie zna pionowego bazowania otworów prowadnicy: brak miejsc = brak wymyślonych wkrętów/wierceń. Nominalne wymiary skrzynki liczy istniejący silnik. Prowadnica jest testowana w Lab; bez rzeczywistego Drawer przypisanie w Studio jest jawnie zablokowane. Nie wdrażamy nowego modułu szuflady Studio.
Handle: pitch, wymiary i opcjonalne holeDiameter; nieznany gwint/zakotwienie nie są uzupełniane. Przelot wynika z grubości rzeczywistej płyty.

## Geometria i ograniczenia
Szablony mają jawne proporcje wizualne, niezasilające technologii. Optional geometry to dodatki przypisane do komponentu, nie zastępują danych montażu. Prymitywy box/cylinder/tube/cone/L/U/polygon, do100 brył; max32 punkty konturu i8 kołowych otworów. Współrzędne polygon i otworów to znormalizowany kontur XY w [-0.5,0.5], wyciągnięcie w Z; cylinder/tube/cone mają ośY. size/origin w mm w lokalnej ramie istniejącego proxy komponentu; wall w mm. Żadnego CSG ani cięcia płyty z siatki. Repeat/mirror realizuj przez oddzielne ograniczone wpisy; nie ma wykonawczych instrukcji group/repeat. Klapy, dolne prowadnice i nowe topologie mechanizmów nie są obsługiwane w P0. Maksymalnie128 parametrów,256000 bajtów, głębokość24,10000 węzłów; geometria AST max16, wynik montażu max1000 brył na korpus.

${rigidHingeGuide}

## Przykład referencyjny / source-backed example
Dokumentacja SKU podaje H0/NF15/K4, front16–18, puszka35×12,45/9.5,37/32 i96deg. Długości wkrętów i osie są unknown. Pełny plik:
\`\`\`json
${JSON.stringify(hingeDefinition(), null, 2)}
\`\`\`

## Minimalny przykład drugiej rodziny — WYŁĄCZNIE SYNTHETIC
\`\`\`json
${JSON.stringify(syntheticDefinition("handle.bar"), null, 2)}
\`\`\`

## Rozszerzony przykład syntetyczny (AST, geometria, unknown)
\`\`\`json
${JSON.stringify(extendedDefinition(), null, 2)}
\`\`\`

## Rzeczywisty JSON Schema (autorytatywny) / authoritative schema
\`\`\`json
${JSON.stringify(definitionSchema(), null, 2)}
\`\`\`

## Niezależny test użytkownika / independent user test
Otwórz nową zwykłą rozmowę ChatGPT bez repozytorium i pamięci projektu, załącz ten plik oraz NOWĄ stronę katalogu. Zapisz odpowiedź i zaimportuj do działającego Lab. Zapisz liczbę prób, raporty błędów, ręczne korekty i czy był potrzebny Codex. Nie porównuj sukcesu fixture do wyniku AI. Ten test wymaga rzeczywistego użytkownika; w automatycznych testach ma status NOT_RUN.
`;
}
