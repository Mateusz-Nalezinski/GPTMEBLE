# TANDEM 560F TIP-ON

**Producent:** Blum · **SKU / rodzina:** `560F{NL}0T` · **Stan:** PARTIAL — praktyczny, zakres NL250–600 / bok17–19 · **Data implementacji:** 2026-12-14

## Źródła i strony do analizy
- [Blum 2027/28, s. 536](https://publications.blum.com/2026/catalogue/pl/536/) — page reference; image may be unavailable
- [Blum 2027/28, s. 537](https://publications.blum.com/2026/catalogue/pl/537/) — page reference; image may be unavailable
- [Blum 2027/28, s. 477](https://publications.blum.com/2026/catalogue/pl/477/) — page reference; image may be unavailable

## Dane do modelu
FS≥3,5; SKL=NL−10; D inner=NL+X+7.

## Montaż w GPTMEBLE
Wspólny Drawer w głównym Studio pozwala ręcznie wybrać dokładny SKU `560F{NL}0T`; automatyczny dobór pozostaje przy wariancie bez TIP-ON. Używa znanych stacji prowadnicy z tabeli Blum s.477, generuje znaczniki na stabilnych bokach, rysunki SVG, BOM wkrętów Ø4×15 wariant A i osobnej pary T51.1700.04. W 3D uproszczone sprzęgła poruszają się wraz ze skrzynką. Przycisk podglądu „naciśnij front” otwiera i zamyka szufladę, bez deklaracji kinematyki wewnętrznej OEM.

## Pozycje skrajne
Zamknięcie, odskok, pełny wysuw.

## Ograniczenia
W starszych skrzynkach pionowe datum prowadnicy jest warsztatowe. Znaczniki wkrętów nie tworzą pilotów CNC; punkty mocowania sprzęgieł w skrzynce pozostają unknown, podobnie jak skok rzeczywistego mechanizmu TIP-ON. Standardowe otwarcie animuje wspólny poglądowy wysuw. `productionReady=false`; test nie zastępuje próby fizycznej.

## Zakres Studio v5 — 2026-12-19

560F T, luz 3,5. Rząd na 38, dwa otwory tylne w open-rear@1. T57.1140S docinany do LW−39 przy LW ≤ 1179. Sprzęgła na wzornik T65.1000.02. Potwierdzić obszar aktywacji na zestawie.

Formatki, rysunki SVG, BOM i poglądowy wysuw w głównym edytorze. [Bazy wymiarowe i granice montażu](../../HARDWARE_ASSUMPTIONS.md#szuflady-w-studio-v5--stan-2026-12-19-pr-26).

## Dokumentacja liczbowa / audyt
- [Karta źródłowa z tabelami i historią audytu](../push.md)
- [Wspólny kontrakt i testy](../qualification.md)
- [Rejestr braków](../closure-register.md)

## Publikacja w aplikacji
Dokument OEM otwieraj jako link zewnętrzny. Nie kopiuj pełnych stron, grafik, PDF ani modeli bez potwierdzonego prawa. Własne schematy można tworzyć z udokumentowanych faktów; oznaczaj je jako schemat GPTMEBLE. Status praw do reprodukcji: unverified / link-only.

Bieżący model ma dno cofnięte o 12 mm. TIP-ON ma 3,5 mm luzu za frontem. Przed montażem skrzynka wymaga obróbki tyłu pod zaczepy Ø6 i mocowania sprzęgieł zgodnie z szablonem T65.1000.02.
