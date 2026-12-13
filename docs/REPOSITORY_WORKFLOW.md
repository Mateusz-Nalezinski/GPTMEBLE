# Zasady pracy w repozytorium GPTMEBLE

Wersja 1.2, 2026-12-13. `origin/main` jest bazą nowych, niezależnych zadań.
Właściciel zatwierdza scalenia i publikację. Ten plik dotyczy Git, testów,
odbioru i organizacji pracy; bieżący stan funkcji jest w
[IMPLEMENTATION_STATUS](IMPLEMENTATION_STATUS.md). Plan naprawy R0–R4 jest
historyczny. Instrukcje produktu i kontraktów są w [AGENTS](../AGENTS.md).

## 1. Wybierz tryb według ryzyka

| Tryb | Kiedy | Odczyt i kontrole lokalne |
| --- | --- | --- |
| **QUICK** | Drobna poprawka, dokumentacja, test lub tekst UI bez zmiany kontraktu | Dotknięte pliki i zasady; diff/linki lub celowany test. Bez pełnego E2E, benchmarku i audytu. |
| **FEATURE** | Jedna funkcja w istniejącym module | Kontrakt, zależności i testy tego przepływu; typecheck, celowane unit/integration i właściwy E2E. |
| **CORE** | Wspólny silnik, geometria, schemat, migracja, stabilne ID lub kompatybilność | Dokumenty i konsumentów zmienionego kontraktu; schema/drift, lint, typecheck, unit, build i regresja proporcjonalna do ryzyka. |
| **RELEASE** | Integracja, odbiór etapu, wydanie lub publikacja | Pełne wymagane CI, kompatybilność, odbiór funkcjonalny, wydajność i kontrola wdrożenia. |

Domyślnie wybierz najmniejszy wystarczający tryb. Podnieś go, jeśli zmiana
dotyka wspólnego kontraktu lub ujawnia szerszą regresję. Test celowany nie
oznacza pełnego PASS aplikacji. W czasie implementacji powtarzaj najpierw
konkretny nieudany scenariusz; nie osłabiaj asercji ani nie regeneruj golden
dla zielonego wyniku. Pełny lokalny E2E uruchamiaj tylko, gdy ryzyko tego
wymaga i nie wystarcza wymagane CI. Testy rzeczywistego AI, GPU i laików
raportuj osobno od syntetycznych/reference/replay.

## 2. Start zadania i własność pracy

1. Przeczytaj root `AGENTS.md`, ten plik, najnowszy istotny wpis w
   `IMPLEMENTATION_STATUS` oraz dokumenty bezpośrednio związane ze zmianą.
   Nie czytaj archiwów ani całego repo bez konkretnej przyczyny. Lokalny
   `AGENTS.md` w zmienianym katalogu ma zastosowanie, jeśli istnieje.
2. Sprawdź `git status --short --branch`, SHA, remote, `origin/main`, worktree,
   najnowsze commity oraz otwarte PR-y tego tematu. Wykonaj `git fetch origin`
   bez kasowania refs. Sprawdź bazę/head i CI właściwego PR. Rozszerz historię
   Git tylko, gdy trzeba wyjaśnić zależności lub konflikt. Nie nadpisuj
   niezapisanej pracy.
3. Kontynuuj istniejący PR tego samego zakresu. Dla niezależnego zadania użyj
   osobnej gałęzi od aktualnego `origin/main` i osobnego worktree, jeśli inne
   jest zajęte. Jeden właściciel zmienianego zakresu; żadnych równoległych
   agentów analizujących ten sam problem. Zależny stack PR wymaga uzasadnienia
   i zgody właściciela, maksymalnie dwa poziomy.
4. Ustal jedno sprawdzalne kryterium ukończenia. Nie rozwijaj następnego modułu
   przed odbiorem bieżącego. `PARTIAL` można zachować jako ograniczony działający
   przekrój; nie ogłaszaj `DONE` bez spełnienia kryteriów.

## 3. Implementacja bez zbędnych rund

- Używaj istniejących generatorów, kontraktów, skryptów i danych z repo.
  Nie powtarzaj raz wykonanego audytu, analizy OEM ani wyszukiwania sieciowego,
  chyba że źródło jest niepełne, sprzeczne albo zmienił się wariant/SKU.
- Jedna funkcja lub okucie naraz: zweryfikuj brak, zaimplementuj w istniejącym
  silniku, sprawdź celowany test i przykład w głównym edytorze, nadaj uczciwy
  status. Brak danych opcjonalnych oznacz jawnie; nie zgaduj produkcyjnych.
  Lekka symulacja funkcjonalna nie wymaga fotorealizmu ani wnętrza OEM.
- Deterministyczne porównania przenieś do małego skryptu, gdy powtarzają się:
  walidacja definicji, wymaganych pól, duplikatów, indeksów i statusów.
  Najpierw użyj istniejących narzędzi `schema`, testów i skryptów `scripts/`.
  Nie buduj osobnego systemu zarządzania agentami.
- Pokaż tylko istotne fragmenty logu. Nie generuj wielokrotnie raportów.
  Nie naprawiaj niezwiązanych problemów. Nie dodawaj backendu, płatnych
  narzędzi ani zależności bez uzasadnienia i zgody.
- `npm run schema` jest źródłem generowanych kontraktów, promptów i katalogów.
  Nie edytuj artefaktów ręcznie. Zachowaj stare JSON, golden i benchmarki.
  Nie wrzucaj sekretów, danych klientów, profili przeglądarek, oryginałów
  PDF/STEP bez prawa dystrybucji, `node_modules`, `dist`, cache, surowych
  logów ani dużych nagrań. Zapisz w Git kod, źródła i istotne ustalenia.

## 4. Git, CI i odbiór

- Jeden główny temat i jeden PR do main. Małe logiczne commity, bez osobnego
  commita tylko dla statusu zakończonego CI. Dokumentacja zmiany jest w tym
  samym PR co kod. Sprawdź diff przed commitem i pushem, potem potwierdź
  zdalne SHA. Brak dostępu/push zgłoś; nie obchodź ochrony.
- CI GitHub i ochrona main pozostają obowiązujące. CI dokładnego head PR
  sprawdź raz po push i ponownie po powiadomieniu o zakończeniu lub przed
  odbiorem; nie odpytuj co kilkanaście sekund. `PENDING`/`NOT_RUN` nie jest
  `PASS`. Jeśli CI wykryje błąd, badaj odpowiedni krok i celowany test.
- Opis PR: problem i wynik, zakres/poza zakresem, baza/head, kontrakt lub
  migracja, adekwatne testy, ograniczenia i instrukcja odbioru. Draft dla
  nieukończonego zakresu. Nie twórz drugiego PR dla samego raportu.
- Bez wyraźnej zgody właściciela nie scalaj, nie puszuj na main, nie publikuj,
  nie zmieniaj reguł repo ani nie usuwaj gałęzi/tagów. Bez force push,
  `reset --hard` i `clean -fd`. Zielone CI nie zastępuje zgody. Zachowaj
  tagi backup i stabilne punkty powrotu.
- Po zatwierdzonym merge sprawdź CI i SHA main. Pages sprawdzaj przy wydaniu,
  publikacji lub zadaniu dotyczącym Pages, nie przy zwykłym fixie. Deploy
  pozostaje ręczną, osobną decyzją; PR preview nie jest publicznym main.

## 5. Zakończenie i współpraca agentów

Raport po polsku: ukończone, działanie w aplikacji, adekwatne testy, rzeczywiste
ograniczenia, jeden następny krok, branch/commit/PR oraz status CI. Krótko,
bez dziennika każdej komendy. Przekazanie agentowi zawiera worktree, branch,
PR, SHA, zmienione pliki, testy, blokadę i ten jeden krok. Codex, Copilot i
Antigravity czytają wspólny `AGENTS.md`; adaptery są tylko odsyłaczami.
Deleguj jedynie niezależne, proste zadania, jeśli to oszczędza pracę, z
izolacją worktree. Nie uruchamiaj ponownie narzędzia ze znaną nierozwiązaną
blokadą. Prywatnego panelu HTML stanu nie publikuj w repo.
