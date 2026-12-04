import { createAiDocumentation } from "../ai/contract";
/** Backwards-compatible entry point: copying and downloading use the same generated document. */
export function createGptInstructions(): string {
  return createAiDocumentation();
}
