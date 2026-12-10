import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { catalog } from "./data";
import { slotCap } from "./core";

export type ShelfSort = "game" | "az";
export type BookView = "home" | "lookup" | "run" | "cast" | "settings";
export type Loadout = "standard" | "ballbearer" | "hoary";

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
  filter: "all" | "balls" | "passives";
  setFilter: (filter: "all" | "balls" | "passives") => void;
  rank: "all" | "base" | "evolved" | "deep";
  setRank: (rank: "all" | "base" | "evolved" | "deep") => void;
  hideRisen: boolean;
  setHideRisen: (hide: boolean) => void;
  textSize: "compact" | "game" | "large";
  setTextSize: (size: "compact" | "game" | "large") => void;
  helpOpen: boolean;
  setHelpOpen: (open: boolean) => void;
};

const BookStateContext = createContext<BookState | null>(null);

export function BookStateProvider({ children }: { children: ReactNode }) {
  const [shelfSort, setShelfSort] = useState<ShelfSort>("game");
  const [view, setView] = useState<BookView>("home");
  const [updateStatus, setUpdateStatus] = useState("Update channel is not configured.");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [held, setHeld] = useState<string[]>([]);
  const [loadout, setLoadout] = useState<Loadout>("standard");
  const [primaryId, setPrimaryId] = useState<string | null>(null);
  const [secondId, setSecondId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "balls" | "passives">("balls");
  const [rank, setRank] = useState<"all" | "base" | "evolved" | "deep">("all");
  const [hideRisen, setHideRisen] = useState(false);
  const [textSize, setTextSize] = useState<"compact" | "game" | "large">("game");
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.textSize = textSize;
  }, [textSize]);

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
