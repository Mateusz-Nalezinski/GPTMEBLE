# FRONT HARDWARE CORE — kontrola zawiasów (2026-12-12)

Stan: **PARTIAL**. Ten przekrój koryguje referencję montażu i wspólne proxy wkrętów. Nie poświadcza kinematyki OEM ani wykonania CNC.

## Źródła i zakres

- GTV ZM-FCHC090/080/070BEO: [karta montażowa, PDF s. 2](https://assets.gtv.com.pl/assets/attachments/karta_techniczna/ZM-FCHC_zawias_puszkowy_instrukcja_5.pdf). Potwierdza puszkę Ø35, rozstaw 45, K/NF, prowadnik 37/32 (dla wpustu A=37+Gf+1,5), zakres frontu 16–18 mm i kąty 96/97°. Rysunek Ø2 należy do montażu prowadnika, nie dowodzi pilota puszki. BEO jest wariantem bez wkrętów. Brak osi członów i pełnej specyfikacji wkrętów.
- Blum 71B3750 i 71B7550: [katalog zawiasów](https://publications.blum.com/2026/catalogue/en/70/) oraz [planowanie drzwi otwieranych do wewnątrz](https://publications.blum.com/2026/catalogue/en/113/). Referencje BASIC pozostają ręczne. Puszka/prowadnik oraz nominalny wkręt 609.1700 są w danych; pilot, osadzenie i ruch wieloczłonowy nadal nie są kwalifikowane. Zawias 155° wymaga dodatkowego mocowania prowadnika, którego oś nie jest jeszcze potwierdzona.
- Historyczne konfiguracje GTV i DCHCB zachowują przypięte wersje katalogu. Nie zmieniano ich pod pozorem korekty bieżącej referencji.

Inwentaryzacja aktywnego katalogu GTV 2.1.0: 11 konfiguracji `hinge.cup` — DCHCB09, DCHC09/08/07, FCHC09/08/07, CONL09/08/07 oraz FCHC090 (dokładne SKU w katalogu). Pierwszych 10 nie posiada zweryfikowanego grafu osi; większość nie ma kwalifikowanego kąta ani pilotów. FCHC090@1 zapisuje historyczne Ø2 również przy pilocie puszki, choć karta tego nie dowodzi. Ten przypięty katalog pozostaje historyczny; jego wpis nie może służyć do zatwierdzania wiercenia puszki. Bieżące fronty korzystają z odrębnych referencji authoring FCHC090/080/070@3, które już oznaczają ten pilot jako `unknown`; Lab otrzymuje poprawioną referencję @4. Starsze projekty z osadzoną definicją @2 wymagają jawnej ponownej kwalifikacji, bez cichej migracji przy odczycie.

## Zmiana

Referencja authoring GTV FCHC090 ma nową wersję 4: pilot puszki jest `unknown`, podczas gdy potwierdzone położenia puszki, uszu i prowadnika pozostają bez zmian. Starsze osadzone definicje w projektach pozostają danymi tych projektów; wersji 2 nie nadpisujemy przy odczycie. Ponownie wygenerowano kontrakt AI i przykłady z definicji.

Wspólna ścieżka `authorAssembly` dla wszystkich używanych zawiasów trzyma niekwalifikowany znacznik łba na rzeczywistym punkcie operacji UVN. Wizualne proxy z nieznanymi wymiarami nie tworzy bryły kolizyjnej ani deklaracji głębokości osadzenia. Znane, kompletne wymiary nadal korzystają z dotychczasowego obliczenia głowy i kolizji. Rysunki formatek pokazują krzyż w położeniu wkrętu z Ø? i brakującą głębokością; nie przekształcają tego w wiercenie produkcyjne.

## Weryfikacja

- Lint, typecheck, generowanie schematów i build: PASS. Początkowy pakiet aplikacji 197,38 KiB gzip, limit 500 KiB zachowany. Vite nadal zgłasza istniejące ostrzeżenie o nieskutecznym dynamicznym imporcie.
- Vitest: 561/561 PASS, 25 plików po zmianie wersji danych. Regresja sprawdza lewy i prawy zawias, źródło znacznika w operacji, nieznaną średnicę pilota i brak pozornej bryły kolizyjnej.
- Playwright authoring: końcowy przebieg 3/3 PASS. Pierwszy przebieg 1/3 na powolnym lokalnym SwiftShader; dwa scenariusze przeszły osobno. Oczekiwanie na dokładnie ten sam widok i atrybut wydłużono z 5 do 20 s; końcowa pełna runda 3/3 PASS.
- Benchmark referencyjny: 65 przypadków, 55 PASS i 10 oczekiwanych unsupported; nie jest to próba rzeczywistego AI.
- Pełny E2E: pierwszy przebieg wypisał 90 scenariuszy `ok`, lecz zewnętrzny limit 20 min zakończył proces przed kodem wyjścia. Nie jest to PASS; ponowny przebieg z dłuższym limitem trwa.
- Pages: HTTP 200 na publicznym adresie; nadal wcześniejsze wdrożenie, bez publikacji tej gałęzi.

## Pozostałe bramki

- GTV FCHC i Blum BASIC: rzeczywiste osie wszystkich członów, próba fizyczna closed/mid/open, tolerancje i nośność.
- Każde mocowanie: karta właściwego wkrętu, konwencja długości, typ łba, grubość blachy, osadzenie, średnica i głębokość pilota dla płyty 16/18/19 mm.
- 71B7550: położenie dodatkowego wkrętu i kompatybilny komplet prowadnika. Bez tych danych nie wolno oznaczać zestawu jako kompletnego.
- Korpusy i fronty innych rozmiarów: testy prześwitu w całym ruchu, kwalifikacja liczby zawiasów, test na prawdziwym okuciu. Kształt kanałów i łączników w 3D pozostaje schematyczny, a ruch koncepcyjny nie jest ruchem producenta.

Następny krok: pozyskać rysunek osi i mocowań jednego kompletnego zestawu zawias–prowadnik–wkręty oraz pomiar fizyczny. Dopiero wtedy dodać wersjonowany model sztywnych członów i zweryfikować go w pełnym zakresie ruchu.
