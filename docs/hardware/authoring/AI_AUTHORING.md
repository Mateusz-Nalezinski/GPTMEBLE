# Kontrakt authoring dla zwykłego ChatGPT — wymagania i przykłady koncepcyjne

## 1. Docelowy proces użytkownika
1. W Hardware Lab pobierz jeden samodzielny pakiet instrukcji (Markdown z opisem, kompaktowym schema/odwołaniami w pakiecie oraz krótkimi przykładami). Wklejenie lub załączenie powinno wystarczyć bez kodu repo.
2. Dołącz strony PDF producenta, zdjęcie i instrukcję montażu dokładnego SKU. Jeżeli potrzebne, dołącz zrzuty stron w czytelnej rozdzielczości.
3. Poproś ChatGPT o plik hardware.json. ChatGPT odczytuje rysunki, odróżnia liczby od interpretacji, nie oblicza końcowego montażu mebla za silnik.
4. Importuj plik w Lab. Popraw ewentualne błędy: Lab eksportuje mały raport JSON z path/code/expected, który można wkleić do ChatGPT wraz z plikiem. Nie potrzeba Codexa.
5. Obejrzyj okucie w izolacji i na płytach, ruch i wkręty, sprawdź źródła. Zatwierdź do biblioteki. Wybierz w Studio.

## 2. Prosty format, nie wielki ręcznie pisany model
Preferować template + overrides. Każdy typowy wariant używa tego samego szablonu: wystarczy wskazać rodzinę, wersję, parametry i źródła. Domyślne proporcje wizualne są jawnie przybliżone i nigdy nie zasilają wierceń. Wewnętrzny kompilator rozwija fakty do obecnych typów known/unknown, nie wymagamy wielokrotnego przepisywania źródła każdego powtórzonego wymiaru. Udokumentować minimalny i rozszerzony format. Szablon nie jest magicznym założeniem zgodności SKU.

Przykład roboczy (syntetyczny, NIE importowalny obecnie, NIE realny produkt):
```json
{
  "authoringVersion": 1,
  "product": {"manufacturer": "DEMO", "sku": "HINGE-TEST", "version": 1},
  "template": {"id": "hinge.cup", "version": 1},
  "units": "mm",
  "sources": [{"id":"demo","kind":"design","title":"Syntetyczny przypadek testowy"}],
  "parameters": {
    "cupDiameter": {"value":35,"status":"design","source":"demo"},
    "cupDepth": {"value":12,"status":"design","source":"demo"},
    "openingAngle": {"value":95,"status":"design","source":"demo"},
    "platePitch": {"status":"unknown","reason":"Nie dostarczono rysunku"}
  },
  "fastenings": [
    {"mount":"cup","status":"unknown","reason":"Nie dostarczono danych wkrętów"}
  ],
  "motion": {"mode":"conceptual"}
}
```
Oczekiwany rezultat: poprawny wizualny szkic, raport brakujących miejsc i danych, brak fałszywych operacji produkcyjnych. Agent ma zastąpić roboczą składnię rzeczywistym schema i wygenerowanymi przykładami, w tym kompletnym prawdziwym SKU w zakresie źródeł.

Rozszerzony authoring: opcjonalne components, geometry, mounts, fastenings, machining, mechanism, constraints, sourceRefs. Referencje do parametrów zamiast powtarzania wartości. Przykład roboczej idei: geometry komponentu cup używa diameterRef=cupDiameter; potwierdzony otwór puszki używa tej samej referencji; przy unknown otwór nie otrzymuje wartości domyślnej. Nie sugerować, że użytkownik ma generować pliki TS.

## 3. Szablony rodzin — priorytet i dalszy zakres
| Rodzina | Wymagane dane (przykładowe) | Ruch |
|---|---|---|
| hinge.cup + plate | puszka, K/NF/H, otwory, rozstaw, kąty, wariant mocowania | człony lub jawny proxy |
| slide.ball | długość, luz boczny, otwory, segmenty, wysuw | teleskop |
| handle.bar | rozstaw, gabaryt, otwory, gwint/mocowanie | brak |
| slide.undermount | redukcje, tylne podcięcia, zaczepy, grubości | teleskop |
| knob, fastener | średnica, długość, łeb, mocowanie | brak |
| joint.dowel, joint.cam | pasowanie, pary elementów, otwory, osadzenie | brak/obrót |
| support.shelf | trzpień, styk, osadzenie | brak |
| leg.adjustable | zakres, płytka, mocowania | regulacja |
| push, flap | skok, osadzenie, człony, limity | liniowy / sprzężony |

Pierwsze trzy są obowiązkowymi referencjami obecnego zadania, pozostałe nie mogą blokować wydania pierwszego działającego importu. Wspierane rodziny i prymitywy muszą być jawnie widoczne w pakiecie AI. Nie tworzyć fikcyjnej kompatybilności klap, prowadnic dolnych itd.

## 4. Instrukcja generowania z PDF (włączyć do finalnego pakietu)
- Potwierdź producenta, dokładny SKU, wariant i jednostkę. Wskaż strony dla każdego zestawu danych; różnice między katalogiem a kartą zachowaj jako konflikt.
- Odczytaj kotwy, przekroje, układ osi, widok od strony montażu, otwory i ich przeznaczenie, zależności wymiarowe. Nie skaluj poglądowego zdjęcia jako wymiaru technicznego. Nie myl wymiaru nominalnego, rysunkowego i zmierzonego.
- Dane wizualne można przybliżyć z widocznego kształtu z jawnie podaną podstawą. Mechanizm przy niepełnych osiach musi mieć status konceptualny/przybliżony. Nie uzupełniaj nieznanych danych technologicznych.
- Jeśli brakuje informacji, zwróć poprawny częściowy JSON i listę potrzebnych danych; nie wymyślaj SKU, URL, hashy, nośności, głębokości pilotów ani śrub.
- Zwróć sam plik zgodny z aktualnym schema. Nie dodawaj kodu wykonawczego. Nie umieszczaj całych stron katalogu w JSON. Podaj krótką listę niepewności poza plikiem.
- Po błędzie importu popraw tylko wskazane ścieżki, zachowując identyfikatory i źródła. Nowa zatwierdzona wersja produktu nie zastępuje starej w zapisanych projektach.

## 5. Odbiór ekonomiczny
Zmierz długość pakietu AI, typowego JSON i raportu błędów (bajty, opcjonalnie tokeny dla jawnego tokenizera). Zmniejsz powtarzanie danych, nie kosztem poprawności. Wykonaj niezależny test zwykłego ChatGPT: użytkownik przekazuje instrukcję i nową stronę katalogu bez repozytorium, importuje odpowiedź na działającym buildzie. Liczymy próby importu, błędy, potrzebę angażowania Codexa i ręcznych zmian. Syntetyczny fixture nie jest wynikiem tego testu. Jeśli brak dostępu do realnego ChatGPT, oznacz NOT_RUN i dostarcz instrukcję dla użytkownika.
