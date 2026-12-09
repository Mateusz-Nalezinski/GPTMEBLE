# E0 — audyt przed integracją funkcjonalnej szafki

2026-12-05. Baza kodu: `0640238fd92de60e821d924ef2d33667b0a6975d` (PR #6).
Plan i instrukcje pobrano z `c4649644a738646ce44e998f982d9005e74d9470` (PR #7).
Gałąź implementacji: `feat/cabinet-functional-core`. Przed zmianami drzewo było czyste;
nie zastępowano pracy z innych gałęzi.

## Macierz jakości

Szczegółową macierz wszystkich 95 istniejących konfiguracji, osobno dla geometrii,
pozycjonowania, współrzędnych, wiercenia, mocowań i mechaniki, generuje
[`hardware/CATALOGUE_COMPLETENESS.md`](hardware/CATALOGUE_COMPLETENESS.md).
Źródłem są rzeczywiste definicje i `loadCatalogue`, nie deklaracja liczby produktów.
74 konfiguracje mają reprezentację bryłową; żadna nie jest zatwierdzona do produkcji.
Nie zwiększamy katalogu w tym etapie.

| Podobiekt | Geometria / formatki | Technologia | Główna luka |
|---|---|---|---|
| Korpus, wieńce, plecy | Jeden generator, zachowane ID v1 | Operacje przypisane do płyt | Brak domyślnego zweryfikowanego zestawu połączeń |
| Półka | Parametryczna, formatka | Dostępne podpórki i rzędy otworów | Podparcie nie jest wymaganiem podobiektu w projekcie |
| Drzwi | 0–2 fronty, szczeliny, materiał, ruch poglądowy | Zawias i uchwyt w oddzielnym planie | Wyposażenie nie jest zapisywane z projektem głównego edytora |
| Szuflada | Tylko obliczony gabaryt/proxy | Prowadnice i wymagania | Brak rzeczywistych płyt skrzynki — E2 niewdrożone |
| Podstawa | Brak w generatorze | Katalog nóżek i zawieszek | Brak podobiektu i semantyki wysokości — E3 niewdrożone |
| Sekcje | Tylko root | Stabilne wiązania płyt P1 | Brak podziałów i zagnieżdżenia — E4 niewdrożone |

## Odtwarzalne problemy i minimalny zestaw

1. Dla boku 18 mm i szczeliny 3 mm nałożenie frontu wynosi 15 mm. Aktualny
   `ZM-DCHCB09-3DBEO@1` ma potwierdzone pary NF/K wyłącznie 17/3, 18/4, 19/5.
   Automatyczny wybór tego produktu dla NF=15 jest niedopuszczalny.
   Karta GTV `ZM-DCHCB_9.pdf` ma nagłówki NF 15–19, ale pola dla 15 i 16 są puste;
   sam tekst wyekstrahowany z PDF może sugerować szerszą kompatybilność.
2. Zestaw do regresji integracyjnej: istniejący zawias `ZM-DCHCB09-3DBEO@1`
   przy rzeczywistym NF=17 i uchwyt `UZ-G1-128-05@1`. To przypadek kontrolny,
   nie powód do niejawnej zmiany szczeliny 3 mm użytkownika.
3. Mocowania zawiasu mają wymagania ilościowe, ale niekompletne średnice,
   długości i piloty. Nie dobieramy ich przez zgadywanie. Rozbieżne informacje
   o wkrętach w komplecie pozostają konfliktem źródeł.
4. Technologia i SVG korzystają z jednego UVN/zbioru operacji. Główny edytor
   nie przechowuje planu; aktualny widok technologii edytuje kopię.
5. Zawias wieloczłonowy i prowadnice mają przybliżony ruch. Nie oznaczamy
   takiego sprawdzenia jako certyfikowanej przestrzeni ruchu.

Nie dodano profilu warsztatowego uzupełniającego brakujące dane producenta.
Brak zweryfikowanego rozwiązania NF=15 blokuje pełną bramkę E1, ale nie integrację
projektu, wymagań, historii, rysunków ani czytelnego komunikatu o blokadzie.

## Rzeczywista regresja bazowa

Na Windows 10, Node 24.23.0, i5-6300U, 4 CPU logiczne:

- `npm run lint`, `npm run typecheck`: PASS.
- `npm test -- --maxWorkers=2`: **307/307**, 12 plików, 26,97 s.
- `npm run build`: PASS, artefakty `npm run schema` bez zmian w Git.
- `npm run e2e`: **25/25**, 3,7 min, w tym 1000 płyt i import/eksport/historia.
- `npm run measure`: początkowy JS **251,09 KiB gzip**; 1000 płyt:
  silnik mediana 12,534 ms/p95 23,745 ms, formatki 11,816/19,849 ms.
- Przeglądarkowy SwiftShader: 7,21 FPS, p95 216,7 ms. To pomiar programowego
  renderowania, nie potwierdzenie celu 30 FPS na GPU.

Nie wykonano nowego pomiaru rzeczywistego ChatGPT ani płatnego API.

## Decyzja i następny krok

Jawny kontrakt projektu v2 integruje intencję wyposażenia z głównym API i historią;
v1 pozostaje zamrożony i nie otrzymuje ukrytego pola okuć. Resolver interpretuje
krótką intencję względem rzeczywistych płyt istniejącego generatora. Niekompatybilny
lub niezweryfikowany produkt daje wymaganie/diagnostykę, nie zmianę gabarytów.
Pełna hierarchia i kolejne moduły będą rozwijane etapami; nie są wdrożone przez
samo dodanie wersji projektu.
