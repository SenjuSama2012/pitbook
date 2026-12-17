import { describe, expect, test } from "bun:test";
import { catalog, characters } from "../src/assets";
import {
  UI_SCALE_DEFAULT,
  UI_SCALE_MAX,
  UI_SCALE_MIN,
  clampUiScale,
  loadPersistedState,
  savePersistedState,
} from "../src/storage";
import type { StorageLike } from "../src/storage";

function makeMemoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe("UI Scale & Tray storage hardening", () => {
  test("clampUiScale rounds to 5% steps, clamps to [85, 150], and rejects non-finite numbers", () => {
    expect(clampUiScale(100)).toBe(100);
    expect(clampUiScale(142)).toBe(140);
    expect(clampUiScale(143)).toBe(145);
    expect(clampUiScale(50)).toBe(UI_SCALE_MIN);
    expect(clampUiScale(250)).toBe(UI_SCALE_MAX);
    expect(clampUiScale(Number.NaN)).toBe(UI_SCALE_DEFAULT);
    expect(clampUiScale(Number.POSITIVE_INFINITY)).toBe(UI_SCALE_DEFAULT);
    expect(clampUiScale(Number.NEGATIVE_INFINITY)).toBe(UI_SCALE_DEFAULT);
  });

  test("loadPersistedState migrates legacy pitbook-text when pitbook-ui-scale is absent or corrupt", () => {
    expect(loadPersistedState(makeMemoryStorage({ "pitbook-text": "compact" }), catalog, characters).uiScale).toBe(90);
    expect(loadPersistedState(makeMemoryStorage({ "pitbook-text": "game" }), catalog, characters).uiScale).toBe(100);
    expect(loadPersistedState(makeMemoryStorage({ "pitbook-text": "large" }), catalog, characters).uiScale).toBe(120);
    expect(loadPersistedState(makeMemoryStorage({ "pitbook-text": "__proto__" }), catalog, characters).uiScale).toBe(100);

    for (const bad of ["", "   ", "NaN", "Infinity", "abc", "__proto__"]) {
      const state = loadPersistedState(
        makeMemoryStorage({ "pitbook-ui-scale": bad, "pitbook-text": "large" }),
        catalog,
        characters,
      );
      expect(state.uiScale).toBe(120);
    }
  });

  test("loadPersistedState reads pitbook-ui-scale and strict pitbook-tray-expanded", () => {
    const valid = loadPersistedState(
      makeMemoryStorage({ "pitbook-ui-scale": "135", "pitbook-tray-expanded": "1" }),
      catalog,
      characters,
    );
    expect(valid.uiScale).toBe(135);
    expect(valid.trayExpanded).toBe(true);

    for (const falsy of ["0", "false", "true", ""]) {
      const state = loadPersistedState(
        makeMemoryStorage({ "pitbook-tray-expanded": falsy }),
        catalog,
        characters,
      );
      expect(state.trayExpanded).toBe(false);
    }
  });

  test("savePersistedState persists pitbook-ui-scale and pitbook-tray-expanded without writing legacy pitbook-text", () => {
    const store = makeMemoryStorage();
    const initial = loadPersistedState(store, catalog, characters);
    savePersistedState(store, { ...initial, uiScale: 145, trayExpanded: true });
    expect(store.data.get("pitbook-ui-scale")).toBe("145");
    expect(store.data.get("pitbook-tray-expanded")).toBe("1");
    expect(store.data.has("pitbook-text")).toBe(false);
  });
});
