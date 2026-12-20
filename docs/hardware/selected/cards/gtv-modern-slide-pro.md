# MODERN SLIDE PRO 3D 18

**Producent:** GTV · **SKU / rodzina:** `PB-3D0SHX18-{NL}-PRO` · **Stan:** PARTIAL — praktyczny, ograniczony zakres NL300–550 / bok18–19 · **Data implementacji:** 2026-12-14

## Źródła i strony do analizy
- [GTV 2025, strony drukowane 130/132 (dwa warianty; dopasować SKU)](https://ebook.gtv.com.pl/flip-book/226949/2168951/page/1) — index verified; deep page not retrieved
- [Oficjalna karta GTV, strony 1–2](https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/PB-3D0SHX18PRO_H_karta%20techniczna_PL_EN_RU.pdf) — dobór, przekroje, przygotowanie i wymiary montażowe
- [SKU450](https://gtv.com.pl/produkt/PB-3D0SHX18-450-PRO/) — manufacturer link; verify revision

## Dane do modelu
SKW=LW−49, SKL=NL−10; D≥NL+10 wg karty 300–550; boki16–19; AV30, konflikt30/35kg.

## Montaż w GPTMEBLE
Wspólny Drawer w głównym Studio zapisuje moduł w layout v5 i odczytuje v4, pokazuje skrzynkę i prowadnicę 3D oraz obsługuje jej poglądowy wysuw. Na stabilnych ID boków generuje cztery znaczniki na stronę (37, 69, 197, 293 mm od czoła), rysunki formatki i BOM. Używa MATRIX GP3516SBO Ø3,5×16 jako jawnego wyboru warsztatowego oraz pokazuje parę sprzęgieł L/P jako część zestawu GTV. Znaczniki nie są pilotami ani programem CNC.

## Pozycje skrajne
0% / T=NL−40 wyłącznie jako derived dla przekroju standardowego.

## Ograniczenia i założenia
Rysunek GTV podaje 37 mm od czoła i kolejne rozstawy 32, 128 i 96 mm. Wybór pojedynczego otworu w każdej z czterech grup oraz dawny pionowy datum środka prowadnicy `floorY + bottom + 20 mm` są warsztatowe. Dobór MATRIX nie jest wkrętem potwierdzonym przez GTV. Nie tworzymy niepotwierdzonych otworów sprzęgieł ani pilotów. Karta i aktualne strony produktowe różnią się nośnością 30/35 kg; pozostaje konserwatywny limit30 kg. Wysuw 3D jest poglądowy. `productionReady=false`.

## Odbiór
Studio obsługuje opisany dobór i podgląd. Status pozostaje PARTIAL do uzupełnienia obróbki i mocowań wskazanych w ograniczeniach.

## Zakres Studio v5 — 2026-12-19

NL300–550. Dno LW−49, boki NL−10, cztery stacje, tył 2 × Ø6 × 10 w open-rear@1. Sprzęgła na wzornik GTV. Brak pewnych osi ich wkrętów.

Formatki, rysunki SVG, BOM i poglądowy wysuw w głównym edytorze. [Bazy wymiarowe i granice montażu](../../HARDWARE_ASSUMPTIONS.md#szuflady-w-studio-v5--stan-2026-12-19-pr-26).

## Dokumentacja liczbowa / audyt
- [Karta źródłowa z tabelami i historią audytu](../gtv-drawers.md)
- [Wspólny kontrakt i testy](../qualification.md)
- [Rejestr braków](../closure-register.md)

## Publikacja w aplikacji
Dokument OEM otwieraj jako link zewnętrzny. Nie kopiuj pełnych stron, grafik, PDF ani modeli bez potwierdzonego prawa. Własne schematy można tworzyć z udokumentowanych faktów; oznaczaj je jako schemat GPTMEBLE. Status praw do reprodukcji: unverified / link-only.
