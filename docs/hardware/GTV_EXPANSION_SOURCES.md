# GTV — analiza rozszerzenia biblioteki

Kontrola 2026-12-05. Jest to wybór typowych zastosowań według dostępnej dokumentacji, bez danych sprzedażowych. Audyt wszystkich 788 stron i hash oryginalnego wydania pozostają w GTV_CATALOG_ANALYSIS.md i catalogue-audit.json. Nie zmieniono PDF ani historycznego audytu. Nowe definicje odwołują się do tego samego SHA-256: 237f8a12719d95be85086d4f0e2d26c703606ffe288440c904ba3e114676984d.

| Rodzina | Konfiguracje | Strony drukowane / dowód |
|---|---:|---|
| Zawias puszkowy | 10 | DCHCB z wcześniejszej weryfikacji; DCHC 62–63, FCHC 70–71, CONL 80–81 |
| Prowadnik zawiasu | 5 | 61, rzeczywiste wiersze H0; brak potwierdzonego wiercenia |
| PRESTIGE H45 | 9 | 145; dodatkowa karta rodziny z poprzedniego audytu |
| MODERN SLIDE PRO | 6 | karta planowania, strona rodziny/SKU |
| Uchwyty | 25 | 482–486, tablice SKU, rozstawy i rysunki |
| Gałki | 5 | 486 i 505; CRPB nie dziedziczy M4 z CRPJ |
| Wkręty | 5 | 270 i wcześniejsza karta WK-D0416 |
| Konfirmaty | 2 | 272 |
| Kołki drewniane | 5 | oficjalna karta KOL-DREW z 14.11.2024 |
| Mimośrody | 3 | 270; karta starszego wydania i strona produktu |
| Trzpienie mimośrodów | 4 | 271; oficjalna strona potwierdza zgodność z CAM15-12 |
| Podpórki | 5 | 255–256 |
| Nóżki MLA | 5 | 573–575 |
| Zawieszki | 3 | 266–267 |
| Push-to-open | 3 | 107, SALTO NOVA |

Łącznie **95**, w tym pięć niezmienionych definicji v1. Dla tej części katalogu strona PDF = drukowana +2. Rysunki wybranych produktów oglądano również wizualnie: ekstrakcja tekstu nie ustala odniesień wymiarów, a tabela kołków jest rastrem. Tabele potwierdzają tożsamość produktów; nie zastępują instrukcji wszystkich operacji montażowych.

Nie dodano wariantów szerokokątnych/kątowych bez kompletnego przypisania dokumentacji. PRESTIGE 650/750 są na rysunku, ale brak ich SKU w tabeli tego wydania. Nie uzupełniamy zakresu 10 prowadnic, 5 konfirmatów ani 10 wkrętów przez konstruowanie kodów. Profile wpuszczane/bliźniacze istnieją w katalogu, lecz obecny cabinet nie uzyskuje automatycznie nowego typu frontu/przegrody.

## Oficjalne źródła uzupełniające

| Źródło | Strona | SHA-256 pobranego PDF |
|---|---|---|
| [KOL-DREW](https://assets.gtv.com.pl/assets/attachments/karta_techniczna/KOL-DREW.pdf) | PDF 1, data rysunku 2024-11-14 | 5d08b72729e4b1ed5422a1988453799f45e7a782163822103ab26cb5c5019160 |
| [CAM/DOW](https://assets.gtv.com.pl/assets/attachments/karta_produktowa/Karta_produktowa_PL-EN-RU__2021_156.pdf) | PDF 1, druk 154 | ef07f2728ee0a6e1d6f701156f7283e86fafb8e7c3f87def05564046fbd20d5e |
| [MODERN SLIDE PRO](https://api2.gtv.com.pl/pimcore/assets/attachments/karta_techniczna/PB-3D0SHX18PRO_H_karta%20techniczna_PL_EN_RU.pdf) | PDF 1–2, druk 2–3 | 1183574137c8b3cccaa28a9724b0d98f35bd72ce3e2dcc004a9ce220edb545ff |

Dodatkowo: [CAM15-12](https://gtv.com.pl/produkt/WK-CAM-15-12-D/), [trzpień39](https://gtv.com.pl/produkt/WK-DOW63X39-D/), [MODERN SLIDE L450](https://gtv.com.pl/produkt/PB-3D0SHX18-450-PRO/), [MLA85–125](https://gtv.com.pl/produkt/NM-MLA-85-125/).

## Rozstrzygnięcia i braki

- MODERN SLIDE: karta podaje 35 kg / regulację 0–5, strona 30 kg / 0–2,5. Pola pozostają unknown z konfliktem. Nie wybieramy korzystniejszego źródła.
- SKW z przekroju oznacza wewnętrzny wymiar między wewnętrznymi powierzchniami boków szuflady. Samo odczytanie liczby 49 bez obejrzenia linii wymiarowej prowadziłoby do błędnej szerokości zewnętrznej.
- Mimośród nominalny 15×12 ma rysunkową wysokość 11,5; 7,5 to odniesienie osi samego elementu. Nie wyprowadzamy z tego głębokości osadzenia ani odległości wiercenia od krawędzi płyty.
- Trzpień nominalny 6,3 ma rysunkowy gwint 6,2 i kołnierz 7,5. Kołnierz nie jest automatycznie łbem, a nominał nie wyznacza pilota.
- Wzór R0 6,2/38,2 oraz Y9,5 jest derived: wynika z 57,2−19−32 i 37,5−28. R1 ma odrębne punkty i nie dziedziczy średnicy 4,1 z R0. Wystawanie haka i mocowanie ścienne nadal nie są pełnymi bryłami/danymi wykonawczymi.
- MLA: 80/92 to obrys płytki, nie rozstaw otworów; Ø5 to otwór metalowy, nie pilot. Opis strony MLA85 mówi o regulacji 55, podczas gdy tabela/zakres 85–125 dają 40; konflikt jest zapisany.
- SALTO: Ø9,8 i długość korpusu nie upoważniają do wpisania otworu Ø10 ani jego głębokości. Wysunięcie końcówki z ilustracji nie określa skoku aktywacji.
- W kołkach nominał nie potwierdza pasowania, tolerancji, podziału osadzenia ani użycia kleju. Wkręty i konfirmaty nie są automatycznie zatwierdzone do dowolnego okucia.

Pełny raport każdego SKU, parametrów unknown i konfliktów generuje CATALOGUE_COMPLETENESS.md. Żadnego parametru nie oznaczono jako zmierzonego fizycznie.

## Licencja

Wniosek z [regulaminu brył GTV](https://gtv.com.pl/regulamin-korzystania-z-bryl-trojwymiarowych/) pozostaje aktualny: brak potwierdzonej zgody na publiczną redystrybucję oryginałów lub przerobionych modeli. W repozytorium są własne definicje, kod, fakty, odnośniki i własne SVG. PDF, karty i renderowane strony pozostają lokalne/ignorowane; nie pobierano ani nie publikowano oryginalnych STEP/OBJ.
