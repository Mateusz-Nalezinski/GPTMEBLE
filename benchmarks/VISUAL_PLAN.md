# Osobny benchmark wizualny — plan

Status: ranking podobieństwa obrazów pozostaje planem. AI Testing Lab dodaje teraz siedem scenariuszy H, sześć własnych ilustracji SVG/PNG z hashami, wejście własnej fotografii H03 oraz podgląd oczekiwanego/uzyskanego 3D. Są to materiały wejściowe i kontrola geometrii odpowiedzi, a nie wdrożony pomiar podobieństwa obrazu do zdjęcia. H03 bez rzeczywistej fotografii jest SKIPPED; H04/H06 mają syntetyczne odpowiedniki, a warianty na zdjęciach pozostają do zebrania. Szczegóły: [AI_TESTING.md](../docs/AI_TESTING.md). Screenshoty E2E nadal są dowodem działania UI, nie oceną widzenia modelu.

## Zakres i dane

Pierwszy zestaw powinien używać tych samych wejść JSON co benchmark tekstowy: referencja, korpus bez pleców/frontów, jeden/dwa fronty, regał, komoda z drzwiami, słupek, różne grubości i materiały, pozycje/obroty oraz przypadek graniczny. P1 dodaje zwykłe opisy `user-*`, które można wykorzystać jako wspólne caseId. Nierozpoznane szuflady i podziały sprawdzamy jako odmowy, bez pozorowanych wizualizacji nieobsługiwanej geometrii.

Artefakt przypadku: caseId i wersja, projekt JSON, operacje widoku, rozdzielczość/DPR, jawna pozycja/target kamery i typ projekcji, stan otwarcia, tło/oświetlenie, wersja generatora/kontraktu, przeglądarka, OS, renderer/GPU. Zachowujemy osobno wzorzec, wynik oraz opis różnic. Przy wdrożeniu format otrzyma własny schemat i katalog, np. `benchmarks/visual/`; nie dodajemy pól obrazów do archiwum odpowiedzi tekstowych.

## Ujęcia i kryteria

| Ujęcie | Kontrola |
|---|---|
| Przód ortograficzny, zamknięte | Proporcje W/H, liczba frontów, szczeliny i materiały |
| Tył oraz bok | Plecy, głębokość korpusu, położenie frontu i obrys |
| Izometria bez frontów lub otwarte 90° | Liczba/rozmieszczenie półek, boki i wieńce |
| Sekwencja 0° / 45° / 90° | Nieruchoma oś zawiasu, kierunek ruchu, brak zmiany BOM |
| Obiekt przesunięty/obrócony | Położenie sceny i zachowanie osi |
| Wybrana półka z nadpisaniem, wejście wewnętrzne P1 | Zmiana materiału jednej części bez zmiany sąsiadów i ID |

Każdemu obrazowi towarzyszą niezależne kontrole liczbowe geometrii i ID. Słoje/okleiny, których renderer nie pokazuje jako tekstur/geometrii, są oceniane w danych produkcyjnych; obraz nie stanowi dowodu ich poprawności. Nie mierzymy fotorealizmu ani zgodności dekorów producenta.

## Procedura wdrożenia

1. Ustalić mały, niezależnie obejrzany zestaw obrazów referencyjnych i opisów oczekiwanego wyglądu. Automatyczne wygenerowanie baseline z aktualnego kodu bez przeglądu mogłoby utrwalić błąd generatora.
2. Dodać oddzielny runner Playwright z ustaloną kamerą, DPR 1 i stabilnym stanem końca animacji. Najpierw porównanie obrazów na jednym przypiętym środowisku; progi dobrać z pomiaru różnic antyaliasingu. Wzorce sprzętowe i SwiftShader rozdzielić.
3. Raportować zmiany pikseli/sylwetki i wynik kontroli geometrii osobno. Wyjątek renderera, brak WebGL, błąd generatora i niezgodność JSON nie mogą automatycznie stawać się błędem modelu AI.
4. Ocena człowieka według powyższej tabeli. Ewentualna ocena obrazu przez zewnętrzny model odbywa się ręcznie, bez API, z zapisem dokładnego promptu, modelu i odpowiedzi. Jest osobną metryką wymagającą kalibracji, nie zamiennikiem kontroli liczbowej.
5. Zmierzyć koszt i stabilność runnera przed dodaniem kontroli do CI. Aktualizację wzorców pokazywać w PR jako wynik i różnicę wraz z uzasadnieniem; nie podmieniać ich automatycznie po niepowodzeniu.

Na tym etapie nie dodano komendy `benchmark:visual`, bibliotek porównywania obrazów ani nowych zależności. Plan ma umożliwić osobne wdrożenie po odbiorze P1.
