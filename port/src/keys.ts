import { UI_SCALE_DEFAULT, UI_SCALE_MAX, UI_SCALE_MIN, UI_SCALE_STEP } from "./storage";

export type BookViewName = "home" | "lookup" | "run" | "cast" | "settings";
export type HelpTabName = "home" | "pit" | "run" | "roster" | "keys";
export type ShelfSnapshot = { ids: readonly string[]; columns: number };

export type KeyFacts = {
  key: string;
  code: string;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
  view: BookViewName;
  helpOpen: boolean;
  typing: boolean;
  tag: string;
  separator: boolean;
  dropAsk: boolean;
  query: boolean;
  selectedId: string | null;
  selectedHeld: boolean;
  uiScale: number;
  shelf: ShelfSnapshot;
};

export type KeyCommand =
  | { kind: "ignore" }
  | { kind: "scale"; delta: number; preventDefault: true }
  | { kind: "resetScale"; preventDefault: true }
  | { kind: "clearDropAsk" }
  | { kind: "clearQuery" }
  | { kind: "clearSelection" }
  | { kind: "toggleHelp"; open: boolean; tab: HelpTabName }
  | { kind: "focusFind"; home: boolean }
  | { kind: "setFilter"; filter: "all" | "balls" | "passives" }
  | { kind: "toggleHeld"; preventDefault: true }
  | { kind: "selectShelf"; id: string | null; preventDefault: boolean };

export type HelpPart = { kind: "kbd" | "text"; text: string };
export type HelpRow = { id: string; parts: readonly HelpPart[] };

function helpTab(view: BookViewName): HelpTabName {
  if (view === "lookup") return "pit";
  if (view === "run") return "run";
  if (view === "cast") return "roster";
  return "home";
}

function zoom(facts: KeyFacts): KeyCommand | null {
  if (!((facts.ctrl || facts.meta) && !facts.alt)) return null;
  if (facts.key === "+" || facts.key === "=" || facts.code === "NumpadAdd") {
    if (facts.uiScale < UI_SCALE_MAX) return { kind: "scale", delta: UI_SCALE_STEP, preventDefault: true };
    return { kind: "ignore" };
  }
  if (facts.key === "-" || facts.key === "_" || facts.code === "NumpadSubtract") {
    if (facts.uiScale > UI_SCALE_MIN) return { kind: "scale", delta: -UI_SCALE_STEP, preventDefault: true };
    return { kind: "ignore" };
  }
  if (facts.key === "0" || facts.code === "Numpad0") {
    if (facts.uiScale !== UI_SCALE_DEFAULT) return { kind: "resetScale", preventDefault: true };
    return { kind: "ignore" };
  }
  return null;
}

export function interpretKey(facts: KeyFacts): KeyCommand {
  const zoomed = zoom(facts);
  if (zoomed) return zoomed;
  if (facts.key === "Escape") {
    if (facts.dropAsk) return { kind: "clearDropAsk" };
    if (facts.helpOpen) return { kind: "ignore" };
    if (facts.query) return { kind: "clearQuery" };
    return { kind: "clearSelection" };
  }
  if (facts.key === "?" && !facts.typing) {
    if (facts.helpOpen) return { kind: "toggleHelp", open: false, tab: "home" };
    return { kind: "toggleHelp", open: true, tab: helpTab(facts.view) };
  }
  if (facts.helpOpen || facts.typing) return { kind: "ignore" };
  if (facts.separator) return { kind: "ignore" };
  if (facts.key === "/") return { kind: "focusFind", home: facts.view === "home" };
  if (facts.key === "1") return { kind: "setFilter", filter: "all" };
  if (facts.key === "2") return { kind: "setFilter", filter: "balls" };
  if (facts.key === "3") return { kind: "setFilter", filter: "passives" };
  if ((facts.key === "h" || facts.key === "H" || facts.key === " ") && facts.selectedId && !facts.ctrl && !facts.meta) {
    if (facts.key === " " && (facts.tag === "BUTTON" || facts.tag === "A" || facts.tag === "SUMMARY")) {
      return { kind: "ignore" };
    }
    return { kind: "toggleHeld", preventDefault: true };
  }
  if (facts.key === "Backspace" && !facts.query && facts.selectedId && facts.selectedHeld) {
    return { kind: "toggleHeld", preventDefault: true };
  }
  if (facts.key === "Enter" && facts.view === "lookup" && facts.selectedId === null) {
    const id = facts.shelf.ids[0];
    if (id) return { kind: "selectShelf", id, preventDefault: false };
    return { kind: "ignore" };
  }
  if (facts.view === "lookup" && (facts.key === "ArrowLeft" || facts.key === "ArrowRight" || facts.key === "ArrowUp" || facts.key === "ArrowDown")) {
    const found = facts.selectedId === null ? -1 : facts.shelf.ids.indexOf(facts.selectedId);
    const start = found < 0 ? 0 : found;
    const step = facts.key === "ArrowLeft" ? -1 : facts.key === "ArrowRight" ? 1 : facts.key === "ArrowUp" ? -facts.shelf.columns : facts.shelf.columns;
    const last = facts.shelf.ids.length - 1;
    const next = Math.max(0, Math.min(last, start + step));
    const id = facts.shelf.ids[next];
    return { kind: "selectShelf", id: id ?? null, preventDefault: true };
  }
  return { kind: "ignore" };
}

export function keyHelpRows(): readonly HelpRow[] {
  return [
    { id: "find", parts: [{ kind: "kbd", text: "/" }, { kind: "text", text: " Find" }] },
    {
      id: "move",
      parts: [
        { kind: "kbd", text: "↑" },
        { kind: "text", text: " " },
        { kind: "kbd", text: "↓" },
        { kind: "text", text: " " },
        { kind: "kbd", text: "←" },
        { kind: "text", text: " " },
        { kind: "kbd", text: "→" },
        { kind: "text", text: " Move" },
      ],
    },
    { id: "open", parts: [{ kind: "kbd", text: "Enter" }, { kind: "text", text: " Open" }] },
    {
      id: "add",
      parts: [
        { kind: "kbd", text: "H" },
        { kind: "text", text: " or " },
        { kind: "kbd", text: "Space" },
        { kind: "text", text: " Add to this run" },
      ],
    },
    {
      id: "shift-click",
      parts: [
        { kind: "kbd", text: "Shift" },
        { kind: "text", text: " click Add, or set Matchmaker partner" },
      ],
    },
    {
      id: "backspace",
      parts: [{ kind: "kbd", text: "Backspace" }, { kind: "text", text: " Drop the open ball, if the search is empty" }],
    },
    { id: "esc", parts: [{ kind: "kbd", text: "Esc" }, { kind: "text", text: " Clear search or close dialog" }] },
    {
      id: "filters",
      parts: [
        { kind: "kbd", text: "1" },
        { kind: "text", text: " All " },
        { kind: "kbd", text: "2" },
        { kind: "text", text: " Balls " },
        { kind: "kbd", text: "3" },
        { kind: "text", text: " Passives" },
      ],
    },
    {
      id: "scale",
      parts: [
        { kind: "kbd", text: "Ctrl" },
        { kind: "text", text: "+" },
        { kind: "kbd", text: "+" },
        { kind: "text", text: " / " },
        { kind: "kbd", text: "-" },
        { kind: "text", text: " / " },
        { kind: "kbd", text: "0" },
        { kind: "text", text: " Scale UI (85%–150%)" },
      ],
    },
    { id: "help", parts: [{ kind: "kbd", text: "?" }, { kind: "text", text: " This help" }] },
  ];
}
