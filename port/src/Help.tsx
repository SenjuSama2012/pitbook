import { useEffect, useRef } from "react";
import { catalog } from "./assets";
import { useBookState } from "./bookState";
import type { HelpTab } from "./bookState";
import { droppedIds } from "./engine";

const tabs: { id: HelpTab; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "pit", label: "Ball Pit" },
  { id: "run", label: "In the Pit" },
  { id: "roster", label: "Roster" },
  { id: "keys", label: "Keys" },
];

export function HelpDialog() {
  const { helpOpen, setHelpOpen, helpTab, setHelpTab } = useBookState();
  const closeRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!helpOpen) return;
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setHelpOpen(false);
        return;
      }
      if (event.key === "Tab" && sheetRef.current) {
        const focusables = Array.from(sheetRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])"));
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [helpOpen, setHelpOpen]);

  if (!helpOpen) return null;

  const dropped = droppedIds(catalog);
  return (
    <div className="help-layer" onClick={(event) => { if (event.target === event.currentTarget) setHelpOpen(false); }}>
      <div ref={sheetRef} className="help-sheet" role="dialog" aria-modal="true" aria-labelledby="help-title">
        <div className="help-top">
          <h2 id="help-title">Help</h2>
          <button ref={closeRef} className="chip" type="button" onClick={() => setHelpOpen(false)}>Close</button>
        </div>
        <div className="help-tabs" role="tablist" aria-label="Help sections">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={helpTab === tab.id}
              className="chip"
              onClick={() => setHelpTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="help-page" role="tabpanel">
          {helpTab === "home" ? (
            <>
              <p>Pit X Book opens on the Codex Vault. Use the search bar right on Home to jump into any ball or passive, or resume your active run in one click.</p>
              <h3>Ball Pit</h3>
              <p>Browse all 114 balls, 116 passives, and 148 recipes with a compact 2-column recipe grid and quick filters.</p>
              <h3>In the Pit</h3>
              <p>Your live run companion: track active slots, click Evolve directly on ready cards, and watch what is one pickup away.</p>
              <h3>Roster</h3>
              <p>Test Matchmaker character duos against all 45 in-game pairing bans, preview instant starter-ball evolutions, and send valid duos straight into In the Pit.</p>
            </>
          ) : null}
          {helpTab === "pit" ? (
            <>
              <p>Type a name or use the top filters (All, Balls, Passives, Hide Risen, Rank, Sort). High-combo balls include All, In Run, and Non-DLC recipe filters.</p>
              <h3>Reading an item</h3>
              <p>Green means you hold that piece in your active run. Rose means you still need it. Click any ingredient or result to jump straight to it.</p>
            </>
          ) : null}
          {helpTab === "run" ? (
            <>
              <h3>Adaptive Companion Deck</h3>
              <p>Standard screens show Active Loadout + Quick Add on the left and the Evolution Radar on the right. Ultrawide monitors (&ge; 1600px) automatically expand into a 3-column panoramic spread.</p>
              <h3>1-Click Evolve &amp; Drag</h3>
              <p>Click <strong>Evolve</strong> on any green Ready card to replace its ingredients automatically, or drag a ball onto another slot to free-fuse or swap. Double-click a slot to remove or split a fusion.</p>
              <h3>Loadout</h3>
              <p>Standard (5/5), Ball Bearer (10/0), and Hoary Hoarder (2/8) automatically refit slots and park overflow items until room opens.</p>
            </>
          ) : null}
          {helpTab === "roster" ? (
            <>
              <p>Click a portrait to set your Primary character. Shift-click any portrait (or click a Recommended Guide Pair) to test them as your Matchmaker Partner.</p>
              <p>Banned pairings are checked against all 45 confirmed in-game Matchmaker bans and badged directly on the portrait grid. Click <strong>Send Duo to Pit</strong> to load both starter balls and the right loadout in one click.</p>
            </>
          ) : null}
          {helpTab === "keys" ? (
            <ul className="keys">
              <li><kbd>/</kbd> Find</li>
              <li><kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> Move</li>
              <li><kbd>Enter</kbd> Open</li>
              <li><kbd>H</kbd> or <kbd>Space</kbd> Add to this run</li>
              <li><kbd>Shift</kbd> click Add, or set Matchmaker partner</li>
              <li><kbd>Backspace</kbd> Drop the open ball, if the search is empty</li>
              <li><kbd>Esc</kbd> Clear search or close dialog</li>
              <li><kbd>1</kbd> All <kbd>2</kbd> Balls <kbd>3</kbd> Passives</li>
              <li><kbd>?</kbd> This help</li>
            </ul>
          ) : null}
          {dropped.length > 0 ? <p className="help-note">Left out {dropped.length} rows that did not parse into a recipe.</p> : null}
        </div>
      </div>
    </div>
  );
}

export function TextSize() {
  const { textSize, setTextSize } = useBookState();
  const sizes: { id: "compact" | "game" | "large"; label: string }[] = [
    { id: "compact", label: "Compact" },
    { id: "game", label: "Game" },
    { id: "large", label: "Large" },
  ];

  return (
    <div className="text-size chip-row" role="group" aria-label="Text size">
      <span className="chip-label">Text</span>
      {sizes.map((size) => (
        <button key={size.id} type="button" className="chip size" aria-pressed={textSize === size.id} onClick={() => setTextSize(size.id)}>
          {size.label}
        </button>
      ))}
    </div>
  );
}
