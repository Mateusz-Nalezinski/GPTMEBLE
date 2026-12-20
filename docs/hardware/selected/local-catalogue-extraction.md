# Lokalne wycinanie stron katalogów OEM

## Źródła
- [GTV 2025 – bezpośredni PDF (184,3 MB)](https://gtv.com.pl/wp-content/uploads/2025/07/Furniture-Accessories-2025-PL-EN-UA-HU-6.pdf), [oficjalna lista pobrań](https://gtv.com.pl/baza-wiedzy/katalogi-i-foldery/).
- [Blum 2027/2028 – polski katalog](https://publications.blum.com/2026/catalogue/pl/). W przeglądarce użyj funkcji pobierania PDF, jeżeli dostępna. Nie potwierdzono bezpośredniego URL pełnego pliku PDF. Nie zastępuj wersją 2024/25.
- MODERN BOX w indeksie nadal odsyła do wydania GTV 2023 i osobnej karty OEM; nie podstawiaj PDF 2025 pod 2023.

13.12.2026: GTV link potwierdzony w oficjalnym wykazie, próba pobrania PDF w środowisku roboczym zakończona błędem dostępu/DNS. Nie pobrano oryginałów i nie wycięto żadnej strony w tym audycie. Blum s.754 informuje o prawach autorskich. Nie potwierdzono prawa do publicznego redystrybuowania pełnych stron obu katalogów; nie umieszczaj oryginałów w publicznym Git ani aplikacji bez uprawnienia. Skrypt tworzy tylko lokalny materiał referencyjny poza checkoutem, zgodnie z prawami użytkownika do plików.

## Uruchomienie lokalne
Python 3.11+; zainstaluj PyMuPDF: `python -m pip install pymupdf`.

Pobierz katalogi do katalogu poza repo. Sprawdź w każdym PDF rzeczywisty numer fizycznej strony (1-based), na której drukowany numer wynosi np. 70, i oblicz offset = fizyczny − drukowany. W katalogu online Blum drukowana 70 odpowiada stronie przeglądarki 74; PDF trzeba zweryfikować niezależnie. Dla GTV nie zakładaj offsetu 0 bez sprawdzenia. Przykład polecenia PowerShell (offsety 4 i 0 są WYŁĄCZNIE przykładowe, zastąp potwierdzonymi):

```powershell
python docs/hardware/selected/extract-catalogue-pages.py --blum "D:/OEM/Blum-2027-2028.pdf" --blum-offset 4 --gtv2025 "D:/OEM/GTV-2025.pdf" --gtv2025-offset 0 --out "D:/OEM/GPTMEBLE-pages"
```

Opcjonalnie `--gtv2023 <plik> --gtv2023-offset <wartość>`. Każda karta dostaje własny katalog i oddzielny PDF na wydanie. Powtarzające się strony w ramach jednej karty są deduplikowane. `manifest.json` zapisuje hash katalogów, numery drukowane i fizyczne oraz wszystkie niewycięte referencje. Instrukcje osobnych PDF i linki do produktów pozostają w indeksie; skrypt nie pobiera ich automatycznie. Strony są nadal kandydatami: porównaj nagłówek, SKU, wydanie i rysunek, sprawdź obie pozycje skrajne, nie oznaczaj danych jako potwierdzone przed tą kontrolą. Skrypt nie publikuje plików i nie modyfikuje runtime.

## Dla Codexa
Wczytaj manifest i lokalne PDF-y, analizuj obrazy i tabele strona po stronie; aktualizuj istniejące karty liczbowe i rejestr braków. Jeśli strony nie odpowiadają SKU, popraw indeks po weryfikacji. Nie commituj oryginałów bez zgody/licencji. Zewnętrzny link OEM i własny rysunek projektu pozostają domyślną pomocą użytkownika.
