import { createAiDocumentation } from "../ai/contract";
import type { BenchmarkCase } from "./schema";
export const benchmarkPromptRules = {
  heading: "\n# Polecenie testowe ",
  modification:
    "\nProjekt do modyfikacji (zachowaj ID i niezmieniane dane):\n```json\n",
  creation:
    "\nDla poprawnego projektu użyj ID projektu demo, ID obiektu cabinet-1, palety i parametrów domyślnych z przykładu. ID dodatkowych obiektów i ich ustawienie są w poleceniu. Nie zmieniaj nieobjętych poleceniem wartości ani palety.\n",
  output:
    '\nDla obsługiwanego przypadku zwróć cały projekt JSON. Dla niepoprawnego wymagania zwróć {"status":"rejected","reason":"przyczyna"}. Dla nieobsługiwanej funkcji zwróć {"status":"unsupported","features":["id-z-kontraktu"],"reason":"przyczyna"}. Nie zmieniaj wymagań, aby uniknąć odrzucenia. Bez dodatkowego tekstu.\n',
};
export function createBenchmarkPrompt(test: BenchmarkCase) {
  return (
    createAiDocumentation() +
    benchmarkPromptRules.heading +
    test.id +
    "\n" +
    test.prompt +
    "\n" +
    (test.initialProject
      ? benchmarkPromptRules.modification +
        JSON.stringify(test.initialProject, null, 2) +
        "\n```\n"
      : benchmarkPromptRules.creation) +
    benchmarkPromptRules.output
  );
}
