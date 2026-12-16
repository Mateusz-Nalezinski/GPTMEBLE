# Wybrana biblioteka GTV / Blum — dossiers v1
Decyzja właściciela z 2026-12-13 obejmuje PRESTIGE H04, dwa poziomy cenowe i automatyczny dobór. PR #26 obejmuje dokumentację i wdrożenia dla wybranych okuć i szuflad na bazie `main` (`5100762`, PR #25). [Checklista](IMPLEMENTATION_CHECKLIST.md#lista-46-pozycji) podaje aktualny stan, a [audyt wdrożenia](implementation-audit.md) opisuje zakres obsługi w Studio. FRONT COMPLETE pozostaje PARTIAL.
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
D oznacza fakt ze źródła dla wskazanego SKU, R regułę projektu, U brak dowodu, a C konflikt do wyjaśnienia. `PASS` dotyczy odbioru praktycznego w opisanym zakresie. Gotowość produkcyjna ma osobne wymagania. Źródła udostępniamy jako linki i własne notatki, bez redystrybucji plików PDF/STEP. Dane katalogowe przypisujemy do edycji, strony i rewizji. Katalog Blum pod adresem `/2026/` oznacza wydanie 2027/2028.
Nie mylić wymiarów referencyjnych przekroju, otworów w metalu, pilotów w płycie i wkrętów. Przed tworzeniem kodu czytaj AGENTS.md i docs/hardware/authoring oraz FRONT_COMPLETE_IMPLEMENTATION. Istniejące AVENTOS BASIC i 4-bar wykorzystać, nie budować nowego silnika.

## Bieżący rejestr domknięcia
[Checklista wdrożenia](IMPLEMENTATION_CHECKLIST.md) wskazuje punkt wznowienia. [Rejestr braków](closure-register.md) dokumentuje źródła OEM CAD/CAM/BXF. Dla profilu PL stosujemy polskie zestawienia 2027/28 wskazane w kartach podnośników i szuflad Blum. Oryginały modeli GTV podlegają ograniczeniom regulaminu. Używamy własnej geometrii i zachowujemy oryginały bez zmian poza publicznym repozytorium.

## Osobne karty montażowe
[Indeks kart GTV / Blum](cards/README.md) · [Dokumenty źródłowe dla UI](cards/source-index.json) · [Wymaganie pomocy montażowej](installation-help.md). Karty zawierają własne skróty, linki do źródeł OEM i status konkretnego wariantu.

## Lokalne źródła PDF
[Instrukcja wycinania stron](local-catalogue-extraction.md) · [Skrypt](extract-catalogue-pages.py). Oryginały nie zostały pobrane ani dodane do repozytorium. Skrypt tworzy lokalne wyciągi według kart, z manifestem do weryfikacji.

## Wyciągi z dostarczonych PDF (13.12.2026)
[Audyt i korekty](local-pdf-audit.md) · [Manifest 46 lokalnych PDF](cards/local-pdf-manifest.json). Wyciągi przygotowano i przekazano właścicielowi poza repo. Manifest ma pierwszeństwo przed wcześniejszymi numerami stron w kartach. Status techniczny PARTIAL.

## Montaż i odczyt rysunków lokalnych
[Indeks instrukcji 46 kart](cards/installation-index.json) · [Stan pobierania](installation-closure.md) · [Nowe współrzędne montażowe z PDF](local-drawing-audit.md). Te odczyty mają pierwszeństwo wobec wcześniejszych niepotwierdzonych hipotez. Wyciągi katalogowe są lokalne; odrębne instrukcje nie zostały pobrane. Status PARTIAL.

## Samodzielne instrukcje OEM
[Audyt adresów i pobierania](manual-download-audit.md) · [Skrypt lokalnego pobierania](download-installation-pdfs.py). Uruchom po instalacji PyMuPDF: `python docs/hardware/selected/download-installation-pdfs.py --out D:/OEM/GPTMEBLE-manuals`. Skrypt nie był uruchomiony; raport lokalny wymaga kontroli SKU i wariantu. Oryginały nie są publikowane w publicznym Git.
