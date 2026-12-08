# Studio — wspólne i niestandardowe fronty, wpust i klapy

2026-12-06. Kontynuacja PR#13, baza `bd68e1c`, gałąź `feat/studio-custom-fronts`.
Fetch przed pracą: brak nowszych zmian na bazie, czysty katalog; CI bazy SUCCESS.
Użytkownik zlecił jeden front na kilka przestrzeni, własne rozmiary przez
przeciąganie, wpust i kierunki góra/dół. Nie rozszerzamy szuflad, AI ani SKU.

## Obsługa

1. Kliknij korpus → **Fronty**. Jak dotychczas wybierz jedno pole lub cały korpus.
   Aby połączyć wybrane pola, rozwiń **Jeden front na kilka pól**, zaznacz je na
   liście i dodaj pojedyncze lub podwójne drzwi. Zaznaczenie wielokrotne z listy
   ma pierwszeństwo przed pojedynczą przestrzenią. **Wyczyść wybór pól** wraca do
   pojedynczego celu. Pola muszą tworzyć prostokąt bez pominiętych przestrzeni.
   Półki/przegrody pomiędzy nimi pozostają we wnętrzu. Przodkowie nadal działają.
2. Kliknij front. Osiem uchwytów zmienia jego rozmiar, środek przesuwa go.
   Krok5 mm, Alt wyłącza przyciąganie. Przeciwległa krawędź zostaje w miejscu;
   narożnik zmienia dwa wymiary. Podgląd zasila jednocześnie2D, panel i rzeczywisty3D.
   Pointer-up = jedna transakcja historii. Escape, cancel i przestarzała rewizja
   odrzucają podgląd. Błędne przeciągnięcie nie zapisuje ostatniej poprawnej próbki.
3. Kliknij wymiar frontu na rysunku albo wpisz szerokość/wysokość w panelu.
   Dla dwóch skrzydeł to **cały zestaw**; skrzydła są dzielone równo, z gap między
   nimi. Ustawienia przesunięcia X/Y i **Dopasuj front do przestrzeni** są zwinięte.
   Własne wymiary pozostają w mm po zmianie korpusu; narożnik jest kotwiczony
   względem automatycznego obrysu celu. Przekroczenie granic blokuje całą zmianę.
   Strzałki przesuwają front o1/10 mm; na uchwycie zmieniają wskazaną krawędź.
4. **Osadzenie frontu → Wpuszczany** umieszcza go w świetle. Zmiana osadzenia
   jawnie resetuje własne rozmiary/przesunięcia, zgodnie z opisem przy kontrolce.
   Materiał, identyfikatory, wybrane SKU i pozostałe ustawienia pozostają.
5. Pojedynczy front: **Kierunek otwierania → Do góry / W dół**. Klapa ma pivot
   na górnej/dolnej przedniej krawędzi i koncepcyjny zakres0–90°. Uchwyt jest
   poziomy przy wolnej krawędzi, porusza się razem z płytą. Dwa skrzydła pozostają
   lewe/prawe; wybór podwójnych przywraca hand:auto. Zapisane niedozwolone
   połączenie double+up/down jest odrzucane, nie reinterpretowane przy imporcie.
6. Rysunki, Drawing DTO, SVG, formatki, OBJ/GLB, zapis/import i historia używają
   tych samych części co2D/3D. Suwak nadal otwiera wszystkie drzwi korpusu;
   każdy model ogranicza kąt do własnego zakresu. Nie ma osobnych kątów skrzydeł.
   Długa otwarta klapa może wyjść poza kadr: użyj **Powiększ podgląd3D** i
   **Dopasuj podgląd3D**. Kamera nie przeskakuje automatycznie podczas ruchu.

## Jawny kontrakt

Nadal projekt3/layout3. Stare fronty bez nowych pól zachowują obrys i położenie,
ID, domyślne wartości, dobór i ruch. Korekta głębokości obramowania layout3
po zgłoszeniu2026-12-08 jest opisana poniżej. Nowe funkcje wymagają **frontVersion:2**.
Resolver/semantyczna walidacja odrzuca nowe pola/kierunki bez tego znacznika.
JSON Schema opisuje strukturę; kontrola referencji, wersji i zależności należy
obowiązkowo do validateSupportedProject/API, tak samo jak wcześniejsze reguły.
Nie zmieniamy publicznych schematów projektu1/2, dawnych promptów ani golden.
Interakcje budują istniejące `set_cabinet_layout`; odczyt niczego nie migruje.
Polityka nowego rozwiązania: **section-fronts@2**, źródło warsztatowe
`workshop-section-fronts-v2`. Reguły producentów i katalog2.1.0 bez zmian.

```json
{
  "id": "upper-front",
  "frontVersion": 2,
  "target": "shelf-2.below",
  "covers": ["shelf-2.above"],
  "kind": "single",
  "fit": "inset",
  "hand": "up",
  "size": {"offsetX":10,"offsetY":10,"width":700,"height":800}
}
```

[Cały przykładowy projekt](../examples/cabinet-custom-fronts.v3.json).
Źródło definicji: `src/domain/section-fronts.ts`. Generowanie schematów:
`npm run schema`. Brak pól size/covers/fit oznacza automatyczny rozmiar,
jeden cel i front nakładany. Brak frontVersion oznacza poprzednią semantykę.
Nowe pola opcjonalne: covers1–100 dodatkowych stabilnych regionów; fit overlay/inset;
size: skończone dodatnie width/height≤20000, offsetX/Y w zakresie±20000 mm.
Ograniczenia geometryczne są ciaśniejsze: front nakładany wewnątrz gabarytu XY,
wpuszczany wewnątrz światła wybranej prostokątnej grupy. Nie dodano frontów
poza gabarytem mebla, wieloboków, indywidualnych rozmiarów skrzydeł pary ani
nieprostokątnego zaznaczenia. Przodka i potomka nie wybieramy jednocześnie.
Brak celu lub nakładanie frontów jest błędem atomowym również po zmianie mebla.

## Jedna konstrukcja, trzy współrzędne głębokości

Gabaryt D pozostaje stały. `deriveCabinet` nadal oblicza konstrukcyjną głębokość
korpusu; `cabinetLayoutParams` rezerwuje T, jeśli choć jeden front jest nakładany.
Gdy wszystkie są wpuszczane, nie ma rezerwy poza korpusem: boki/wieńce sięgają D.
Dla czoła korpusu F=backThickness+bodyDepth tył frontu nakładanego wynosi F,
a wpuszczanego F−T.

**Korekta po zgłoszeniu użytkownika (2026-12-08):** płyty otaczające front mają
sięgać czoła korpusu F. Dawna globalna reguła „każdy moduł cofnięty oT, gdy jest
choć jeden wpust” powodowała szczelinę także przy przegrodzie lub półce stanowiącej
obramowanie. Resolver wyznacza teraz efektywną głębokość każdej formatki osobno:

- Rzeczywista krawędź frontu nakładanego lub krawędź frontu wpuszczanego wraz ze
  szczeliną styka się w XY z półką/przegrodą → jej czoło dochodzi do F.
- Płyta przechodząca **za** frontem wpuszczanym (dodatnie przecięcie XY) kończy
  się na jego tylnej płaszczyźnie F−T. Ta reguła ma pierwszeństwo, aby nie
  wprowadzać kolizji z frontem obejmującym kilka pól.
- Pozostałe moduły zachowują dotychczasowe cofnięcie. Wymiary niestandardowe,
  przesunięcia, zmiana osadzenia, usunięcie frontu i zmiana wymiarów mebla
  przeliczają zależność automatycznie. Nie przesuwamy płyt w XY ani nie
  dodajemy brakujących płyt wokół frontu swobodnie umieszczonego w świetle.

[Przykład: wpust po lewej i front nakładany po prawej](../examples/cabinet-front-support.v3.json).
Przegroda kończy się naZ532 mm, półka schowana za wpustem naZ514 mm.

Efektywne `ResolvedInteriorModule.depth` nie jest nowym parametrem pliku.
Powstaje tylko w jednym resolverze i zasila generator Part, live3D, formatki,
mocowania oraz rysunki UVN. JSON, ID i historia zachowują dotychczasowy format.
To jawnie opisana korekta geometrii layout3 zgodnie ze zgłoszeniem, również dla
już zapisanych projektów; projekty v1/v2 i layout1/2 nie zmieniają geometrii.
Bez dodawania danych okuć, nowych parametrów procesu lub kwalifikacji produkcyjnej.

800×1800×550,T18,plecy3,gap3:

| Konfiguracja | Bok: głębokość | Obramowanie frontu | Płyta za wpustem / pozostała cofnięta | Tył / czoło frontu |
|---|---:|---:|---:|---:|
| Nakładany |529|529|529|532 /550|
| Tylko wpuszczany |547|547|529|532 /550|
| Nakładany + wpuszczany |529|529|511|nakł.532 /550; wpust514 /532|

Wpust na root:758×1758, X/Y21; nakładany794×1794,X/Y3.
Wspólny resolver wylicza prostokąt wybranych regionów. Każdy liść przecinający
prostokąt musi należeć do zaznaczonego regionu/jego potomków; diagonalne i
niepełne grupy są odrzucane. Układ wnętrza nie jest usuwany ani spłaszczany.
Part ID nadal cabinet/fronts/frontId/a i /b; covers zachowuje referencje przy
kolejnych podziałach, usunięcie regionu docelowego blokuje operację.

## Okucia, operacje i ruch

Nie dodano danych produktu. Obecny potwierdzony solver NF/K/H obsługuje boczne
zawiasy nakładane, nie dowodzi zgodności z wpustem ani klapą. Dla wpustu/klapy
zawias auto/manual zwraca **incompatible**, generic pozostaje unknown, none jest
jawnie wyłączony. Manual jest zachowany. Nie powstają fikcyjne puszki,
prowadniki, podnośniki ani ich otwory. Potrzebne: zestaw do wpustu z K/H/grubością,
mechanizm klapy/podnośnik/podpora z zakresem obciążenia, wierceniami i ruchem.
Te braki są widoczne w inspektorze, wymaganiach i rysunkach.

Uchwyt korzysta z istniejącego generatora i potwierdzonego rozstawu128. Warsztatowo
30 mm od wolnej krawędzi, centralnie; dla klapy poziomo. Fizyczne pozycje i operacje
pochodzą z jednego legacy handle intent. Średnica/gwint/długość śrub i piloty
nadal unknown. Nie kopiujemy parametrów zawiasu nakładanego do wpustu.

Nowy opcjonalny axis:X i conceptual:true wewnętrznego Motion nie zmieniają
starych ruchów. Ruch koncepcyjny to obrót bez twierdzenia o rzeczywistym zawiasie.
Ten sam `motionFrame` zasila płytę, uchwyt, eksport i SAT/obwiednię25 pozycji.
Przy braku dobranego zawiasu frontVersion2 dostaje taką jawną koncepcję; starszy
front zachowuje wcześniejszy fallback. Pozostałe mechanizmy podczas analizy są
zamknięte. Kolizje są przybliżone, prześwit i nośność niecertyfikowane.
**productionReady:false**, również w scenie koncepcyjnej; readiness.mechanics:false
i diagnostyka CONCEPTUAL_FRONT_MOTION nie dopuszczają pozornej kwalifikacji
mechanizmu, nawet jeśli wyłączono wszystkie SKU. Brak CSG, backendu, zależności i nowych laboratoriów.

## Weryfikacja i punkt wznowienia

Rzeczywiste wyniki, commity i PR: [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md).
Nowe testy: `tests/custom-fronts.test.ts` i `tests/browser/custom-fronts.spec.ts`.
Zakres: grupy sąsiednie/diagonalne, wymiary i kotwice, wpust/mieszane głębokości,
operacje uchwytu, brak fałszywych zawiasów, rzeczywiste bounds Three, ruch góra/dół,
mouse preview/commit/cancel/stale revision, historia, zapis i telefon.
Następny krok: odbiór tych ustawień i uzupełnienie potwierdzonych zestawów okuć.
Nie oznaczamy P3/E1 ani kwalifikacji produkcyjnej jako DONE. Nie scalać ani
wdrażać automatycznie; kolejne kategorie nadal wymagają osobnego zlecenia.


## Zrzuty rzeczywistej aplikacji

Chromium159/SwiftShader,1440×1000 i390×844, syntetyczny projekt. Implementacja
interakcji `7c18cda`, lokalny Playwright; obrazy obejrzano po zapisaniu.
Powiększony3D dopasowano do całego otwartego modelu, bez zmiany formatek.

![Jeden front na dwóch wybranych polach](screenshots/custom-fronts/multi-space.png)

[Własny rozmiar694×1694 po przeciąganiu](screenshots/custom-fronts/custom-size.png) ·
[Klapa do góry](screenshots/custom-fronts/flap-up.png) ·
[Klapa w dół](screenshots/custom-fronts/flap-down.png) ·
[Telefon](screenshots/custom-fronts/mobile.png).


[Zrzut po korekcie głębokości obramowania](screenshots/custom-fronts/front-support-depth.png).
Przykład mieszanych frontów, przebieg głównego UI, undo/redo i reload sprawdzono
w nowym scenariuszu browser/custom-fronts; rzeczywiste wyniki są w rejestrze.


## Kontynuacja FRONT COMPLETE (jawna wersja3)

[Raport](FRONT_COMPLETE_IMPLEMENTATION.md): nowe mechanizmy, wspólny graf ruchu,
dwie formatki HF-type, niezależne otwarcie i import zestawu w Studio.
Starsze reguły/frontVersion2 nie migrują przy odczycie. Standardowe kafelki
zachowują dotychczasowy kontrakt; pełne ustawienia wymagają jawnego włączenia
lub wyboru nowego mechanizmu. Stan PARTIAL, brak kwalifikacji OEM.
