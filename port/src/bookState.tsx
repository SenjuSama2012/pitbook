import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

export type ShelfSort = "game" | "az";
export type BookView = "home" | "lookup" | "run" | "cast" | "settings";

type BookState = {
  shelfSort: ShelfSort;
  setShelfSort: (sort: ShelfSort) => void;
  version: string;
  view: BookView;
  setView: (view: BookView) => void;
  updateStatus: string;
  checkForUpdate: () => void;
};

const BookStateContext = createContext<BookState | null>(null);

export function BookStateProvider({ children }: { children: ReactNode }) {
  const [shelfSort, setShelfSort] = useState<ShelfSort>("game");
  const [view, setView] = useState<BookView>("home");
  const [updateStatus, setUpdateStatus] = useState("Update channel is not configured.");

  function checkForUpdate() {
    setUpdateStatus("Update channel is not configured.");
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
