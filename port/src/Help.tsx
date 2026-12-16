import { useEffect, useRef } from "react";
import { useBookState } from "./bookState";
import type { HelpTab } from "./bookState";
import { catalog } from "./assets";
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

  useEffect(() => {
    if (!helpOpen) return;
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setHelpOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [helpOpen, setHelpOpen]);

  if (!helpOpen) return null;

  const dropped = droppedIds(catalog);
  return (
    <div className="help-layer" onClick={(event) => { if (event.target === event.currentTarget) setHelpOpen(false); }}>
      <div className="help-sheet" role="dialog" aria-modal="true" aria-labelledby="help-title">
      <div className="help-top">
        <h2 id="help-title">Help</h2>
        <button ref={closeRef} className="chip" type="button" onClick={() => setHelpOpen(false)}>Close</button>
      </div>
      <div className="help-tabs" role="tablist">
        {tabs.map((tab) => (
          <button key={tab.id} type="button" className="chip" aria-pressed={helpTab === tab.id} onClick={() => setHelpTab(tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>
      <div className="help-page">
      {helpTab === "home" ? (
        <>
          <p>The program opens here every time. Anything left in the slots stays until you hit Clear.</p>
          <h3>Ball Pit</h3>
          <p>Look up a ball or a passive. Read what it does, and what it is made from.</p>
          <h3>In the Pit</h3>
          <p>The run you are in. Five ball slots, five passive slots, and what you can make from them.</p>
          <h3>Roster</h3>
          <p>The characters. What they do, the ball they start with, and who they can run with.</p>
        </>
      ) : null}
      {helpTab === "pit" ? (
        <>
          <p>Type a name, or use the filters. All, Balls, and Passives pick the kind. Hide Risen takes the DLC set off the list.</p>
          <h3>Rank</h3>
          <p>Base is what you start with. Evolved is the first fusion, both pieces base. Top line already needs an evolution. Nosferatu, Satan, Armageddon, and that short list.</p>
          <h3>Sort</h3>
          <p>Game is the common balls toward the special ones. A to Z is alphabetical.</p>
          <h3>Reading one</h3>
          <p>Click a name. The portrait is the ball you clicked. Under it, the line reads left to right. Green means that piece is in this run. Rose means it is not. This is the ball above. Makes is what the pair turns into. A top-line ball lists every step, in order, under the description.</p>
          <p>Level each piece to 3, then take it at a Fusion Reactor. Named evolutions are listed here. A free fusion, two balls with no evolution together, shows up in the pit.</p>
        </>
      ) : null}
      {helpTab === "run" ? (
        <>
          <h3>Mark What You Have</h3>
          <p>Click a picture to add it. Five balls, five passives. A top-line picture does not take a slot. It opens the steps in the blue box. Shift-click adds it, if you already fused it. Sort and Rank sit under the title. Game is the old order. A to Z is the alphabetical one.</p>
          <h3>In the Pit</h3>
          <p>One click on a slot reads that ball in the blue box. Double-click drops it. Clear wipes the run. The slots stay filled when you go Home.</p>
          <h3>You Can Make</h3>
          <p>View sits on the title line. Split shows balls and passives together. One fills the pane with a single list. Show, under the title, switches Balls and Passives. Those two switches are different colors on purpose.</p>
          <p>A green card is ready. Drag it onto a slot of the same kind. Both pieces leave. The result stays. A green border means you have that piece. A rose border means you still need it.</p>
          <p>The blue box under the slots is the description. Click a card, a slot, or a picture on the left, and it lands there. A top-line ball lists every step, with the pictures, in that box. You Can Make also lists the top-line balls you have already started, and the pieces still missing. Reach is whether the pair fits the slots, not how often it drops.</p>
          <h3>Fuse</h3>
          <p>Drop one ball on another in the slots. If those two evolve, they swap. Otherwise a window asks if that is a fusion or a swap. Cancel, or Escape, leaves them where they are. A fused ball cannot fuse again. Double-click it to split it in this book. The game does not split it.</p>
          <h3>Character</h3>
          <p>Standard is five and five. Ball Bearer is all balls, no passives. Hoary Hoarder is two balls, and the rest of the slots are passive. Balls that do not fit wait under the slots. Switch back and they return if a slot is open.</p>
          <h3>Fold</h3>
          <p>Fold collapses that pane to a strip. Open is at the top of the strip.</p>
        </>
      ) : null}
      {helpTab === "roster" ? (
        <>
          <p>Click a portrait to open the sheet. Shift-click a portrait to test them as the second character.</p>
          <p>A refused pairing is listed only where a page says so. The Itchy Finger cannot take The Tactician. The False Messiah cannot be the second character unless the Twitch vote is on.</p>
          <p>Guides pair this with is a recommendation. It is not a rule about who the game allows.</p>
        </>
      ) : null}
      {helpTab === "keys" ? (
        <ul className="keys">
          <li><kbd>/</kbd> Find</li>
          <li><kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> Move</li>
          <li><kbd>Enter</kbd> Open</li>
          <li><kbd>H</kbd> or <kbd>Space</kbd> Add to this run</li>
          <li><kbd>Shift</kbd> click Add, or set the second character</li>
          <li><kbd>Backspace</kbd> Drop the open ball, if the search is empty</li>
          <li><kbd>Esc</kbd> Clear the search, then close</li>
          <li><kbd>1</kbd> All <kbd>2</kbd> Balls <kbd>3</kbd> Passives</li>
          <li><kbd>?</kbd> This help</li>
        </ul>
      ) : null}
      <p className="help-note">{dropped.length > 0 ? `Left out ${dropped.length} rows that did not parse into a recipe.` : ""}</p>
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
