import { useEffect, useRef } from "react";
import "./App.css";
import { catalog } from "./data";
import { isReady } from "./core";
import { BookStateProvider, useBookState } from "./bookState";
import type { BookView } from "./bookState";
import { HomeBanner } from "./HomeBanner";
import { Shelf } from "./Shelf";
import { Lookup } from "./Lookup";
import { PitView } from "./PitView";
import { Roster } from "./Roster";
import { HelpDialog, TextSize } from "./Help";
import { displayName } from "./run";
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
  const { held, clearHeld, fusions, setView, setSelectedId, setRunFocus } = useBookState();
  const readySeen = new Set<string>();
  const ready = catalog.recipes.filter((recipe) => {
    if (!isReady(recipe.ingredients, held) || readySeen.has(recipe.result)) return false;
    readySeen.add(recipe.result);
    return true;
  });
  const empty = held.length === 0 && fusions.length === 0;
  return (
    <div>
      <p>In the Pit {empty ? "None yet" : held.map((id) => displayName(id)).join(", ")}</p>
      {fusions.map((fuse) => (
        <button key={fuse.id} type="button" onClick={() => setRunFocus(fuse.id)}>
          {displayName(fuse.a)} + {displayName(fuse.b)}
        </button>
      ))}
      {held.map((id) => {
        const item = catalog.items.find((entry) => entry.id === id);
        const src = item ? picture(item.image) : "";
        return (
          <button key={id} type="button" onClick={() => { setSelectedId(id); setRunFocus(id); }}>
            {src ? <img src={src} alt="" /> : null}
            {displayName(id)}
          </button>
        );
      })}
      <button type="button" onClick={clearHeld}>Clear</button>
      {ready.length > 0 ? (
        <p>
          Ready {ready.map((recipe) => (
            <button key={recipe.id} type="button" onClick={() => { setView("lookup"); setSelectedId(recipe.result); }}>
              {displayName(recipe.result)}
            </button>
          ))}
        </p>
      ) : null}
    </div>
  );
}

function Page() {
  const { view, setView, updateStatus, checkForUpdate, setHelpOpen, setHelpTab, helpOpen, query, setQuery, setFilter, selectedId, setSelectedId, toggleHeld, dropAsk, setDropAsk } =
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
          setHelpTab("home");
          setHelpOpen(true);
        }
        return;
      }
      if (helpOpen || typing) return;
      if (event.key === "/") {
        event.preventDefault();
        setView("lookup");
        requestAnimationFrame(() => {
          requestAnimationFrame(() => document.getElementById("book-search")?.focus());
        });
        return;
      }
      if (event.key === "1") setFilter("all");
      else if (event.key === "2") setFilter("balls");
      else if (event.key === "3") setFilter("passives");
      else if ((event.key === "h" || event.key === "H" || event.key === " " || event.key === "Backspace") && query === "" && view === "lookup" && selectedId) {
        event.preventDefault();
        toggleHeld(selectedId);
      } else if (event.key === "Enter" && view === "lookup" && selectedId) {
        setSelectedId(selectedId);
      } else if (view === "lookup" && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
        event.preventDefault();
        const shelf = document.querySelector("[data-shelf]");
        if (!(shelf instanceof HTMLElement)) return;
        const buttons = [...shelf.querySelectorAll("[data-shelf-item]")];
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
  }, [dropAsk, helpOpen, query, selectedId, setDropAsk, setFilter, setHelpOpen, setHelpTab, setQuery, setSelectedId, setView, toggleHeld, view]);

  return (
    <div className="min-h-screen bg-[#1a1216] text-[#fff1ff]">
      <h1>Pit X Book</h1>
      <p className="whitespace-normal break-words" style={{ fontFamily: "Besley", fontWeight: 400 }}>Besley</p>
      <p className="whitespace-normal break-words" style={{ fontFamily: "Silkscreen", fontWeight: 400 }}>Silkscreen</p>
      <p className="whitespace-normal break-words" style={{ fontFamily: "Atkinson", fontWeight: 400 }}>Atkinson</p>
      <p className="whitespace-normal break-words" style={{ fontFamily: "Atkinson", fontWeight: 700 }}>Atkinson Bold</p>
      <TextSize />
      <button ref={helpButton} type="button" onClick={() => { setHelpTab("home"); setHelpOpen(true); }}>
        Help
      </button>
      <HomeBanner logoAlt="BALL x PIT" flies={flies} doors={doors} />
      <Shelf />
      <Tray />
      {view === "lookup" ? <Lookup /> : null}
      {view === "run" ? <PitView /> : null}
      {view === "cast" ? <Roster /> : null}
      <p className="font-['Atkinson']">View: {view}</p>
      {view === "settings" ? (
        <>
          <p>{updateStatus}</p>
          <button type="button" onClick={checkForUpdate}>
            Update
          </button>
          <p>Status</p>
          <p>Update channel is not configured.</p>
          <p>Endpoint</p>
          <p>No update host on record.</p>
          <p>Reason</p>
          <p>Missing the update host URL and the minisign public key.</p>
        </>
      ) : null}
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
