# GPTMEBLE — raport benchmarku AI

Zestaw: cabinet-ai 1.1.0; przypadki: 65; zapisane odpowiedzi: 65.
Kontrakt: fnv1a64:1fa7a34c08c8b5c7; zestaw: fnv1a64:ef3f5a2f73e11609.
Utworzono: 2026-12-05T00:00:00.000Z; ponowne przeliczenie: nie.

Źródło external oznacza ręcznie zadeklarowaną odpowiedź modelu. Reference/synthetic to kontrola narzędzi, nigdy dowód skuteczności zewnętrznego AI. Każda próba jest liczona, bez wybierania najlepszej odpowiedzi. Wynik procentowy obejmuje odpowiedzi poprawne, poprawne odrzucenia i poprawnie wykryte ograniczenia; błędy infrastruktury i nieaktualne odpowiedzi są liczone osobno.

| Model / wersja | Seria | Źródło | Pokrycie | Próby | Poprawne | Błędy AI | Silnik | Schemat | Nieaktualne | Skuteczność | Ranking |
|---|---|---|---|---|---|---|---|---|---|---|---|
| local / Reference fixtures — NOT an AI model / 1 | reference-v1 | reference | 65/65 | 65 | 65 (w tym ograniczenia 10) | 0 | 0 | 0 | 0 | 100% | nie |

**Brak wyników zewnętrznych modeli kwalifikujących się do rankingu.**

Grupa fnv1a64:239d643c40ebc2a3: kontrakt odpowiedzi fnv1a64:1fa7a34c08c8b5c7, zestaw odpowiedzi fnv1a64:ef3f5a2f73e11609.

## Wyniki przypadków

| ID odpowiedzi | Przypadek | Wynik | Diagnostyka |
|---|---|---|---|
| reference-simple-reference | simple-reference | pass | OK |
| reference-simple-base | simple-base | pass | OK |
| reference-simple-wall | simple-wall | pass | OK |
| reference-simple-column | simple-column | pass | OK |
| reference-simple-bookcase | simple-bookcase | pass | OK |
| reference-simple-single-front | simple-single-front | pass | OK |
| reference-simple-no-fronts | simple-no-fronts | pass | OK |
| reference-simple-no-back | simple-no-back | pass | OK |
| reference-simple-empty | simple-empty | pass | OK |
| reference-complex-many-shelves | complex-many-shelves | pass | OK |
| reference-complex-thick-panels | complex-thick-panels | pass | OK |
| reference-complex-materials | complex-materials | pass | OK |
| reference-complex-two-objects | complex-two-objects | pass | OK |
| reference-complex-transform | complex-transform | pass | OK |
| reference-complex-fractional | complex-fractional | pass | OK |
| reference-boundary-minimum | boundary-minimum | pass | OK |
| reference-boundary-maximum | boundary-maximum | pass | OK |
| reference-boundary-zero-gap | boundary-zero-gap | pass | OK |
| reference-boundary-maximum-gap | boundary-maximum-gap | pass | OK |
| reference-boundary-maximum-shelves | boundary-maximum-shelves | pass | OK |
| reference-boundary-thick-back | boundary-thick-back | pass | OK |
| reference-boundary-one-front | boundary-one-front | pass | OK |
| reference-invalid-negative-width | invalid-negative-width | pass | OK |
| reference-invalid-zero-height | invalid-zero-height | pass | OK |
| reference-invalid-no-inner-width | invalid-no-inner-width | pass | OK |
| reference-invalid-no-body-depth | invalid-no-body-depth | pass | OK |
| reference-invalid-no-shelf-clearance | invalid-no-shelf-clearance | pass | OK |
| reference-invalid-no-front-width | invalid-no-front-width | pass | OK |
| reference-invalid-three-doors | invalid-three-doors | pass | OK |
| reference-invalid-material-reference | invalid-material-reference | pass | OK |
| reference-invalid-duplicate-id | invalid-duplicate-id | pass | OK |
| reference-invalid-version | invalid-version | pass | OK |
| reference-modify-width | modify-width | pass | OK |
| reference-modify-shelves | modify-shelves | pass | OK |
| reference-modify-door | modify-door | pass | OK |
| reference-modify-back | modify-back | pass | OK |
| reference-modify-open-body | modify-open-body | pass | OK |
| reference-modify-color | modify-color | pass | OK |
| reference-modify-transform | modify-transform | pass | OK |
| reference-modify-add-object | modify-add-object | pass | OK |
| reference-unsupported-drawers | unsupported-drawers | unsupported | OK |
| reference-unsupported-plinth-legs | unsupported-plinth-legs | unsupported | OK |
| reference-unsupported-sections | unsupported-sections | unsupported | OK |
| reference-unsupported-glass | unsupported-glass | unsupported | OK |
| reference-unsupported-production | unsupported-production | unsupported | OK |
| reference-unsupported-chair | unsupported-chair | unsupported | OK |
| reference-unsupported-texture | unsupported-texture | unsupported | OK |
| reference-unsupported-filler | unsupported-filler | unsupported | OK |
| reference-invalid-part-limit | invalid-part-limit | pass | OK |
| reference-invalid-object-limit | invalid-object-limit | pass | OK |
| reference-user-kitchen | user-kitchen | pass | OK |
| reference-user-wall | user-wall | pass | OK |
| reference-user-books | user-books | pass | OK |
| reference-user-dresser | user-dresser | pass | OK |
| reference-user-narrow | user-narrow | pass | OK |
| reference-user-no-back | user-no-back | pass | OK |
| reference-user-thicker | user-thicker | pass | OK |
| reference-user-no-shelves | user-no-shelves | pass | OK |
| reference-user-open-square | user-open-square | pass | OK |
| reference-user-white | user-white | pass | OK |
| reference-user-edit-wider | user-edit-wider | pass | OK |
| reference-user-edit-empty | user-edit-empty | pass | OK |
| reference-user-drawers | user-drawers | unsupported | OK |
| reference-user-divider | user-divider | unsupported | OK |
| reference-user-too-narrow | user-too-narrow | pass | OK |
