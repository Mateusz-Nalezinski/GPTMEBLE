# Praca Copilot, Antigravity i Codexa

Wersja 1.0, 2026-12-10. Ten dokument opisuje uruchamianie niezależnych zadań agentów w repozytorium GPTMEBLE. `AGENTS.md` pozostaje jedynym nadrzędnym źródłem zasad projektu, jakości i Git.

## Dostęp do wspólnych instrukcji

- Codex otrzymuje `AGENTS.md` z katalogu repozytorium.
- GitHub Copilot CLI odczytuje `.github/copilot-instructions.md`; ten plik kieruje do nadrzędnego `AGENTS.md` i dokumentacji zakresu.
- Antigravity App, IDE i CLI obsługują instrukcje `AGENTS.md` w repozytorium. Na początku sesji potwierdź, że agent widzi plik i dokumenty zakresu. Nie twórz drugiej, rozbieżnej specyfikacji.
- Zanim agent zmieni plik, każ mu podać bazowy SHA, zakres zadania i kontrole, które planuje wykonać. Jeśli nie potrafi odczytać zasad, nie rozpoczynaj edycji.

## Izolacja i równoległość

Równoległa praca jest przeznaczona dla zadań niezależnych. Każdy wykonawca otrzymuje własną gałąź i worktree; wspólne `main` pozostaje czyste. Jedna osoba lub agent zapisuje zmiany w danym worktree i odpowiada za jeden uzgodniony zakres. Nie uruchamiaj dwóch piszących agentów w tym samym katalogu, na tej samej gałęzi ani nad tymi samymi plikami.

Przed startem koordynator przypisuje krótkie ID zadania, wykonawcę, bazowy SHA, gałąź, ścieżkę worktree, dozwolone pliki, pliki wyłączone, wymagane kontrole oraz odbiorcę raportu. Jeśli zadania mają wspólne pliki albo zależności, wykonuj je kolejno. Każdy worktree jest tworzony z aktualnego `origin/main`, chyba że zaakceptowana kolejność PR jawnie wymaga innej bazy.

Przykład utworzenia świeżego worktree (PowerShell, z repozytorium):

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File ./scripts/agents/new-worktree.ps1 -Branch 'fix/example' -Path 'E:/gptmeble-worktrees/example'
```

Lista worktree’ów i stan zmian:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File ./scripts/agents/status-worktrees.ps1
```

Po wykonaniu zadania właściciel przegląda cały diff, uruchamia kontrole i zapisuje commit na gałęzi zadania. Koordynator przegląda commit, a następnie cherry-pickuje zaakceptowane commity do jedynej integracyjnej gałęzi tematu. Zwykle istnieje jeden PR tematu do `main`; task branch jest lokalnym źródłem wkładu, nie osobnym PR-em. Inny agent może zrobić review tylko po ustaleniu jawnego zakresu review; nie poprawia plików wykonawcy. Nie kasuj gałęzi ani worktree’u przed sprawdzeniem, czy zmiany i raport zostały zachowane.

## Przekazanie i integracja

Narzędzia nie współdzielą automatycznie rozmowy, stanu procesu ani kontekstu. Współpraca między nimi odbywa się przez jawne zadanie, oddzielne worktree’y, commity i tekstowy raport. Nie skonfigurowano wspólnego serwera sesji ani bezpośredniego API pomiędzy Copilot CLI i Antigravity; tryb ACP jednego klienta nie jest sam w sobie połączeniem z drugim produktem.

Każdy raport zawiera: ID i właściciela zadania, gałąź, worktree, bazowy i końcowy SHA, zmienione pliki, testy z rzeczywistymi wynikami, ograniczenia oraz dokładny następny krok. Koordynator przegląda zmianę względem wspólnej bazy, rozwiązuje konflikty i prowadzi PR zgodnie z `docs/REPOSITORY_WORKFLOW.md`. Nigdy nie scalaj ani nie wdrażaj bez zgody właściciela.

## Limity i prywatność

- Do logowania używaj oficjalnego OAuth i lokalnego menedżera poświadczeń. Nie kopiuj tokenów do promptów, plików, issue, logów ani repozytorium.
- Nie udostępniaj agentom prywatnych danych, kluczy, tokenów, profili przeglądarek, oryginałów katalogów chronionych prawem ani plików poza zakresem.
- Zanim wkleisz kod lub dokumentację do usługi, sprawdź poufność danych. Repozytorium GPTMEBLE jest publiczne.
- Korzystaj z istniejących darmowych limitów/planów i lokalnych subskrypcji. Nie włączaj rozliczeń pay-as-you-go, nie dodawaj klucza API ani płatnego API. Jeśli bezpłatny limit jest niedostępny, zatrzymaj próbę i zgłoś blokadę.
- Rozdzielaj wynik syntetyczny, test CLI i test rzeczywistego UI; nie przedstawiaj jednego jako dowodu drugiego.

## Weryfikacja operacyjna

Przed pracą sprawdź `git status`, `git worktree list`, `git branch --show-current` i bazowy SHA. Po pracy sprawdź stan wszystkich zmienionych ścieżek, log commitów i synchronizację gałęzi z GitHubem. Polecenia `status-worktrees.ps1` i `new-worktree.ps1` tylko raportują/zakładają worktree; nie usuwają branchy, nie czyszczą plików i nie scalają zmian.
