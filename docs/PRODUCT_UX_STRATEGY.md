# GPTMEBLE — strategia produktu

**2D-first, 3D-live, AI-ready.** Projektant dla osób bez znajomości CAD.
Odzyskano strategię PR #10 i uzgodniono ją z późniejszym PRODUCT UI 1.0.
Pełna pierwotna treść i wszystkie jej ustalenia pozostają w zachowanej historii:
[PR #10, niezmienny commit 1525819](https://github.com/Mateusz-Nalezinski/GPTMEBLE/blob/152581944f9584d7e89c5bc21805523a92eca5f8/docs/PRODUCT_UX_STRATEGY.md).
Nie jest to deklaracja wykonania badań, wdrożenia wszystkich etapów lub produkcyjności.

## Produkt i obsługa

Głównym obszarem jest ortogonalny edytor 2D; live 3D pokazuje ten sam model.
Projekt → korpus → przestrzeń → moduł → szczegóły. Kliknięcie korpusu izoluje jego
wnętrze. Wnętrze i fronty to osobne warstwy. Front może zakrywać kilka przestrzeni.
Użytkownik ustawia intencję i wymiary, a silnik rozwiązuje zależności konstrukcyjne.

Bieżący [PRODUCT UI 1.0](PRODUCT_UI_1_0.md) zastępuje dawne propozycje drzewa,
prawego inspektora i pływającego menu: jeden lewy panel kontekstowych kafelków,
duże 2D i zwijany live 3D po prawej. Zaawansowane ustawienia są domyślnie zwinięte.
Istniejący edytor klasyczny i laboratoria pozostają dostępne. Nie tworzymy drugiej aplikacji.

Przeciąganie ma podgląd celu, snap i wymiarowanie; istnieje alternatywa kliknięcia,
klawiatury i dokładnej wartości. Jeden zatwierdzony gest oznacza jedno undo.
Escape/pointercancel anulują, błędna operacja nie mutuje projektu. Alt wyłącza snap.
Polityka położenia modułów jest jawna; zmiana gabarytów nie gubi danych.

## Spójność i dostępność

Wymiary w mm, czytelne rozróżnienie gabarytu, światła i formatki. Projekt i materiały
nie zależą od języka; typed i18n PL/EN z możliwością dodawania tłumaczeń.
Jeden Design System, widoczny fokus, odpowiednie hit-area, alternatywy bez drag,
reduced motion i komunikaty wyjaśniające naprawę. Pełne WCAG wymaga rzeczywistego audytu.
Stonowana jasna paleta, lokalne zasoby, bez zbędnych ozdobników i ciężkiego renderingu.

## Silnik i dane

Jeden Cabinet/ResolvedCabinet, jeden silnik okuć i wspólne komendy z preview,
walidacją, rewizją, transakcjami i historią. Dokument jest źródłem prawdy;
SVG, Three, BOM, rysunki i eksport są adapterami. Kamera i zaznaczenie nie są projektem.
Stabilne ID i jawne wersje zachowują v1/v2/v3 oraz stare znaczenie layoutów/frontów.
JSON jest deklaratywny; bez wykonywania kodu importu. AI ma docelowo przekazywać
krótką intencję, bez liczenia osi, otworów i współrzędnych płyt.
Bez obowiązkowego konta, backendu, płatnego API, telemetrii i ciężkiego CAD.

## Etapy, jakość i badania

Historyczna kolejność P0–P6 obejmowała audyt, korpus, wnętrze, fronty, dopracowanie
produktu, technologię i późniejszą współpracę z ChatGPT. Aktualny zakres określa
[AGENTS.md](../AGENTS.md), a faktyczny stan [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md).
Nie zaczynać nowych modułów automatycznie. FRONT COMPLETE pozostaje PARTIAL.

Testować prawdziwe gesty, kliknięcia, precyzyjne wymiary, anulowanie, undo/redo,
przeliczanie zależności, zgodność 2D/3D i zapis/odczyt. Zachować istniejące progi,
raportować medianę/p95, sprzęt, przeglądarkę i wielkość sceny. Cele wydajności nie
są wynikami: feedback <100 ms, płynny drag, docelowo 30–60 FPS na określonym sprzęcie,
INP/LCP/CLS wymagają osobnych pomiarów. SwiftShader nie potwierdza sprzętowego GPU.

Badania z początkującymi i stolarzami, po około pięć osób na rundę, bez prowadzenia
za rękę. Zadania: rozpoznanie celu, gabaryty, wnętrze, przesunięcie, cofnięcie,
zmiana szerokości, zapis i ponowne otwarcie. Rejestrować za zgodą czas, błędy,
ukończenie i SEQ. Pierwotne cele 4/5, ≤5 min i SEQ ≥6/7 są hipotezami, nie wynikami.
Fixture, Playwright i reference/replay nie zastępują użytkownika ani prawdziwego ChatGPT.

## Komercjalizacja i prywatność

Najpierw sprawdzona wartość produktu, później model płatności i reklama.
Landing, demo i materiały muszą pokazywać rzeczywiste możliwości, jeden jasny cel
i ograniczenia. Potencjalny freemium, SEO i kampanie pozostają hipotezami do walidacji.
Nie dodawać cen, kont, analityki ani publicznej publikacji bez osobnej decyzji.
Nie zbierać treści projektów, zdjęć ani danych klientów. Przed reklamą zweryfikować
markę i zasady użycia nazwy GPT; nie sugerować oficjalnego związku z OpenAI.
Pełny pierwotny protokół badań, metryki, tokeny i propozycje marketingowe są w
niezmiennym źródle PR #10 wskazanym na początku; późniejsze decyzje UI mają pierwszeństwo.
