# Chrome Mateusz i konsumencki ChatGPT

## Wynik sprawdzenia środowiska — 2026-12-05

Chrome istnieje pod standardową ścieżką `C:\Program Files\Google\Chrome\Application\chrome.exe`. Nie odczytywano plików profilu, historii, haseł, tokenów ani cookies. Nie uruchomiono dodatkowego konta i nie zmieniono innych profili, kart ani sesji.

| Mechanizm | Zaobserwowany wynik |
|---|---|
| Browser Use / `browser-act` | Polecenie `browser-act` niedostępne; `uv` również niedostępne. Nie instalowano dodatkowych narzędzi. |
| Computer Use / `@oai/sky` | Inicjalizacja przerwana: `failed to write kernel assets: System nie może odnaleźć określonej ścieżki. (os error 3)`. |
| Wbudowane CUA — inwentaryzacja `cua.getState()` | Ten sam błąd zasobów kernela; brak listy okien/kart. |
| Profil „Mateusz”, logowanie i oficjalne rozszerzenie | **Niezweryfikowane** przez narzędzia. Awaria połączenia nie dowodzi braku profilu ani rozszerzenia. |
| Playwright Chromium | Oddzielna przeglądarka testowa bez profilu użytkownika; sprawdza aplikację i generuje PNG, nie uwierzytelniony ChatGPT. |

Nie przeprowadzono w tej sesji rzeczywistej rozmowy akceptacyjnej w profilu Mateusz. Wyników referencyjnych i odpowiedzi testowych nie przedstawiamy jako pochodzących od ChatGPT.

## Ręczne testowanie już dostępne

Uruchom `npm ci`, `npm run dev`. W Chrome wybierz profil **Mateusz** z menu profili i otwórz adres podany w terminalu z `?aiLab=1`. Wybierz AI Lab → AI Testing Lab. Przycisk otwierający `https://chatgpt.com/` działa w bieżącym profilu. Sama strona WWW nie może wymusić innego profilu systemowego ani odczytać, kto jest zalogowany.

Rozszerzenie nie jest potrzebne do ręcznego kopiowania promptu i wklejania odpowiedzi. Zalogowanie do ChatGPT oraz ewentualne potwierdzenia konta wykonujesz sam w znanej przeglądarce. Nie przekazuj Codexowi haseł, kodów logowania, plików profilu lub cookies. Utwórz nową rozmowę dla każdego scenariusza/powtórzenia; wybierz tryb tymczasowy i sprawdź brak instrukcji niestandardowych/kontekstu repo. Kontynuuj tylko kroki I01–I03. Szczegóły procedury i obrazy: [AI_TESTING.md](AI_TESTING.md).

## Oficjalne rozszerzenie Chrome — opcjonalna konfiguracja użytkownika

Według [oficjalnej instrukcji ChatGPT Chrome Extension](https://learn.chatgpt.com/docs/chrome-extension):

1. Zaktualizuj aplikację ChatGPT na komputerze. Otwórz **Settings → Computer Use**, wybierz **Chrome** (ewentualnie „More browsers”).
2. W komunikacie konfiguracji wybierz **Install**. Otwórz wskazany przez aplikację oficjalny wpis Chrome Web Store w oknie profilu **Mateusz**. Zweryfikuj wydawcę i przeczytaj faktyczny komunikat uprawnień przed zatwierdzeniem. Nie instaluj rozszerzenia z przypadkowej strony o podobnej nazwie.
3. Wróć do ustawień Computer Use; poprawnie podłączony Chrome powinien mieć **Manage**. Włącz połączenie. Nie rozszerzaj uprawnień innych profili.
4. Rozpocznij nową rozmowę Work/Codex i wskaż **@Chrome**. Profil używany do zadania musi mieć to samo rozszerzenie. Udostępnij jedynie kartę potrzebną do bieżącego zadania.
5. Jeśli połączenia brak: sprawdź aktualizację aplikacji, właściwy profil oraz nową rozmowę. Oficjalna instrukcja opisuje także ponowne uruchomienie aplikacji/przeglądarki i zgłoszenie problemu; wykonuj je sam po zabezpieczeniu otwartych kart. Błąd kernela zgłoś z powyższym tekstem w diagnostyce aplikacji.

Dostępność tych opcji zależy od aplikacji/konta. Ta instrukcja nie potwierdza, że rozszerzenie jest zainstalowane lub że podłączenie naprawi błąd kernela. Nie używamy zdalnego debugowania Chrome, kopiowania profilu ani nieoficjalnego przechwytywania odpowiedzi ChatGPT.

## Udział użytkownika potrzebny do rzeczywistego pomiaru

- Otworzyć GPTMEBLE i ChatGPT w profilu Mateusz oraz potwierdzić model/izolację rozmowy.
- Przeprowadzić SMOKE przez ręczne kopiowanie i wkleić odpowiedzi do laboratorium, a następnie pobrać archiwum. Do pierwszego rzeczywistego porównania powtórzyć testy po zmianie kontraktu w tych samych warunkach.
- Dostarczyć własną fotografię zgodną z H03; do fotograficznych wariantów H04/H06 również dobrać i wersjonować rzeczywiste zdjęcia.
- Opcjonalnie skonfigurować oficjalne połączenie Chrome lub świadomie uruchomić oficjalne API z cenami i limitem. Żaden z tych kroków nie jest wymagany do uruchomienia lokalnych testów aplikacji.
