# Odczyt rysunków Blum PL 2027/28 i GTV H04 — 2026-12-13
## Ponowny odczyt dokładnej karty GTV PRESTIGE H04
Pobrano poza repo [oficjalny PDF H04](https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/ZM-ECHC_H04.pdf), SHA256 `45869e04fc78baa92a80585c1d65ec0efe3330807a8723e50f814082e315a6a8`; obejrzano obrazy stron PDF 1, 4 i 5. Strona 4 pokazuje cztery środki prowadnika w dwóch rzędach: raster pionowy 32 mm i odległość dwóch kolumn 13 mm. Odsunięcie pierwszej kolumny od czoła oznaczono wyłącznie symbolem **A**, bez wartości liczbowej; nie wolno wyprowadzać go ze skali obrazu. Strona 5 potwierdza puszkę Ø35, głębokość 12 mm, raster45 i odsunięcie 9,5 mm między środkiem puszki a linią uszu. Strona 1 pokazuje stan zamknięty i otwarcie 100° dla wariantu nakładanego, ale nie podaje pełnej transformacji ani tabeli NF/K. Karta nadal nie kwalifikuje wierceń prowadnika względem czoła, pilotów, wkrętów ani doboru dla płyty18/szczeliny3. Nie kopiować A=37 z innej serii.

Źródło: lokalny PDF "Blum Katalog i podręcznik_pl (1).pdf", fizyczne strony = drukowane +4. Rysunki s.16,17,28,34,40,56,248,345,477,734 wyrenderowane i obejrzane, w tym powiększenia punktów. Dane poniżej mają pierwszeństwo przed wcześniejszymi hipotezami, nie są pomiarem fizycznego okucia. Wszystkie wymiary mm.
## AVENTOS: 4 punkty mocowania na stronę (wkręt do płyty)
Datum d od przedniej krawędzi boku w głąb, t od górnej krawędzi boku w dół (zgodnie z perspektywą rysunku). Punkty na wewnętrznej powierzchni boku, nie na frontach. Odbicie lewe/prawe, ten sam d/t. Wkręt Ø4×35 zgodnie z mechanizmem; rysunek wskazuje kierunki przez okucie, NIE otwory Ø4×35 w poprzek płyty18. Pilot, rzeczywiste zagłębienie i kierunek mocowania wciąż sprawdzić. Pomarańczowy Ø10 dotyczy SERVO-DRIVE, wykluczyć w ręcznym.
| system | punkty (d,t) | strona |
|---|---|---|
|HK top|(28,33), (39,33), (130,75), (141,75)|40|
|HF top KH480–519|(91.5,93), (102.5,93), (215.5,156), (226.5,156)|16|
|HF top KH520–1200|(91.5,115.5), (102.5,115.5), (215.5,178.5), (226.5,178.5)|16|
|HS top|(104.5,121.5), (115.5,121.5), (215.5,69), (226.5,69)|28|
|HL top|(91.5,62.5), (102.5,62.5), (215.5,125.5), (226.5,125.5)|34|
HK: od drugiego punktu przedniego do pierwszego tylnego 91; HS: od pierwszego przedniego do pierwszego tylnego111. HF/HL: od pierwszego przedniego do pierwszego tylnego124. Rysunek pozycjonowania jest alternatywą montażu z szablonem, nie dodatkowym zestawem otworów.
### Fronty drewniane
HK/HS/HL: lokalnie x=SFA+12,5 od brzegu frontu, y od górnego brzegu frontu: HK y0=62+FAo, HS y0=195+FAo, HL y0=113/153/203/256+FAo zależnie od ramienia 22L3200/3500/3800/3900. Następne y=y0+32,+64,+96. HF: dolny front x=SFA+12,5, y=170 lub189 od górnego brzegu DOLNEJ płyty, następny +32; od dolnego punktu do dolnej krawędzi min17+FAu wg s.16. Zawias środkowy aktualny 78Z5500T, górny 70T5550.TL, patrz s.15 i s.17. 
HK-XS s.56: korpus d37 (45 przy LT100), t=137+MD+K+SOB i t+32; K0/9,5/18. Front y=125,5+MD+K (131,5+MD+K przy LT100), kolejny +32, od linii bocznego nałożenia 15,5, czyli x=SFA+15,5 wg rysunku; weryfikacja rzeczywistej krawędzi przy nietypowym nałożeniu. Min LH200. LT125 standardowo, wariant LT100 ma osobne punkty i ograniczenia; 200 z widoczną zawieszką. 
### Pozycje skrajne
HK s.40: 235 jest POMARAŃCZOWYM wymiarem SERVO-DRIVE, nie ogólną minimalną głębokością ręcznego HK top. Obudowa187, wymiar min261 z widoczną zawieszką, LH173; nie deklarować uniwersalnego LTmin235 dla ręcznej wersji. HF s.16 potwierdza FH jako górną płytę, Xmax i Y zgodne z uprzednią korektą. HS s.28: w przekroju otwartym dla frontów350/600/800 podane zasięgi od czoła 277/516/707; odległości od górnej płaszczyzny przy końcach zgodnie z rysunkiem (140/57/36/39/99 zależą od punktu, nie przypisywać samodzielnie). HL s.34 potwierdza a = odsunięcie tylnej płaszczyzny OTWARTEGO frontu od czoła korpusu; c = maksymalny zasięg pośredni obwiedni; b = wysokość dolnej krawędzi otwartego frontu od zewnętrznego dołu korpusu przy dolnej szczelinie0; Y = wysokość górnej krawędzi nad wierzchem korpusu przy górnej szczelinie0. Dla 22L3500 a140,5, b340, c195, Y340. Dla pozostałych ramion użyć tabeli s.34. Nie traktować c jako przesunięcia końcowego. Warunki F0 i rzeczywista grubość frontu wymagają uwzględnienia przed pełną transformacją. 
## Otwory prowadnic (zaznaczone pełne białe A lub półczarne A/B, górny rząd)
Współrzędne d od bazy wskazanej w tabeli OEM, zgodność z linią czoła w rysunku danej aplikacji potwierdzić, szczególnie szuflady wewnętrzne. Nie generować nieoznaczonych konturów metalowych jako otworów. A=Ø4×15; B=EURO661.1450.HG Ø6×14,5. Odróżnić opcjonalne i wyłącznie B. Pionową oś i pilot w płycie potwierdzić z przekroju planowania. Dane do testów i modelu, nie pełne CNC.
| prowadnica | NL | punkty A/A-B | dodatkowe |
|---|---|---|---|
|750|270|19,37,69,197|19*|
|750|300–350|19,37,69,229,261|19*|
|750|400–500|19,37,69,243,261,293|19*|
|750|550–600|19,37,69,243,261,293,357|19*|
|753|450|19,28,37,69,243,261,293|19*, dodatkowy biały ** niezwymiarowany|
|753|500–600|19,28,37,69,243,261,293,357|19*, dodatkowy biały ** niezwymiarowany|
|753|650|19,28,37,69,243,261,293,357,453|19*, dodatkowy biały ** niezwymiarowany|
|578|270|37,115,133|19**|
|578|300–350|37,133,165|19**|
|578|400|37,165,229|19**|
|578|450|37,165,261|19**|
|578|500–600|37,261,293|19**|
|576|450|19,28,37,115,165,261|357**|
|576|500–550|19,28,37,115,261|293 B-only; 453**|
|576|600|19,28,37,115,261|293 B-only; 517**|
|576|650|19,28,37,115,261|293 B-only; 549**|
|560F|250–270|19,37,69,133,197| |
|560F|300–350|19,37,69,165,261| |
|560F|400|19,37,69,165,229| |
|560F|450|19,37,69,165,261| |
|560F|500–550|19,37,69,243,261,284| |
|560F|600|19,37,69,243,261,325| |
S.248 LEGRABOX, s.345 TANDEMBOX, s.477 TANDEM. * przypis o możliwości zastosowania wkrętu Ø4×15; ** dodatkowe mocowanie dla stabilności. 576 B-only na293 przy NL≥500 nie zamieniać na wkręt A bez akceptacji OEM; sprawdzić kwalifikację zestawu wyłącznie wkrętowego. Wzorcowy NL450: 750 sześć punktów, 578 trzy plus opcjonalny19, 560F pięć punktów na stronę. Nie utożsamiać sumy z BOM fizycznie wymaganych wkrętów przed sprawdzeniem warunków.
## Liczba zawiasów s.734
Wykres dla szerokości FB600: 2 zawiasy do ok.750 mm, opis masy4–6 kg; 3 do1500, 6–12 kg; 4 do2100, 12–17 kg; 5 do2500, 17–22 kg. Producent wymaga możliwie dużego rozstawu i doboru wg wysokości oraz masy; nie deklarować uniwersalnej nośności, próg konserwatywny własnej reguły może wybierać większą liczbę na granicy, poza wykresem brak automatycznego doboru. Nie przenosić na GTV. 
## GTV 2025 (PDF drukowana +2)
S.65 obraz potwierdza dla 09H04 100° i 6 wkrętów, s.66 odpowiednio 08/07 H04. S.130 potwierdza starszą tabelę 35kg i 300–550; strony aktualnych SKU 30kg/600, konflikt zachować. S.228–229 ogranicza bieżący katalog MODERN BOX A/B/C do NL350/400/450/500 (biały/szary); nie uznawać starszych NL250/300/550 za aktualnie katalogowe. S.173–176 AXIS PRO A/B/C/D wszystkie NL250–600 co50, B biały/antracyt, A/C/D dodatkowo czarny. S.134 odrębna seria PRO P2O PB-3D0FPO18-{NL}-PRO 250–600, 35kg, synchronizacja PB-SYNCHROP20-PRO; nie dodano do zatwierdzonego zakresu, nie mylić z Soft Move. 
Status: PARTIAL, odczyt rysunków i indeks zamknięty w powyższym zakresie, nie pełna kwalifikacja. Brak fizycznej próby, dokładnych pilotów i pełnych położeń skrajnych dla wszystkich konfiguracji.
