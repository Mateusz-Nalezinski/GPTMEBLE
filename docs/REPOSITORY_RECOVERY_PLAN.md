# Plan naprawy struktury Git — GPTMEBLE

> HISTORYCZNY PLAN: PR #23 scalono do main `7a2bced`, CI main PASS, stare PR rozliczono. R4 pozostaje PARTIAL (usunięcie refs po kontroli lokalnej i końcowy odbiór); R5 oznacza przyszły rozwój po odbiorze, nie porządki. Pages według raportu lokalnego Codexa z 2026-12-09 16:50 CET odpowiada HTTP 200, rzeczywisty SHA publikacji wymaga potwierdzenia. Aktualny stan i dalsze kroki: [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md). Poniższe zakazy i liczby opisują stan przed zaakceptowanym merge, nie zastępują bieżących zasad workflow.

Audyt 2026-12-08, plan do wykonania po akceptacji. Zmiany organizacyjne, nie rozwój frontów. Nie wykonywać merge/deploy/usuwania bez zgody. [Stałe zasady](REPOSITORY_WORKFLOW.md).

## 0. Stan stwierdzony (przed dodaniem tej dokumentacji)
- Repo Mateusz-Nalezinski/GPTMEBLE, default main, publiczne. Main SHA 789bbe12ef2ffc5be4af4265ccf491bdd62043c5. Najnowsza baza produktowa docs/front-completion-plan SHA a53f73f78d52ad1233700d87c2f2e56fc5a8663a (#20). Porównanie: 50 commitów przed main, 2 za main, rozbieżne historie; merge-base 4526592e8cb2b35c29d2ab0fa9211191d7c696ef. Liczby są snapshotem, przed pracą odświeżyć.
- 20 otwartych PR #1–20. Łańcuch #1–9, #11–20 zawiera kolejne etapy. #10 to niezależna strategia UX z osobną gałęzią. #1 ma konflikt z main w odczycie metadanych. Mergeable #10 zmieniał się w odczytach; nie opierać procedury na chwilowym polu mergeable.
- #19 (fix/front-support-depth b584f8029c43d5a098ac1a3771f09d89952f54bd): pełne CI [48152651283](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/48152651283), raport 495 unit/87 E2E PASS. #20 to dokument FRONT_COMPLETE_PLAN, nie implementacja. Ten audyt nie powtarza lokalnie testów.
- Unikalny diff main względem stosu: .github/workflows/pages.yml. Main workflow uruchamia się przy zmianie tego pliku na main lub ręcznie i checkoutuje feat/hardware-authoring-p0. W stosie workflow ma push trigger tej gałęzi i ręczny fallback do niej. Nie usuwać tej gałęzi ani nie nadpisywać workflow bez zachowania podglądu. GitHub Pages może być nowsze niż main, ale nie gwarantuje najnowszego #19.
- #10 (docs/ux-first-commercial-strategy 152581944f9584d7e89c5bc21805523a92eca5f8) ma cztery commity poza stosem, zmienia AGENTS.md, README.md, docs/ARCHITECTURE.md, dodaje docs/PRODUCT_UX_STRATEGY.md. Ostatniego pliku nie ma na #20 (odczyt 404). Zachować treść strategii, zaktualizować ją zgodnie z przyjętym PRODUCT UI 1.0; nie odtwarzać starej sprzecznej makiety ani nadpisywać aktualnych docs.
- AGENTS.md na main jest krótki i historyczny, na #20 narasta z wieloma nieaktualnymi zakazami etapów. Nie usuwać wiedzy technicznej, ale oddzielić stałe reguły od historii i aktualnego priorytetu.

## 1. Szkic stanu obecnego
```mermaid
flowchart TD
 M[main: stara baza + Pages] --> P1[#1 alpha]
 P1 --> P2[#2–7: silnik, AI, okucia, plany]
 P2 --> P3[#8–9: wyposażenie]
 P3 --> P4[#11–14: Studio, wnętrza, fronty]
 P4 --> P5[#15–16: PRODUCT UI]
 P5 --> P6[#17–18: authoring]
 P6 --> P7[#19: korekta wpustu]
 P7 --> P8[#20: plan FRONT COMPLETE]
 M -. niezależna gałąź .-> U[#10: strategia UX]
 P6 -. checkout publicznego podglądu .-> W[GitHub Pages]
```
Schemat PR zależności, nie dokładny graf commitów. #10 ma osobny wspólny punkt historyczny; strzałka od main oznacza bazę PR.

## 2. R0 — zamrożenie i inwentaryzacja
- Wstrzymać nowe funkcje i PR-y produktowe. Rozpoczętą lokalną pracę zapisać osobno bez resetu; zanotować stan innych agentów. Nie zatrzymywać aktywnego zadania destrukcyjnie. Dopuszczalny jeden PR organizacyjny oraz jeden PR integracyjny.
- git fetch origin; git status; git log --graph --all --oneline --decorate; git branch -avv; git ls-remote --heads --tags origin; gh pr list --state all --limit 100. Dla każdego PR zapisać numer, base/head SHA, status, unikalną pracę, zależności, dowody CI i plan rozliczenia. Sprawdzić również niepowiązane gałęzie/tagi i otwarte zmiany lokalne. Rejestr w raporcie integracji.
- Ustalić rzeczywiste SHA działającego Pages, ustawienia repo, workflow triggers, artefakty i dostępność kopii. Sprawdzić historyczne raporty, przykładowe projekty i zgodność v1/v2/v3 oraz layout1/2/3.
- Bramka: właściciel zna zakres i wyraźnie zezwala na wykonanie kopii/integracji; nic nie zostało scalone ani skasowane.

## 3. R1 — punkty powrotu
- Utworzyć po zatwierdzeniu nieprzesuwalne tagi backup (np. backup/2026-12-08-main, backup/2026-12-08-stack, backup/2026-12-08-ux, backup/2026-12-08-pages; data rzeczywistego wykonania), oraz tagi/refs dla każdej innej unikalnej głowy PR i ważnej pracy. Nie nadpisywać istniejących refs. Zweryfikować remote SHA każdego tagu. Jeżeli nie ma prawa push tagów, STOP i zgłosić.
- Lokalna dodatkowa kopia: git bundle create <poza-repo>/gptmeble-before-integration.bundle --all; git bundle verify <plik>; sprawdzić odtworzenie w osobnym katalogu. Bundle nie obejmuje niezapisanych plików ani ustawień GitHub, dlatego zabezpieczyć je osobno bez publikacji sekretów. Kopii nie commitować do publicznego repo.
- Bramka: lista SHA i odtwarzalne kopie, zachowane wszystkie unikalne prace, brak zmian publicznego podglądu.

## 4. R2 — jedna integracja, bez 20 osobnych merge
- Najpierw włączyć stałe zasady organizacji po odbiorze właściciela (PR organizacyjny do main). Następnie od aktualnego origin/main utworzyć jeden integration/consolidate-alpha w czystym worktree.
- Zatwierdzony najnowszy tip stosu (obecnie #20, po audycie sprawdzić czy są nowsze prace) włączyć zwykłym merge commit bez przepisywania historii. Przykład po weryfikacji: git switch -c integration/consolidate-alpha origin/main; git merge --no-ff --no-commit <zweryfikowany SHA stosu>. Rozwiązać konflikty świadomie, porównując obie wersje i wspólnego przodka, nie globalne ours/theirs.
- #10 zintegrować osobno z zachowaniem historii, jeżeli to możliwe; dokumenty pogodzić z PRODUCT UI 1.0. Jeżeli konieczny selective merge/cherry-pick, zapisać mapę źródło→wynik i uzasadnienie oraz zachować backup refs. Brakujące docs/PRODUCT_UX_STRATEGY.md ma zostać odzyskane. Skontrolować każdy inny unikalny commit spoza stosu. Nie zakładać, że wszystkie PR zostały zawarte tylko dlatego, że są w łańcuchu; git merge-base --is-ancestor <head> HEAD oraz porównania treści.
- Zachować pełny kod #19, plan #20, wszystkie wcześniejsze testy, pliki schema/prompt, fixtures, źródła i raporty. Zachować obie intencje Pages, bez automatycznego deploy. Uzgodnić ze właścicielem osobną kontrolowaną zmianę workflow, aby publikacja używała sprawdzonego SHA/tagu/main, z ręcznym uruchomieniem; przed usunięciem feat/hardware-authoring-p0 koniecznie przetestować checkout i uprawnienia. Jeśli zmiana workflow może uruchomić publikację, zablokować efekt zgodnie z zatwierdzonym planem albo STOP.
- Uporządkować AGENTS.md: na początku obowiązkowe REPOSITORY_WORKFLOW, aktualny priorytet FRONT COMPLETE dopiero po integracji, stałe ograniczenia domeny i linki do dokumentów. Historyczne etapy przenieść do istniejącego rejestru/statusu lub jawnego archiwum, nie usuwać informacji. README wskazuje jeden stan i sposób uruchomienia. Nie zmieniać funkcjonalności poza koniecznym rozwiązaniem konfliktu.
- Bramka: pełny diff i mapowanie wszystkich 20 PR, wyjaśnione różnice, zachowane unikalne zmiany main i #10. Żadnego force push/rebase publicznego stosu.

## 5. R3 — weryfikacja i jeden PR do main
- Kontrola clean tree, git diff --check, lista zmian względem main oraz ostatniego produktowego tip. Porównać schematy, golden i archiwa; brak nieuzasadnionych zmian generatorów, kodu i testów. Uruchomić npm ci, npm run schema + drift, lint, typecheck, npm test, test:geometry, benchmark, test:ai:smoke/test:ai/test:ai:extended/report, build, measure, measure:hardware, authoring measure, e2e — rzeczywiste skrypty aktualnej bazy i pełne CI. Oczekiwane minimum pokrycia z bazy: 495 unit i 87 E2E, nie obniżać testów; liczby aktualizować jeśli baza się zmieniła.
- Ręcznie sprawdzić Studio (2D/3D, półki, front wpuszczany, PL/EN), import/eksport starszych i aktualnych JSON, Hardware Lab/runtime, rysunki/formatki/BOM, start aplikacji i podgląd Pages bez deploy. Zapisać wyniki, nie ogłaszać testów real AI ani produkcyjnych jeśli nie wykonane.
- Push integration branch, jeden PR do main z raportem, dokładnymi SHA, mapą PR, CI i planem rollback. W przypadku FAIL/BLOCKED naprawić tylko integrację, nie zacząć nowych funkcji. Merge tylko po akceptacji właściciela, preferowany merge commit aby zachować ancestry starego stosu; nie squashować całego starego łańcucha w tym kroku.
- Bramka: pełne CI aktualnego SHA PASS, brak konfliktów, właściciel akceptuje. Po merge sprawdzić CI main, uruchomienie, tag stabilnej alfy z uzgodnionym numerem. Jeżeli pojawi się regresja, wstrzymać deploy, przywrócić przez zatwierdzony revert/PR; backupy pozostają.

## 6. R4 — rozliczenie i sprzątanie
- Po sprawdzeniu main oznaczyć stare PR jako merged lub zamknięte jako superseded przez integrację. Dla każdego podać link do integracji i SHA, potwierdzenie zachowania zmian; nie zamykać PR z niewłączoną unikalną pracą. GitHub może automatycznie oznaczyć część PR za scalone; zweryfikować zamiast zakładać.
- Dopiero potem, po odrębnej zgodzie właściciela, usuwać zintegrowane robocze gałęzie (od liści), jeżeli nie mają otwartych zależności, jedynej kopii pracy, aktywnego worktree ani referencji w Actions/Pages/docs. Zostawić backup tags i ewentualne uzasadnione aktywne gałęzie. Nie usuwać źródła Pages zanim zastępstwo nie będzie zatwierdzone i sprawdzone. Nie kasować historii PR/issues.
- Zamienić nieukończone plany na issues z aktualnym statusem, w szczególności FRONT COMPLETE P0/P1. Aktualny rejestr wskazuje main SHA, wydanie, jeden aktywny temat i braki. Skonfigurować ochronę main według REPOSITORY_WORKFLOW po zgodzie; potwierdzić, że jednoosobowy workflow działa.
- Bramka końcowa: main zawiera ostatni sprawdzony przekrój, #10 i zasady, wszystkie stare PR rozliczone, zero nieuzasadnionych długich stosów, Pages działa w uzgodnionym trybie, backupy sprawdzone. Raport z linkami i stanem faktycznym.

## 7. R5 — przyszłość, po odbiorze
```mermaid
flowchart LR
 M0[main: stabilna alfa] --> F[feat/fronts-p0]
 F --> M1[main: FRONT P0]
 M1 --> G[feat/fronts-p1]
 G --> M2[main: FRONT COMPLETE po odbiorze]
 M2 --> D[feat/drawers]
 D --> M3[main: następny stabilny etap]
```
Każdy powrót do main to PR + pełne CI + zgoda. Fronty HF/HF top, HS/HL, okuć i AI nie uznawać za wykonane przez samo scalenie dokumentacji. R0–R4 nie implementują tych funkcji. Nowa funkcja dopiero na aktualnym main; jeden temat naraz. Nie narzucać GitFlow/release branches na tym etapie.

## 8. Polecenie dla Codexa (po zgodzie na naprawę)
Przeczytaj root AGENTS.md, docs/REPOSITORY_WORKFLOW.md i ten plan. Wykonaj R0–R3 w bezpiecznym worktree, po potwierdzeniu zakresu backupów; zachowaj wszystkie unikalne zmiany i istniejące preview. Nie implementuj frontów/szuflad, nie zmieniaj architektury. Wypchnij jeden PR integracyjny, podaj mapę PR, SHA backupów, wyniki CI i ograniczenia. Zatrzymaj się przed merge, publicznym deploy, zmianami ustawień i kasowaniem refs; R4 dopiero po akceptacji i weryfikacji main. Jeżeli plan nie odpowiada najnowszym faktom, aktualizuj audyt, nie wykonuj ślepo starych poleceń.
