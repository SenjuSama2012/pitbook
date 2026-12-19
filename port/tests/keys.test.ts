import { describe, expect, test } from "bun:test";
import { interpretKey, keyHelpRows } from "../src/keys";
import type { KeyFacts } from "../src/keys";

function facts(overrides: Partial<KeyFacts> = {}): KeyFacts {
  return {
    key: "",
    code: "",
    ctrl: false,
    meta: false,
    alt: false,
    shift: false,
    view: "lookup",
    helpOpen: false,
    typing: false,
    tag: "BODY",
    separator: false,
    dropAsk: false,
    query: false,
    selectedId: null,
    selectedHeld: false,
    uiScale: 100,
    shelf: { ids: ["bleed", "burn", "iron"], columns: 2 },
    ...overrides,
  };
}

describe("interpretKey", () => {
  test("scale at the max does not preventDefault", () => {
    const command = interpretKey(facts({ key: "+", ctrl: true, uiScale: 150 }));
    expect(command).toEqual({ kind: "ignore" });
  });

  test("Escape with the drop dialog and Help both open clears the dialog", () => {
    const command = interpretKey(facts({ key: "Escape", dropAsk: true, helpOpen: true }));
    expect(command).toEqual({ kind: "clearDropAsk" });
  });

  test("Escape with only Help open is ignored by the page command", () => {
    const command = interpretKey(facts({ key: "Escape", helpOpen: true }));
    expect(command).toEqual({ kind: "ignore" });
  });

  test("a separator role is ignored", () => {
    const command = interpretKey(facts({ key: "ArrowRight", separator: true }));
    expect(command).toEqual({ kind: "ignore" });
  });

  test("Find on Home does not change view", () => {
    const command = interpretKey(facts({ key: "/", view: "home" }));
    expect(command).toEqual({ kind: "focusFind", home: true });
  });

  test("ArrowRight from a missing selection selects the second id", () => {
    const command = interpretKey(facts({ key: "ArrowRight", selectedId: "missing" }));
    expect(command).toEqual({ kind: "selectShelf", id: "burn", preventDefault: true });
  });

  test("arrows on an empty shelf preventDefault and do not select", () => {
    const command = interpretKey(facts({ key: "ArrowDown", shelf: { ids: [], columns: 1 } }));
    expect(command).toEqual({ kind: "selectShelf", id: null, preventDefault: true });
  });

  test("Enter with a selection is ignored", () => {
    const command = interpretKey(facts({ key: "Enter", selectedId: "bleed" }));
    expect(command).toEqual({ kind: "ignore" });
  });

  test("the Keys tab includes the Shift-click row", () => {
    const shift = keyHelpRows().find((row) => row.id === "shift-click");
    expect(shift?.parts.some((part) => part.text === "Shift")).toBe(true);
    expect(shift?.parts.some((part) => part.text.includes("click"))).toBe(true);
  });
});
