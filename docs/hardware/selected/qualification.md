# Wspólny kontrakt kwalifikacji wszystkich wybranych okuć
Status: specyfikacja dokumentacyjna; nie nowe schema ani implementacja. Wykorzystaj istniejący Hardware Engine, ResolvedCabinet, authoringVersion 1/2, rigidModel i poseAssembly. Jeden model zasila 3D, SVG, BOM, operacje i kolizje.
## Praktyczny standard właściciela – 2026-12-13

Decyzja nadrzędna dla odbioru pojedynczych okuć GPTMEBLE. Poniższe kryteria zastępują sprzeczne wymagania starszej specyfikacji dotyczące szczegółów wkrętów, fizycznej próby, dokładnych osi i obwiedni ruchu. Historyczne dane oraz bramki dokładnej kwalifikacji OEM pozostają odrębne. Nie zmieniaj kontraktów JSON ani istniejących statusów wyłącznie w celu poprawienia licznika.

### Wkręty i montaż
- Wspólna istniejąca biblioteka MATRIX@1: GP3516SBO 3,5×16 mm do puszek oraz GP3517SBO 3,5×17 mm do prowadników, jeśli zgodne z rodzajem mocowania. [Puszka](https://matrixpolska.pl/wkrety-wng/11-matrix-wkret-35-x-16-5902188456455.html), [prowadnik](https://matrixpolska.pl/wkrety-wng/5-matrix-wkret-35-x-17-5901478523693.html). To standard warsztatowy projektu, nie twierdzenie o certyfikowanej zamienności OEM. Mocowania specjalne (EURO, INSERTA, EXPANDO itp.) pozostają zgodne z wymaganiami okucia.
- Najważniejsze: rzeczywisty środek i kierunek wkręcania, strona płyty, rozstaw, nominalna średnica i długość. W typowej płycie 18 mm stosujemy krótkie wkręty ok. 16–17 mm. Model to prosty trzpień i orientacyjny łeb; nie modeluj gwintu ani nie poszukuj dokładnych wymiarów łba, stożka, gniazda lub konwencji długości. Ich brak sam w sobie nie blokuje PASS.
- Kontrola przebicia i kolizji ma być prosta i konserwatywna: użyj nominalnej długości z uzasadnionym zapasem na niepewność, rzeczywistej grubości i strony płyty. Nie deklaruj dokładnej penetracji, jeśli jej nie zmierzono. Jeżeli nie można wykluczyć przebicia, niezgodności mocowania lub kolizji wkrętów przeciwległych, ostrzeż i ogranicz taką konfigurację; nie skracaj samowolnie wkrętu ani nie przesuwaj kotwy. Nie zakładaj automatycznej zgodności z płytą 16 mm.
- Rysunki montażowe są nadrzędne: potwierdzone położenie puszki, średnica i głębokość, pozycje i rozstaw wkrętów oraz prowadnika, odległości od krawędzi i obowiązkowe otwory technologiczne. Zwykłe wkręty mogą mieć znacznik środka wkręcania zamiast otworu pilotującego. Brak opcjonalnego pilota nie blokuje PASS; obowiązkowych otworów nie zgaduj ani nie eksportuj fikcyjnych danych CNC.

### Model i ruch
Zachowaj istniejące uproszczone modele 3D, jeśli są prawidłowo osadzone i rozpoznawalne. Ruch poglądowy: poprawna pozycja zamknięta, kierunek otwierania, sensowna animacja i katalogowy maksymalny kąt (lub skok dla odpowiedniego okucia). Dokładne osie OEM, tor pośredni, potwierdzona translacja stanu otwartego, szczegółowe bryły i fizyczna próba nie są wymagane do praktycznego PASS, jeśli nie są konieczne do potwierdzenia montażu. Symulacja nie jest gwarancją prześwitu ani braku kolizji podczas ruchu; konfiguracje wymagające takiego dowodu ogranicz.

### Odbiór PASS (zakres deklarowany)
1. Działa w głównym edytorze, poprawne położenie i dobór kompatybilnego okucia/prowadnika/mocowania.
2. Rysunki płyt pokazują potwierdzone miejsca wiercenia i wkręcania; wymagane otwory mają poprawne wymiary; kompletny BOM.
3. Prosty model i poglądowe otwieranie do katalogowego maksimum; zapis/odczyt zachowuje definicję.
4. Podstawowa kontrola mocowania i adekwatne testy celowane przechodzą. Zakres obsługiwany jest jawny; konfiguracje niezweryfikowane nie są automatycznie zatwierdzane.
5. PASS nie oznacza certyfikacji OEM, pełnego sweep ani fizycznej próby. Nie oznaczaj PASS bez dowodu spełnienia praktycznych kryteriów; NOT_RUN nie jest PASS.

### Kolejność i ekonomia pracy
Zamykaj kolejno 11 wybranych kart (najpierw Blum 71B3550, 71B3650, 71B3750, potem 71B7550, 79B3558, trzy PRESTIGE H04, SILENTO PRO 155, HCKT 45 i HORIZON SC). Dodatkowe FCHC090/080/070 nie zastępują kart PRESTIGE. Najpierw oceń istniejącą implementację; jeżeli spełnia nowe kryteria, zaakceptuj bez zmian kodu. Poprawiaj wyłącznie rzeczywiste braki. Brak wymaganych wymiarów montażowych lub kompatybilności pozostaje blokerem: zapisz raz i przejdź do następnej karty. Uzupełniaj istniejące demo hinge-matrix-showcase.v3.json. Nie przerysowuj wszystkiego, nie twórz nowej architektury ani nowego systemu statusów. Testy celowane podczas implementacji, pełna regresja w wymaganym CI przed integracją. Bez ponawiania pełnego lokalnego E2E i osobnych commitów z wynikiem CI. Bez rozpoczęcia AVENTOS i szuflad w bieżącym zadaniu; bez merge i deploy bez zgody.

## Wcześniejsza specyfikacja (stosować tylko w zakresie zgodnym z decyzją powyżej)

### Dane obowiązkowe na SKU / wariant
- identity: producer, SKU, revision, family, variant, handing, finish, sourceRefs (URL, edycja, strona, figura, data odczytu, hash jeśli pobrano plik); dowód osobno dla każdego wymiaru.
- fit: rzeczywisty wymiar światła W/H/D po odjęciu pleców, przegród, cofnięć, nie gabaryt zewnętrzny; grubości podpór/frontu, NF/FA, szczeliny, min/max szerokości/wysokości/głębokości, masa łącznie z uchwytem wg OEM, obciążenie i warunki, przeszkody, zakres regulacji.
- parts: stabilne klucze, liczby L/P, obudowa, ogniwa, sprzęgła, maskownice, mocowania, wszystkie wkręty i elementy konieczne; osobno w komplecie/dokup.
- geometry: obrys każdego członu i grubość, bryły uproszczone box/cylinder/L/U/polygon, własne kotwy w mm, dokładność per bryła; rozdziel mesh wizualny od OBB kontrolnych.
- operations: partId, surface, lokalne UVN, rodzaj (cup/pilot/blind/through/groove), środek, normalna, średnica, głębokość, tolerancja, źródło, warunki; pilot unknown ≠ średnica otworu w okuciu. Wkręt: średnica, długość, łeb, stożek, gwint, materiał, kierunek, stos mocowania i zapas do lica. Nie zgaduj.
- motion: parent/child, osie i ich pozycje, ograniczenia, końce, translacja/obrót, sztywne człony, domyk i push jako stany; skok rzeczywisty oddzielnie od NL, nie zakładaj AV=0. Dla sprzężonych ogniw pełna pętla lub zmierzona trajektoria ze statusem measured. Próbki co 5–10° i blisko kontaktów; dla prowadnic 0/25/50/75/100%. Nie wyznaczaj osi z niezwymiarowanych zdjęć.
## Priorytet właściciela: zamknięcie i maksymalne otwarcie (2026-12-13)
Dla każdego dokładnego SKU i konfiguracji montażowej najpierw opracować dwa udokumentowane stany skrajne: CLOSED (p=0) i FULLY_OPEN (p=1). To podstawowy cel modelu użytkowego; nie wymaga odtwarzania wszystkich wewnętrznych detali ani sprężyn OEM. Dokładność montażu i stanów skrajnych jest ważniejsza od fotograficznej geometrii i dokładności toru pośredniego.
1. Pozyskać rysunek zamknięty i otwarty z instrukcji planowania/montażu OEM (rzuty boczne, przekroje, wymiarowany kąt, wysuw, obwiednia, ewentualnie ogranicznik). Zidentyfikować SKU, rewizję, numer strony i datum. Jeżeli rysunek nie jest wymiarowany, nie odczytywać z niego dokładnych osi; szukać CAD dla właściwego SKU lub zmierzyć egzemplarz. Sam kąt nie dowodzi położenia frontu.
2. CLOSED: pełna pozycja i orientacja frontu/skrzynki względem korpusu; rzeczywiste szczeliny, nałożenie/wpust, cofnięcie, powierzchnie mocowania, wszystkie kotwy; mechanizm nie przenika płyt poza przewidzianą obróbką.
3. FULLY_OPEN: potwierdzony kąt lub rzeczywisty skok oraz przesunięcie frontu/skrzynki (nie tylko kąt); położenie ramion, obwiednia i prześwit, wszystkie końce połączone z właściwymi kotwami; uwzględnić ogranicznik. Rozróżnić maksymalny zakres samego okucia od zakresu możliwego w danej zabudowie. Nie zmniejszać po cichu deklarowanego maksimum: zgłosić przeszkodę.
4. Między stanami stosować istniejący poseAssembly i modele sztywnych członów; jeśli brak pełnych osi/toru OEM, dopuścić lekką animację koncepcyjną pośrednią, jawnie oznaczoną jako approximate. Nie rozciągać sztywnych ramion, nie odrywać mocowań, nie przesuwać punktów wiercenia. Jeżeli nie da się uzyskać sensownego połączenia, pokazać dwa potwierdzone stany bez fałszywej animacji. Nie wymagać pełnego CAD ani odwzorowania tłumika do odbioru podglądu.
5. Oddzielny status dokumentacyjny endpoint-ready: oba stany potwierdzone w tej samej konfiguracji, kąt/skok oraz położenie i obwiednia ze źródła lub pomiaru, test p=0 i p=1 zaliczony. Nie jest to nowy publiczny kontrakt JSON ani zmiana istniejących bramek. Mechanics-ready nadal wymaga potwierdzonego toru i sweep; production-ready nadal wymaga technologii i pełnej kontroli. Jeżeli tor jest koncepcyjny, kontrola kolizji pośrednich jest orientacyjna, a nie gwarancją.
| Rodzina | Stan zamknięty | Stan maksymalnie otwarty |
|---|---|---|
| PRESTIGE / CLIP top, szerokokątne, narożne | pozycja frontu, puszki i prowadnika, NF/FA, szczeliny | rzeczywisty kąt dla SKU i położenie frontu; przy szerokokątnym także prześwit przy 90° dla szuflady |
| HORIZON / HK top / HK-XS | pionowy front i złożone ramię | kąt zgodny z wariantem i ogranicznikiem, położenie końca ramienia oraz dolnej krawędzi |
| HF top | dwie płyty, szczelina środkowa | kąty obu płyt i położenie ruchomego przegubu środkowego |
| HS top | pionowy front | pozycja ponad korpusem, kąt i wysunięcie, przestrzeń nad szafką |
| HL top | pionowy front | przesunięcie Y/Z i równoległość do położenia zamkniętego, prześwit nad frontem |
| Prowadnice i szuflady systemowe | skrzynka całkowicie wsunięta, szczelina frontu | udokumentowany rzeczywisty wysuw, położenie ruchomych profili, pozostające zazębienie/zakład |
| Push / TIP-ON | pozycja zamknięta i luz aktywacji | pozycja odskoku jako dodatkowy stan oraz maksimum właściwego mechanizmu |
Testy obowiązkowe dla każdego SKU: p=0/1 i powrót do p=0, lewy/prawy, zmiana rozmiarów tylko w dopuszczonym zakresie, pomiar końcowej pozycji, kąt/skok, zgodność 3D/SVG z montażem, kontrola przeszkód w stanach skrajnych; próbki pośrednie dla orientacyjnej kontroli. Jeśli brakuje dowodu jednego stanu, endpoint-ready=PARTIAL. Nie nazywać samego kąta potwierdzoną geometrią otwarcia.

## Przeliczenia i geometria
mm, X szerokość, Y wysokość, Z głębokość, front +Z, lokalnie lewy dolny tylny narożnik. Dla boku UVN U=Z,V=Y,N=X z właściwą stroną; przelicz datum czoła/tyłu tylko raz. Lewy/prawy to odbicie geometrii i normalnych, nie zamiana znaku na losowej osi. NF wyliczyć z faktycznej krawędzi i podpory; przy 18 mm i szczelinie 3 mm pełne nałożenie 15 mm tylko gdy geometria tego wymaga, półnakładanie zależy od podziału, nie wymuszać 7,5. Wpust wymaga osobnego datum cofnięcia. Nie dziedziczyć tabel FCHC do ECHC.
Szuflady: LW=światło korpusu; rozróżnij szerokość wewnętrzną skrzynki od zewnętrznej. NL nominalna długość prowadnicy, SKL długość skrzynki. Metalowy system może wymagać dna/tyłu 16 mimo korpusu 18. Nigdy nie zaokrąglaj tolerancji OEM do całego mm. Ruch całej skrzynki wraz z frontem, mocowaniem i uchwytem; część nieruchoma na korpusie. Zamknięty front ma szczelinę, wysuw do rzeczywistego końca, nie teleport.
## Bramki (niezależne)
design-ready: pełne wymiary i fit; mechanics-ready: dowody osi/trajektorii i całego sweep; ordering-ready: komplet SKU/ilości i kompatybilność; production-ready: wszystkie operacje i wkręty potwierdzone, brak kolizji, fizyczna próba. Unknown blokuje tylko odpowiednią bramkę, nie staje się 0. Konflikt źródeł: C, nie wybieraj wygodniejszej liczby. Każdy wymiar nieznany pozyskać z aktualnego arkusza CAD/rysunku technicznego lub pomiaru rzeczywistej próbki; przy pomiarze podać SKU/partię, narzędzie, dokładność, 3 powtórzenia i zdjęcie z datum. Zakaz oryginałów OEM w publicznym Git bez licencji.
## Testy akceptacyjne wspólne
1. Fixture 18 mm, gap 3 mm, lewy/prawy, dwuskrzydłowy, korpus obrócony i przestawiony; sprawdzenie wszystkich kotew, normalnych, otworów i zgodności BOM/3D/SVG.
2. Min−1/min/max/max+1 dla każdego ograniczenia, testy grubości 16/18/19 i rzeczywistego HDF; brak danych ma zwracać jawne missing. Dla push także cofnięcie i skok aktywacji; nie utożsamiać szczeliny obwodowej z głębokościową.
3. Sweep z przegrodą, półką, ścianą, uchwytem, sąsiednimi frontami, sufitem; przy szufladach również otwarte drzwi i stabilność wysokości. Brak przenikania poza jawnie dozwolonym kontaktem.
4. Wkręty we wszystkich przewidzianych miejscach (PRESTIGE H04 4+2), poprawny łeb i długość, brak wyjścia przez płytę, kolizji wkrętów z obu stron przegrody.
5. Zmiana GTV↔Blum i soft↔push przelicza formatki, otwory, ruch, BOM; nie zostawia starych operacji. Manual pozostaje manual. Nie zmieniaj historycznego JSON; wersjonuj nowe presety.
6. Ręczna kwalifikacja po montażu próbnej szafki: zamknięta/otwarta, skrajne regulacje, masa, rzeczywiste otwory; dokumentuj wyniki. Test syntetyczny ≠ pomiar OEM.
7. npm run schema i drift, lint, typecheck, unit, test:hardware, geometria, build, e2e i pozostałe wymagane CI wg REPOSITORY_WORKFLOW. Nie oznaczaj PASS bez uruchomienia.
