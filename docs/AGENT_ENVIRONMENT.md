# Środowisko agentów GPTMEBLE na Windows

Instrukcja dotyczy Windows 10/11 i repozytorium `E:\gptmeble`. Została sprawdzona lokalnie 2026-12-10. Wersje produktów zmieniają się; przy instalacji sprawdź oficjalną stronę.

## Zainstalowane lokalnie

- GitHub Copilot CLI `1.0.124` (`GitHub.Copilot`, WinGet). `copilot.exe` znajduje się w `%LOCALAPPDATA%\GitHubCopilotCLI`. Polecenie `copilot instruction list` wykrywa oba źródła GPTMEBLE: `.github/copilot-instructions.md` oraz `AGENTS.md`.
- Antigravity CLI `1.5.28` w `%LOCALAPPDATA%\agy\bin\agy.exe`. Instalator pobrany z oficjalnej strony zweryfikował SHA-512 manifestu; podpis Authenticode binarium jest ważny i należy do Google LLC. Dodaj katalog do użytkownika `PATH`, jeśli `agy` nie jest rozpoznawane po otwarciu nowego terminala.
- Oficjalna wtyczka VS Code `Google.google-antigravity` `1.14.0`. Instalacja marketplace wymagała jednorazowego `NODE_OPTIONS=--use-system-ca` z powodu lokalnego łańcucha CA. Nie ustawiono tej zmiennej trwale.
- Antigravity App `2.39.0` i samodzielne Antigravity IDE `2.10.0` są oddzielnymi programami. Instalatory pobieraj wyłącznie z oficjalnej strony i przed uruchomieniem sprawdzaj podpis Google LLC.

Copilot OAuth zakończył się pomyślnie. Antigravity App, CLI, standalone IDE i wtyczka współdzielą lokalne logowanie; `agy login --status` potwierdził sesję OAuth Google. App 2.39.0 i IDE 2.10.0 są zainstalowane. Podpis obu pobranych instalatorów był ważny i należał do Google LLC; sam zainstalowany plik Electron IDE nie ma podpisu Authenticode. Nie dodano klucza API ani nie włączono opłat. `agy usage` zwróciło 100% pozostałego bezpłatnego limitu przy sprawdzeniu.

Weryfikacja Copilot: `copilot instruction list` wykrył oba repozytoryjne pliki instrukcji. Próba wykonania małego zadania w osobnym worktree została odrzucona przez politykę konta GitHub (Access denied; również po wyłączeniu MCP). Wykonanie modelu Copilot wymaga włączenia Copilot CLI w ustawieniach konta albo organizacji; blokady nie obchodzono.

Weryfikacja Antigravity: CLI w trybie planowym wykonało read-only smoke test i poprawnie wskazało współdzielone wejścia oraz zasady izolacji. Nie wykonano testu UI przez Antigravity Browser: lokalny executor zablokował uruchomienie Chrome z portem remote-debugging, a CUA nie uruchomił się z powodu błędu środowiska. Nie obchodzono tych ograniczeń. Niezależnie, produkcyjny build z bazy `5100762` zakończył się powodzeniem, a test Playwright `product-ui.spec.ts` „tile drop previews geometry...” przeszedł (1/1). Vite i Playwright wymagają tu użycia istniejącego przenośnego Node 24; systemowy Node 18.14 jest za stary. Nie uznawaj testu Playwright za test Antigravity.

Aby dokończyć ręczny test w Antigravity App (konto osobiste, wbudowana przeglądarka), uruchom lokalnie `npm run dev`, otwórz `E:\gptmeble-test-agent-smoke` w App i w oknie rozmowy wklej:

```text
/browser Otwórz http://127.0.0.1:5173/. Sprawdź rzeczywisty widok 2D i zsynchronizowany podgląd 3D. Dodaj półkę w projekcie testowym, zmień szerokość korpusu polem wymiaru i potwierdź, że aktualizują się widok 2D oraz 3D. Sprawdź błędy konsoli, wykonaj zrzut ekranu i zaraportuj wynik. Nie zmieniaj ani nie zapisuj plików źródłowych.
```

Antigravity App v2.30+ na osobistym koncie używa wbudowanej przeglądarki; w tym trybie nie jest potrzebny zewnętrzny Chrome remote-debugging. Jeśli model nie może wykonać tej czynności bez płatnych kredytów, zakończ próbę i nie włączaj rozliczeń.

Smoke test worktree: skrypt utworzył `test/agent-smoke` z `origin/main` SHA `5100762e84f63a591a5ac562876ed5c45ea4a4c7`; raport statusu wyświetlił wszystkie worktree’y bez zmian w main. Worktree pozostaje lokalny jako przykład izolacji.

## Instalacja lub aktualizacja

Copilot CLI jest dostępny przez WinGet lub npm. Aktualna instrukcja i wymagania są w [oficjalnym poradniku GitHub](https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/install-copilot-cli). Na tym komputerze `winget install --id GitHub.Copilot -e` zainstalował wersję 1.0.124. Jeżeli `copilot` nie jest rozpoznawane od razu, otwórz nowy terminal albo uruchom `%LOCALAPPDATA%\GitHubCopilotCLI\copilot.exe`.

Antigravity App i IDE pobieraj z [oficjalnej strony Google](https://antigravity.google/download/). CLI instaluj według oficjalnej [instrukcji Windows](https://antigravity.google/docs/getting-started/?tab=cli&app=antigravity); skrypt sprawdza sumę SHA-512 przed skopiowaniem pliku. Oficjalna wtyczka do VS Code to `Google.google-antigravity` w Marketplace.

W systemach z restrykcyjną ExecutionPolicy lokalne skrypty repo można uruchomić w jednorazowym, odizolowanym procesie bez zmiany trwałych zasad:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\agents\status-worktrees.ps1
```

Nie zmieniaj globalnej ExecutionPolicy tylko po to, aby wywołać skrypt repo. Instalator Antigravity CLI można pobrać i sprawdzić przed uruchomieniem; korzystaj z jego oficjalnej sumy kontrolnej i nie przekazuj tokenów przez parametry.

## Logowanie i bezpłatne limity

Copilot: uruchom `copilot login` i dokończ oficjalny OAuth GitHub w przeglądarce. GitHub CLI `gh` jest już zalogowany i może posłużyć jako udokumentowana ścieżka zapasowa. Uwierzytelnienie przechowuj w Windows Credential Manager; nie zapisuj tokenu w pliku ani promptcie. Szczegóły w [dokumentacji logowania Copilot](https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/authenticate-copilot-cli).

Antigravity: App, CLI i wtyczka IDE korzystają ze wspólnego lokalnego logowania Google. Na komputerze osobistym wybierz osobiste konto Google i domyślną warstwę Free, jeśli jest dostępna. Nie dodawaj Gemini API key, projektu Cloud, rozliczeń pay-as-you-go ani AI credits. Jeśli Google proponuje płatny plan/rozliczenie albo darmowy limit został wyczerpany, zatrzymaj test. Limity i dostępność mogą się zmienić; sprawdź bieżący [cennik i zasady limitów](https://antigravity.google/docs/plans/).

Nie podawaj asystentowi hasła, kodu OAuth, pliku poświadczeń ani zawartości prywatnego profilu Chrome. Użytkownik sam zatwierdza logowanie w oknie usługi. Kontynuuj dopiero po informacji, że logowanie się zakończyło.

## Jak uruchamiać narzędzia

1. Z repo GPTMEBLE otwórz osobny worktree zgodnie z [procedurą wieloagentową](MULTI_AGENT_WORKFLOW.md).
2. W terminalu Copilot CLI uruchom `copilot` (tryb interaktywny) albo `copilot -p "..."` dla jednorazowego zadania. Zanim pozwolisz na zapis, podaj ID zadania, zakres plików i ograniczenia z AGENTS.md.
3. Antigravity App otwórz na przypisanym worktree, albo w IDE otwórz ten sam katalog przez menu Open Folder. CLI uruchom poleceniem `agy` z katalogu worktree. Nigdy nie uruchamiaj dwóch wykonawców edytujących jeden katalog.
4. Każdy wykonawca kończy raportem i commitem na własnym task branchu. Koordynator przegląda zmiany i integruje tylko zaakceptowane commity do jedynej gałęzi PR tematu.

## Co oznacza integracja

Udokumentowany mechanizm współpracy tu skonfigurowany to wspólny `AGENTS.md`, oddzielne Git worktree/gałęzie i jawny raport/commit. Nie wykryto ani nie skonfigurowano wspólnego API sesji Copilot CLI ↔ Antigravity. Tryby ACP są interfejsem klient-serwer dla zgodnych edytorów; same nie łączą rozmów dwóch produktów. Każdy agent potrzebuje własnego, zatwierdzonego logowania i limitów. Nie traktuj wygenerowanego kodu jako zreviewowanego przez pozostałych agentów.

## Źródła producentów

- [GitHub Copilot CLI — instalacja](https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/install-copilot-cli)
- [GitHub Copilot CLI — logowanie](https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/authenticate-copilot-cli)
- [Antigravity — pobieranie App, CLI i IDE](https://antigravity.google/download/)
- [Antigravity — reguły i AGENTS.md](https://antigravity.google/docs/rules/)
- [Antigravity — IDE i wtyczka VS Code](https://antigravity.google/docs/ide/extensions/vscode/)
- [Antigravity — logowanie](https://antigravity.google/docs/install/?tab=cli)
- [Antigravity — plany i limity](https://antigravity.google/docs/plans/)
