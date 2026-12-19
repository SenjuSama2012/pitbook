import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import type { Update } from "@tauri-apps/plugin-updater";
import pkg from "../package.json";
import { catalog, characters } from "./assets";
import type { Character } from "./assets";
import {
  applyDuoToRun,
  chooseLoadout as engineChooseLoadout,
  clearRun as engineClearRun,
  fuseOrEvolve,
  noteDrop as engineNoteDrop,
  redactUpdateError,
  resolveDrop,
  restoreParked as engineRestoreParked,
  splitFusion as engineSplitFusion,
  swapPair as engineSwapPair,
  takeReady as engineTakeReady,
  toggleHeld as engineToggleHeld,
} from "./engine";
import type { Fusion, Loadout, Rank, RunState, ShelfSort, ShowFilter } from "./engine";
import { clampUiScale, loadPersistedState, readLowFx, savePersistedState, writeLowFx } from "./storage";
import type { BookView, MakeKind, MakeView } from "./storage";

export type { BookView, Loadout, MakeKind, MakeView, Rank, ShelfSort, ShowFilter };
export type HelpTab = "home" | "pit" | "run" | "roster" | "keys";
export type GraphicsMode = "auto" | "wayland-gpu" | "xwayland-gpu" | "compat";
export type GraphicsInfo = {
  configuredMode: GraphicsMode;
  activeMode: string;
  isLinux: boolean;
  hybridDetected: boolean;
};

type DropAsk = { first: string; second: string };

export type UpdateState =
  | { kind: "idle" }
  | { kind: "unsupported"; message: string }
  | { kind: "checking" }
  | { kind: "up-to-date" }
  | { kind: "available"; version: string; notes: string }
  | { kind: "installing"; version: string }
  | { kind: "error"; message: string };

type BookState = {
  shelfSort: ShelfSort;
  setShelfSort: (sort: ShelfSort) => void;
  appVersion: string;
  version: string;
  view: BookView;
  setView: (view: BookView) => void;
  updateState: UpdateState;
  updateStatus: string;
  updateBusy: boolean;
  updateEndpoint: string;
  checkForUpdate: () => void;
  installUpdate: () => void;
  lowFx: boolean;
  setLowFx: (enabled: boolean) => void;
  graphicsInfo: GraphicsInfo | null;
  graphicsNotice: string;
  graphicsRestartNeeded: boolean;
  saveGraphicsMode: (mode: GraphicsMode) => void;
  restartApp: () => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  homeSearchRef: RefObject<HTMLInputElement | null>;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  held: string[];
  toggleHeld: (id: string) => void;
  clearHeld: () => void;
  sendDuoToPit: (primary: Character | undefined, second: Character | undefined) => void;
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
  uiScale: number;
  setUiScale: (next: number | ((prev: number) => number)) => void;
  trayExpanded: boolean;
  setTrayExpanded: (expanded: boolean) => void;
  helpOpen: boolean;
  setHelpOpen: (open: boolean) => void;
  helpTab: HelpTab;
  setHelpTab: (tab: HelpTab) => void;
  pitSort: ShelfSort;
  setPitSort: (sort: ShelfSort) => void;
  dropAsk: DropAsk | null;
  setDropAsk: (ask: DropAsk | null) => void;
  applyDrop: (hit: { dragId: string; slotId: string; slotKind: "ball" | "passive" }) => void;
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
  takeReady: (resultId: string, anchorId: string) => boolean;
};

const BookStateContext = createContext<BookState | null>(null);

export const updateEndpoint = "https://github.com/SenjuSama2012/pitbook/releases/latest/download/latest.json";

function statusTextFor(state: UpdateState): string {
  switch (state.kind) {
    case "idle":
      return "Ready to check for an update.";
    case "unsupported":
      return state.message;
    case "checking":
      return "Checking for an update...";
    case "up-to-date":
      return "Pit X Book is up to date.";
    case "available":
      return `Update v${state.version} is ready to install.`;
    case "installing":
      return `Downloading and installing v${state.version}...`;
    case "error":
      return state.message;
  }
}

function isGraphicsInfo(value: unknown): value is GraphicsInfo {
  if (!value || typeof value !== "object") return false;
  const rec = Object.fromEntries(Object.entries(value));
  return (
    (rec.configuredMode === "auto" ||
      rec.configuredMode === "wayland-gpu" ||
      rec.configuredMode === "xwayland-gpu" ||
      rec.configuredMode === "compat") &&
    typeof rec.activeMode === "string" &&
    typeof rec.isLinux === "boolean" &&
    typeof rec.hybridDetected === "boolean"
  );
}

export function BookStateProvider({ children }: { children: ReactNode }) {
  const initial = useRef(loadPersistedState(localStorage, catalog, characters));
  const [appVersion, setAppVersion] = useState(pkg.version);
  const [shelfSort, setShelfSort] = useState<ShelfSort>(initial.current.shelfSort);
  const [view, setView] = useState<BookView>(initial.current.view);
  const [updateState, setUpdateState] = useState<UpdateState>({ kind: "idle" });
  const [lowFx, setLowFxState] = useState<boolean>(() => readLowFx(localStorage) === true);
  const [graphicsInfo, setGraphicsInfo] = useState<GraphicsInfo | null>(null);
  const [graphicsNotice, setGraphicsNotice] = useState("");
  const [graphicsRestartNeeded, setGraphicsRestartNeeded] = useState(false);

  const updateLock = useRef(false);
  const pendingUpdate = useRef<Update | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const homeSearchRef = useRef<HTMLInputElement | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [runState, setRunState] = useState<RunState>({
    held: initial.current.held,
    fusions: initial.current.fusions,
    fusedIds: [],
    parked: initial.current.parked,
    loadout: initial.current.loadout,
    runFocus: null,
  });
  const [primaryId, setPrimaryId] = useState<string | null>(initial.current.primaryId);
  const [secondId, setSecondId] = useState<string | null>(initial.current.secondId);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ShowFilter>(initial.current.filter);
  const [rank, setRank] = useState<Rank>(initial.current.rank);
  const [hideRisen, setHideRisen] = useState(initial.current.hideRisen);
  const [uiScale, setUiScaleState] = useState<number>(initial.current.uiScale);
  const [trayExpanded, setTrayExpanded] = useState<boolean>(initial.current.trayExpanded);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpTab, setHelpTab] = useState<HelpTab>("home");
  const [pitSort, setPitSort] = useState<ShelfSort>(initial.current.pitSort);
  const [dropAsk, setDropAsk] = useState<DropAsk | null>(null);
  const [slotNote, setSlotNote] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { isTauri, invoke } = await import("@tauri-apps/api/core");
        if (!isTauri()) return;
        const { getVersion } = await import("@tauri-apps/api/app");
        const ver = await getVersion();
        if (active && ver) setAppVersion(ver);
        const info = await invoke<unknown>("get_graphics_mode");
        if (active && isGraphicsInfo(info)) {
          setGraphicsInfo(info);
          if (info.activeMode === "compat" && readLowFx(localStorage) === null) {
            setLowFxState(true);
          }
        }
      } catch {
        /* Fallback cleanly outside Tauri. */
      }
    })();
    return () => {
      active = false;
      const stale = pendingUpdate.current;
      pendingUpdate.current = null;
      if (stale) void stale.close().catch(() => {});
    };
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
    document.documentElement.style.setProperty("--ui-scale", String(uiScale / 100));
  }, [uiScale]);

  function setUiScale(next: number | ((prev: number) => number)) {
    setUiScaleState((prev) => clampUiScale(typeof next === "function" ? next(prev) : next));
  }

  useEffect(() => {
    if (lowFx) document.documentElement.dataset.perf = "compat";
    else delete document.documentElement.dataset.perf;
  }, [lowFx]);

  useEffect(() => {
    savePersistedState(localStorage, {
      held: runState.held,
      fusions: runState.fusions,
      parked: runState.parked,
      view,
      makeView: initial.current.makeView,
      makeKind: initial.current.makeKind,
      shelfSort,
      filter,
      hideRisen,
      rank,
      pitSort,
      loadout: runState.loadout,
      uiScale,
      trayExpanded,
      primaryId,
      secondId,
    });
  }, [runState.held, runState.fusions, runState.parked, runState.loadout, shelfSort, filter, hideRisen, rank, pitSort, uiScale, trayExpanded, primaryId, secondId, view]);

  function setLowFx(enabled: boolean) {
    setLowFxState(enabled);
    writeLowFx(localStorage, enabled);
  }

  function saveGraphicsMode(mode: GraphicsMode) {
    void (async () => {
      try {
        const { isTauri, invoke } = await import("@tauri-apps/api/core");
        if (!isTauri()) return;
        await invoke("set_graphics_mode", { mode });
        const refreshed = await invoke<unknown>("get_graphics_mode");
        if (isGraphicsInfo(refreshed)) setGraphicsInfo(refreshed);
        setGraphicsRestartNeeded(true);
        setGraphicsNotice("Saved. Restart Pit X Book to apply the new graphics mode.");
      } catch (err) {
        const msg = typeof err === "string" ? err : "Could not save graphics mode.";
        setGraphicsNotice(msg);
      }
    })();
  }

  function restartApp() {
    void (async () => {
      try {
        const { relaunch } = await import("@tauri-apps/plugin-process");
        await relaunch();
      } catch {
        setGraphicsNotice("Please close and reopen Pit X Book to apply the change.");
      }
    })();
  }

  function checkForUpdate() {
    if (updateLock.current) return;
    updateLock.current = true;
    setUpdateState({ kind: "checking" });
    void runUpdateCheck();
  }

  async function runUpdateCheck() {
    try {
      const { isTauri } = await import("@tauri-apps/api/core");
      if (!isTauri()) {
        setUpdateState({ kind: "unsupported", message: "Updates run in the installed desktop app." });
        return;
      }
      const prev = pendingUpdate.current;
      pendingUpdate.current = null;
      if (prev) await prev.close().catch(() => {});

      const { check } = await import("@tauri-apps/plugin-updater");
      const found = await check();
      if (!found) {
        setUpdateState({ kind: "up-to-date" });
        return;
      }
      pendingUpdate.current = found;
      setUpdateState({ kind: "available", version: found.version, notes: found.body?.trim() ?? "" });
    } catch (error) {
      setUpdateState({ kind: "error", message: redactUpdateError(error) });
    } finally {
      updateLock.current = false;
    }
  }

  function installUpdate() {
    if (updateLock.current) return;
    const target = pendingUpdate.current;
    if (!target) return;
    updateLock.current = true;
    setUpdateState({ kind: "installing", version: target.version });
    void runUpdateInstall(target);
  }

  async function runUpdateInstall(target: Update) {
    try {
      await target.downloadAndInstall();
      pendingUpdate.current = null;
      const { relaunch } = await import("@tauri-apps/plugin-process");
      await relaunch();
    } catch (error) {
      setUpdateState({ kind: "error", message: redactUpdateError(error) });
    } finally {
      updateLock.current = false;
    }
  }

  function applyResult(res: { state: RunState; slotNote: string | null }) {
    setRunState(res.state);
    if (res.slotNote !== null) setSlotNote(res.slotNote);
  }

  function chooseLoadout(next: Loadout) {
    applyResult(engineChooseLoadout(catalog, runState, next));
  }

  function toggleHeld(id: string) {
    applyResult(engineToggleHeld(catalog, runState, id));
  }

  function clearHeld() {
    applyResult(engineClearRun(runState));
    setDropAsk(null);
  }

  function sendDuoToPit(primary: Character | undefined, second: Character | undefined) {
    applyResult(applyDuoToRun(catalog, runState, primary, second));
    setDropAsk(null);
    setView("run");
  }

  function applyDrop(hit: { dragId: string; slotId: string; slotKind: "ball" | "passive" }) {
    const resolution = resolveDrop(catalog, runState, hit);
    if (resolution.kind === "ignore") return;
    if (resolution.kind === "confirm") {
      setDropAsk({ first: resolution.first, second: resolution.second });
      return;
    }
    applyResult(resolution.result);
    if (resolution.clearAsk) setDropAsk(null);
  }

  function swapPair(first: string, second: string) {
    applyResult(engineSwapPair(runState, first, second));
    setDropAsk(null);
  }

  function fusePair(first: string, second: string) {
    applyResult(fuseOrEvolve(catalog, runState, first, second));
    setDropAsk(null);
  }

  function splitFusion(id: string) {
    applyResult(engineSplitFusion(catalog, runState, id));
  }

  function restoreParked(id: string) {
    applyResult(engineRestoreParked(catalog, runState, id));
  }

  function noteDrop(dragId: string, targetKind: "ball" | "passive", targetId: string) {
    const note = engineNoteDrop(catalog, dragId, targetKind, targetId);
    if (note) setSlotNote(note);
  }

  function takeReady(resultId: string, anchorId: string): boolean {
    const res = engineTakeReady(catalog, runState, resultId, anchorId);
    if (!res.applied) return false;
    applyResult(res);
    setDropAsk(null);
    return true;
  }

  function setRunFocus(id: string | null) {
    setRunState((current) => ({ ...current, runFocus: id }));
  }

  const updateBusy = updateState.kind === "checking" || updateState.kind === "installing";
  const updateStatus = statusTextFor(updateState);

  return (
    <BookStateContext.Provider
      value={{
        shelfSort,
        setShelfSort,
        appVersion,
        version: `Pit X Book v${appVersion}`,
        view,
        setView,
        updateState,
        updateStatus,
        updateBusy,
        updateEndpoint,
        checkForUpdate,
        installUpdate,
        lowFx,
        setLowFx,
        graphicsInfo,
        graphicsNotice,
        graphicsRestartNeeded,
        saveGraphicsMode,
        restartApp,
        searchInputRef,
        homeSearchRef,
        selectedId,
        setSelectedId,
        held: runState.held,
        toggleHeld,
        clearHeld,
        sendDuoToPit,
        loadout: runState.loadout,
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
        uiScale,
        setUiScale,
        trayExpanded,
        setTrayExpanded,
        helpOpen,
        setHelpOpen,
        helpTab,
        setHelpTab,
        pitSort,
        setPitSort,
        dropAsk,
        setDropAsk,
        applyDrop,
        swapPair,
        fusePair,
        fusions: runState.fusions,
        parked: runState.parked,
        slotNote,
        runFocus: runState.runFocus,
        setRunFocus,
        splitFusion,
        restoreParked,
        noteDrop,
        takeReady,
      }}
    >
      {children}
    </BookStateContext.Provider>
  );
}

function useBag(): BookState {
  const state = useContext(BookStateContext);
  if (state === null) throw new Error("missing BookStateProvider");
  return state;
}

export function useRun() {
  const bag = useBag();
  return {
    held: bag.held,
    fusions: bag.fusions,
    parked: bag.parked,
    loadout: bag.loadout,
    slotNote: bag.slotNote,
    query: bag.query,
    filter: bag.filter,
    rank: bag.rank,
    hideRisen: bag.hideRisen,
    shelfSort: bag.shelfSort,
    pitSort: bag.pitSort,
    selectedId: bag.selectedId,
    runFocus: bag.runFocus,
    helpOpen: bag.helpOpen,
    helpTab: bag.helpTab,
    view: bag.view,
    primaryId: bag.primaryId,
    secondId: bag.secondId,
    dropAsk: bag.dropAsk,
    searchInputRef: bag.searchInputRef,
    homeSearchRef: bag.homeSearchRef,
    appVersion: bag.appVersion,
    toggleHeld: bag.toggleHeld,
    clearHeld: bag.clearHeld,
    setLoadout: bag.setLoadout,
    setView: bag.setView,
    setQuery: bag.setQuery,
    setFilter: bag.setFilter,
    setRank: bag.setRank,
    setHideRisen: bag.setHideRisen,
    setShelfSort: bag.setShelfSort,
    setPitSort: bag.setPitSort,
    setSelectedId: bag.setSelectedId,
    setRunFocus: bag.setRunFocus,
    setHelpOpen: bag.setHelpOpen,
    setHelpTab: bag.setHelpTab,
    setPrimaryId: bag.setPrimaryId,
    setSecondId: bag.setSecondId,
    sendDuoToPit: bag.sendDuoToPit,
    splitFusion: bag.splitFusion,
    restoreParked: bag.restoreParked,
    noteDrop: bag.noteDrop,
    takeReady: bag.takeReady,
    swapPair: bag.swapPair,
    fusePair: bag.fusePair,
    setDropAsk: bag.setDropAsk,
    applyDrop: bag.applyDrop,
  };
}

export function useDesk() {
  const bag = useBag();
  return {
    version: bag.version,
    updateState: bag.updateState,
    updateStatus: bag.updateStatus,
    updateBusy: bag.updateBusy,
    updateEndpoint: bag.updateEndpoint,
    checkForUpdate: bag.checkForUpdate,
    installUpdate: bag.installUpdate,
    lowFx: bag.lowFx,
    setLowFx: bag.setLowFx,
    uiScale: bag.uiScale,
    setUiScale: bag.setUiScale,
    trayExpanded: bag.trayExpanded,
    setTrayExpanded: bag.setTrayExpanded,
    graphicsInfo: bag.graphicsInfo,
    graphicsNotice: bag.graphicsNotice,
    graphicsRestartNeeded: bag.graphicsRestartNeeded,
    saveGraphicsMode: bag.saveGraphicsMode,
    restartApp: bag.restartApp,
  };
}
