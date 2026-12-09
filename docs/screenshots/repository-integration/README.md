# Dowody integracji R3

Rzeczywista aplikacja z buildu `a94eaf0`, Chromium/SwiftShader, 1440×1000,
oddzielny serwer preview 127.0.0.1:4183, bez reuse wcześniejszego serwera4173.
Sześć istniejących scenariuszy Playwright:6/6 PASS,1,4min.
Obrazy obejrzane przez agenta; nie jest to badanie użyteczności z człowiekiem.

- [studio.png](studio.png): korpus800×1800×550, wymiary2D i rzeczywisty model3D.
- [interior.png](interior.png): korpus1000mm z przegrodą i półką, wspólne2D/3D.
  Wąski podgląd może przyciąć model po zmianie gabarytu; zachowano istniejący
  przycisk dopasowania kamery. Nie przebudowywano renderera w ramach konsolidacji.
- [runtime-en.png](runtime-en.png): syntetyczny uchwyt zaimportowany runtime,
  angielski UI, rysunek/BOM/unknown oraz jawnie odrzucony późniejszy błędny JSON.
  Poprzedni model pozostaje po atomowym odrzuceniu. Raw dane/diagnostyki nie są tłumaczone.

Testy sprawdziły też resize2D→realThree→jedno undo, wpust z pobraniem i odczytem
projektu, PL/EN bez zmiany geometrii/historii oraz konflikty wersji okuć.
Nie są to odpowiedzi prawdziwego ChatGPT ani dowód kwalifikacji produkcyjnej.

Odtworzenie na wolnym porcie4173: po `npm ci` i `npm run build` uruchom:

```sh
npm run e2e -- tests/browser/studio.spec.ts tests/browser/interior.spec.ts tests/browser/custom-fronts.spec.ts tests/browser/authoring.spec.ts tests/browser/product-ui.spec.ts --grep "starts with a real carcass|right-edge resize previews|adds nested shelves|clickable dimensions, custom reset|runtime new SKU import|PL/EN changes live"
```

Lokalna konfiguracja portu4183 rozszerzała istniejącą playwright.config.ts,
zmieniając wyłącznie baseURL, port webServer i reuseExistingServer:false.
Pełna regresja90scenariuszy i artefakty: link w [raporcie integracji](../../REPOSITORY_INTEGRATION_REPORT.md).
