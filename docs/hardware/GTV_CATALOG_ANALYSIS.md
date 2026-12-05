# Analiza katalogu GTV i mapa rodzin

Rozszerzenie analizy i biblioteki do 95 konfiguracji: [GTV_EXPANSION_SOURCES.md](GTV_EXPANSION_SOURCES.md), [CATALOGUE_COMPLETENESS.md](CATALOGUE_COMPLETENESS.md). Poniższy pierwotny audyt i jego hashe zachowano; stany planowane dotyczą bazowego API v1.

Stan przeglądu: 2026-12-05. Źródło użytkownika: `Furniture-Accessories-2025-PL-EN-UA-HU-6.pdf`, 193 217 449 B, 788 stron PDF, SHA-256 `237f8a12719d95be85086d4f0e2d26c703606ffe288440c904ba3e114676984d`. Odpowiednik: [katalog producenta](https://gtv.com.pl/wp-content/uploads/2025/07/Furniture-Accessories-2025-PL-EN-UA-HU-6.pdf). Daty metadanych pliku: utworzenie 2025-07-09, modyfikacja 2025-07-10.

## Zakres rzeczywiście wykonanej analizy

Wszystkie 788 stron przetworzono tekstowo (667 331 znaków). Spis treści, rozdziały, rysunki priorytetowych produktów i indeks posłużyły do mapowania rodzin. Wybrane strony techniczne obejrzano także po renderowaniu: PDF 14, 58, 60, 64, 82, 147, 149, 150, 272, 274, 420, 484 oraz kartę DCHCB i stronę 13 folderu prowadnic. Nie jest to fizyczna weryfikacja produktu ani ręczne zatwierdzenie każdego SKU z katalogu. Produkty poza małym zestawem startowym pozostają niezintegrowane.

`catalogue-audit.json` zawiera wpis dla **każdej strony**, numer PDF, przypisanie do rozdziału, numer drukowany, liczbę znaków, hash tekstu i liczbę kandydatów SKU. Kandydat nie oznacza poprawnego SKU: katalog zawiera symbole kolorów, zestawy, powtórzenia i odnośniki. Pełnego tekstu, skanów i oryginalnego PDF nie publikujemy. Audyt można odtworzyć opcjonalnym skryptem Python/PyMuPDF:

```powershell
python -m pip install pymupdf==1.28.2
python scripts/hardware-source-audit.py Furniture-Accessories-2025-PL-EN-UA-HU-6.pdf
```

Wersja ekstraktora faktycznie użyta do zapisu jest w JSON; inną wersję trzeba sprawdzić przed akceptacją zmiany hashy. To narzędzie dokumentacyjne, nie zależność aplikacji ani CI. Numery drukowane w głównej części = numer PDF − 2; strony przed właściwą numeracją mają null.

## Pokrycie całego katalogu

| Rozdział | Druk | Strony PDF |
|---|---|---|
| Okładka, wprowadzenie, spisy i przegląd | — | 1–56 |
| Zawiasy | 55–101 | 57–103 |
| Odbojniki / push | 102–110 | 104–112 |
| Podnośniki | 111–126 | 113–128 |
| Prowadnice | 127–163 | 129–165 |
| Systemy szuflad | 164–235 | 166–237 |
| Akcesoria szuflad | 236–241 | 238–243 |
| Złącza / montaż | 242–273 | 244–275 |
| Listwy blatowe | 274–278 | 276–280 |
| Akcesoria relingowe | 279–286 | 281–288 |
| Garderoba | 287–313 | 289–315 |
| Kuchnia | 314–343 | 316–345 |
| Biuro | 344–360 | 346–362 |
| Pozostałe | 361–369 | 363–371 |
| Uchwyty i gałki | 370–506 | 372–508 |
| Wieszaki | 507–535 | 509–537 |
| Wsporniki półek | 536–547 | 538–549 |
| Nóżki meblowe | 548–576 | 550–578 |
| Nogi wysokie | 577–591 | 579–593 |
| Kółka | 592–609 | 594–611 |
| Drzwi przesuwne dolne / górne | 610–646 / 647–657 | 612–648 / 649–659 |
| Taśmy / profile / akcesoria / oprawy LED | 658–667 / 668–692 / 693–712 / 713–719 | 660–669 / 670–694 / 695–714 / 715–721 |
| Gniazda / narzędzia | 720–737 / 738–759 | 722–739 / 740–761 |
| Legenda / indeks SKU / informacje końcowe | 760–765 / 766–783 / 784 | 762–767 / 768–785 / 786 |
| Zakończenie | — | 787–788 |

## Rodziny dla uniwersalnego cabinet

Mapa maszynowa jest generowana z `src/hardware/catalog.ts` do `public/hardware/families.v1.json`; pełne zależności także w pobieranym AI_GUIDE. Jedenaście grup zadania jest reprezentowanych przez 13 kodów (osobno screw/confirmat oraz dowel/cam).

| Grupa | Bieżące pokrycie / kolejny etap |
|---|---|
| Zawiasy puszkowe | DCHCB H0 nakładany; DCHC, CONL, półnakładane, wpuszczane i specjalne wymagają osobnych konfiguracji i kart |
| Prowadnice kulkowe | PRESTIGE H45 L450; GX, HK i inne długości nie dziedziczą niezweryfikowanych otworów |
| Prowadnice ukryte | Plan: osobne profile geometrii rodziny, zamki, wycięcia, zaczepy i zależności dna |
| Uchwyty / gałki | G1 128; pozostałe rozstawy i gałki dopiero po weryfikacji wymiarów i mocowania |
| Wkręty / konfirmaty | 4×16 i 7×50, geometria nominalna; automatyczny dobór pozostaje unknown |
| Kołki / mimośrody | Plan: pary płyt, osie, wcisk, głębokości, wiercenia złożone |
| Podpórki półek | Plan: siatka otworów, średnice, nośność warunkowa; wsporniki ścienne z 536–547 nie są zamiennikiem podpórek |
| Nóżki regulowane | Plan: płyta bazowa, zakres regulacji, obciążenie i warunki |
| Zawieszki | Plan: korpus, szyna ścienna, mocowanie do konkretnego podłoża |
| Push-to-open | Plan: szczelina, skok, siła i zgodność z zawiasem |

Pozostałe kategorie katalogu zostały ujęte w audycie, ale nie są nowymi generatorami mebli. Podnośniki, systemy szuflad, drzwi przesuwne i elektryka nie wchodzą do tego małego wdrożenia.

Zidentyfikowane linie katalogowe do dalszej selekcji (numery drukowane; samo rozpoznanie nazwy nie oznacza zatwierdzenia technicznego):

| Obszar | Linie/odmiany widoczne w katalogu | Strony |
|---|---|---|
| Zawiasy | HCSL / prowadniki, SOLID PLUS DCHC, ECHC, FCHC, HIHC, CONL, SILENTO PRO, specjalne kąty, szkło i małe puszki | 58–101; m.in. 60–64, 70–72, 80, 88–89 |
| Ukryte prowadnice | MODERN SLIDE PRO SOFT MOVE, MODERN SLIDE PRO, MODERN SLIDE 3D, G10 | 128–138 |
| Kulkowe prowadnice | H53, VERSALITE PRO, PLUS+, LIGHT, PRESTIGE, PRO, HK, GX2-A, H35, H27, H17 | 139–157 |
| Pozostałe szufladowe | Prowadnice i elementy METALBOX, relingi, stabilizator push | 158–163; systemy szuflad 164–235 |
| Montaż i złącza | Podpórki PP, mimośrody MC i elementy MR, zawieszki (m.in. FORZA), złącza międzykorpusowe, wkręty WK-D, konfirmaty WK-CF | 244–256, 263–272 |
| Uchwyty i gałki | Katalogowe kolekcje i rozstawy UZ/UA; start G1, inne warianty nie są zamienne bez osobnej tabeli | 370–506; G1 418 i 482 |

Wiersze grupują produkty według konstrukcji i roli w szafce. Nazwa handlowa nie tworzy osobnego generatora. Np. kulkowy H17 nie dostaje profilu H45 tylko dlatego, że oba należą do kategorii prowadnic; wymaga poprawnych danych właściwej rodziny i testów.

## Zestaw startowy i ustalenia techniczne

| Produkt @1 | Potwierdzone dane | Źródło |
|---|---|---|
| ZM-DCHCB09-3DBEO | Puszka Ø35, głębokość 12, rozstaw 45, odsunięcie linii wkrętów od środka 9,5; front 16–18; H0; prowadnik prosty: 24 od przedniej krawędzi i rozstaw 32 w głąb; NF/K: 17/3, 18/4, 19/5; maks. 105° | [Karta DCHCB, PDF 1](https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/ZM-DCHCB_9.pdf), [SKU](https://gtv.com.pl/produkt/ZM-DCHCB09-3DBEO/) |
| PK-0-H45-450 | NL450, nominalnie H45, rysunek H44,5 i szerokość 12,7; wybrane otwory: nieruchoma 37/101/261, ruchoma 35/195/387 od przodu; deklaracja 35 kg / 60 tys. cykli; szerokość szuflady ≤ NL | Katalog druk 145 / PDF147; [folder prowadnic, PDF13](https://gtv.com.pl/wp-content/uploads/2024/04/GTV-Prowadnice.pdf) |
| UZ-G1-128-05 | Rozstaw128, L142, szerokość22, wysunięcie26, dwa punkty mocowania | Katalog druk418/PDF420: identyfikacja; druk482/PDF484: rysunek; [strona SKU](https://gtv.com.pl/produkt/UZ-G1-128-05/) |
| WK-D0416-001 | Wkręt do drewna: nominalne Ø4 ×16; pozycja ze znakiem zamówienia specjalnego | Druk270 / PDF272 |
| WK-CF0750-01 | Konfirmat Ø7 ×50, główka Ø10, gniazdo klucza4 na rysunku | Druk272 / PDF274 |

DCHCB jest **innym SKU** niż katalogowy DCHC SOLID PLUS ZM-DCHC09-3DBEO (druk62/PDF64). Wybrano DCHCB ze względu na dostępną jednoznaczną kartę, a nie przeniesiono danych do starego SKU. Karta katalogowego DCHC nie została potwierdzona; jego rysunek 103° nie uzasadnia przeniesienia 105° ani domyślnego 110°. Biblioteka nie przedstawia DCHCB jako produktu z tego wydania katalogu.

## Sprzeczności i dane nieznane

- DCHCB: strona SKU zawiera sprzeczność tabeli i opisu co do dołączenia wkrętów; unknown. Puste komórki NF15 i NF16 w karcie nie są wartościami do interpolacji. Brak osi i długości ogniw wieloczłonowych: animacja przybliżona.
- PRESTIGE: brak pionowego odniesienia otworów, pilotów, pełnej tolerancji zabudowy, luzu z tyłu, liczby i typu wymaganych wkrętów oraz pełnych warunków nośności. 12,7 mm jest nominalną rezerwą na stronę wyprowadzoną z rysunku. Skok450 jest przybliżeniem pełnego wysuwu; nie jest zmierzoną granicą mechanizmu. Nie przenosimy tolerancji 12,7+0,3 z innej rodziny.
- G1: brak średnicy otworu, gwintu, długości i zazębienia śrub. M4 ze złączy międzykorpusowych na druk269 nie jest potwierdzeniem mocowania uchwytu.
- UA-00-337128: strona producenta ma niespójne 265/26,5 mm; starsze wydanie rysunku różni się od 2025. SKU nie jest wdrożony. Nie uśredniamy sprzecznych danych. [Strona tego produktu](https://gtv.com.pl/produkt/UA-00-337128/).
- Nominalny wkręt4×16 nie jest automatycznie zgodnym mocowaniem zawiasu lub prowadnicy: brak główki, gwintu, wymaganej długości i pilotów. Konfirmat7×50 nie otrzymuje wymyślonej średnicy pilota ani kąta pogłębienia.

Szczegółowy, generowany wykaz braków dla każdego pola: [MISSING_DATA.md](MISSING_DATA.md). Każdy istotny parametr ma status i źródło w bibliotece; żaden produkt nie otrzymał statusu zmierzonego fizycznie.

## Modele producenta i licencja

Sprawdzono [regulamin brył GTV](https://gtv.com.pl/regulamin-korzystania-z-bryl-trojwymiarowych/) oraz [stronę dostępu do brył](https://gtv.com.pl/baza-wiedzy/bryly-3d/). Stan strony regulaminu: aktualizacja 2026-12-04, kontrola 2026-12-05. §2.9 dopuszcza zastosowania projektowe prywatne/komercyjne, ale §2.10 ogranicza odrębną publiczną redystrybucję; §2.11 dotyczy modyfikowania, §2.12 sublicencji, §2.13 wskazuje poglądowy charakter i możliwe różnice wymiarów. Wniosek dla publicznego repo: nie mamy potwierdzonej zgody na dołączenie oryginalnych STEP/OBJ ani ich przerobionych kopii.

Nie rejestrowano konta, nie wysyłano formularza ani nie dołączano oryginalnych modeli. Kod tworzy własne uproszczone bryły z parametrów, z jawnym statusem przybliżenia. Źródłowy PDF, pobrane karty, pełna ekstrakcja i renderowane strony pozostają lokalne/ignorowane; w Git są odnośniki, hashe, fakty, audyt i własny kod. Dalsza redystrybucja modeli wymaga osobnego sprawdzenia konkretnej licencji lub pisemnej zgody.
