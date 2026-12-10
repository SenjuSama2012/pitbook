import { useEffect, useRef } from "react";
import { useBookState } from "./bookState";

export function HelpDialog() {
  const { helpOpen, setHelpOpen } = useBookState();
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

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="help-title">
      <h2 id="help-title">Help</h2>
      <p>The program opens here every time. Anything left in the slots stays until you hit Clear.</p>
      <h3>Ball Pit</h3>
      <p>Look up a ball or a passive. Read what it does, and what it is made from.</p>
      <h3>In the Pit</h3>
      <p>The run you are in. Five ball slots, five passive slots, and what you can make from them.</p>
      <h3>Roster</h3>
      <p>The characters. What they do, the ball they start with, and who they can run with.</p>
      <button ref={closeRef} type="button" onClick={() => setHelpOpen(false)}>
        Close
      </button>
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
    <div>
      {sizes.map((size) => (
        <button
          key={size.id}
          type="button"
          aria-pressed={textSize === size.id}
          onClick={() => setTextSize(size.id)}
        >
          {size.label}
        </button>
      ))}
    </div>
  );
}
