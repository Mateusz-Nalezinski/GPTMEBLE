# Domknięcie linków do samodzielnych instrukcji (13.12.2026)

46 kart, 45/46 ma bezpośrednie adresy PDF, 27 unikalnych adresów. Dodano 25 przypisań. Status pobrania lokalnego: 0 nowych plików. Indeks obejmuje również dotychczasowe techniczne karty GTV, więc liczba nie oznacza 45 kompletnych instrukcji montażowych.

## Nowe źródła
- [AVENTOS HK top – rozwiązania standardowe](https://www.blum.com/file/me162621_md_dok_bau?country=pl&language=pl) — READ_ONLINE. MD-039/2 05.23, 9 pages; images pp.3,5 checked; binary download failed.
- [AVENTOS HK-XS – rozwiązania standardowe](https://www.blum.com/file/kla0007-md-007_md_dok_bau?country=pl&language=pl) — listed; fetch failed. 
- [AVENTOS HF top – rozwiązania standardowe](https://www.blum.com/file/me37016880_md_dok_bau?country=pl&language=pl) — listed; fetch failed. 
- [AVENTOS HS top – rozwiązania standardowe](https://www.blum.com/file/me39804793_md_dok_bau?country=pl&language=pl) — listed; fetch failed. 
- [AVENTOS HL top – rozwiązania standardowe](https://www.blum.com/file/me40158077_md_dok_bau?country=pl&language=pl) — listed; fetch failed. 
- [TIP-ON do AVENTOS](https://www.blum.com/file/kla0013-md-017_md_dok_bau?country=pl&language=pl) — listed; fetch failed. 
- [LEGRABOX pure](https://www.blum.com/file/lbx0001-md-013_md_dok_bau?country=pl&language=pl) — listed; fetch failed. 
- [TANDEMBOX intivo/antaro](https://www.blum.com/file/box0008-ma-513-2_ma_dok_bau?country=pl&language=pl) — listed; fetch failed. 
- [TANDEMBOX antaro – wysoka szuflada i wewnętrzna](https://www.blum.com/file/box0019-ma-395-1_ma_dok_bau?country=pl&language=pl) — READ_TEXT_ONLINE. 8 pages; MA-395/1ML 12.24; screenshots unavailable; exact mounting type and current compatibility not qualified.
- [TANDEM 19 mm](https://www.blum.com/file/me199306_md_dok_bau?country=pl&language=pl) — listed; fetch failed. 
- [TANDEM z wbudowanym TIP-ON – sprzęgło](https://www.blum.com/file/me13186891_md_dok_bau?country=pl&language=pl) — listed; fetch failed. 
- [TIP-ON BLUMOTION do LEGRABOX i MOVENTO](https://www.blum.com/file/tob0002-md-023_md_dok_bau?country=pl&language=pl) — listed; fetch failed. 

Źródła adresów: oficjalne strony PL [HK top](https://www.blum.com/pl/pl/products/liftsystems/aventos-hk-top/downloads-videos/), [HK-XS](https://www.blum.com/pl/pl/products/liftsystems/aventos-hk-xs/downloads-videos/), [HF top](https://www.blum.com/pl/pl/products/liftsystems/aventos-hf-top/downloads-videos/), [HS top](https://www.blum.com/pl/pl/products/liftsystems/aventos-hs-top/downloads-videos/), [HL top](https://www.blum.com/pl/pl/products/liftsystems/aventos-hl-top/downloads-videos/), [LEGRABOX](https://www.blum.com/pl/pl/products/boxsystems/legrabox/downloads-videos/), [TANDEMBOX antaro](https://www.blum.com/pl/pl/products/boxsystems/tandembox-antaro/assembly/), [TANDEM 19 mm](https://www.blum.com/pl/pl/products/runnersystems/pull-out-shelf-lock/downloads-videos/), [TIP-ON](https://www.blum.com/pl/pl/products/motion-technologies/tip-on/downloads-videos/), [TIP-ON BLUMOTION LEGRABOX](https://www.blum.com/pl/pl/products/motion-technologies/tip-on-blumotion/legrabox/downloads-videos/).
 
## Niezależne potwierdzenia techniczne
- HK top MD-039/2 05.23, s.3: dla pokazanej konfiguracji z pozycjonowaniem LT min264, 4 wkręty Ø4×35 na siłownik. Nie uogólniać tej wartości na każdą rewizję i konfigurację, katalog 2027/28 ma odrębne warunki. Do czasu wyjaśnienia używać 264 jako zachowawczego ograniczenia tylko dla odpowiadającego montażu, nie deklarować uniwersalnego minimum OEM. S.5: 4 wkręty mocowania frontu; x=SFA+12,5; y=62+FAo, +32,+64,+96; dolna szczelina min2. S.6–8: producent ostrzega przed nagłym poderwaniem ramienia; zawsze zapewnić dostęp do właściwej instrukcji bezpiecznego montażu i demontażu. 
- TANDEMBOX antaro MA-395/1ML 12.24, s.3 (tekst): płyta16, dno LW−75 × NL−24 z tyłem drewnianym (NL−22 stalowym), tył LW−87; H167 dla C,199 dla D. Dokument obejmuje też obróbkę zlewozmywakową i wewnętrzną. Strona 2 dotyczy m.in. INSERTA/EXPANDO, nie stosować tych wierceń do zaczepów wkrętowych. Nie odczytano obrazu w tym audycie.
- GTV AM-ZAT-A1-10: [dokładna strona](https://gtv.com.pl/produkt/AM-ZAT-A1-10/) zawiera kartę produktową, nie wykaz osobnej instrukcji montażu. Dotychczasowa para EURO pozostaje referencją, nie zmieniono na BEO.

## Pobieranie i odbiór
Nowy skrypt download-installation-pdfs.py pobiera z indeksu do katalogu poza repo, deduplikuje URL, sprawdza poprawność struktury PDF za pomocą PyMuPDF, rejestruje rozmiary, hash i liczbę stron oraz błędy. Nie zatwierdza zgodności SKU ani praw publikacji. Nie uruchomiono go w środowisku roboczym: dostęp do zapisu/pobierania plików nie działa. Weryfikacja treści plików i uzupełnienie faktycznych braków nadal konieczne. Nie oznaczać bramki production-ready ani endpoint-ready na podstawie kompletności linków.
