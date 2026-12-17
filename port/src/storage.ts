import type { Catalog, Character } from "./assets";
import { fusionFrom, itemById, rankOf } from "./engine";
import type { Fusion, Loadout, Rank, ShelfSort, ShowFilter } from "./engine";

export type BookView = "home" | "lookup" | "run" | "cast" | "settings";
export type MakeView = "split" | "one";
export type MakeKind = "ball" | "passive";

export const UI_SCALE_MIN = 85;
export const UI_SCALE_MAX = 150;
export const UI_SCALE_STEP = 5;
export const UI_SCALE_DEFAULT = 100;

export function clampUiScale(value: number): number {
  if (!Number.isFinite(value)) return UI_SCALE_DEFAULT;
  const stepped = Math.round(value / UI_SCALE_STEP) * UI_SCALE_STEP;
  return Math.min(UI_SCALE_MAX, Math.max(UI_SCALE_MIN, stepped));
}

export type StorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

export type PersistedBookState = {
  held: string[];
  fusions: Fusion[];
  parked: string[];
  view: BookView;
  makeView: MakeView;
  makeKind: MakeKind;
  shelfSort: ShelfSort;
  filter: ShowFilter;
  hideRisen: boolean;
  rank: Rank;
  pitSort: ShelfSort;
  loadout: Loadout;
  uiScale: number;
  trayExpanded: boolean;
  primaryId: string | null;
  secondId: string | null;
};

const POISON_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function safeGet(storage: StorageLike, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(storage: StorageLike, key: string, value: string): void {
  try {
    storage.setItem(key, value);
  } catch {
    /* Ignore QuotaExceededError / SecurityError gracefully. */
  }
}

export function parseSafeJSON(storage: StorageLike, key: string): unknown {
  const raw = safeGet(storage, key);
  if (raw === null || raw === "") return undefined;
  try {
    return JSON.parse(raw, (prop, val) => (POISON_KEYS.has(prop) ? undefined : val));
  } catch {
    safeSet(storage, `${key}.corrupt`, raw);
    return undefined;
  }
}

function readIdList(storage: StorageLike, key: string, catalog: Catalog): string[] {
  const parsed = parseSafeJSON(storage, key);
  if (!Array.isArray(parsed)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const entry of parsed) {
    if (typeof entry !== "string" || seen.has(entry) || !itemById(catalog, entry)) continue;
    seen.add(entry);
    out.push(entry);
  }
  return out;
}

function readFusions(storage: StorageLike, key: string, catalog: Catalog): Fusion[] {
  const parsed = parseSafeJSON(storage, key);
  if (!Array.isArray(parsed)) return [];
  const seen = new Set<string>();
  const out: Fusion[] = [];
  for (const row of parsed) {
    const fuse = fusionFrom(catalog, row);
    if (!fuse || seen.has(fuse.id)) continue;
    seen.add(fuse.id);
    out.push(fuse);
  }
  return out;
}

function shelfOf(value: string | null): ShelfSort {
  return value === "az" ? "az" : "game";
}

function filterOf(value: string | null): ShowFilter {
  if (value === "all" || value === "passives") return value;
  return "balls";
}

function loadoutOf(value: string | null): Loadout {
  if (value === "ballbearer" || value === "hoary") return value;
  return "standard";
}

function legacyScaleOf(value: string | null): number {
  switch (value) {
    case "compact":
      return 90;
    case "large":
      return 120;
    case "game":
    default:
      return UI_SCALE_DEFAULT;
  }
}

function uiScaleOf(storage: StorageLike): number {
  const raw = safeGet(storage, "pitbook-ui-scale");
  if (raw !== null) {
    const trimmed = raw.trim();
    if (trimmed !== "") {
      const parsed = Number(trimmed);
      if (Number.isFinite(parsed)) return clampUiScale(parsed);
    }
  }
  return legacyScaleOf(safeGet(storage, "pitbook-text"));
}

function viewOf(value: string | null): BookView {
  if (value === "lookup" || value === "run" || value === "cast" || value === "settings") return value;
  return "home";
}

function makeViewOf(value: string | null): MakeView {
  return value === "one" ? "one" : "split";
}

function makeKindOf(value: string | null): MakeKind {
  return value === "passive" ? "passive" : "ball";
}

function characterId(value: string | null, characters: readonly Character[]): string | null {
  if (value && characters.some((character) => character.id === value)) return value;
  return null;
}

export function readLowFx(storage: StorageLike): boolean | null {
  const raw = safeGet(storage, "pitbook-low-fx");
  if (raw === "1") return true;
  if (raw === "0") return false;
  return null;
}

export function writeLowFx(storage: StorageLike, enabled: boolean): void {
  safeSet(storage, "pitbook-low-fx", enabled ? "1" : "0");
}

export function loadPersistedState(
  storage: StorageLike,
  catalog: Catalog,
  characters: readonly Character[],
): PersistedBookState {
  const savedHeld = readIdList(storage, "pitbook-held", catalog);
  const savedFusions = readFusions(storage, "pitbook-fusions", catalog);
  const withoutFused = savedHeld.filter((id) => !savedFusions.some((fuse) => fuse.a === id || fuse.b === id));
  const savedParked = readIdList(storage, "pitbook-parked", catalog).filter((id) => !withoutFused.includes(id));
  const rawPrimary = safeGet(storage, "pitbook-cast");
  const defaultPrimary = rawPrimary === null && characters.some((c) => c.id === "warrior") ? "warrior" : characterId(rawPrimary, characters);

  return {
    held: withoutFused,
    fusions: savedFusions,
    parked: savedParked,
    view: viewOf(safeGet(storage, "pitbook-view")),
    makeView: makeViewOf(safeGet(storage, "pitbook-make-view")),
    makeKind: makeKindOf(safeGet(storage, "pitbook-make-kind")),
    shelfSort: shelfOf(safeGet(storage, "pitbook-shelf-sort")),
    filter: filterOf(safeGet(storage, "pitbook-filter")),
    hideRisen: safeGet(storage, "pitbook-hide-risen") === "1",
    rank: rankOf(safeGet(storage, "pitbook-rank")),
    pitSort: shelfOf(safeGet(storage, "pitbook-sort")),
    loadout: loadoutOf(safeGet(storage, "pitbook-loadout")),
    uiScale: uiScaleOf(storage),
    trayExpanded: safeGet(storage, "pitbook-tray-expanded") === "1",
    primaryId: defaultPrimary,
    secondId: characterId(safeGet(storage, "pitbook-partner"), characters),
  };
}

export function savePersistedState(storage: StorageLike, state: PersistedBookState): void {
  safeSet(storage, "pitbook-held", JSON.stringify(state.held));
  safeSet(storage, "pitbook-shelf-sort", state.shelfSort);
  safeSet(storage, "pitbook-filter", state.filter);
  safeSet(storage, "pitbook-hide-risen", state.hideRisen ? "1" : "0");
  safeSet(storage, "pitbook-rank", state.rank);
  safeSet(storage, "pitbook-sort", state.pitSort);
  safeSet(storage, "pitbook-loadout", state.loadout);
  safeSet(storage, "pitbook-ui-scale", String(clampUiScale(state.uiScale)));
  safeSet(storage, "pitbook-tray-expanded", state.trayExpanded ? "1" : "0");
  safeSet(storage, "pitbook-cast", state.primaryId ?? "");
  safeSet(storage, "pitbook-partner", state.secondId ?? "");
  safeSet(storage, "pitbook-fusions", JSON.stringify(state.fusions));
  safeSet(storage, "pitbook-parked", JSON.stringify(state.parked));
  safeSet(storage, "pitbook-view", state.view);
  safeSet(storage, "pitbook-make-view", state.makeView);
  safeSet(storage, "pitbook-make-kind", state.makeKind);
}
