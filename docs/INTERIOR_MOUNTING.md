# Automatyczne mocowanie półek stałych i przegród

> Następna kontynuacja: [drzwi przestrzeni](STUDIO_DOORS.md). Layout3 zachowuje fixed-joints@1 i dołącza istniejącą technologię drzwi; nie oznacza nowych, potwierdzonych wkrętów do zawiasów.


2026-12-06. Kontynuacja zaakceptowanego widoku korpusu z PR#12. Użytkownik
zlecił zamknięcie mechanizmu połączeń na konfirmaty i klasyczne kołki oraz
wspólny wzór: okucie → mocowania → operacje na płytach → oznaczenia i rysunki.
Nie rozwijamy w tej zmianie drzwi, szuflad, kolejnego laboratorium ani katalogu SKU.
Baza `b9e833c`, gałąź `feat/studio-cabinet-workspace`; przed zmianami fetch nie
wykazał nowszych commitów ani lokalnej pracy użytkownika.

## Co działa

Nowa półka lub przegroda automatycznie otrzymuje dwa połączenia, po dwa łączniki
na połączenie. Krawędzie półki wiążą się z bokiem albo przegrodą; końce przegrody
z wieńcem albo półką. Zagnieżdżenie wykorzystuje faktyczne płyty wspólnego silnika,
nie listę ręcznie ustawionych śrub. Zachowano formatki, geometrię i ID płyt.

Kliknij korpus, dodaj moduł, otwórz **Mocowania** we właściwościach. Domyślne
**Automatycznie** proponuje konfirmaty. Jeśli druga płyta zasłania przeciwną
powierzchnię w miejscu wejścia konfirmatu, wybiera kołki i pokazuje uzasadnienie.
Przy zbyt wąskim module auto próbuje kołka o pasującym zasięgu nominalnym;
ręcznie wskazany niepasujący konfirmat pozostaje konfliktem.
Nie jest to analiza dostępu całego narzędzia lub kompletnej kolejności składania.
Można jawnie wybrać konfirmaty, kołki, zestaw mieszany lub brak mocowań, w całym
korpusie lub indywidualnie dla modułu. Brak nadpisania dziedziczy system korpusu.

Wyświetlane są liczby łączników i operacji, BOM, diagnostyka oraz **Pokaż mocowania
przez płyty w 3D**. Rysunki wierceń obejmują rzeczywiste formatki modułu i jego
podpór; są dostępne w tym samym inspektorze, z powiększeniem w osobnym oknie,
do pobrania jako SVG i Drawing DTO JSON.
Można pobrać cały wynik montażu wraz z BOM, źródłami, identyfikatorami, operacjami
i śladem doboru. Cofanie/ponawianie, zapis projektu, import, kopia/usunięcie korpusu,
zmiana wymiarów i położenia używają tych samych komend API.

## Kontrakt i zgodność

Projekt pozostaje jawnym **schemaVersion3**, ale nowa technologia wymaga
**layoutVersion2**. Nie zmieniono znaczenia dawnych układów layoutVersion1,
v1/v2 projektu, instrukcji AI ani biblioteki produktów. Istniejący układ1 nie
otrzymuje po cichu wierceń przy odczycie: ma przycisk **Włącz automatyczne mocowania**.
Dodanie nowego modułu również jawnie zapisuje nowy układ. Migracja w jednym
`set_cabinet_layout`/batch zachowuje wszystkie wymiary, ID i stare półki.

```json
{
  "layoutVersion": 2,
  "cabinetId": "cabinet",
  "mounting": {
    "policy": "fixed-joints@1",
    "catalogueVersion": "2.1.0",
    "system": "auto"
  },
  "modules": [
    {"id":"divider","kind":"partition","target":"root"},
    {"id":"shelf-left","kind":"shelf","target":"divider.left"},
    {"id":"shelf-right","kind":"shelf","target":"divider.right"}
  ]
}
```

[Cały przykład projektu](../examples/cabinet-mounted-interior.v3.json).
`mounting.system`: auto/confirmat/dowel/confirmat-dowel/none. Opcjonalne
`module.mounting.system` nadpisuje go; usunięcie pola przywraca dziedziczenie.
`mounting.confirmat` i `.dowel` przyjmują istniejące auto/manual/generic/none.
Auto korzysta z istniejącego deterministycznego requirements-rank@1, preferencji
wersjonowanego profilu i bramki nominalnej geometrii. Manual zachowuje referencję
po błędzie, generic/none nie tworzą fikcyjnych brył ani wierceń.

Preferencje fixed-joints@1: GTV WK-CF0750-01@1 oraz KOL-DREW-KG15-8X30@1;
nie są deklaracją zatwierdzonego zestawu produkcyjnego. Inny produkt można wybrać
w zaawansowanym panelu; nieznany SKU lub zła rodzina powoduje diagnostykę.

Schematy generuje `npm run schema`: [projekt](../public/schema/project.v3.json),
[komendy](../public/schema/command.v3.json). Zod strict odrzuca obce pola,
wersje, niefinitywne/ujemne dane. Nie ma importu skryptów, CSG ani geometrii z JSON.

```ts
const result = await api.resolveInteriorMounts("cabinet");
// Odczyt powiązany z revision i snapshotem; bez historii lub zapisów.
// Wynik: parts, connections, mounts, operations, visual, selections,
// billOfMaterials, diagnostics, drawings, sources, readiness.
```

Wewnątrz UI `setInteriorMounting`/`setModuleJointSystem` budują te same komendy,
co import. Wyniki są cache'owane wyłącznie dla głęboko zamrożonych projektów.
Modyfikowalne wejście TypeScript przelicza się ponownie. Cache nie zastępuje walidacji.

## Jeden wzorzec montażu zamiast odciskania meshów

`hardware/technology/paired-mount.ts` instancjonuje wspólny szablon produktu
na **dwóch** wskazanych płytach. Wykorzystuje istniejące familyTemplates,
instantiateTemplate, faceSpace i Drawing DTO. Dotychczasowy joint technology v2
również korzysta z tego samego instancjonowania; zachowuje historyczne operacje.

Nowy resolver `engine/cabinet/interior-mounts.ts` rozpoznaje styki z faktycznych
Part. Z jednego montażu wyprowadza operacje, identyfikatory mocowań, uproszczone
bryły i obwiednie. Renderer/eksport nie liczą rozmieszczenia ponownie. Zachowano
jeden generator Cabinet; mocowania nie są dodatkowymi formatkami.

Konfirmat ma przelot w podporze, pilot w krawędzi modułu oraz osobną operację
osadzenia łba. Kołek ma powiązane otwory nieprzelotowe w obu płytach. Wszystkie
operacje zawierają stabilne partId/hardwareId, A/B lub krawędź, UVN, wejście,
kierunek, fakty średnicy/głębokości i źródła. Konwersja do świata następuje raz;
przesunięcie lub obrót całego mebla nie zmienia zapisanych lokalnych UVN.

3D pokazuje lekkie modele nominalne łączników, bez gwintów. Płyty nie są poddawane
odejmowaniu brył. Otwór technologiczny nie jest wyprowadzany z przecięcia siatek:
średnica gwintu nie określa pilota, a długość wkrętu nie określa głębokości otworu.
Dla przyszłego zawiasu można wykorzystać te same szablony/układy/operacje oraz
powiązać jego mocowania. Nie oznacza to wdrożenia nowych mocowań zawiasów teraz.

## Reguły układu i kolizje

fixed-joints@1 to jawna polityka warsztatowa: dwie stacje50 mm od końców wspólnej
głębokości, oś w połowie grubości mocowanego modułu. Zestaw mieszany ma osobne
stacje kołków82 mm od końców. Nie są to dane producenta ani potwierdzone minimalne
odstępy konstrukcyjne. Zbyt mała przestrzeń daje konflikt zamiast cichego pominięcia.

Deterministyczna kolejność stabilnych connectionId i próby przesunięcia stacji
0,+32,−32,+64,−64,+96,−96,+128,−128 mm pozwalają ominąć nominalne obwiednie innych
łączników. Przesunięcie dotyczy obu płyt jednocześnie, ID stacji nie zmienia się.
Nie ruszamy położenia półki, przegrody lub gabarytu mebla. Brak wolnej stacji
pozostawia jawny konflikt. Ręczne konfirmaty pod przeciwną półką nie stają się kołkami.

Istniejąca kontrola technologii sprawdza UVN, powierzchnie, kierunek, głębokość,
przebicie, margines i pozostały materiał. Istniejący SAT sprawdza nominalne
obwiednie łączników względem płyt i innych łączników. Zamierzony kontakt obejmuje
wyłącznie konkretny łącznik i jego dwie wskazane płyty, w ograniczonym obszarze.
Nie wyłącza kolizji z innymi płytami. Kompletne obwiednie operacji podlegają kontroli
przecięć; własne pogłębienie łba i własny przelot są jawnym wyjątkiem.
Unknown średnicy/głębokości uniemożliwia pełną kontrolę danego wiercenia;
`unresolvedOperations` wymienia takie operacje. Brak wykrytej kolizji nie certyfikuje
fizycznego montażu ani nośności. Limit100 modułów,800 łączników na korpus;
pozostałe ograniczenia technologii i brył kontrolnych pozostają obowiązujące.
Podgląd SVG ma istniejący limit500 operacji na formatkę; ponad limit pokazuje
komunikat i zachowuje pobranie pełnego Drawing DTO, bez pomijania operacji.

## Pochodzenie danych i dokładne braki

Nie dodano nowych SKU ani nie zmieniono zamrożonych faktów katalogu2.1.0.
Źródła i wcześniejsze hashe są w bibliotece; raport montażu dołącza je wraz
z fixed-joints-v1 i user-workshop-drilling-v1.

- WK-CF0750-01: nominalnie7×50, główkaØ10/Hex4 z katalogu druk272/PDF274.
  [Strona GTV](https://gtv.com.pl/produkt/WK-CF0750-01/) ponownie sprawdzona
  2026-12-06 potwierdza7×50 i Hex4, bez pełnego procesu wiercenia.
- Kołki KOL-DREW: zachowano nominalne wymiary z wcześniej zarchiwizowanej
  [karty producenta](https://assets.gtv.com.pl/assets/attachments/karta_techniczna/KOL-DREW.pdf),
  SHA256 `5d08b72729e4b1ed5422a1988453799f45e7a782163822103ab26cb5c5019160`.
  Ponowny odczyt przez narzędzie WWW nie był dostępny; nie deklarujemy nowej
  niezależnej weryfikacji karty ani fizycznego pomiaru.
- Nadal brakuje potwierdzonych średnic przelotu/pilota i głębokości, geometrii
  osadzenia łba, tolerancji, materiałów/zakresu grubości, minimalnych odległości
  i nośności konfirmatów. Dla kołków: średnic/pasowania otworów, podziału osadzenia,
  luzu na klej, typu kleju, tolerancji, dopuszczalnych materiałów i obciążeń.

Braki pozostają unknown i znakiem „?” na rysunku. Wyśrodkowany kołek3D jest tylko
przybliżonym podglądem; nie ustala połowy długości jako głębokości wiercenia.
Niepasujący nominalny podgląd bez znanego podziału osadzenia blokuje wybór.

Zaawansowane **Własne parametry wiercenia** pozwalają wpisać potwierdzony proces
warsztatowy: przelot/pilot/głębokość konfirmatu, osadzenie/kąt łba, otwór i obie
głębokości kołka, tolerancję, margines i pozostały materiał. Są zapisywane jawnie
w `mounting.drilling`, z oddzielnym źródłem użytkownika. Puste pole = unknown,
nie zero. Osobne
`dowelHostInsertion` określa osadzenie kołka i wpływa na jego położenie3D.
Głębokość otworu nie jest utożsamiana z głębokością osadzenia: może obejmować
luz na klej. Bez osadzenia podgląd pozostaje przybliżony i jawnie niekompletny.
Zbyt krótka suma otworów, osadzenie poza otworami albo przebicie są diagnozowane.
Te pola nie awansują danych produktu do zweryfikowanych danych producenta.

`placementReady` dotyczy wyłącznie rozwiązanego nominalnego układu.
`machiningReady` dotyczy kompletności/sprawdzenia zadanych operacji;
`productionReady` pozostaje **false**. Rysunki zawsze oznaczają brak zatwierdzenia
wykonawczego. Nie kwalifikowano wytrzymałości, fizycznego montażu, klejenia,
dostępu wkrętarki, narzędzi, CNC ani całego mebla do produkcji.

## Odbiór i dalsza granica

Wyniki rzeczywiście wykonanych kontroli oraz identyfikatory commitów są w
[rejestrze](IMPLEMENTATION_STATUS.md). Testy obejmują niezależne współrzędne
wierceń półki i przegrody, zagnieżdżenie, przeciwne półki, przesunięcie stacji,
BOM, źródła, konflikty, brak danych, migrację, historię, zapis i główny edytor.

Ten etap domyka działający mechanizm automatycznych połączeń półek stałych
oraz przegród w zakresie danych nominalnych i jawnego procesu warsztatowego.
Pełna kwalifikacja produkcyjna wymaga wymienionych danych i prób fizycznych.
Półki regulowane, zawiasy, prowadnice i nowe rodziny montażu pozostają osobnymi
zadaniami; nie twórz drugiego generatora ani nie dodawaj CSG w przeglądarce.

## Wyniki i zrzuty implementacji

Commit kodu/testów/schematów: `9574cb9`. Lokalnie407/407 jednostkowych,
130/130 regresji okuć,58/58 w pełnym przebiegu przeglądarkowym oraz6/6 po
końcowych doprecyzowaniach; lint/typecheck/schema/build PASS. Dokładne warunki,
wcześniejsze błędy i pomiary opisuje rejestr. Pełny zdalny wynik każdej rewizji:
[Checks PR#12](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/12/checks).

![Mocowania w głównym edytorze](screenshots/interior-mounting/desktop.png)

![Uproszczone modele mocowań przez płyty](screenshots/interior-mounting/fasteners.png)

![Powiększony rysunek rzeczywistej półki z oznaczeniami brakujących danych](screenshots/interior-mounting/drawing.png)

[Zrzut telefonu](screenshots/interior-mounting/mobile.png).
