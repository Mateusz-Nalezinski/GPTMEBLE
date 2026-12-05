# Kontynuacja E0/E1 — zakres zlecenia

Zlecenie użytkownika z2026-12-05; baza `feat/cabinet-functional-core`, `93ec27b`.
Przed zmianami pobrano origin; lokalna gałąź była czysta i zgodna z origin.
Realizacja na `feat/cabinet-shelves-joints`; bez scalania i bez zastępowania nowszej pracy.

Priorytet: rzeczywisty zestaw zawias+prowadnik dla płyty18/szczeliny3/NF15 bez
zmiany konstrukcji, następnie inteligentne półki stałe/regulowane i połączenia
korpusu z istniejących rodzin. Dobór ma uwzględniać kompatybilność, kompletność,
preferencje, wersje i uzasadnienie, zachować auto/manual/generic/none oraz ręczne
wybory. Główny edytor ma pokazywać konsekwencje przed zastosowaniem wyposażenia.

Wspólne wymagania: jeden Cabinet, rzeczywiste formatki i operacje obu płyt,
Drawing DTO/SVG z A/B/krawędziami/UVN, unknown zamiast wymyślonych danych,
krótki generowany Quick Start ChatGPT, reprezentatywne przykłady v2,
zgodność v1, zachowanie330 testów jednostkowych i29 przeglądarkowych oraz nowe
testy. Nie zwiększać liczby SKU bez istotnej luki. Po możliwych funkcjach E1
rozpocząć rzeczywisty wewnętrzny moduł Drawer E2. E1 nie może otrzymać DONE
bez pełnej bramki MASTER_PLAN. Zapisać braki/pomiary, wyniki, commity, push i PR;
bez backendu, płatnego API, nowych laboratoriów i ciężkich bibliotek.

Implementacja i dokładny punkt wznowienia: [CABINET_E1_CONSTRUCTION.md](CABINET_E1_CONSTRUCTION.md).
Wyniki kontroli: [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md).
