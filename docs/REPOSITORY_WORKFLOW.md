# Zasady prowadzenia GPTMEBLE — obowiązujące dla ludzi i agentów
Wersja 1.1, 2026-12-09. Właściciel zatwierdza scalenia i publikację. Ten dokument reguluje Git, CI, odbiór i organizację pracy, nie zmienia architektury produktu. [Plan integracji](REPOSITORY_RECOVERY_PLAN.md) jest historyczny; bieżące bramki są w IMPLEMENTATION_STATUS.md.

## 1. Jedno źródło prawdy
- Po integracji `main` jest jedyną domyślną, aktualną i sprawdzoną bazą kodu, kontraktów, dokumentacji i przykładów. Stabilny oznacza działający w zadeklarowanym zakresie, nie production-ready mebli. Nie utrzymuj osobnego, stale rozbieżnego develop.
- Jeden aktywny główny temat (np. fronty) i jeden integracyjny PR do main. Niezależne podzadania tego samego tematu mogą być wykonywane równolegle w osobnych lokalnych worktree’ach i task branchach; każdy worktree ma jednego właściciela, a koordynator przegląda commity i przenosi zaakceptowane zmiany do integracyjnej gałęzi. Nie uruchamiaj niezależnych piszących agentów nad wspólnymi plikami. Osobny PR dla zadania niepowiązanego pozostaje wyjątkiem wymagającym koordynacji. Nie twórz nowej gałęzi/PR na każdy prompt, poprawkę, raport ani etap dokumentacji; kontynuuj istniejący PR, jeżeli dotyczy tego samego tematu.
- Nowe zadanie zaczynaj od świeżego origin/main, dopiero po integracji. Zależne PR-y (stack) tylko po uzasadnieniu i zgodzie właściciela, max dwa poziomy, z jawną kolejnością scalenia. Nie rozpoczynaj trzeciego poziomu. Nie twórz gałęzi produktowych podczas uzgodnionego zamrożenia funkcji.
- Nazwy: feat/fronts-p0, fix/inset-support, docs/..., chore/...; integration/... wyłącznie do uzgodnionej integracji. Bez datowanych duplikatów i gałęzi typu final-final.
- Issues = plan, backlog, pomysły, błędy i kryteria. PR = rzeczywista zmiana. Jeden główny rejestr stanu: docs/IMPLEMENTATION_STATUS.md; nie mnożyć sprzecznych planów. Dokumentację aktualizuj w tym samym PR co kod. Historyczne ustalenia oznacz jako historyczne; nie pozostawiaj ich jako aktualnych poleceń w AGENTS.md.

## 2. Przed każdym zadaniem (obowiązkowe)
1. Przeczytaj root AGENTS.md, ten plik, aktualny IMPLEMENTATION_STATUS (jeśli istnieje) i dokumenty dot. zakresu; sprawdź lokalne AGENTS.md. Jeśli zasady i stary plan są sprzeczne, nie zgaduj — stosuj aktualne zatwierdzone zlecenie i zgłoś konflikt.
2. Ustal repo i gałąź, wykonaj `git status --short --branch`, `git remote -v`, `git fetch origin` (bez kasowania gałęzi); sprawdź otwarte PR-y, ich bazę/head, aktualne SHA i CI. Sprawdź `git log --graph --oneline --decorate --all -n 40` oraz `git rev-list --left-right --count origin/main...HEAD`. Nie resetuj niezapisanej pracy ani nie przełączaj brudnego worktree w ciemno. Dla niezależnych zadań użyj osobnego worktree, jeśli potrzebne.
3. Jeżeli jest aktywny PR tego zakresu, kontynuuj go, nie twórz kolejnego. Jeżeli nowsza praca zmieniła bazę, zatrzymaj nakładające się modyfikacje, uzgodnij integrację; nie wracaj na historyczny main. Podaj krótką informację: baza/SHA, gałąź/PR, cel i kryteria odbioru.
4. Przed rozpoczęciem nowego modułu sprawdź poprzedni: czy został odebrany i scalony, czy jest stabilny punkt powrotu. PARTIAL/BLOCKED można zintegrować jako działający ograniczony przekrój po zgodzie, ale nie deklarować DONE.

## 3. Wykonanie i jakość
- Małe logiczne commity, jasne komunikaty feat/fix/docs/test/chore; nie rozbijaj jednego zadania na dziesiątki PR-ów. Nie przepisuj sprawnego kodu bez powodu, nie mieszaj refaktoru i funkcji, nie rozszerzaj samowolnie zakresu. Reuse: jeden Cabinet/ResolvedCabinet, jeden silnik okuć, jeden resolver i wspólne kontrakty.
- Weryfikuj diff przed commitem i pushem, zachowaj kod/lockfile, źródła i generatory. Schematy/prompty/fixtures aktualizuj przez obowiązujące generatory. Nie regeneruj golden tylko dla zielonego wyniku. Nie wyłączaj ani nie osłabiaj testów, nie ukrywaj ostrzeżeń i błędów.
- Minimalne kontrole dla kodu: npm ci (gdy wymagane), npm run schema i kontrola driftu, lint, typecheck, unit, build, e2e; wszystkie istniejące właściwe benchmarki, geometria, hardware i pomiary. Dla dokumentacji kontrola diffu/linków i wymagane CI. Na końcu pełne wymagane CI dla dokładnego SHA PR; jeśli CI nie uruchomiono, status NOT_RUN/PENDING, nie PASS. Raportuj rzeczywiste liczby oraz ograniczenia; reference/replay to nie real AI, proxy to nie zweryfikowany mechanizm, unknown pozostaje unknown.
- Nie wrzucaj sekretów, danych klientów, tokenów, profili przeglądarek, oryginałów PDF/STEP bez prawa dystrybucji. Repo publiczne. Nie commituj node_modules, dist, cache, przypadkowych logów czy dużych nagrań; wyniki CI w artefaktach, istotne podsumowania i małe dowody w docs.

## 4. PR, odbiór, scalenie
- PR do main (wyjątek: zatwierdzona naprawa). Opis: problem, zakres/poza zakresem, baza i head SHA, link do issue/spec, zmiany kontraktów/migracje, testy i link do CI, ograniczenia, instrukcja ręcznego odbioru, rollback. Draft dla niegotowego zadania, gotowy do review po spełnieniu kryteriów.
- Push na istniejącą gałąź roboczą i zweryfikuj synchronizację. Brak uprawnień, konflikty i awarie zgłaszaj, nie obchodź. Zanim poprosisz o merge, sprawdź aktualność względem main, konflikty, pełne CI i brak niezamierzonych zmian.
- Bez wyraźnej zgody właściciela nie scalaj PR, nie puszuj bezpośrednio na main, nie publikuj/deployuj ani nie zmieniaj reguł repo. Nie używaj force push, reset --hard, clean -fd, kasowania cudzych gałęzi ani obchodzenia ochrony. Nie traktuj samego zielonego CI jako zgody.
- Po zgodzie: zwykłe PR funkcjonalne preferencyjnie squash merge (czytelny main), wyjątkowa konsolidacja starego stosu przez merge commit zachowujący ancestry. Po merge sprawdź CI main i faktyczne SHA; dopiero po weryfikacji i zgodzie usuń zintegrowaną gałąź bez zależności i bez unikalnej pracy. Nie usuwaj tagów/kopii bezpieczeństwa. Kolejny temat dopiero z aktualnego main.
- Zalecana ochrona main: wymagany PR, wymagane aktualne checks (rzeczywista nazwa workflow/job), brak force push/delete, rozwiązywanie wątków. Dla jednoosobowego repo nie ustawiaj obowiązkowej drugiej osoby bez uzgodnienia, bo zablokujesz pracę. Sprawdź dostępność reguł na planie GitHub; ustawienia zmieniać tylko po zgodzie. Automerge wyłączony, dopóki właściciel nie zdecyduje inaczej.

## 5. Wydania, podgląd i cofanie
- Oddziel CI (sprawdzenie) od deploy (publiczna publikacja). Pages preview nie jest dowodem, że main zawiera dany kod. Pokazuj wersję i dokładny SHA w aplikacji/raporcie. Nie przypinaj na stałe Pages do kolejnych usuwanych feat branches.
- W docelowym układzie publikacja z zatwierdzonego main lub jawnie zatwierdzonego tagu/SHA, najlepiej ręczne workflow_dispatch z kontrolą środowiska; build dokładnie z wybranej rewizji, test i dowód deploy. Podgląd roboczy lokalny lub osobne preview, bez przypadkowego zastąpienia publicznej wersji. Zmiana trybu publikacji osobno akceptowana.
- Tag stabilnego punktu (np. v0.2.0-alpha.1, po ustaleniu numeru) nie jest deklaracją gotowości produkcyjnej. Zachowuj changelog, zgodność starszych JSON, instrukcję odtworzenia. Nie zmieniaj istniejących tagów. Cofanie opublikowanej zmiany przez jawny revert/PR i zatwierdzone ponowne wdrożenie sprawdzonego SHA, nie reset/force push.

## 6. Każdy agent AI — koniec sesji
Raport w języku użytkownika: co faktycznie zrobiono, PR/branch/SHA, wynik CI, DONE/PARTIAL/BLOCKED/NOT_RUN, pozostałe ryzyko, jeden następny krok. Nie twórz osobnego PR wyłącznie dla raportu; uzupełnij istniejący opis/rejestr. Nie pozostawiaj zmian tylko lokalnie bez informacji. Nie przechodź automatycznie do następnego modułu.

## 7. Współpraca agentów
- `AGENTS.md` jest wspólnym źródłem zasad. Adaptery narzędziowe kierują do niego zamiast powielać reguły. Codex czyta instrukcje repo; Copilot CLI wykrywa `.github/copilot-instructions.md` i `AGENTS.md`; Antigravity App, IDE i CLI automatycznie wykrywają workspace `AGENTS.md`. Jeśli narzędzie nie odczytuje instrukcji, właściciel zleca odczyt ręczny. Szczegóły: [docs/MULTI_AGENT_WORKFLOW.md](MULTI_AGENT_WORKFLOW.md) i [docs/AGENT_ENVIRONMENT.md](AGENT_ENVIRONMENT.md).
- Niezależne zadania można prowadzić równolegle tylko w oddzielnych worktree’ach/gałęziach i po jawnej koordynacji zakresu, plików, SHA oraz zależności. Jedna osoba odpowiada za zapis w swoim worktree. Nie pracuj równolegle nad tym samym worktree ani plikami. Integrację i jeden PR tematu prowadzi wyznaczony koordynator. Przy przekazaniu pracy zapisz branch/PR/SHA, zmiany, testy, ograniczenia i następny krok. Nie zakładaj, że narzędzia współdzielą sesję lub pamięć.
- Agenci mogą realizować zakres zlecenia, ale nie zmieniają architektury, kryteriów odbioru ani roadmapy bez zgody właściciela. Panel HTML architekta jest prywatnym widokiem stanu i wymagań, aktualizowanym przez ChatGPT na polecenie; nie publikuj go w publicznym repo. Dowody techniczne pozostają w Git i CI, a nie w samym kolorze kafelka.

## 8. Docelowy szkic
```mermaid
flowchart TD
 A[Issue i kryteria odbioru] --> B[Świeży main]
 B --> C[Jedna gałąź feat lub fix]
 C --> D[Małe commity i jeden PR]
 D --> E{Pełne CI i odbiór właściciela?}
 E -->|Nie| C
 E -->|Tak| F[Merge do main]
 F --> G[CI main i stabilny punkt]
 G --> H[Usunięcie scalonej gałęzi po kontroli]
 G --> I[Opcjonalny zatwierdzony deploy]
 H --> A
```
Praktycznie: main → feat/fronts-p0 → PR → main → feat/fronts-p1 → PR → main → feat/drawers (dopiero po odbiorze frontów). Nie są to trzy jednocześnie aktywne gałęzie. Backlog innych pomysłów pozostaje w Issues.
