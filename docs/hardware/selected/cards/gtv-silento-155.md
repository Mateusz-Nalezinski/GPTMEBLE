# SILENTO PRO 155°

**Producent:** GTV · **SKU / rodzina:** `ZM-HCSLKT155-3DBEO` · **Stan:** PASS (praktyczny zakres `@1`) · **Data audytu:** 2026-12-13

## Źródła i strony do analizy
- [GTV 2025, strony drukowane 77 (wersja bez prowadnika ZM-HCSLKT155-3D)](https://ebook.gtv.com.pl/flip-book/226949/2168951/page/1) — index verified; deep page not retrieved
- [Dokładny komplet](https://gtv.com.pl/en/produkt/ZM-HCSLKT155-3DBEO/) — manufacturer link; verify revision
- [Instrukcja SILENTO PRO 155°, dokładne SKU i warianty](https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/ZM-HCSLKT155_zawias_Silento_PRO_instrukcja_3.pdf) — producent, pięć stron; str. 1–3 dla zawiasu i montażu

## Dane do modelu
Ręczny wybór w głównym edytorze: nakładany 18 mm / NF15 / K5 przy szczelinie 3 mm. Instrukcja dokładnego SKU potwierdza zakres frontu 16–18 mm, puszkę Ø35×12, raster puszki 45 mm, odległość 9,5 mm, prowadnik H0, A=37 mm i raster mocowania prowadnika 32 mm; tabela H0 podaje NF13/K3, NF14/K4 i NF15/K5. Zestaw exact SKU zawiera zawias i regulowany prowadnik PZ-HCSL3D-H0-BE0. Katalog potwierdza maksymalny kąt 155°.

Wersja runtime `@1` korzysta ze wspólnego MATRIX: GP3516SBO Ø3,5×16 przy puszce oraz GP3517SBO Ø3,5×17 przy prowadniku. Pozycje wkrętów są znacznikami montażowymi; nie dodano pilotów. Dopasowanie MATRIX do rzeczywistego otworu/gniazda prowadnika nie jest fizycznie sprawdzone.

## Montaż – skrót własny GPTMEBLE
Dobierz płytkę H0, wywierć puszkę i zamontuj prowadnik; sprawdź prześwit wewnętrznej szuflady przy 90°. To jest orientacyjna kolejność, nie zastępuje instrukcji producenta. Nie generuj niepotwierdzonych wierceń. W aplikacji otwórz właściwy dokument OEM dla rzeczywiście dobranego SKU; nie prezentuj powyższego skrótu jako oryginalnej instrukcji.

## Pozycje skrajne
Podgląd 0° / 155°, powrót do 0° przetestowany. Tor ruchu pomiędzy pozycjami jest przybliżony; model nie deklaruje OEM kinematyki ani braku kolizji.

## Zakres praktycznego PASS
Zweryfikowano ręczny dobór w aplikacji silnika dla 18/3/NF15, dwie puszki, MATRIX BOM i nominalne długości, dwie pozycje mocowania prowadnika na każdej płycie, rysunki z operacjami, zmianę położenia 0→155°→0 oraz lewą i prawą stronę. Nie deklaruj `productionReady`: brak fizycznego sprawdzenia otworów i wkrętów, brak kwalifikacji liczby zawiasów do masy, a ruch pośredni i prześwit są przybliżone.

## Dokumentacja liczbowa / audyt
- [Karta źródłowa z tabelami i historią audytu](../gtv-hinges.md)
- [Wspólny kontrakt i testy](../qualification.md)
- [Rejestr braków](../closure-register.md)

## Publikacja w aplikacji
Dokument OEM otwieraj jako link zewnętrzny. Nie kopiuj pełnych stron, grafik, PDF ani modeli bez potwierdzonego prawa. Własne schematy można tworzyć z udokumentowanych faktów; oznaczaj je jako schemat GPTMEBLE. Status praw do reprodukcji: unverified / link-only.
