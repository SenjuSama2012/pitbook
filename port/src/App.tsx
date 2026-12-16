import { useEffect, useRef } from "react";
import type { FormEvent } from "react";
import "./App.css";
import { catalog, characters } from "./data";
import { isReady } from "./core";
import { BookStateProvider, useBookState } from "./bookState";
import type { BookView } from "./bookState";
import { HomeBanner } from "./HomeBanner";
import { Lookup } from "./Lookup";
import { PitView } from "./PitView";
import { Roster } from "./Roster";
import { HelpDialog, TextSize } from "./Help";
import { displayName, norm, visiblePit, visibleShelf } from "./run";
import { picture } from "./picture";

const flies = [
  { id: "bleed", left: "22%", top: "18%" },
  { id: "burn", left: "68%", top: "28%" },
  { id: "iron", left: "40%", top: "62%" },
  { id: "ghost", left: "74%", top: "70%" },
];

const doors: { view: BookView; name: string; line: string }[] = [
  { view: "lookup", name: "Ball Pit", line: "Look up a ball or a passive." },
  { view: "run", name: "In the Pit", line: "What you are holding, and what you can make." },
  { view: "cast", name: "Roster", line: "Who they are, and who they can run with." },
  { view: "settings", name: "Settings", line: "Update this book." },
];

function Tray() {
  const { held, clearHeld, fusions, setView, setSelectedId, setRunFocus, toggleHeld } = useBookState();
  const readySeen = new Set<string>();
  const ready = catalog.recipes.filter((recipe) => {
    if (!isReady(recipe.ingredients, held) || readySeen.has(recipe.result)) return false;
    readySeen.add(recipe.result);
    return true;
  });
  const empty = held.length === 0 && fusions.length === 0;
  return (
    <footer className="tray-footer">
      <div className="tray-row">
        <button type="button" className="tray-label" onClick={() => setView("run")}>In the Pit</button>
        <div className="tray-wells">
          {empty ? <span className="tray-empty">None yet</span> : null}
          {fusions.map((fuse) => {
            const left = picture(catalog.items.find((item) => item.id === fuse.a)?.image ?? "");
            const right = picture(catalog.items.find((item) => item.id === fuse.b)?.image ?? "");
            return (
              <button key={fuse.id} type="button" className="pit-frame tray-well tray-fuse" aria-label={`${displayName(fuse.a)} + ${displayName(fuse.b)}`} onClick={() => { setView("run"); setRunFocus(fuse.id); }}>
                {left ? <img src={left} alt="" /> : null}
                {right ? <img src={right} alt="" /> : null}
              </button>
            );
          })}
          {held.map((id) => {
            const item = catalog.items.find((entry) => entry.id === id);
            const src = item ? picture(item.image) : "";
            return (
              <button key={id} type="button" className="pit-frame tray-well" aria-label={displayName(id)} onClick={(event) => {
                if (event.shiftKey) toggleHeld(id);
                else { setSelectedId(id); setRunFocus(id); }
              }}>
                {src ? <img src={src} alt="" /> : null}
              </button>
            );
          })}
        </div>
        <button type="button" className="text-toggle" onClick={clearHeld}>Clear</button>
      </div>
      {ready.length > 0 ? (
        <div className="tray-row">
          <span className="tray-label">Ready</span>
          <div className="tray-wells">
            {ready.map((recipe) => {
              const item = catalog.items.find((entry) => entry.id === recipe.result);
              const src = item ? picture(item.image) : "";
              return (
                <button key={recipe.id} type="button" className="pit-frame tray-well" aria-label={displayName(recipe.result)} onClick={() => { setView("lookup"); setSelectedId(recipe.result); }}>
                  {src ? <img src={src} alt="" /> : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </footer>
  );
}

function SettingsPanel() {
  const { version, updateStatus, updateBusy, updateEndpoint, checkForUpdate } = useBookState();
  return (
    <section className="settings-panel">
      <p className="home-ver">{version}</p>
      <button type="button" className="door" onClick={checkForUpdate} disabled={updateBusy} aria-busy={updateBusy}>
        <span className="door-name">Update</span>
        <span className="door-line">Get the latest release.</span>
      </button>
      <p role="status">{updateStatus}</p>
      <details>
        <summary>Details</summary>
        <p>Status</p>
        <p>{updateStatus}</p>
        <p>Endpoint</p>
        <p>{updateEndpoint}</p>
        <p>Reason</p>
        <p>The installed app downloads a release signed with the public key.</p>
      </details>
    </section>
  );
}

const modes: { view: BookView; label: string }[] = [
  { view: "home", label: "Home" },
  { view: "lookup", label: "Ball Pit" },
  { view: "run", label: "In the Pit" },
  { view: "cast", label: "Roster" },
  { view: "settings", label: "Settings" },
];

function Page() {
  const { view, setView, setHelpOpen, setHelpTab, helpOpen, query, setQuery, setFilter, filter, rank, setRank, hideRisen, setHideRisen, shelfSort, setShelfSort, selectedId, setSelectedId, toggleHeld, held, dropAsk, setDropAsk, pitSort } =
    useBookState();
  const helpButton = useRef<HTMLButtonElement>(null);
  const helpWasOpen = useRef(false);

  useEffect(() => {
    if (helpWasOpen.current && !helpOpen) helpButton.current?.focus();
    helpWasOpen.current = helpOpen;
  }, [helpOpen]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target;
      const tag = target instanceof HTMLElement ? target.tagName : "";
      const typing = tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA";
      if (event.key === "Escape") {
        if (dropAsk) {
          setDropAsk(null);
          return;
        }
        if (helpOpen) return;
        if (query) {
          setQuery("");
          return;
        }
        setSelectedId(null);
        return;
      }
      if (event.key === "?" && !typing) {
        event.preventDefault();
        if (helpOpen) setHelpOpen(false);
        else {
          setHelpTab(helpTabForView());
          setHelpOpen(true);
        }
        return;
      }
      if (helpOpen || typing) return;
      if (target instanceof HTMLElement && target.getAttribute("role") === "separator") return;
      if (event.key === "/") {
        event.preventDefault();
        setView("lookup");
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            const box = document.getElementById("book-search");
            if (box instanceof HTMLInputElement) {
              box.focus();
              box.select();
            }
          });
        });
        return;
      }
      if (event.key === "1") setFilter("all");
      else if (event.key === "2") setFilter("balls");
      else if (event.key === "3") setFilter("passives");
      else if ((event.key === "h" || event.key === "H" || event.key === " ") && selectedId && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        toggleHeld(selectedId);
      } else if (event.key === "Backspace" && query === "" && selectedId && held.includes(selectedId)) {
        event.preventDefault();
        toggleHeld(selectedId);
      } else if (event.key === "Enter" && view === "lookup" && !selectedId) {
        const first = document.querySelector("[data-shelf-item]");
        const id = first instanceof HTMLElement ? first.getAttribute("data-shelf-item") : null;
        if (id) setSelectedId(id);
      } else if (view === "lookup" && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
        event.preventDefault();
        const shelf = document.querySelector("[data-shelf]");
        if (!(shelf instanceof HTMLElement)) return;
        const buttons = Array.from(shelf.querySelectorAll("[data-shelf-item]"));
        const columns = Math.max(1, Math.round(shelf.offsetWidth / 108) || 1);
        const index = buttons.findIndex((button) => button.getAttribute("data-shelf-item") === selectedId);
        const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : event.key === "ArrowUp" ? -columns : columns;
        const next = Math.max(0, Math.min(buttons.length - 1, (index < 0 ? 0 : index) + step));
        const id = buttons[next]?.getAttribute("data-shelf-item");
        if (id) setSelectedId(id);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dropAsk, held, helpOpen, query, selectedId, setDropAsk, setFilter, setHelpOpen, setHelpTab, setQuery, setSelectedId, setView, toggleHeld, view]);

  const count = view === "cast"
    ? characters.filter((row) => {
        const needle = norm(query.trim());
        return !needle || norm(row.name).includes(needle) || norm(row.ball).includes(needle);
      }).length
    : view === "run"
      ? visiblePit(query, filter, rank, hideRisen, pitSort).length
      : visibleShelf(query, filter, rank, hideRisen, shelfSort).length;

  function focusSearch() {
    requestAnimationFrame(() => {
      const box = document.getElementById("book-search");
      if (box instanceof HTMLInputElement) box.focus();
    });
  }

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    const first = document.querySelector("[data-shelf-item]");
    const id = first instanceof HTMLElement ? first.getAttribute("data-shelf-item") : null;
    setSelectedId(id);
  }

  function helpTabForView(): "home" | "pit" | "run" | "roster" | "keys" {
    if (view === "lookup") return "pit";
    if (view === "run") return "run";
    if (view === "cast") return "roster";
    return "home";
  }

  function rankOf(value: string): "all" | "base" | "evolved" | "deep" {
    if (value === "base" || value === "evolved" || value === "deep") return value;
    return "all";
  }

  return (
    <div className={`book${view === "run" ? " is-run" : ""}${view === "lookup" ? " is-lookup" : ""}${view === "home" ? " is-home" : ""}${view === "settings" ? " is-settings" : ""}${view === "cast" ? " is-cast" : ""}`}>
      <header className="top">
        <div className="modes" role="group" aria-label="Page">
          {modes.map((mode) => (
            <button key={mode.view} type="button" className="mode" aria-pressed={view === mode.view} onClick={() => { setView(mode.view); if (mode.view !== "home" && mode.view !== "settings") focusSearch(); }}>
              {mode.label}
            </button>
          ))}
        </div>
        <form role="search" onSubmit={submitSearch}>
          <label>
            <span className="sr">Find a ball or passive</span>
            <input
              id="book-search"
              type="search"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              placeholder={view === "cast" ? "Type a character" : "Type a ball"}
              value={query}
              onChange={(event) => {
                setQuery(event.currentTarget.value);
                setSelectedId(null);
              }}
            />
          </label>
        </form>
        <div className="controls">
          <div className="filters">
          <div className="show-set" role="group" aria-label="Show">
          <button type="button" className="filter chip" aria-pressed={filter === "all"} onClick={() => { setFilter("all"); focusSearch(); }}>All</button>
          <button type="button" className="filter chip" aria-pressed={filter === "balls"} onClick={() => { setFilter("balls"); focusSearch(); }}>Balls</button>
          <button type="button" className="filter chip" aria-pressed={filter === "passives"} onClick={() => { setFilter("passives"); focusSearch(); }}>Passives</button>
          </div>
          <button type="button" id="hide-risen" className="chip" aria-pressed={hideRisen} onClick={() => setHideRisen(!hideRisen)}>Hide Risen</button>
          <label className="chip-label">
            Rank
            <select className="chip" value={rank} onChange={(event) => setRank(rankOf(event.currentTarget.value))}>
              <option value="all">All ranks</option>
              <option value="base">Base</option>
              <option value="evolved">Evolved</option>
              <option value="deep">Top line</option>
            </select>
          </label>
          <span className="chip-row wiki-sort" role="group" aria-label="Wiki sort">
            <span>Sort</span>
            <button type="button" className="chip" aria-pressed={shelfSort === "game"} onClick={() => setShelfSort("game")}>Game</button>
            <button type="button" className="chip" aria-pressed={shelfSort === "az"} onClick={() => setShelfSort("az")}>A to Z</button>
          </span>
          </div>
          <span className="count" aria-live="polite">{count}</span>
          <button ref={helpButton} type="button" className="chip" onClick={() => { setHelpTab(helpTabForView()); setHelpOpen(true); }}>Help</button>
          <TextSize />
        </div>
      </header>
      <main>
        {view === "home" ? <HomeBanner logoAlt="BALL x PIT" flies={flies} doors={doors} /> : null}
        {view === "lookup" ? <Lookup /> : null}
        {view === "run" ? <PitView /> : null}
        {view === "cast" ? <Roster /> : null}
        {view === "settings" ? <SettingsPanel /> : null}
      </main>
      <Tray />
      <HelpDialog />
    </div>
  );
}

function App() {
  return (
    <BookStateProvider>
      <Page />
    </BookStateProvider>
  );
}

export default App;
