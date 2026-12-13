# Pomoc montażowa w GPTMEBLE — wymaganie właściciela
2026-12-13. Dokumentacja, nie wdrożony UI. W aplikacji po wybraniu konkretnego okucia pokaż jeden kafelek „Instrukcja montażu”. Na podstawie rzeczywistego producenta, SKU, wariantu/wersji, montażu i długości znajdź kartę z [indeksu](cards/source-index.json); wzorzec SKU w tym indeksie jest opisowy, nie gotowy regex ani publiczne schema. Do programu przenieś dopiero zweryfikowane identyfikatory katalogowe. Nie pokazuj instrukcji innej serii tylko dlatego, że ma podobną nazwę. Przy braku dopasowania pokaż brak instrukcji, nie zgaduj.

## Zawartość karty użytkownika
1. Nazwa, numer katalogowy i zdjęcie tylko z uprawnionego źródła lub własna bryła.
2. Przycisk „Otwórz instrukcję producenta” prowadzący do oficjalnej strony/PDF, najlepiej właściwej strony. Wydanie i numer strony jawnie obok linku. Jeżeli viewer nie obsługuje deep linku, podaj numer strony i otwórz dokument.
3. Własny rysunek montażowy projektu: widok korpusu/frontu, rzeczywiste otwory i wkręty, wymiary, pozycja zamknięta/otwarta, lista części. Generuj z tego samego ResolvedCabinet i Hardware Engine co BOM/SVG. Nie dodawaj danych unknown do rysunku CNC. W razie braku dowodów wyraźnie ostrzegaj, że model jest poglądowy.
4. Zwięzła własna kolejność montażu i link do montażu/regulacji OEM; dla podnośników nie zastępuj instrukcji bezpiecznego montażu, demontażu i regulacji siłowników.
5. W wydruku lub PDF projektu wpisz SKU, URL producenta i numer strony (ew. własny QR do tego URL), bez kopiowania stron OEM.

## Prawa i utrzymanie
Publiczne repo i dystrybuowana aplikacja: nie publikuj wyciętych stron katalogu, screenshotów, plików PDF, STEP ani przeróbek bez licencji lub pisemnej zgody. Publiczny dostęp do pliku nie daje automatycznie prawa redystrybucji. Dopuszczone linki i własne schematy z faktów montażowych. Jeśli producent udzieli zgody, dodaj manifest źródła: producent, wydanie, strona drukowana i indeks PDF, URL, zakres licencji, data i dowód zgody, hash, język i wersja. Surowe pliki referencyjne właściciel może przechowywać lokalnie zgodnie z warunkami dostępu, nie w publicznym Git. Zapisany projekt zachowuje wersję okucia, nie podmieniaj instrukcji na inną rewizję. Testuj linki, fallback, dobór SKU, PL/EN i brak ujawnienia prywatnych danych.
