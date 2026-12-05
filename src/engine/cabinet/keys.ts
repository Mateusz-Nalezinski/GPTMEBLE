import {
  keyStateSchema,
  type CabinetKeyState,
  type DeepReadonly,
} from "./model";

/** State belongs to the caller/document. The generator never invents or resets it. */
export function reconcileCabinetKeys(
  shelves: number,
  doors: number,
  previous?: DeepReadonly<CabinetKeyState>,
): CabinetKeyState {
  if (
    !Number.isInteger(shelves) ||
    shelves < 0 ||
    shelves > 100 ||
    !Number.isInteger(doors) ||
    doors < 0 ||
    doors > 2
  )
    throw new Error("Niepoprawna liczba półek lub frontów.");
  const state: CabinetKeyState =
    previous === undefined
      ? {
          version: 1,
          nextShelf: 0,
          nextDoor: 0,
          shelves: [],
          doors: [],
        }
      : keyStateSchema.parse(previous);
  for (const [field, next, prefix] of [
    ["shelves", "nextShelf", "s-"],
    ["doors", "nextDoor", "d-"],
  ] as const) {
    if (
      new Set(state[field]).size !== state[field].length ||
      state[field].some(
        (key) =>
          key !== prefix + Number(key.slice(2)) ||
          Number(key.slice(2)) >= state[next],
      )
    )
      throw new Error(
        "Powtórzone klucze lub licznik kluczy nie zachowuje historii.",
      );
    const count = field === "shelves" ? shelves : doors;
    state[field] = state[field].slice(0, count);
    while (state[field].length < count) {
      if (state[next] >= 1000000)
        throw new Error("Wyczerpano licznik stabilnych kluczy.");
      state[field].push(prefix + state[next]++);
    }
  }
  return state;
}
