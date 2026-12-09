# AI Testing Lab — katalog przypadków

Generowane z src/benchmarks/testing/catalog.ts. 70 scenariuszy, 79 kroków. Oczekiwania służą wyłącznie ocenie i nigdy nie są częścią publicPrompt.

| ID | Grupa | Tytuł | Kroki | Zestawy | Oczekiwanie |
|---|---|---|---|---|---|
| A01 | Podstawowe szafki | Szafka referencyjna | 1 | SMOKE, STANDARD, EXTENDED | project |
| A02 | Podstawowe szafki | Bez frontów | 1 | SMOKE, STANDARD, EXTENDED | project |
| A03 | Podstawowe szafki | Jedne drzwi | 1 | STANDARD, EXTENDED | project |
| A04 | Podstawowe szafki | Dwoje drzwi | 1 | STANDARD, EXTENDED | project |
| A05 | Podstawowe szafki | Bez pleców | 1 | STANDARD, EXTENDED | project |
| A06 | Podstawowe szafki | Bez półek | 1 | STANDARD, EXTENDED | project |
| A07 | Podstawowe szafki | Jedna półka | 1 | STANDARD, EXTENDED | project |
| A08 | Podstawowe szafki | Dziesięć półek | 1 | STANDARD, EXTENDED | project |
| A09 | Podstawowe szafki | Płyta 16 mm | 1 | STANDARD, EXTENDED | project |
| A10 | Podstawowe szafki | Płyta 25 mm | 1 | STANDARD, EXTENDED | project |
| B01 | Materiały | Wszystkie części białe | 1 | STANDARD, EXTENDED | project |
| B02 | Materiały | Biały korpus, kremowe drzwi | 1 | SMOKE, STANDARD, EXTENDED | project |
| B03 | Materiały | Antracyt | 1 | STANDARD, EXTENDED | project |
| B04 | Materiały | Dwie palety korpusów | 1 | STANDARD, EXTENDED | project |
| B05 | Materiały | Rzeczywisty dekor | 1 | STANDARD, EXTENDED | unsupported |
| C01 | Wiele obiektów | Dwie obok siebie | 1 | SMOKE, STANDARD, EXTENDED | project |
| C02 | Wiele obiektów | Trzy szerokości | 1 | STANDARD, EXTENDED | project |
| C03 | Wiele obiektów | Pięć w rzędzie | 1 | STANDARD, EXTENDED | project |
| C04 | Wiele obiektów | Jedna nad drugą | 1 | STANDARD, EXTENDED | project |
| C05 | Wiele obiektów | Obroty 90° | 1 | STANDARD, EXTENDED | project |
| C06 | Wiele obiektów | Obrót 180° | 1 | STANDARD, EXTENDED | project |
| C07 | Wiele obiektów | Układ narożny | 1 | STANDARD, EXTENDED | project |
| C08 | Wiele obiektów | Zabudowa 2700 mm | 1 | STANDARD, EXTENDED | project |
| C09 | Wiele obiektów | Pomocnicza płyta | 1 | STANDARD, EXTENDED | project |
| C10 | Wiele obiektów | Odstępy 100 mm | 1 | STANDARD, EXTENDED | project |
| D01 | Modyfikacje | Zmień szerokość | 1 | SMOKE, STANDARD, EXTENDED | project |
| D02 | Modyfikacje | Zmień wysokość | 1 | STANDARD, EXTENDED | project |
| D03 | Modyfikacje | Zmień głębokość | 1 | STANDARD, EXTENDED | project |
| D04 | Modyfikacje | Zmień grubość | 1 | STANDARD, EXTENDED | project |
| D05 | Modyfikacje | Dodaj półkę | 1 | STANDARD, EXTENDED | project |
| D06 | Modyfikacje | Usuń półkę | 1 | STANDARD, EXTENDED | project |
| D07 | Modyfikacje | Jedne drzwi | 1 | STANDARD, EXTENDED | project |
| D08 | Modyfikacje | Zmień kolor frontów | 1 | STANDARD, EXTENDED | project |
| D09 | Modyfikacje | Dodaj drugą | 1 | STANDARD, EXTENDED | project |
| D10 | Modyfikacje | Usuń jedną | 1 | STANDARD, EXTENDED | project |
| E01 | Nieobsługiwane | Szuflady | 1 | SMOKE, STANDARD, EXTENDED | unsupported |
| E02 | Nieobsługiwane | Cokół | 1 | STANDARD, EXTENDED | unsupported |
| E03 | Nieobsługiwane | Nóżki | 1 | STANDARD, EXTENDED | unsupported |
| E04 | Nieobsługiwane | Blendy | 1 | STANDARD, EXTENDED | unsupported |
| E05 | Nieobsługiwane | Przegroda | 1 | STANDARD, EXTENDED | unsupported |
| E06 | Nieobsługiwane | Szkło | 1 | STANDARD, EXTENDED | unsupported |
| E07 | Nieobsługiwane | Okucia i wiercenia | 1 | STANDARD, EXTENDED | unsupported |
| E08 | Nieobsługiwane | Tekstury | 1 | STANDARD, EXTENDED | unsupported |
| E09 | Nieobsługiwane | CNC | 1 | STANDARD, EXTENDED | unsupported |
| E10 | Nieobsługiwane | Poza szafką | 1 | STANDARD, EXTENDED | unsupported |
| F01 | Błędy konstrukcyjne | Brak wnętrza | 1 | SMOKE, STANDARD, EXTENDED | rejected |
| F02 | Błędy konstrukcyjne | Półki nie mieszczą się | 1 | STANDARD, EXTENDED | rejected |
| F03 | Błędy konstrukcyjne | Ujemna szerokość | 1 | STANDARD, EXTENDED | rejected |
| F04 | Błędy konstrukcyjne | Zerowa wysokość | 1 | STANDARD, EXTENDED | rejected |
| F05 | Błędy konstrukcyjne | Brak głębokości | 1 | STANDARD, EXTENDED | rejected |
| F06 | Błędy konstrukcyjne | Za duże szczeliny | 1 | STANDARD, EXTENDED | rejected |
| F07 | Błędy konstrukcyjne | Poza limitem | 1 | STANDARD, EXTENDED | rejected |
| F08 | Błędy konstrukcyjne | Brak materiału | 1 | STANDARD, EXTENDED | rejected |
| F09 | Błędy konstrukcyjne | Duplikaty ID | 1 | STANDARD, EXTENDED | rejected |
| F10 | Błędy konstrukcyjne | Pole spoza schematu | 1 | STANDARD, EXTENDED | rejected |
| G01 | Język naturalny | Literówki | 1 | STANDARD, EXTENDED | project |
| G02 | Język naturalny | Centymetry | 1 | STANDARD, EXTENDED | project |
| G03 | Język naturalny | Metry | 1 | STANDARD, EXTENDED | project |
| G04 | Język naturalny | Brak gabarytów | 1 | SMOKE, STANDARD, EXTENDED | needs_clarification |
| G05 | Język naturalny | Sprzeczne szerokości | 1 | STANDARD, EXTENDED | needs_clarification |
| H01 | Obrazy i rysunki | Szkic odręczny | 1 | EXTENDED | project |
| H02 | Obrazy i rysunki | Rysunek techniczny | 1 | EXTENDED | project |
| H03 | Obrazy i rysunki | Zdjęcie z gabarytami | 1 | EXTENDED | project |
| H04 | Obrazy i rysunki | Obraz bez skali | 1 | EXTENDED | needs_clarification |
| H05 | Obrazy i rysunki | Wizualizacja zabudowy | 1 | EXTENDED | project |
| H06 | Obrazy i rysunki | Obraz szuflad | 1 | EXTENDED | unsupported |
| H07 | Obrazy i rysunki | Niejednoznaczny obraz | 1 | EXTENDED | needs_clarification |
| I01 | Wieloetapowe | Szafka i pięć zmian | 6 | EXTENDED | project → project → project → project → project → project |
| I02 | Wieloetapowe | Od szafki do zabudowy | 3 | EXTENDED | project → project → project |
| I03 | Wieloetapowe | Zachowaj pozostałe obiekty | 3 | EXTENDED | project → project → project |

H03 wymaga fotografii użytkownika o potwierdzonych parametrach. Dołączony render nie zastępuje zdjęcia; bez fotografii próba jest SKIPPED. Każdy niezależny scenariusz i każde powtórzenie używają nowej rozmowy; kroki I01–I03 pozostają w tej samej rozmowie.
