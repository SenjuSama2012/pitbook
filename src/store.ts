(function (root: typeof globalThis) {
  type StorageLike = { getItem: (key: string) => string | null };

  function readJSON(storage: StorageLike, key: string, fallback: unknown): unknown {
    try {
      const raw = storage.getItem(key);
      if (raw == null || raw === "") return fallback;
      const parsed: unknown = JSON.parse(raw);
      return parsed;
    } catch (err) {
      return fallback;
    }
  }

  function idList(storage: StorageLike, key: string): string[] {
    const value = readJSON(storage, key, []);
    if (!Array.isArray(value)) return [];
    return value.filter((id): id is string => typeof id === "string");
  }

  function rows(storage: StorageLike, key: string): unknown[] {
    const value = readJSON(storage, key, []);
    return Array.isArray(value) ? value : [];
  }

  root.PitStore = { readJSON, idList, rows };
})(globalThis);
