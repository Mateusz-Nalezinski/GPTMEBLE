# Wybrana biblioteka GTV / Blum — dossiers v1
2026-12-13 | decyzja właściciela: PRESTIGE H04 zamiast SILEX; dwa poziomy cenowe, automatyczny dobór. Baza main 5100762e84f63a591a5ac562876ed5c45ea4a4c7 (merge #25). Początkowo tylko dokumentacja; bieżący przekrój PR #26 dodaje ograniczone poprawki runtime opisane w [audycie wdrożenia 46 kart](implementation-audit.md). FRONT COMPLETE nadal PARTIAL; przygotowanie dokumentacji szuflad nie upoważnia do implementacji E2.
## Karty
- [GTV PRESTIGE, SILENTO, HCKT](gtv-hinges.md)
- [Blum CLIP top, szerokokątne i narożne](blum-hinges.md)
- [GTV MODERN BOX, AXIS PRO i MODERN SLIDE PRO](gtv-drawers.md)
- [Blum TANDEMBOX antaro, LEGRABOX pure, TANDEM 560F](blum-drawers.md)
- [GTV HORIZON i Blum AVENTOS](lifts.md)
- [Push / TIP-ON](push.md)
- [Wspólny kontrakt danych i testy](qualification.md)
## Polityka docelowa (nie nadpisuje istniejących zapisów)
| Intencja | ekonomiczny | premium |
|---|---|---|
| swing full/half/inset | PRESTIGE H04 (09/08/07) | 71B3550/3650/3750 |
| swing wide | SILENTO PRO 155 | 71B7550 |
| swing corner +45 | HCKT 45 | 79B3558 (sprawdzić SKU) |
| wooden drawer | MODERN SLIDE PRO 18 | TANDEM 560F |
| standard metal drawer | MODERN BOX | TANDEMBOX antaro |
| slim metal drawer | AXIS PRO | LEGRABOX pure |
| lift-up | HORIZON SC | HK top |
| small lift-up | brak kwalifikowanego GTV | HK-XS |
| fold-up / up-over / parallel-up | brak kwalifikowanego GTV | HF top / HS top / HL top |
| bez uchwytu | odrębny zgodny P2O | odrębny zgodny TIP-ON |
Brak cichej zamiany GTV na Blum. Jeśli brak kompatybilnego SKU, pokaż powód i jawnie zaproponuj zmianę. Bez SILEX, PRESTIGE+, MERIVOBOX, MODERN BOX PRO, rolek i kulek w nowym domyślnym profilu. Zachowaj starsze biblioteki i projekty.
## Jak czytać
D = fakt odczytany dla wskazanego SKU/źródła; R = reguła własna projektu; U = brak dowodu, blokuje odpowiednią bramkę; C = konflikt do wyjaśnienia. Wszystkie karty PARTIAL; żadna nie jest zwolnieniem produkcyjnym. Źródła to linki i własne notatki; bez redystrybucji PDF/STEP. Dane katalogowe trzeba przypiąć do edycji/strony/rewizji; obecny katalog Blum pod adresem /2026/ oznacza wydanie 2027/2028.
Nie mylić wymiarów referencyjnych przekroju, otworów w metalu, pilotów w płycie i wkrętów. Przed tworzeniem kodu czytaj AGENTS.md i docs/hardware/authoring oraz FRONT_COMPLETE_IMPLEMENTATION. Istniejące AVENTOS BASIC i 4-bar wykorzystać, nie budować nowego silnika.

## Bieżący rejestr domknięcia
[Rejestr braków i źródła OEM CAD/CAM/BXF](closure-register.md) — aktualny punkt wznowienia audytu. Najnowsze polskie zestawienia 2027/28 w kartach lifts i blum-drawers mają pierwszeństwo dla nowego profilu PL nad wcześniejszymi zapisami innych edycji. Nie deklarować kompletności bez dowodów. Oryginały modeli GTV podlegają ograniczeniom regulaminu, nie publikować ani modyfikować ich geometrii.

## Osobne karty montażowe
[Indeks kart GTV / Blum](cards/README.md) · [Dokumenty źródłowe dla UI](cards/source-index.json) · [Wymaganie pomocy montażowej](installation-help.md). Karty linkują strony OEM i własne skróty. Nie są kopią stron katalogu; status PARTIAL.

## Lokalne źródła PDF
[Instrukcja wycinania stron](local-catalogue-extraction.md) · [Skrypt](extract-catalogue-pages.py). Oryginały nie zostały pobrane ani dodane do repozytorium. Skrypt tworzy lokalne wyciągi według kart, z manifestem do weryfikacji.

## Wyciągi z dostarczonych PDF (13.12.2026)
[Audyt i korekty](local-pdf-audit.md) · [Manifest 46 lokalnych PDF](cards/local-pdf-manifest.json). Wyciągi przygotowano i przekazano właścicielowi poza repo. Manifest ma pierwszeństwo przed wcześniejszymi numerami stron w kartach. Status techniczny PARTIAL.

## Montaż i odczyt rysunków lokalnych
[Indeks instrukcji 46 kart](cards/installation-index.json) · [Stan pobierania](installation-closure.md) · [Nowe współrzędne montażowe z PDF](local-drawing-audit.md). Te odczyty mają pierwszeństwo wobec wcześniejszych niepotwierdzonych hipotez. Wyciągi katalogowe są lokalne; odrębne instrukcje nie zostały pobrane. Status PARTIAL.

## Samodzielne instrukcje OEM
[Audyt adresów i pobierania](manual-download-audit.md) · [Skrypt lokalnego pobierania](download-installation-pdfs.py). Uruchom po instalacji PyMuPDF: `python docs/hardware/selected/download-installation-pdfs.py --out D:/OEM/GPTMEBLE-manuals`. Skrypt nie był uruchomiony; raport lokalny wymaga kontroli SKU i wariantu. Oryginały nie są publikowane w publicznym Git.
