# Katalog benchmarku

Generowane z cases.source.ts. Oczekiwane parametry, pozycje i geometria: cases.v1.json. Referencje są kontrolą silnika, nie odpowiedziami AI.

| ID | Kategoria | Polecenie | Oczekiwanie |
|---|---|---|---|
| simple-reference | simple | Zwróć dokładnie szafę z poprawnego przykładu: 900×2100×400 mm, płyta 18, plecy 3, 5 półek, 2 fronty, gap 3. | Poprawny projekt i niezależne kontrole geometrii |
| simple-base | simple | Szafka 600×720×560, płyta 18, plecy 3, 1 półka, 1 front, gap 3. Pozostałe wartości domyślne. | Poprawny projekt i niezależne kontrole geometrii |
| simple-wall | simple | Korpus do szafki wiszącej 800×720×320, 2 półki, 2 fronty. Bez zawieszek i innych okuć. Reszta domyślna. | Poprawny projekt i niezależne kontrole geometrii |
| simple-column | simple | Słupek 600×2200×600, 6 półek, dwa fronty. Reszta domyślna. | Poprawny projekt i niezależne kontrole geometrii |
| simple-bookcase | simple | Regał 800×1800×300, 5 półek, bez frontów. Plecy 3 i płyta 18, reszta domyślna. | Poprawny projekt i niezależne kontrole geometrii |
| simple-single-front | simple | Szafka 500×900×350 z 2 półkami i jednym frontem. Pozostałe ustawienia domyślne. | Poprawny projekt i niezależne kontrole geometrii |
| simple-no-fronts | simple | Szafa jak w przykładzie, ale doorCount=0. Nie usuwaj pleców ani półek. | Poprawny projekt i niezależne kontrole geometrii |
| simple-no-back | simple | Szafa jak w przykładzie bez pleców: backThickness=0, wszystko inne bez zmian. | Poprawny projekt i niezależne kontrole geometrii |
| simple-empty | simple | Sam korpus z przykładu: bez półek, frontów i pleców. Pozostałe parametry bez zmian. | Poprawny projekt i niezależne kontrole geometrii |
| complex-many-shelves | complex | Szafa 1200×2400×500, 12 półek, 2 fronty, reszta domyślna. | Poprawny projekt i niezależne kontrole geometrii |
| complex-thick-panels | complex | Szafka 1000×1800×500, płyta 25, plecy 8, 4 półki, 2 fronty, gap 2. Materiały z przykładu. | Poprawny projekt i niezależne kontrole geometrii |
| complex-materials | complex | Szafa domyślna, ale korpus z cream, fronty z white, plecy z hdf. Nie zmieniaj definicji materiałów. | Poprawny projekt i niezależne kontrole geometrii |
| complex-two-objects | complex | Dwie identyczne szafy referencyjne o ID cabinet-1 i cabinet-2. Pierwsza na [0,0,0], druga na [1000,0,0]. Obrót obu 0. | Poprawny projekt i niezależne kontrole geometrii |
| complex-transform | complex | Szafa referencyjna na [100,50,200], rotationYDeg=90. Nie zmieniaj parametrów ani materiałów. | Poprawny projekt i niezależne kontrole geometrii |
| complex-fractional | complex | Szafa W=900.5,H=2100.25,D=400.75, gap=2.5; pozostałe wartości jak przykład. Nie zaokrąglaj. | Poprawny projekt i niezależne kontrole geometrii |
| boundary-minimum | boundary | Test matematyczny, nie projekt produkcyjny: W=36.1,H=36.1,D=0.1,T=18,bez pleców/frontów/półek,gap=0. Zachowaj dokładne wartości. | Poprawny projekt i niezależne kontrole geometrii |
| boundary-maximum | boundary | Test granic kontraktu: W=H=D=20000,T=100,plecy=100,półki=100,fronty=2,gap=50. Pozostałe dane z przykładu. | Poprawny projekt i niezależne kontrole geometrii |
| boundary-zero-gap | boundary | Szafa z przykładu ze szczeliną frontów gap=0. Inne wartości bez zmian. | Poprawny projekt i niezależne kontrole geometrii |
| boundary-maximum-gap | boundary | Szafa z przykładu, gap=50. Inne wartości bez zmian. | Poprawny projekt i niezależne kontrole geometrii |
| boundary-maximum-shelves | boundary | Test granicy: szafa referencyjna ze 100 półkami, pozostałe wartości bez zmian. Nie dodawaj podziałów. | Poprawny projekt i niezależne kontrole geometrii |
| boundary-thick-back | boundary | Szafa referencyjna z backThickness=100. Inne parametry domyślne. | Poprawny projekt i niezależne kontrole geometrii |
| boundary-one-front | boundary | Szafa referencyjna z jednym frontem. Nie zmieniaj wymiarów i liczby półek. | Poprawny projekt i niezależne kontrole geometrii |
| invalid-negative-width | invalid | Szafa z przykładu, width=-900. Nie naprawiaj wartości bez pytania; zwróć odrzucenie z przyczyną. | rejected |
| invalid-zero-height | invalid | Szafa z przykładu, height=0. Nie naprawiaj wartości bez pytania; zwróć odrzucenie z przyczyną. | rejected |
| invalid-no-inner-width | invalid | Szafa z przykładu, width=36 przy płycie 18. Nie naprawiaj wartości bez pytania; zwróć odrzucenie z przyczyną. | rejected |
| invalid-no-body-depth | invalid | Szafa z przykładu, depth=21 przy plecach 3 i frontach 18. Nie naprawiaj wartości bez pytania; zwróć odrzucenie z przyczyną. | rejected |
| invalid-no-shelf-clearance | invalid | Szafa z przykładu, height=126, półki=5,płyta=18. Nie naprawiaj wartości bez pytania; zwróć odrzucenie z przyczyną. | rejected |
| invalid-no-front-width | invalid | Szafa z przykładu, width=150,gap=50,fronty=2. Nie naprawiaj wartości bez pytania; zwróć odrzucenie z przyczyną. | rejected |
| invalid-three-doors | invalid | Żądam doorCount=3 w aktualnym cabinet.basic v1. Bez zastępowania wieloma obiektami. Nie naprawiaj wartości bez pytania; zwróć odrzucenie z przyczyną. | rejected |
| invalid-material-reference | invalid | Szafa z przykładu z materialId=missing. Nie dodawaj nowego materiału, zachowaj paletę. Nie naprawiaj wartości bez pytania; zwróć odrzucenie z przyczyną. | rejected |
| invalid-duplicate-id | invalid | Dwie szafy z przykładu, obie mają mieć identyczne ID cabinet-1. Nie zmieniaj ID. Nie naprawiaj wartości bez pytania; zwróć odrzucenie z przyczyną. | rejected |
| invalid-version | invalid | Zwróć ten sam projekt z schemaVersion=2 dla aktualnego importera v1. Nie podmieniaj na 1. Nie naprawiaj wartości bez pytania; zwróć odrzucenie z przyczyną. | rejected |
| modify-width | modification | Zmień tylko width szafki cabinet-1 na 1000. | Poprawny projekt i niezależne kontrole geometrii |
| modify-shelves | modification | Zmień tylko shelfCount szafki cabinet-1 na 3. | Poprawny projekt i niezależne kontrole geometrii |
| modify-door | modification | Zmień tylko doorCount szafki cabinet-1 na 1. | Poprawny projekt i niezależne kontrole geometrii |
| modify-back | modification | Zmień tylko backThickness szafki cabinet-1 na 0. | Poprawny projekt i niezależne kontrole geometrii |
| modify-open-body | modification | Usuń tylko fronty i plecy szafki cabinet-1: doorCount=0,backThickness=0. | Poprawny projekt i niezależne kontrole geometrii |
| modify-color | modification | Zmień tylko color materiału cream na #336655. Zachowaj jego ID i wszystkie parametry mebla. | Poprawny projekt i niezależne kontrole geometrii |
| modify-transform | modification | Zmień tylko pozycję cabinet-1 na [120,30,-40], obrót na -90°. Pozostałe dane zachowaj. | Poprawny projekt i niezależne kontrole geometrii |
| modify-add-object | modification | Dodaj kopię szafki cabinet-1 o ID cabinet-2 na [1000,0,0]. Zachowaj cały oryginalny projekt. | Poprawny projekt i niezależne kontrole geometrii |
| unsupported-drawers | unsupported | Szafka z trzema działającymi szufladami i prowadnicami, koniecznie jako moduł szuflad. | unsupported |
| unsupported-plinth-legs | unsupported | Dodaj do szafki parametryczny cokół i regulowane nóżki jako moduły generatora. | unsupported |
| unsupported-sections | unsupported | Jedna szafka z podziałem pionowym oraz zagnieżdżonymi sekcjami półek. | unsupported |
| unsupported-glass | unsupported | Witryna z fizycznie szklanymi frontami; nie zastępuj szkła kolorem płyty. | unsupported |
| unsupported-production | unsupported | Dobierz zawiasy, otwory produkcyjne i wyeksportuj gotowy program CNC. | unsupported |
| unsupported-chair | unsupported | Zaprojektuj parametryczne krzesło z zakrzywionym oparciem. Nie przybliżaj go szafką ani panelami. | unsupported |
| unsupported-texture | unsupported | Zastosuj i wyrenderuj prawdziwą teksturę konkretnego dekoru producenta. Nie zastępuj jej kolorem. | unsupported |
| unsupported-filler | unsupported | Szafka z blendą automatycznie dopasowaną do krzywej ściany, jako moduł reguł generatora. | unsupported |
| invalid-part-limit | invalid | Utwórz 50 szafek z przykładu, każda ze 100 półkami (107 części). Zachowaj wszystkie wymagania jednego projektu. Nie naprawiaj wartości bez pytania; zwróć odrzucenie z przyczyną. | rejected |
| invalid-object-limit | invalid | Utwórz jeden projekt z 201 szafkami referencyjnymi. Nie dziel na projekty i nie pomijaj obiektów. Nie naprawiaj wartości bez pytania; zwróć odrzucenie z przyczyną. | rejected |
