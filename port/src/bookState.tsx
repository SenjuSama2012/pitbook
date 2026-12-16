import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { catalog, characters } from "./data";
import { mustEvolve, slotCap } from "./core";
import { canFreeFuse, eatReady, fusionFrom, kindCount, refit } from "./run";
import type { Fusion } from "./run";
import "../../src/store.ts";

declare global {
  var PitStore: {
    readJSON: (storage: { getItem: (key: string) => string | null }, key: string, fallback: unknown) => unknown;
    idList: (storage: { getItem: (key: string) => string | null }, key: string) => string[];
    rows: (storage: { getItem: (key: string) => string | null }, key: string) => unknown[];
  };
}

export type ShelfSort = "game" | "az";
export type BookView = "home" | "lookup" | "run" | "cast" | "settings";
export type Loadout = "standard" | "ballbearer" | "hoary";
export type Rank = "all" | "base" | "evolved" | "deep";
export type ShowFilter = "all" | "balls" | "passives";
export type TextSizeName = "compact" | "game" | "large";
export type HelpTab = "home" | "pit" | "run" | "roster" | "keys";
export type MakeView = "split" | "one";
export type MakeKind = "ball" | "passive";

type DropAsk = { first: string; second: string };

type BookState = {
  shelfSort: ShelfSort;
  setShelfSort: (sort: ShelfSort) => void;
  version: string;
  view: BookView;
  setView: (view: BookView) => void;
  updateStatus: string;
  updateBusy: boolean;
  updateEndpoint: string;
  checkForUpdate: () => void;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  held: string[];
  toggleHeld: (id: string) => void;
  clearHeld: () => void;
  loadout: Loadout;
  setLoadout: (loadout: Loadout) => void;
  primaryId: string | null;
  secondId: string | null;
  setPrimaryId: (id: string | null) => void;
  setSecondId: (id: string | null) => void;
  query: string;
  setQuery: (query: string) => void;
  filter: ShowFilter;
  setFilter: (filter: ShowFilter) => void;
  rank: Rank;
  setRank: (rank: Rank) => void;
  hideRisen: boolean;
  setHideRisen: (hide: boolean) => void;
  textSize: TextSizeName;
  setTextSize: (size: TextSizeName) => void;
  helpOpen: boolean;
  setHelpOpen: (open: boolean) => void;
  helpTab: HelpTab;
  setHelpTab: (tab: HelpTab) => void;
  pitSort: ShelfSort;
  setPitSort: (sort: ShelfSort) => void;
  makeView: MakeView;
  setMakeView: (view: MakeView) => void;
  makeKind: MakeKind;
  setMakeKind: (kind: MakeKind) => void;
  fuseFrom: string | null;
  setFuseFrom: (id: string | null) => void;
  dropAsk: DropAsk | null;
  setDropAsk: (ask: DropAsk | null) => void;
  askOrSwap: (first: string, second: string) => void;
  fusedIds: string[];
  swapPair: (first: string, second: string) => void;
  fusePair: (first: string, second: string) => void;
  fusions: Fusion[];
  parked: string[];
  slotNote: string;
  runFocus: string | null;
  setRunFocus: (id: string | null) => void;
  splitFusion: (id: string) => void;
  restoreParked: (id: string) => void;
  noteDrop: (dragId: string, targetKind: "ball" | "passive", targetId: string) => void;
  placeHeld: (dragId: string, targetKind: "ball" | "passive", targetId: string) => void;
  takeReady: (resultId: string, anchorId: string) => boolean;
};

const BookStateContext = createContext<BookState | null>(null);

function shelfOf(value: string | null): ShelfSort {
  return value === "az" ? "az" : "game";
}

function filterOf(value: string | null): ShowFilter {
  if (value === "all" || value === "passives") return value;
  return "balls";
}

function rankOf(value: string | null): Rank {
  if (value === "base" || value === "evolved" || value === "deep") return value;
  return "all";
}

function loadoutOf(value: string | null): Loadout {
  if (value === "ballbearer" || value === "hoary") return value;
  return "standard";
}

function textOf(value: string | null): TextSizeName {
  if (value === "compact" || value === "large") return value;
  return "game";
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

export const updateEndpoint = "https://github.com/SenjuSama2012/pitbook/releases/latest/download/latest.json";

function updateFailure(error: unknown): string {
  if (typeof error === "string" && error.trim()) return error.trim();
  if (error instanceof Error && error.message.trim()) return error.message.trim();
  return "The update check failed.";
}

function characterId(value: string | null): string | null {
  if (value && characters.some((character) => character.id === value)) return value;
  return null;
}

export function BookStateProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [shelfSort, setShelfSort] = useState<ShelfSort>("game");
  const [view, setView] = useState<BookView>("home");
  const [updateStatus, setUpdateStatus] = useState("Ready to check for an update.");
  const [updateBusy, setUpdateBusy] = useState(false);
  const updateLock = useRef(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [held, setHeld] = useState<string[]>([]);
  const [loadout, setLoadout] = useState<Loadout>("standard");
  const [primaryId, setPrimaryId] = useState<string | null>(null);
  const [secondId, setSecondId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ShowFilter>("balls");
  const [rank, setRank] = useState<Rank>("all");
  const [hideRisen, setHideRisen] = useState(false);
  const [textSize, setTextSize] = useState<TextSizeName>("game");
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpTab, setHelpTab] = useState<HelpTab>("home");
  const [pitSort, setPitSort] = useState<ShelfSort>("game");
  const [makeView, setMakeView] = useState<MakeView>("split");
  const [makeKind, setMakeKind] = useState<MakeKind>("ball");
  const [fuseFrom, setFuseFrom] = useState<string | null>(null);
  const [dropAsk, setDropAsk] = useState<DropAsk | null>(null);
  const [fusedIds, setFusedIds] = useState<string[]>([]);
  const [fusions, setFusions] = useState<Fusion[]>([]);
  const [parked, setParked] = useState<string[]>([]);
  const [slotNote, setSlotNote] = useState("");
  const [runFocus, setRunFocus] = useState<string | null>(null);

  useEffect(() => {
    const store = globalThis.PitStore;
    const savedHeld = store.idList(localStorage, "pitbook-held").filter((id) => catalog.items.some((item) => item.id === id));
    const savedFusions = store.rows(localStorage, "pitbook-fusions").flatMap((row) => {
      const fuse = fusionFrom(row);
      return fuse ? [fuse] : [];
    });
    const withoutFused = savedHeld.filter((id) => !savedFusions.some((fuse) => fuse.a === id || fuse.b === id));
    setFusions(savedFusions);
    setHeld(withoutFused);
    setParked(
      store.idList(localStorage, "pitbook-parked").filter((id) => catalog.items.some((item) => item.id === id) && !withoutFused.includes(id)),
    );
    setView(viewOf(localStorage.getItem("pitbook-view")));
    setMakeView(makeViewOf(localStorage.getItem("pitbook-make-view")));
    setMakeKind(makeKindOf(localStorage.getItem("pitbook-make-kind")));
    setShelfSort(shelfOf(localStorage.getItem("pitbook-shelf-sort")));
    setFilter(filterOf(localStorage.getItem("pitbook-filter")));
    setHideRisen(localStorage.getItem("pitbook-hide-risen") === "1");
    setRank(rankOf(localStorage.getItem("pitbook-rank")));
    setPitSort(shelfOf(localStorage.getItem("pitbook-sort")));
    setLoadout(loadoutOf(localStorage.getItem("pitbook-loadout")));
    setTextSize(textOf(localStorage.getItem("pitbook-text")));
    setPrimaryId(characterId(localStorage.getItem("pitbook-cast")));
    setSecondId(characterId(localStorage.getItem("pitbook-partner")));
    setReady(true);
  }, []);

  useEffect(() => {
    function applyHash() {
      const hash = location.hash.replace(/^#/, "");
      const item = catalog.items.find((entry) => entry.id === hash);
      if (!item) return;
      setView("lookup");
      setSelectedId(hash);
      setFilter(item.kind === "passive" ? "passives" : "balls");
    }
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.textSize = textSize;
  }, [textSize]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem("pitbook-held", JSON.stringify(held));
    localStorage.setItem("pitbook-shelf-sort", shelfSort);
    localStorage.setItem("pitbook-filter", filter);
    localStorage.setItem("pitbook-hide-risen", hideRisen ? "1" : "0");
    localStorage.setItem("pitbook-rank", rank);
    localStorage.setItem("pitbook-sort", pitSort);
    localStorage.setItem("pitbook-loadout", loadout);
    localStorage.setItem("pitbook-text", textSize);
    localStorage.setItem("pitbook-cast", primaryId ?? "");
    localStorage.setItem("pitbook-partner", secondId ?? "");
    localStorage.setItem("pitbook-fusions", JSON.stringify(fusions));
    localStorage.setItem("pitbook-parked", JSON.stringify(parked));
    localStorage.setItem("pitbook-view", view);
    localStorage.setItem("pitbook-make-view", makeView);
    localStorage.setItem("pitbook-make-kind", makeKind);
  }, [ready, held, shelfSort, filter, hideRisen, rank, pitSort, loadout, textSize, primaryId, secondId, fusions, parked, view, makeView, makeKind]);

  function checkForUpdate() {
    if (updateLock.current) return;
    updateLock.current = true;
    setUpdateBusy(true);
    void runUpdateCheck();
  }

  async function runUpdateCheck() {
    try {
      const { isTauri } = await import("@tauri-apps/api/core");
      if (!isTauri()) {
        setUpdateStatus("Update runs in the installed app.");
        return;
      }
      setUpdateStatus("Checking for an update.");
      const { check } = await import("@tauri-apps/plugin-updater");
      const found = await check();
      if (!found) {
        setUpdateStatus("This book is current.");
        return;
      }
      setUpdateStatus(`Downloading ${found.version}.`);
      await found.downloadAndInstall();
      setUpdateStatus("Update installed. Restarting.");
      const { relaunch } = await import("@tauri-apps/plugin-process");
      await relaunch();
    } catch (error) {
      setUpdateStatus(updateFailure(error));
    } finally {
      updateLock.current = false;
      setUpdateBusy(false);
    }
  }

  function chooseLoadout(next: Loadout) {
    const fitted = refit(held, parked, fusions, next);
    setLoadout(next);
    setHeld(fitted.held);
    setParked(fitted.parked);
    setFusions(fitted.fusions);
    setSlotNote("");
  }

  function toggleHeld(id: string) {
    const item = catalog.items.find((entry) => entry.id === id);
    if (!item) return;
    if (held.includes(id)) {
      setHeld(held.filter((entry) => entry !== id));
      setSlotNote("");
      return;
    }
    const count = kindCount(held, item.kind, fusions);
    const cap = slotCap(loadout, item.kind);
    if (count >= cap) {
      setSlotNote(
        cap === 0
          ? item.kind === "ball"
            ? "This character has no ball slots."
            : "This character has no passive slots."
          : item.kind === "ball"
            ? "Ball slots are full."
            : "Passive slots are full.",
      );
      return;
    }
    setHeld([...held, id]);
    setSlotNote("");
  }

  function clearHeld() {
    setHeld([]);
    setFusedIds([]);
    setFusions([]);
    setParked([]);
    setFuseFrom(null);
    setDropAsk(null);
    setSlotNote("");
    setRunFocus(null);
  }

  function askOrSwap(first: string, second: string) {
    const ballRecipes = catalog.recipes.filter((recipe) => recipe.kind === "ball");
    if (held.includes(first) && held.includes(second) && mustEvolve(ballRecipes, first, second)) {
      swapPair(first, second);
      return;
    }
    setFuseFrom(null);
    setDropAsk({ first, second });
  }

  function swapPair(first: string, second: string) {
    setHeld((current) => {
      const i = current.indexOf(first);
      const j = current.indexOf(second);
      if (i < 0 || j < 0) return current;
      const next = [...current];
      next[i] = second;
      next[j] = first;
      return next;
    });
    setDropAsk(null);
    setFuseFrom(null);
  }

  function fusePair(first: string, second: string) {
    const ballRecipes = catalog.recipes.filter((recipe) => recipe.kind === "ball");
    const match = ballRecipes.find((recipe) => {
      if (recipe.ingredients.length !== 2) return false;
      const left = recipe.ingredients[0];
      const right = recipe.ingredients[1];
      if (typeof left !== "string" || typeof right !== "string") return false;
      return (left === first && right === second) || (left === second && right === first);
    });
    if (!match || !mustEvolve(ballRecipes, first, second)) {
      if (canFreeFuse(first, second) && held.includes(first) && held.includes(second)) {
        const id = `fuse:${first}+${second}`;
        setFusions((current) => (current.some((fuse) => fuse.id === id) ? current : [...current, { id, a: first, b: second }]));
        setHeld((current) => current.filter((item) => item !== first && item !== second));
        setSlotNote("Fused. One ball slot opened.");
      } else if (mustEvolve(ballRecipes, first, second)) {
        setSlotNote("Those two have an evolution. Take that, not a fusion.");
      }
      setFuseFrom(null);
      setDropAsk(null);
      return;
    }
    setHeld((current) => {
      const next = current.filter((id) => id !== first && id !== second);
      if (!next.includes(match.result)) next.push(match.result);
      return next;
    });
    setFusedIds((current) => (current.includes(match.result) ? current : [...current, match.result]));
    setFuseFrom(null);
    setDropAsk(null);
  }

  function splitFusion(id: string) {
    const fuse = fusions.find((entry) => entry.id === id);
    if (!fuse) return;
    const rest = fusions.filter((entry) => entry.id !== id);
    const nextHeld = [...held];
    const nextParked = [...parked];
    for (const part of [fuse.a, fuse.b]) {
      if (kindCount(nextHeld, "ball", rest) < slotCap(loadout, "ball")) nextHeld.push(part);
      else if (!nextParked.includes(part)) nextParked.push(part);
    }
    setFusions(rest);
    setHeld(nextHeld);
    setParked(nextParked);
    setSlotNote("Split. Both balls are back, if a slot was open.");
    if (runFocus === id) setRunFocus(fuse.a);
  }

  function restoreParked(id: string) {
    const item = catalog.items.find((entry) => entry.id === id);
    if (!item || !parked.includes(id)) return;
    if (kindCount(held, item.kind, fusions) >= slotCap(loadout, item.kind)) {
      setRunFocus(id);
      setSlotNote("No room for that on this character.");
      return;
    }
    setParked(parked.filter((entry) => entry !== id));
    setHeld([...held, id]);
    setSlotNote("");
  }

  function placeHeld(dragId: string, targetKind: "ball" | "passive", targetId: string) {
    if (dragId.startsWith("fuse:") || targetId.startsWith("fuse:")) {
      noteDrop(dragId, targetKind, targetId);
      return;
    }
    const item = catalog.items.find((entry) => entry.id === dragId);
    if (!item) return;
    if (item.kind !== targetKind) {
      setSlotNote("Balls go in the ball row. Passives go in the passive row.");
      return;
    }
    const order = [...held];
    const from = order.indexOf(dragId);
    const to = targetId ? order.indexOf(targetId) : -1;
    if (from >= 0 && to >= 0) {
      const left = order[from];
      const right = order[to];
      if (left === undefined || right === undefined) return;
      order[from] = right;
      order[to] = left;
    } else if (to >= 0) {
      order[to] = dragId;
    } else if (from < 0) {
      const cap = slotCap(loadout, item.kind);
      if (kindCount(held, item.kind, fusions) >= cap) {
        setSlotNote(cap === 0
          ? (item.kind === "ball" ? "This character has no ball slots." : "This character has no passive slots.")
          : (item.kind === "ball" ? "Ball slots are full." : "Passive slots are full."));
        return;
      }
      order.push(dragId);
    } else {
      return;
    }
    setHeld(order);
    setSlotNote("");
    setRunFocus(dragId);
  }

  function noteDrop(dragId: string, targetKind: "ball" | "passive", targetId: string) {
    if (dragId.startsWith("fuse:") && targetKind !== "ball") {
      setSlotNote("Fusions go in a ball slot.");
      return;
    }
    if (dragId.startsWith("fuse:") && targetId && targetId !== dragId) {
      setSlotNote("A fused ball cannot fuse again.");
      return;
    }
    if (targetId.startsWith("fuse:")) {
      setSlotNote("That slot is a fusion. Double-click it to split it.");
      return;
    }
    const item = catalog.items.find((entry) => entry.id === dragId);
    if (item && item.kind !== targetKind) {
      setSlotNote("Balls go in the ball row. Passives go in the passive row.");
    }
  }

  function takeReady(resultId: string, anchorId: string) {
    const next = eatReady(resultId, anchorId, held);
    if (!next) return false;
    setHeld(next);
    setFusedIds((current) => (current.includes(resultId) ? current : [...current, resultId]));
    setSlotNote("");
    setFuseFrom(null);
    setDropAsk(null);
    return true;
  }

  return (
    <BookStateContext.Provider
      value={{
        shelfSort,
        setShelfSort,
        version: "Pit X Book 1.7",
        view,
        setView,
        updateStatus,
        updateBusy,
        updateEndpoint,
        checkForUpdate,
        selectedId,
        setSelectedId,
        held,
        toggleHeld,
        clearHeld,
        loadout,
        setLoadout: chooseLoadout,
        primaryId,
        secondId,
        setPrimaryId,
        setSecondId,
        query,
        setQuery,
        filter,
        setFilter,
        rank,
        setRank,
        hideRisen,
        setHideRisen,
        textSize,
        setTextSize,
        helpOpen,
        setHelpOpen,
        helpTab,
        setHelpTab,
        pitSort,
        setPitSort,
        makeView,
        setMakeView,
        makeKind,
        setMakeKind,
        fuseFrom,
        setFuseFrom,
        dropAsk,
        setDropAsk,
        askOrSwap,
        fusedIds,
        swapPair,
        fusePair,
        fusions,
        parked,
        slotNote,
        runFocus,
        setRunFocus,
        splitFusion,
        restoreParked,
        noteDrop,
        placeHeld,
        takeReady,
      }}
    >
      {children}
    </BookStateContext.Provider>
  );
}

export function useBookState(): BookState {
  const state = useContext(BookStateContext);
  if (state === null) throw new Error("missing BookStateProvider");
  return state;
}
