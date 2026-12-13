# Rejestr domknięcia danych — 2026-12-13
Bieżący PR #26. Zakres dokumentacyjny, nie implementacja. Właściciel wymaga dokładnego montażu, zamknięcia i maksymalnego otwarcia; tor pośredni może być uproszczony. Dokumenty mają wiele historycznych uzupełnień — ostatnie jednoznaczne źródło dla dokładnego SKU/rewizji jest nadrzędne, sprzeczności pozostają jawne. Nie deklarujemy żadnej kompletnej kwalifikacji produkcyjnej ani pełnego endpoint-ready na podstawie samego kąta.
## Najważniejsze źródła do ostatecznej kwalifikacji
- [Blum CAD/CAM Data Service](https://www.blum.com/pl/pl/services/industrial-production/cad-cam-dataservice/) i [e-services](https://e-services.blum.com/): pliki poszczególnych okuć, złożenia, sytuacje montażowe 2D, rysunki produkcyjne i pakiety. [Katalog PL 2027/28 s.626](https://publications.blum.com/2026/catalogue/pl/626/) i [FAQ](https://www.blum.com/pl/pl/services/faq/) potwierdzają format BXF: dane okuć, formatki, pozycje wierceń. CAM pojedynczego produktu nie jest automatycznie pozycjonowany na formatce. 
- [Konfigurator korpusów Blum](https://www.blum.com/pl/pl/services/planning-construction-product-selection/cabinet-configurator/), [konfigurator produktów](https://www.blum.com/eu/en/services/planning-construction-product-selection/product-configurator/). Wprowadzić webcode z katalogu, wybrać dokładny SKU/wersję SC/na wkręty i konfigurację, wyeksportować BXF + rysunek produkcyjny + złożenie STEP i BOM. Używać jako niezależnych danych do walidacji modelu GPTMEBLE, nie wprowadzać nowej zależności runtime, API lub parsera bez decyzji właściciela. Nie pobrano jeszcze pliku BXF ani STEP z konfiguratora; przejście do e-services nie udostępniło konfiguracji w narzędziu tekstowym. Nie ma dowodu, że każdy plik zawiera oba stany skrajne; w razie potrzeby pobrać sytuacje 2D osobno.
- [Oficjalne modele GTV](https://gtv.com.pl/baza-wiedzy/bryly-3d/): wymagany formularz (e-mail, profil, asortyment, akceptacja regulaminu). Nie wypełniono formularza w imieniu właściciela. [Regulamin aktualizacja 04.12.2026 §2 pkt 9–13](https://gtv.com.pl/regulamin-korzystania-z-bryl-trojwymiarowych/): darmowe wykorzystanie na określonych polach, ograniczenia samodzielnego publicznego udostępniania, zakaz modyfikacji geometrii oraz sublicencji, charakter poglądowy. Nie commitować pobranych brył, konwersji ani zmodyfikowanych siatek; w publicznym GPTMEBLE stosować niezależnie wykonane prymitywy wg potwierdzonych faktów montażowych, uzyskać odpowiednie uprawnienia przed użyciem modeli OEM w dystrybuowanej aplikacji. Nie jest to opinia prawna.
- [Konfigurator podnośników GTV](https://konfigurator.gtv.com.pl/podnosniki) (link z [oficjalnego indeksu](https://gtv.com.pl/baza-wiedzy/konfiguratory/)): nie udało się odczytać interaktywnej zawartości. Sprawdzić HORIZON dla kilku konfiguracji kontrolnych oraz granic siły. 
## Zamknięty rejestr braków, nie rozszerzać zakresu
| rodzina | brak blokujący podstawowy montaż lub położenie skrajne | najlepsze następne źródło |
|---|---|---|
|PRESTIGE H04 09/08/07|A, NF/K dla 18/3, zakres grubości, śruby dla każdego wariantu, pełna otwarta poza kątem i jednym wymiarem|dokładna karta H04 + pytanie OEM o tabelę, wzorcowe złożenie lub pomiar|
|SILENTO PRO155|potwierdzony prześwit dla rzeczywistej konfiguracji, piloty i kotwy, pełny stan155°|karta dokładnego SKU + model lub pomiar|
|HCKT45|rzeczywisty przekrój narożnika, śruby, pełny stan105°|karta HCKT i konfiguracja narożna|
|CLIP top 110 3 SKU|wkręty prowadnika/piloty, druga współrzędna położenia otwartego frontu, liczba zawiasów dla masy|BXF, sytuacja konstrukcyjna 2D/STEP|
|CLIP top 155|dobór FA dla FD18, dodatkowy wkręt prowadnika, stan155°, prześwit90°|BXF i rysunek w konfiguratorze|
|CLIP top +45 II|przekrój narożnika, FA/TB/MD, prowadnik, stan110°|BXF, DQ dla wariantu +45 II|
|HORIZON SC|kotwy/kierunek wkrętów obudowy, pełne otwarcie GF18|konfigurator, instrukcja i pomiar/model|
|AVENTOS HK top|kierunek wkrętów 4x35 i rzeczywista pozycja obudowy, pozycja końcowa dla FD18|DQHFJY + BXF + 2D|
|AVENTOS HK-XS|kotwy obu mocowań, zgodny zawias i pozycja końcowa|DQDDVY + BXF + 2D|
|AVENTOS HF top|spójna aktualna rewizja, wiercenia zawiasów obu płyt, pozycje obu frontów i ruchomej osi środkowej|DQDXLC + BXF + 2D|
|AVENTOS HS top|współrzędne kierunkowe obudowy/frontu, dokładna pozycja otwarta|DQDZPC + BXF + 2D|
|AVENTOS HL top|współrzędne obudowy/frontu, korekta szczeliny, przesuw w dwóch osiach, mocowania stabilizacji|DQE0EP + BXF + 2D|
|MODERN BOX A/B/C|pełna mapa obowiązkowych otworów, śruby, wysuw per NL, BOM wysokich wariantów|instrukcja + szablon + OEM/pomiar|
|AXIS PRO A/B/C/D|wkręty A/B, datum grupy, tył/front, wysuw per NL|instrukcja + szablon + OEM/pomiar|
|MODERN SLIDE PRO|mapa NL600, konflikt30/35 kg, piloty i wkręty, weryfikacja T=NL−40|aktualna instrukcja, OEM i egzemplarz|
|TANDEMBOX antaro|aktualny raster M per NL, pełne BOM i otwory wysokości N/M/K/C/D/inner, travel|konfigurator, BXF i rysunki|
|LEGRABOX pure|komplet otworów/frezowania i wkrętów per wariant, travel, konfiguracje inner|kody N/M/K/C/F i BXF|
|TANDEM 560F|obowiązkowe punkty profilu i sprzęgieł, travel|BXF per NL|
|Push/TIP-ON|warianty GTV drzwi, kompletne zgodne zestawy i szczeliny aktywacyjne dla wybranych systemów|konfigurator i instrukcja konkretnego SKU|
## Pakiet referencyjny do pobrania (nie pobrano)
Najpierw fronty — zachować istniejącą bramkę FRONT COMPLETE. Szuflady są dokumentacją wyprzedzającą.
R: jednolite fixture, płyty 18 mm, szczeliny obwodowe 3 mm, front drewniany, wkręty zwykłe, bez elektryki. Zawiasy: pełny NF15, półnakładany FA7,5 jeżeli symetryczna przegroda18/gap3, wpust NF−3; nie wymuszać wartości, jeśli konfigurator odrzuci. Wymiary zewnętrzne korpusu wzorcowego W600 H720 D560; odnotować rzeczywiste światło po uwzględnieniu HDF i podpór. Osobna szafka narożna +45 wg katalogu. Podnośniki: W600 D350, H400 HK/HL/HK-XS, H600 HF/HS, masa zgodna z wybranym wariantem (mierzalna, z uchwytem); HF test 2 części oraz nierówna górna. 
Szuflady: najpierw reprezentatywna NL450 i światło LW400 (nie przekraczać ograniczeń szerokości GTV), potem każda dopuszczona NL i wysokość, osobno 40/70 lub 30/65 kg. Dno/tył16 tam, gdzie tego wymaga system, korpus18. Osobne zestawy SC i Push. Każdy eksport przypiąć do webcode, SKU, regionu PL, daty i rewizji, warunków oraz hash lokalnego pliku. Z plików wydobyć wyłącznie wymagane fakty i źródła; bez OEM assetów w publicznym repo.
## Odbiór
Każdy wynik porównać z własnym ResolvedCabinet: położenia UVN, 4+2 w H04, głębokości, BOM, minimalne wymiary, zamknięta/otwarta transformacja i prześwit. Dopiero po zgodności obu stanów endpoint-ready, po potwierdzonych otworach i śrubach oraz fizycznej próbie production-ready. Przybliżony ruch pośredni nie musi blokować podglądu, ale nie jest dowodem bezpieczeństwa. Brak danych nie oznacza zera. 
