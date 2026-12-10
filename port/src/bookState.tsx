import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { catalog, characters } from "./data";
import { mustEvolve, slotCap } from "./core";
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
  pitRank: Rank;
  setPitRank: (rank: Rank) => void;
  makeView: MakeView;
  setMakeView: (view: MakeView) => void;
  makeKind: MakeKind;
  setMakeKind: (kind: MakeKind) => void;
  fuseFrom: string | null;
  setFuseFrom: (id: string | null) => void;
  dropAsk: DropAsk | null;
  setDropAsk: (ask: DropAsk | null) => void;
  fusedIds: string[];
  swapPair: (first: string, second: string) => void;
  fusePair: (first: string, second: string) => void;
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

function characterId(value: string | null): string | null {
  if (value && characters.some((character) => character.id === value)) return value;
  return null;
}

export function BookStateProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [shelfSort, setShelfSort] = useState<ShelfSort>("game");
  const [view, setView] = useState<BookView>("home");
  const [updateStatus, setUpdateStatus] = useState("Update channel is not configured.");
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
  const [pitRank, setPitRank] = useState<Rank>("all");
  const [makeView, setMakeView] = useState<MakeView>("split");
  const [makeKind, setMakeKind] = useState<MakeKind>("ball");
  const [fuseFrom, setFuseFrom] = useState<string | null>(null);
  const [dropAsk, setDropAsk] = useState<DropAsk | null>(null);
  const [fusedIds, setFusedIds] = useState<string[]>([]);

  useEffect(() => {
    const store = globalThis.PitStore;
    const savedHeld = store.idList(localStorage, "pitbook-held").filter((id) => catalog.items.some((item) => item.id === id));
    setHeld(savedHeld);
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
  }, [ready, held, shelfSort, filter, hideRisen, rank, pitSort, loadout, textSize, primaryId, secondId]);

  function checkForUpdate() {
    setUpdateStatus("Update channel is not configured.");
  }

  function toggleHeld(id: string) {
    setHeld((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      const item = catalog.items.find((entry) => entry.id === id);
      if (!item) return current;
      const count = current.filter((heldId) => catalog.items.find((entry) => entry.id === heldId)?.kind === item.kind).length;
      if (count >= slotCap(loadout, item.kind)) return current;
      return [...current, id];
    });
  }

  function clearHeld() {
    setHeld([]);
    setFusedIds([]);
    setFuseFrom(null);
    setDropAsk(null);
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

  return (
    <BookStateContext.Provider
      value={{
        shelfSort,
        setShelfSort,
        version: "Pit X Book 1.7",
        view,
        setView,
        updateStatus,
        checkForUpdate,
        selectedId,
        setSelectedId,
        held,
        toggleHeld,
        clearHeld,
        loadout,
        setLoadout,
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
        pitRank,
        setPitRank,
        makeView,
        setMakeView,
        makeKind,
        setMakeKind,
        fuseFrom,
        setFuseFrom,
        dropAsk,
        setDropAsk,
        fusedIds,
        swapPair,
        fusePair,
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
