# Hardware Authoring System — zlecenie produktowe
Data: 2026-12-07. Baza: PRODUCT UI 1.0, PR #16, ce87edc. Status: **specyfikacja do implementacji**, nie istniejący kontrakt ani potwierdzenie produkcyjne.

## Decyzja użytkownika
Przed rozszerzaniem szuflad dopracować uniwersalny sposób definiowania okuć. Obecne zawiasy są zbyt uproszczone wizualnie, mocowania (zwłaszcza wkręty) nie są dostatecznie widoczne, ruch ma oddawać najważniejsze mechanizmy, a nie sam obrót frontu. Okucia mają być schematyczne, ale rozpoznawalne i zgodne z dokumentacją na tyle, na ile dokumentacja pozwala. Nie modelujemy ozdobnych detali, które nic nie wnoszą do montażu, ruchu i wyglądu.

**Cel ekonomiczny:** Codex tworzy silnik i szablony raz. Potem zwykły ChatGPT otrzymuje strony PDF, instrukcję i przykłady, zwraca przenośny JSON; użytkownik importuje go do działającej aplikacji bez zmian TS, builda, terminala, API AI i angażowania Codexa dla każdego SKU. Nie zakładać, że zewnętrzny ChatGPT ma repozytorium lub aktualną pamięć. Brak danych nie jest zgodą na zgadywanie.

## Dokumenty obowiązkowe dla agenta
1. [ARCHITECTURE.md](ARCHITECTURE.md) — wspólny silnik, import, kontrakt, źródła, zgodność.
2. [GEOMETRY_MOTION_MOUNTING.md](GEOMETRY_MOTION_MOUNTING.md) — diagramy brył, ruchu, mocowań, wierceń i osadzenia.
3. [AI_AUTHORING.md](AI_AUTHORING.md) — kompaktowy format wejścia, szablony, przykładowy pakiet i zasady generowania z PDF.
4. [IMPLEMENTATION_ACCEPTANCE.md](IMPLEMENTATION_ACCEPTANCE.md) — etapy i bramki odbioru.

## Granice zadania
Zachować PRODUCT UI 1.0 i jeden Cabinet; nie tworzyć równoległego silnika, nie integrować Cabineteer, nie dodawać masowo SKU, nie zmieniać głównego interfejsu. Rozszerzyć istniejący Hardware Lab i wspólną ścieżkę używaną przez Studio. Najpierw zawias + prowadnik + mocowania, prowadnica kulkowa i uchwyt; inne rodziny są mapą rozwoju, a nie automatycznym zleceniem implementacji wszystkich.

Dokumenty są wymaganiami i propozycjami architektury. Nazwy DTO, format wersji i konkretna składnia są robocze; agent ma je uzgodnić z kodem, udokumentować finalny kontrakt i wygenerować rzeczywiste schematy oraz przykłady z implementacji. Nie prezentować przykładów koncepcyjnych jako działającego importu.

## Implementacja P0

Bieżący stan, instrukcja użycia, jawny format projektu i ograniczenia są w
[IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md). Generowany pakiet dla zwykłego
ChatGPT: [HARDWARE_AI_CONTRACT.md](HARDWARE_AI_CONTRACT.md). Nie mylić tego kontraktu
z wcześniejszymi koncepcyjnymi przykładami w specyfikacji.
