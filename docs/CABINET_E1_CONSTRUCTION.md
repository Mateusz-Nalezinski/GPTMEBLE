# E1 — podparcie, połączenia i zestaw NF15

Status: **E0 PARTIAL / E1 PARTIAL / E2 PARTIAL (wyłącznie przygotowanie wewnętrzne)**.
Nie ma zatwierdzenia produkcyjnego. Dokument rozszerza historyczny przekrój
[CABINET_E1.md](CABINET_E1.md), nie zmienia znaczenia `basic-door@1` ani katalogu2.0.0.

## Kontrakt i uruchomienie

`npm ci`, `npm run dev`, główny edytor → **Wyposażenie i wiercenia**.
Nowe włączenie proponuje `cabinet-core@1` i katalog`2.1.0`; dopiero **Zastosuj
wyposażenie** zapisuje pojedynczą transakcję. Starsze wyposażenie ma przycisk
**Podgląd nowych reguł korpusu** i nie aktualizuje się samo. Podgląd zawiera
poprzedni/nowy zestaw, wymagania, liczbę operacji i zmienione formatki. Anulowanie
niczego nie zapisuje. Zmiana rewizji projektu unieważnia stary podgląd.

`api.previewEquipment(intent)` to odczyt bez mutacji/historii. Komenda
`set_cabinet_equipment` nadal jest wspólna dla UI i importu. Publiczny projekt v1
i historyczne fingerprinty nie zmieniają się. Nowe pola są dostępne wyłącznie
w jawnym projekcie v2 / nowej regule; niezgodne pary policy/catalogue są błędem.

Przykłady generuje `npm run schema`: [półka regulowana](../examples/cabinet-adjustable.v2.json),
[półka stała](../examples/cabinet-fixed.v2.json). Krótki
[Quick Start](CHATGPT_QUICK_START.md) korzysta z rzeczywistych domyślnych i przykładu.
Pełny schemat pozostaje w [AI_CONTRACT_V2.md](AI_CONTRACT_V2.md). Nie obliczaj otworów w ChatGPT.

## Zweryfikowany zestaw zawiasu

Dokumentacyjnie potwierdzony **GTV ZM-FCHC090BEO@1, prowadnik H0**:
NF14/K3, **NF15/K4**, NF16/K5; front16–18, puszkaØ35/głębokość12,
rozstaw45, odsunięcie linii9,5; prowadnik37 od przedniej krawędzi i32 **pionowo**,
kąt na rysunku96°. Zawias i prowadnik tworzą jeden zestaw. Pilot do wkrętuØ2;
głębokości i dokładny dobór wkrętów pozostają unknown. Ø5 z rysunku euro nie
zastępuje pilota do wkrętu w wersji BEO. Nie wykorzystujemy zakresu regulacji do
rozszerzania pustych komórek NF/K. Kinematyka pozostaje przybliżona.

Źródło: [oficjalna karta GTV, PDF2](https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf),
SHA256 `b90fd2f5276cf8aebefdfbd8db443c374362cafad83c7866e1b801a4ff23485f`;
[dokładna strona produktu](https://gtv.com.pl/produkt/ZM-FCHC090BEO/), kontrola2026-12-05.
To **inny symbol niż ZM-FCHC09BEO** z katalogu2025; nie tworzymy aliasu i nie
przepisujemy starego wpisu. W przejrzanym katalogu95 konfiguracji nie było
kompletnego NF15; nowy SKU zamyka tę konkretną lukę. Przejrzano również
[kartę BICN, PDF2/druk39](https://assets.gtv.com.pl/assets/attachments/karta_techniczna/Karta_techniczna_2020_40-41.pdf)
(SHA256 `83533f9592a8a2f68a6a7651a924555b8ec3fbafe7cb3f62d80cae7aa38d1015`):
H0/NF15/K3 i H2/NF15/K5 są wypełnione, ale kolejny SKU nie jest obecnie potrzebny.
Pełny lokalny katalog788 stron był audytowany wcześniej; w tej kontynuacji
ponownie porównano odpowiednie rysunki rodzin i obie karty wizualnie.

`plateLayout` rozróżnia inline/cross; brak pola zachowuje historyczne inline.
Opcjonalne `cupPilotDiameter`/`platePilotDiameter` przenoszą udokumentowane fakty
nowej konfiguracji do wspólnego montażu; stare fakty pozostają niezmienione.
To jawne, zgodne wstecz rozszerzenie profilu rodziny hardware, nie zmiana JSON v1 mebla.
Generator nie posiada gałęzi po SKU. `resolveHingeFit` sprawdza realne nałożenie,
grubość frontu, puszkę i głębokość prowadnika. Nie certyfikuje prześwitu w ruchu.

## Półka

`shelves: {kind:"fixed"|"adjustable", support?, clearance?, gridPitch?}`.
Brak modułu oznacza półki stałe. Ustawienie dotyczy wszystkich półek root;
indywidualne nadpisania i przegrody/sekcje nie są jeszcze wdrożone.

Stała półka korzysta z wybranego systemu połączeń korpusu. Regulowana otrzymuje
nominalny luz1 mm/stronę w **tym samym** generatorze, rendererze i cutliście.
Wysokość półki pozostaje niezmieniona; pięciopoziomowa siatka ±2×pitch jest
zakotwiczona w aktualnej osi podparcia, a na krańcach przycinana do światła.
Domyślne32 mm i37 mm od końców głębokości to jawna polityka warsztatowa,
nie narzucona norma GTV. Brak automatycznego przestawiania poziomu półki.

Automatyczny wybór korzysta z **MR-TDL011-01@2**: nominalna wysokość styku3,75
wynika z połowy rysunkowegoØ7,5 walcowego podparcia bez nakładki (katalog druk256/
PDF258). Jest faktem derived, nie zmierzonym pasowaniem. Wersja@1 z nieznanym
stykiem pozostaje zachowana i nie jest automatycznie podmieniana przy ręcznym wyborze.
Nie wyprowadzamy średnicy/głębokości otworu z trzpieniaØ5/długości7,7.
Wymagany nominalny luz na kołnierz i tolerancje wymagają potwierdzenia.

Dwa boki, dwie kolumny, po jednej obsadzonej wysokości → cztery podpórki.
`occupiedRows` odróżnia obsadzone otwory od pustych: szablony generują wszystkie
otwory, ale bryły, BOM i wymagania mocowań liczą wyłącznie obsadzone rzędy.
Pomijanie `occupiedRows` zachowuje stare zachowanie osobnych planów technologii.
Podpórki i inne okucia uczestniczą w istniejących kolizjach. Dodatkowe porównanie
otworów na tej samej płycie sygnalizuje sąsiedztwo zawiasu: unknownØ oznacza
unknown, a8 mm to tylko warsztatowy promień przeglądu, nie średnica ani zgoda na montaż.

## Korpus i dobór

`carcass: {system:"confirmat"|"dowel"|"cam"|"none", connector?}`.
Brak systemu oznacza niewybrane połączenia. Dwa miejsca na wspólnej głębokości,
50 mm od końców, środkowa oś w grubości płyty — reguła warsztatowa@1.
Każda para bok–wieniec / bok–stała półka przechodzi przez istniejący `joint`:
operacje obu rzeczywistych płyt mają wspólną stację. Dla regulowanej półki
nie powstają konfirmaty. Wiercenia, UVN/A/B/krawędzie, materiały i oznaczenia
unknown przechodzą do tego samego Drawing DTO/SVG. Brak potwierdzonego
pogłębienia łba/pilota nie jest uzupełniany wartościami warsztatowymi.

Mimośród emituje niepełne operacje z unknownUV i wymaganie zgodnego trzpienia.
Nie dobieramy trzpienia z podobnego symbolu ani nie udajemy kompletnego zestawu.
Właściwe reguły kołków/konfirmatów nadal wymagają kwalifikacji materiału i pasowania.

`requirements-rank@1`: najpierw bramka rodziny/znanej geometrii/zakresu, następnie
jawne `auto.preferred` (maks.10 wersjonowanych referencji), konflikty źródeł,
kompletność danych/gotowości, na końcu stabilny klucz producent/SKU/wersja.
Wynik nie zależy od kolejności tablicy. Ślad `selections` zawiera kandydatów,
odrzucenia, punktację i wybraną referencję. Ręczny wybór nie przechodzi na auto
po niezgodności. Generic nie generuje fikcyjnych wierceń, none jest jawne.
Ranking nie zastępuje walidacji nieznanych obciążeń i śrub. Basic-door@1 zachowuje
poprzedni dobór dla odtwarzalności projektów. Limit100 montaży zgłasza blokadę,
bez cichego częściowego połączenia korpusu.

## E2 — rzeczywista skrzynka, przygotowanie wewnętrzne

`resolveDrawer(cabinet,input,slide)` i moduł `generateDrawerParts` generują pięć
rzeczywistych płyt w `generateResolvedCabinet(cabinet, clearance, drawers)`.
Nominalna konstrukcja `box-between-sides@1`: boki pełnej wysokości, dno między
bokami, przednia/tylna ścianka ponad dnem. To reguła warsztatowa, bez rowka i złączy.
Wspólne `resolveBallSlideFit` obsługuje dotychczasowe prowadnice i nowe wymagania
skrzynki: szerokość z luzów prowadnicy, ograniczenie szerokość/długość, głębokość,
wysokość i znany tylny luz. Stare obliczenia nie są skopiowane do drugiego generatora.

Stabilne ID `<cab>/root/drawer/<key>/<role>`, odrzucanie duplikatów, skrzynki
nieprzeliczonej po zmianie szafki oraz przecięć z istniejącymi płytami. **Nie ma
jeszcze publicznego zapisu Drawer, głównego UI, frontu zewnętrznego, wierceń do
rzeczywistych boków ani spięcia ruchu skrzynki. E2 nie jest ukończone.**

## Braki i następny krok

Generowana lista pól: [CORE_COMPLETENESS.md](hardware/CORE_COMPLETENESS.md).
Do potwierdzenia kartą lub pomiarem fizycznym:

- FCHC090: głębokości pilotów, wkręty (średnica, łeb, długość, gwint, zakotwienie),
  tolerancje i nośność/liczba zawiasów dla materiału oraz masy frontu; osie ogniw i rzeczywisty ruch.
- MR-TDL: rzeczywista wysokość styku/tolerancjaØ7,5, otwór/pasowanie/głębokość,
  kołnierz i luz, nośność z warunkami, zabezpieczenie przed wypadnięciem półki.
- Konfirmaty: przelot/pilot/głębokość/pogłębienie, minimalna krawędź i nośność
  dla materiału/grubości; kołki: pasowanie, podział osadzenia, klej i tolerancje.
- Mimośród: potwierdzona para z trzpieniem, bazowanie od krawędzi, osie, średnice
  i głębokości, zakres grubości; obecne dane nie uzasadniają gotowego montażu.
- Drawer: pionowa baza otworów obu części prowadnicy PRESTIGE, wymagane
  mocowania i tylny luz, konstrukcja dna/złączy, zewnętrzny front i luzy; następnie
  wiązanie pięciu płyt z istniejącą mechaniką i wspólnym UI/JSON, z jawną migracją.

Najpierw uzupełnić powyższe dane i zatwierdzić pary montażowe, następnie per-shelf
stabilne klucze/sekcje i pełne E2. Nie publikujemy oryginalnych PDF ani modeli OEM.
Wykonane testy, ograniczenia i punkt wznowienia są w rejestrze realizacji.
