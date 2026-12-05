# Stan realizacji MASTER_PLAN

2026-12-05 | Plan: [MASTER_PLAN.md](MASTER_PLAN.md)

Baza: PR #6, feat/gtv-machining-library, 0640238fd92de60e821d924ef2d33667b0a6975d. Plan zapisany w b95cc9f26bd4c66f295875611b50307453e9e636. Przed implementacją sprawdź nowsze commity.

Raport PR #6: 95 konfiguracji/15 rodzin, 74 bryły poglądowe, zero SKU zatwierdzonych do produkcji, 307 Vitest, 25 E2E, 251,09 KiB gzip. Dane raportowane, nie niezależnie uruchomione przy tworzeniu tego planu. Nie zmieniano kodu aplikacji.

| Etap | Status | Dowód / następne zadanie |
|---|---|---|
| E0 | PARTIAL | Audyt i regresja wykonane; zestaw kontrolny NF=17 istnieje, brak zweryfikowanego wyboru NF=15 dla 18 mm / 3 mm |
| E1 | PARTIAL | Działają projekt v2, intencje drzwi, dobór, główny edytor/3D, SVG, BOM i historia; brak pełnego montażu18/3, podparcia i połączeń |
| E2 | NOT_RUN | Rzeczywista szuflada |
| E3 | NOT_RUN | Podstawa, nóżki i cokół |
| E4 | NOT_RUN | Sekcje i przegrody |
| E5 | NOT_RUN | Finalizacja pozostałych obecnych rodzin |
| E6 | NOT_RUN | Odbiór, rzeczywiste AI i UX |

## Blokady znane z PR #6
Niekompletne dane montażowe, kinematyka przybliżona, brak rzeczywistych płyt szuflady i części baz montażowych, brak pełnego hierarchicznego kontraktu projektu. Weryfikuj każdą blokadę na aktualnym kodzie. Nie utożsamiaj reference/synthetic z realnym AI.

## Wzór kolejnego wpisu
Data, etap, commit bazowy/wynikowy, status DONE/PARTIAL/BLOCKED/NOT_RUN, wykonane zmiany, wyniki poleceń, dowody, decyzje i ograniczenia, następny krok. Nie usuwaj historii ani nie oznaczaj całego etapu DONE bez bramki jakości.

## 2026-12-05 — E0 PARTIAL

Baza kodu `0640238`, plan/instrukcje `c464964`. Audyt:
[E0_AUDIT.md](E0_AUDIT.md). Zachowano wszystkie 95 konfiguracji i macierz ich
rzeczywistej kompletności. Lint, typecheck i build PASS; Vitest 307/307,
E2E 25/25, initial JS 251,09 KiB gzip. Szczegóły pomiarów i odtwarzalne braki
w raporcie. Nie wykonano rzeczywistego AI.

Blokada bramki: brak potwierdzonej konfiguracji NF=15 dla boku 18 mm i szczeliny
3 mm; nie zmieniamy szczeliny ani tabeli producenta. Nieznane mocowania pozostają
unknown. Następny krok: wdrożenie zapisywanej intencji wyposażenia, resolvera
wymagań i technologii w głównym edytorze przez jawny projekt v2. Commit tego
wpisu identyfikuje historia Git; kolejny wpis poda jego hash.

## 2026-12-05 — E1 PARTIAL, działająca integracja

Commit bazowy audytu: `441a1b753bc3c5e71d8a0132e0f7cdfae82b1b43`.
Dokumentacja implementacji i wznowienia: [CABINET_E1.md](CABINET_E1.md).

Wykonano kod, nie sam plan: jawny projekt v2 z krótkim wejściem AI, domyślnymi
parametrami i przypiętą polityką/katalogiem; dziedziczenie i nadpisania drzwi;
auto/manual/generic/none; wspólny dobór i montaż zawiasu; podobiekty i wymagania;
integracja głównego inspektora i viewportu, wspólne SVG/Drawing DTO i BOM;
migracja z podglądem ID, zapis/odczyt, import/eksport JSON/GLB/OBJ, undo/redo,
duplikowanie i usuwanie wyposażonej szafki. Główne przyciski AI wybierają generowaną
instrukcję dla wersji projektu. Nie dodano SKU, zależności runtime ani laboratorium.

Decyzje: v1 walidatory/schematy/fingerprinty pozostają zamrożone; Supported obsługuje
jawne wersje w aplikacji. ID płyt v1 zachowane, pełna przyszła hierarchia nie jest
deklarowana jako wdrożona. Reguła basic-door@1 jest poglądowa/workshop z własnym
źródłem; nie kwalifikuje materiału ani nośności. BOM nie udaje zatwierdzonego zamówienia.

Rzeczywiste kontrole lokalne, Windows10/Node24.23.0/i5-6300U:

- lint, typecheck, build: PASS; `git diff --check`: PASS.
- Vitest: **329/329** (307 starych +22 nowych); geometria103/103, hardware130/130.
- Przeglądarka: pełny zestaw **28/28**, następnie dodatkowy test eksportu v2
  JSON/GLB **1/1**. Łącznie29 testów, 4 nowe. Zapis/reload, migracja/undo,
  nadpisania, SVG/AI Markdown, rzeczywiste mesh okuć i jednostki GLB sprawdzone.
- Benchmark65:55 pass +10 unsupported, bez błędów silnika/schematu. Golden50 i15
  dodatkowych poleceń zachowane. Brak zmian archiwów/fingerprintów v1 w diff.
- Referencje AI Testing Lab: SMOKE8/8; STANDARD60/60 (10 NOT_RUN w tym zestawie);
  EXTENDED237 prób =234 PASS +3 SKIP H03;69 przypadków PASS,1 SKIP. Raport odtworzono
  ze świeżej historii. **To reference, nie rzeczywiste AI.** Ścieżki lokalne:
  `test-results/e1-20261205-202039-{smoke,standard,extended,extended-report}`.
  Skrypt odmówił zajętego starego prefiksu; użyto nowych, niczego nie nadpisano.
- Początkowy JS **253,46 KiB gzip** wobec251,09 w E0; budżet500 KiB zachowany.
  1000 płyt: silnik mediana10,983 ms/p9522,780; formatki8,096/15,527 ms.
  SwiftShader7,61 FPS/p95166,7 ms — brak potwierdzenia30 FPS na GPU.
- Dotychczasowy pomiar Node hardware:95 produktów; load67,380/230,889 ms,
  resize0,908/1,998 ms, indeks0,007/0,026 ms, SVG0,350/0,893 ms (mediana/p95).
  To pomiar skryptu, nie czasu interakcji nowego użytkownika ani kwalifikacja GPU.

Blokady: NF15 dla18/3, brak pełnych pilotów/mocowań/tolerancji/nośności; podparcie
półki i połączenia korpusu nadal unknown. Ruch przybliżony; kontrola pojedynczej
szafki, bez jednoczesnych ruchów i zewnętrznych ścian w JSON. Brak podglądu pełnego
wpływu zmiany auto przed zatwierdzeniem. `productionReady:false` i
`orderingReady:false`. E2–E6 pozostają NOT_RUN, nie atrapy ukończonych funkcji.

**Punkt wznowienia:** najpierw zamknąć brak kompatybilnego zestawu18/3 z kartą
K/H konkretnego istniejącego SKU; niezależnie wdrożyć wybór podparcia półki i
połączeń korpusu przez obecne szablony. Potem podgląd wpływu doboru, a dopiero
następnie rzeczywiste płyty szuflady E2 w modułach jednego generatora. Nie dodawać
kolejnego laboratorium ani katalogu dla zwiększenia liczby pozycji. Rzeczywiste
próby ChatGPT i obserwacja UX pozostają NOT_RUN. Hash commita implementacji i PR
zostaną dopisane w kolejnym wpisie po zapisie Git; nie scalać automatycznie.

## 2026-12-05 — zapis Git i przekazanie do przeglądu

- E0: `441a1b753bc3c5e71d8a0132e0f7cdfae82b1b43`.
- Implementacja E1 i raport kontroli: `ee5bdd9f2d88a4902a78b6b1cc00dfe5969e52a6`.
- Wypchnięta gałąź: `feat/cabinet-functional-core`, baza planu `c464964`.
- [Pull Request #8](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/8),
  base `docs/master-plan-cabinet`; zależny od #7 i stanu #6. Bez scalania.
- Powtórne generowanie po dodaniu do indeksu: brak driftu schematów, przykładów,
  instrukcji AI i benchmarków; `git diff --cached --check` PASS. Po korekcie
  końcowego znaku nowej linii generatora ponowiono build i22 testy E1: PASS.
- [Bieżące GitHub Actions / Checks](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/8/checks)
  przechowują wynik dla każdej rewizji PR; CI obejmuje również nowe artefakty v2,
  22 testy jednostkowe i4 przeglądarkowe. Powyżej zapisano wyniki rzeczywiście
  wykonane lokalnie, bez utożsamiania ich z przyszłym wynikiem zdalnego uruchomienia.

Wznowienie: E1 PARTIAL według sekcji powyżej i docs/CABINET_E1.md; nie rozpoczynać
od kolejnego audytu bez sprawdzenia nowszych commitów, nie oznaczać E2–E6 DONE.

## 2026-12-05 — końcowa kontrola obrysu zawiasów

Baza poprawki: `651d4b810a7b6c1946d0d537ab4d50e66b874cc4`.
[GitHub Actions dla tej bazy](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/47559822929)
zakończyły się SUCCESS:329 Vitest i29 E2E, pozostałe kroki również PASS.

W końcowym przeglądzie wykryto błąd kodu niezależny od nieznanych danych GTV:
kontrola puszki nie obejmowała całej szerokości frontu i pionowego rozstawu
punktów mocowania45 mm. Wspólne `resolveHingeFit` odrzuca zbyt wąski front;
resolver układu i montaż ręczny sprawdzają również półrozstaw punktów, nie tylko
promień puszki. Testy niezależnie obejmują wąskie dwoje drzwi, niski front oraz
ręczny montaż z puszką mieszczącą się w płycie, lecz punktami poza jej obrysem.
Nie dodano średnic pilotów ani nowych reguł nośności. Formatki i ID pozostają bez zmian.

Instrukcja AI v2 zawiera teraz także reguły konstrukcyjne i zależności pobierane
wprost z `cabinetConstraints` i `cabinetMetrics`, a nie osobną kopię formuł.

Kontrole lokalne po poprawce: lint, typecheck, build PASS; pełny Vitest
**330/330** (23 nowe). E2E:28/29 w powtórzeniu, jeden stary test AI Lab trafił
w zimny import po reload i przekroczył domyślne5 s, przy widocznym „Ładowanie
AI Lab…”. Dodano jawne oczekiwanie na zakończenie tego ładowania do15 s,
bez zmiany sprawdzeń historii/odpowiedzi; ponowienie tego testu1/1 PASS.
Wszystkie4 nowe testy głównego edytora ponowione:4/4 PASS. Po uzupełnieniu
instrukcji ponowiono również23 testy E1:23/23 PASS. Bieżące pełne CI dla poprawki
jest dostępne w Checks PR #8, niezależnie od opisanego wyżej wyniku dla bazy.

Ostatni pomiar lokalny: initial JS253,47 KiB gzip, silnik1000 płyt8,310/15,355 ms,
formatki7,786/12,956 ms (mediana/p95). Zmienność pomiarów nie jest dowodem
przyspieszenia; budżet rozmiaru nadal zachowany. Status E1 i punkt wznowienia
pozostają PARTIAL; ta poprawka nie uzupełnia brakujących mocowań ani zestawu18/3.
