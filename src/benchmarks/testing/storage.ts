import { mergeRuns, parseArchive, type RunRecord } from "./protocol";
function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open("gptmeble.testing-lab", 1);
    r.onupgradeneeded = () =>
      r.result.createObjectStore("history", { keyPath: "id" });
    r.onsuccess = () => resolve(r.result);
    r.onerror = () =>
      reject(new Error("Nie można otworzyć historii IndexedDB."));
  });
}
export async function readHistory(): Promise<RunRecord[]> {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const r = db.transaction("history").objectStore("history").getAll();
      r.onsuccess = () => {
        try {
          resolve(
            mergeRuns(
              parseArchive(
                JSON.stringify({ formatVersion: 2, records: r.result }),
              ).records,
            ),
          );
        } catch (e) {
          reject(e);
        }
      };
      r.onerror = () => reject(new Error("Nie można odczytać historii."));
    });
  } finally {
    db.close();
  }
}
export async function writeHistory(records: RunRecord[]) {
  parseArchive(JSON.stringify({ formatVersion: 2, records }));
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("history", "readwrite"),
        store = tx.objectStore("history"),
        read = store.getAll();
      read.onsuccess = () => {
        try {
          const old = parseArchive(
            JSON.stringify({ formatVersion: 2, records: read.result }),
          ).records;
          mergeRuns(old, records); // Check conflicts and total limits atomically, including other tabs.
          const ids = new Set(old.map((r) => r.id));
          for (const r of records) if (!ids.has(r.id)) store.add(r);
        } catch {
          tx.abort();
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(
          new Error(
            "Nie udało się trwale zapisać prób. Pobierz archiwum JSON.",
          ),
        );
      tx.onabort = () => reject(new Error("Zapis historii wycofany."));
    });
  } finally {
    db.close();
  }
}
