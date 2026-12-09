# Konsolidacja GPTMEBLE — raport R0–R3

> Historyczny raport sprzed scalenia. PR #23 został scalony do main `7a2bced`, CI main PASS; późniejsze rozliczenie PR i aktualne ograniczenia opisuje [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md). Nie interpretować poniższych historycznych statusów jako bieżących.

Audyt: 2026-12-09 (Europe/Warsaw). Zlecenie właściciela obejmuje kopie i integrację,
bez main merge, kasowania refs, ustawień i deploy. Specyfikacja: PR #21,
`b2f5b0685e0c1f4af3a1a40852b8aad01f057505`. [Dane audytu](REPOSITORY_INTEGRATION_AUDIT.json).

## Aktualny stan i bramki

- R0 PASS: fetch bez kasowania refs, czysty początkowy worktree; 22 otwarte PR,
  23 zdalne gałęzie i brak wcześniejszych tagów. Sprawdzono także lokalne gałęzie,
  worktree, latest SHA/CI i repo/Pages. Brak innych uruchomionych agentów w tej sesji.
  Zlecenie 2026-12-09 jest zgodą na R0–R3 i ich kopie; nie jest zgodą na main merge.
- R1 PASS: 26 nowych nieprzesuwanych tagów backup, remote peeled SHA sprawdzone;
  bundle poza repo, `bundle verify`, odtworzenie mirror i `fsck --full` PASS.
- R2 PASS: osobny worktree `E:/gptmeble-integration`, gałąź
  `integration/consolidate-alpha` od aktualnego origin/main. Trzy merge commits,
  bez rebase/squash/force push i bez 22 osobnych merge do main. Każda głowa PR
  i każdy lokalny/zdalny head sprzed integracji jest przodkiem integracji.
- R3: kontrole techniczne PASS (525 unit / 90 E2E i pełne CI); publiczne Pages BLOCKED/HTTP404 już przed integracją.
  Odbiór właściciela PENDING. R4/R5 NOT_STARTED; żadnego zamknięcia PR/usuwania.

Plan R2 przewidywał najpierw merge organizacyjnego PR #21 do main. Nowsze zlecenie
właściciela zabrania main merge, dlatego jego historię i zasady włączono bezpośrednio
w integrację. Ta jawna korekta kolejności zachowuje zakres i wszystkie bramki odbioru.
FRONT COMPLETE z PR #22 pozostaje **PARTIAL**, bez nowych funkcji lub wzrostu gotowości OEM.

## Bazy i rozwiązanie konfliktów

- Main `789bbe12ef2ffc5be4af4265ccf491bdd62043c5`.
- Aktualny produkt `33958ef24407c8b0653f617cf318ca79c7c69c87` (PR #22),
  pełne [CI PASS](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/48180778066),
  525 unit / 90 E2E. Zastępuje historyczną bazę #20; nie rozpoczęto ze starej aplikacji.
- Merge produktu: `5b3c129`; konflikt add/add Pages porównano z obiema wersjami.
  Aktywny `.github/workflows/pages.yml` jest **dokładnie blobem main**. Drugą intencję
  zachowano w [nieaktywnym archiwum](history/pages-preview-stack.yml.txt) i historii.
- Merge zasad #21: `f36c139`; konflikt AGENTS rozwiązano przez włączenie zasad
  bez utraty wiedzy technicznej. Root wskazuje bieżące zlecenie i workflow, dawne
  zakresy są w [pełnym archiwum](history/AGENTS_BEFORE_RECOVERY.md).
- Merge strategii #10: `a1aaaeb`; wszystkie cztery unikalne commity są przodkami.
  README/ARCHITECTURE/AGENTS zachowują nowsze implementacje i włączają intencję UX.
  [Odzyskana strategia](PRODUCT_UX_STRATEGY.md) jest skonsolidowana z PRODUCT UI 1.0;
  pełna oryginalna treść, metryki, protokoły i makiety pozostają w niezmiennym
  [źródle 1525819](https://github.com/Mateusz-Nalezinski/GPTMEBLE/blob/152581944f9584d7e89c5bc21805523a92eca5f8/docs/PRODUCT_UX_STRATEGY.md)
  oraz backup/2026-12-09-ux. Nie przywrócono starego drzewa/prawego inspektora.
  Lokalna próba zapisu pełnej kopii źródła była odrzucana przez system plików
  (EINVAL); powstały plik tymczasowy przeniesiono poza repo do kopii bezpieczeństwa.
  Nie zmieniano ustawień zabezpieczeń; treść źródłowa jest dostępna w zachowanym Git.

Kod, konfiguracja buildu/testów/CI, lockfile, kontrakty, public, przykłady, benchmarki,
źródła generatorów, golden i wszystkie media są **identyczne z tipem PR #22**.
Różnice dotyczą organizacji, dokumentacji i zachowania workflow main, nie aplikacji.
Wszystkie stare kontrakty v1/v2/v3 oraz layout1/2/3 pozostają bez zmian. Nie dodano zależności.

## Mapa wszystkich PR

Stan odczytany na nowo, nie skopiowany z audytu #21. Wszystkie PR OPEN.
Kolumna „poza tipem” liczy commity head niewchodzące do `33958ef`; wszystkie już
włączono z zachowaniem ancestry. Szczegółowe commit IDs, dokładne base SHA i linki
kontroli są w JSON audytu. Plan rozliczenia dla każdego: pozostawić otwarty do
zaakceptowanego merge integracji, następnie zweryfikować ancestry/treść w main i
rozliczyć w R4. Nie zamknięto ani jednego PR.

| PR | Baza / SHA | Head / pełne SHA | Poza tipem | CI w chwili audytu |
| --- | --- | --- | ---: | --- |
| [#1](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/1) | `main` / `4526592` | `feat/v0.1.0-alpha` / `d89bec775ab22abdd41892bcf65b1e80e6d20787` | 0 | checks: SUCCESS |
| [#2](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/2) | `feat/v0.1.0-alpha` / `d89bec7` | `feat/cabinet-ai-benchmark` / `0e3997c86a1a22f15fd6eb96dfd6655cb9a01601` | 0 | checks: SUCCESS |
| [#3](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/3) | `feat/cabinet-ai-benchmark` / `0e3997c` | `feat/cabinet-engine-p1` / `81e4ceafdc33ab17031374934b54ede3f73b93ce` | 0 | checks: SUCCESS |
| [#4](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/4) | `feat/cabinet-engine-p1` / `81e4cea` | `feat/ai-testing-lab` / `4c8c76033c6c112c5cdda2a964665b011e3c7c85` | 0 | checks: SUCCESS |
| [#5](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/5) | `feat/ai-testing-lab` / `4c8c760` | `feat/hardware-engine-gtv` / `a5aabb23e870b87d802976dd3b8743ec23ad3152` | 0 | checks: SUCCESS |
| [#6](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/6) | `feat/hardware-engine-gtv` / `a5aabb2` | `feat/gtv-machining-library` / `0640238fd92de60e821d924ef2d33667b0a6975d` | 0 | checks: SUCCESS |
| [#7](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/7) | `feat/gtv-machining-library` / `0640238` | `docs/master-plan-cabinet` / `c4649644a738646ce44e998f982d9005e74d9470` | 0 | checks: SUCCESS |
| [#8](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/8) | `docs/master-plan-cabinet` / `c464964` | `feat/cabinet-functional-core` / `93ec27b054e72b3d780411116aa39bd08469473a` | 0 | checks: SUCCESS |
| [#9](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/9) | `feat/cabinet-functional-core` / `93ec27b` | `feat/cabinet-shelves-joints` / `23875617fcc8be75db9c4172c0ca3b7f9f4ccc1d` | 0 | checks: SUCCESS |
| [#10](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/10) | `main` / `4526592` | `docs/ux-first-commercial-strategy` / `152581944f9584d7e89c5bc21805523a92eca5f8` | 4 | NOT_RUN |
| [#11](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/11) | `feat/cabinet-shelves-joints` / `2387561` | `feat/studio-2d-carcass` / `bc0d356011af5ca951e36b9c0b0ba70c9f08b0aa` | 0 | checks: SUCCESS |
| [#12](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/12) | `feat/studio-2d-carcass` / `bc0d356` | `feat/studio-cabinet-workspace` / `7535ccf0a7a529fed8b38a372ec6aa58d51a66d2` | 0 | checks: SUCCESS |
| [#13](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/13) | `feat/studio-cabinet-workspace` / `7535ccf` | `feat/studio-compartment-doors` / `bd68e1cf00f0a3b2da2f98d70e71f5255f5edc1d` | 0 | checks: SUCCESS |
| [#14](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/14) | `feat/studio-compartment-doors` / `bd68e1c` | `feat/studio-custom-fronts` / `2c530cb53b61dd38bff77771623624419be70faa` | 0 | checks: SUCCESS |
| [#15](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/15) | `feat/studio-custom-fronts` / `2c530cb` | `docs/product-ui-context-tiles` / `0b945ac7c2ab6768ef850e6835319832641c8832` | 0 | checks: SUCCESS |
| [#16](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/16) | `docs/product-ui-context-tiles` / `0b945ac` | `feat/product-ui-1-0` / `ce87edccb1f902bf32755fb9175d8a0f716b4030` | 0 | checks: SUCCESS |
| [#17](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/17) | `feat/product-ui-1-0` / `ce87edc` | `docs/hardware-authoring-system` / `8219ffdb06f3fd78123e492d7ae71c7289b09200` | 0 | NOT_RUN |
| [#18](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/18) | `docs/hardware-authoring-system` / `8219ffd` | `feat/hardware-authoring-p0` / `925abf0bacbdb9ff503afafa77486b2e9cdb7fc7` | 0 | checks: SUCCESS; build: SUCCESS; deploy: FAILURE |
| [#19](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/19) | `feat/hardware-authoring-p0` / `925abf0` | `fix/front-support-depth` / `b584f8029c43d5a098ac1a3771f09d89952f54bd` | 0 | checks: SUCCESS |
| [#20](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/20) | `fix/front-support-depth` / `b584f80` | `docs/front-completion-plan` / `a53f73f78d52ad1233700d87c2f2e56fc5a8663a` | 0 | checks: SUCCESS |
| [#21](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/21) | `main` / `789bbe1` | `docs/repository-governance` / `b2f5b0685e0c1f4af3a1a40852b8aad01f057505` | 5 | NOT_RUN |
| [#22](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/22) | `docs/front-completion-plan` / `a53f73f` | `feat/front-complete` / `33958ef24407c8b0653f617cf318ca79c7c69c87` | 0 | checks: SUCCESS |

## Kopie i odtworzenie

Tagi są annotated, opublikowane atomowo, nie przesunięto żadnego istniejącego ref.
`backup/2026-12-09-main`, `-stack`, `-ux`, `-pages` oraz `-pr-01` … `-pr-22`.
Dokładna mapa tag→SHA znajduje się w JSON audytu; remote `^{}` sprawdzono dla wszystkich26.
Każda zdalna głowa odpowiada main lub jednemu z22PR. Starsze lokalne main i authoring
również są przodkami zachowanych głów; nie wykryto unikalnej niepowiązanej pracy.

Dodatkowa kopia: `E:/gptmeble-recovery-backup-2026-12-09/before-integration.bundle`.
Odtworzenie testowe: `restore-check.git` i pełny checkout `restore-worktree` w tym samym katalogu. Checkout33958ef czysty; hash złotego fixture identyczny. SHA256 bundle: `a10de002a93662a5b03b5b5d225298066fa3898a0a4b07f6171c80966cf42d3f`. Zawiera wszystkie refs
przed integracją i tagi; to nie kopia sekretów, node_modules ani lokalnych PDF.
Początkowo brak niezapisanych plików projektu, więc nie było utraconego untracked kodu.
Metadane repo/Pages/deploy/refs i pełny odczyt PR zapisano osobno poza publicznym repo.

Przykład bezpiecznego odtworzenia w nowym katalogu:

```sh
git clone --mirror /path/to/before-integration.bundle recovered.git
git --git-dir=recovered.git fsck --full
git clone recovered.git recovered-worktree
git -C recovered-worktree switch -c recovered-alpha backup/2026-12-09-stack
```

Nie resetować ani nie force-pushować main. Po ewentualnym przyszłym merge rollback
wymaga osobno zatwierdzonego revert PR dla merge integracji (`git revert -m 1 SHA`)
i pełnych kontroli. Backupy pozostają. Publikacja cofnięcia wymaga osobnej zgody.

## Pages — stan zastany, brak publikacji

Repo publiczne, default main, automerge false, main bez ochrony (API404 Branch not
protected). Niczego nie zmieniono. API Pages raportuje legacy/source main / oraz
adres https://mateusz-nalezinski.github.io/GPTMEBLE/.
Ostatni deployment8371805585 i [run48011149670](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/48011149670)
mają status success i eventSHA main789bbe1. **Rzeczywisty checkout buildu to
925abf0bacbdb9ff503afafa77486b2e9cdb7fc7** — potwierdzony logiem checkout, a nie
samym event SHA. Artifact github-pages16145805805 pobrano do kopii poza repo: pages-48011149670.zip. Sprawdzono ZIP/TAR, index.html i dokładny925abf0 wewnątrz JS. SHA256: `6a5cfdc657197e59f8d212f2a34ab055f8f2f8a8557f8d49fe9100f004c9eebf`.

Odczyt publicznego URL **HTTP404 „There isn't a GitHub Pages site here”** przed
integracją. To istniejąca niespójność API/deploy/publicURL, nie regresja konsolidacji.
Nie deklarujemy działającego publicznego podglądu ani nie naprawiamy go przez
niezleconą zmianę ustawień lub deploy. Uprawnienia i dane źródłowe zachowano.

Zachowany workflow uruchamia się tylko push main ze zmianą pages.yml lub ręcznie;
checkout nadal wskazuje feat/hardware-authoring-p0. Integracja nie zmienia tego pliku
względem main, a push integration/PR uruchamia wyłącznie CI. Nie usuwać tej gałęzi.
Zmiana publikacji na ręcznie zatwierdzone SHA/tag/main i diagnoza404 wymagają
osobnego odbioru; nie są wykonywane w R0–R3. Nie uruchomiono workflow_dispatch.

## Testy i ograniczenia

Sprawdzony kandydat `a94eaf0c371cf4766475be120563f673ab48cdb3`:
[pełne CI48236142139 — SUCCESS](https://github.com/Mateusz-Nalezinski/GPTMEBLE/actions/runs/48236142139).
90/90 E2E,5,8min, bez flaky;525/525 unit,24pliki. CI obejmuje wszystkie kroki
istniejącego Alpha checks/checks, od npm ci i driftu do pomiarów i przeglądarki.
Końcowy commit uzupełnia tylko dokumentację/dowody; jego dokładny SHA i pełne CI
są dostępne w [PR #23](https://github.com/Mateusz-Nalezinski/GPTMEBLE/pull/23).
Nie zastępuj statusu jego CI statusem wcześniejszego runu.

| Kontrola lokalna (Windows, Node24.23.0) | Wynik |
| --- | --- |
| npm ci; schema + brak driftu | PASS |
| lint; typecheck; build | PASS |
| npm test | 525/525 PASS,24pliki,58,2s |
| test:geometry (podzbiór unit) | 103/103 PASS |
| test:hardware (podzbiór unit) | 130/130 PASS |
| benchmark65 reference | 55PASS +10oczekiwanychunsupported,0AI/engine/schemaerrors |
| test:ai:smoke / test:ai | 8PASS / 60PASS+10NOT_RUN |
| test:ai:extended / test:report | 69PASS+1SKIP(H03),0FAIL / PASS;237prób,234PASS+3SKIP |
| measure / measure:hardware / authoring-measure | PASS; metryki poniżej |
| Playwright:6 istniejących przepływów na osobnym porcie4183 | 6/6 PASS,1,4min |
| Export→parse→import8projektów v1/v2/v3 | PASS: zachowane serializacja, rzeczywiste części i cutlist |
| Linki lokalne nowych/zmienionych dokumentów; diff --check | PASS |
| Historia22PR / źródła bez zmian względem33958ef | PASS; ancestry i porównanie drzew |

AI w powyższych skryptach to **reference**, nie pomiar zewnętrznego modelu.
70scenariuszy i65historycznych przypadków zachowują własne fingerprinty.
Roundtrip objął cabinet.json, cabinet-equipment.v2, cabinet-adjustable.v2,
cabinet-interior.v3, cabinet-mounted-interior.v3, cabinet-section-doors.v3,
cabinet-custom-fronts.v3 i front-fold-up.v3. Nie regenerowano golden/archiwów.

Lokalnie i5-6300U,4wątki,23,4GiB RAM: initialJS188,42KiB gzip<500;
1000części engine median8,727/p95 15,835ms,cutlist10,525/18,783ms.
Hardware95produktów: loadp95 148,634ms,resizepipeline1,395ms,index0,018ms,SVG0,621ms.
Authoring coldcompilep95 2,166ms,cached0,738ms,mount/technology10,644ms,
pose/broadcollision2,505ms;productionReady:false.
CI SwiftShader1000płyt:22,55FPS,framep95 116,6ms;pointer→Three bounds p95 21,4ms.
To nie hardwareGPU, paint ani terenowy INP; nie potwierdza celu30FPS na sprzęcie.

[Zrzuty i protokół oględzin](screenshots/repository-integration/README.md): agent obejrzał
korpus, półkę/przegrodę oraz runtime/EN i Drawing/BOM/unknown. Testy przeglądarkowe
sprawdziły wpust/zapis/odczyt, rozciąganie z jednym undo oraz PL/EN bez zmiany danych.
Niewielki preview3D może przyciąć model po zmianie gabarytu; zachowano przycisk
Dopasuj. To zastane ograniczenie #22, bez przebudowy renderera w konsolidacji.
Pełne wymagane testy przeglądarkowe są w CI, lokalny wybór6 nie zastępuje90.

Ostrzeżenia nie zostały ukryte: npm ci wskazuje niezatwierdzony install-script esbuild
(npm exit0, wszystkie kontrole działają); Vite zgłasza istniejący
INEFFECTIVE_DYNAMIC_IMPORT dla współdzielonego resolve.ts; Chromium ostrzega o
NO_COLOR/FORCE_COLOR. Windows LF/CRLF nie tworzy zmiany treści wygenerowanych plików.
Nie zmieniano zależności, install-policy ani testów dla wyciszenia ostrzeżeń.
Manualny odbiór właściciela, realny ChatGPT, laicy, sprzętowe GPU i kwalifikacja
produkcji NOT_RUN. Ruch nowych klap jest koncepcyjny. [Bramki frontów](FRONT_COMPLETE_IMPLEMENTATION.md)
pozostają otwarte; konsolidacja nie rozpoczyna szuflad ani kolejnego modułu.

Końcowy aktywny checkout jest w `E:/gptmeble` na `integration/consolidate-alpha`;
worktree użyte do integracji pozostało jako detached punkt dowodowy. Oba drzewa
były czyste; branch/origin zsynchronizowano0/0. Reguły workflow są więc dostępne
również przy kolejnym zadaniu w podstawowym katalogu projektu. Sprawdzono74linki lokalne.

Następny krok po PASS kontroli: przegląd jednego PR integracyjnego do main.
Zatrzymać się przed merge, branch cleanup, ustawieniami i publicznym wdrożeniem.
