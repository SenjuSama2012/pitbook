(function (root) {
  function readJSON(storage, key, fallback) {
    try {
      const raw = storage.getItem(key);
      if (raw == null || raw === "") return fallback;
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function idList(storage, key) {
    const value = readJSON(storage, key, []);
    if (!Array.isArray(value)) return [];
    return value.filter((id) => typeof id === "string");
  }

  function rows(storage, key) {
    const value = readJSON(storage, key, []);
    return Array.isArray(value) ? value : [];
  }

  root.PitStore = { readJSON, idList, rows };
})(globalThis);
