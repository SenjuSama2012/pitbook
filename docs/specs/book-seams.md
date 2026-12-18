# Book seams: drop resolution, run readings, two hooks, key commands

**Owner:** Pit X Book (`port/`)

ADR-0003 stays closed. The Tauri app in `port/` is the only Book. This spec moves decisions that already exist. It does not change what the player sees or what a drag, a click, a key, or a reload does.

## Problem Statement

A player drop on the Hero Loadout is decided in three places: `PitView.finish`, `BookState.askOrSwap`, and `fuseOrEvolve`. Ready counts, shelf dimming, and bench steps are walked again in Lookup, Pit, Home, and the tray. BookState's interface is the whole Book, so every view can see the updater. Key policy lives in `Page.onKey` and measures the shelf with a DOM selector, so tests cannot cross it. Help's Keys tab is a second handwritten list.

## Solution

PitBookEngine answers a drag and the shared visibility questions. BookState applies those answers and persists the run. Desktop chrome is a second hook on the same provider. Keys are a pure module. The Matchmaker confirm click stays in Roster.

## User Stories

1. As a player, I want a Hero Loadout drag to evolve, reorder, ask Fuse-or-swap, or place an item exactly as it does today, so that the pit does not change under me.
2. As a player, I want a click on a slot to inspect and show the same note as today, so that a click does not start a drag.
3. As a player, I want the Fuse / Swap / Cancel dialog, including Escape, to do what it does today.
4. As a player, I want Home's ready count, the tray, Evolution Radar, and the Ball Pit shelf to agree on which results are ready.
5. As a player, I want the shelf to dim the same wells, and the bench to list the same steps, as today.
6. As a player, I want the free-fuse panel to list the same pairs in the same order.
7. As a player, I want slot counts on the Hero Loadout and the tray to stay the same numbers.
8. As a player, I want Home's empty-pit line to stay the sentence "5 ball & 5 passive slots".
9. As a player, I want Help's written sentences, including the catalog counts, to stay as written copy.
10. As a player, I want the Keys tab to show the same bindings, including Shift-click.
11. As a player, I want keyboard shortcuts, including UI Scale, Find, filters, and shelf arrows, to do what they do today.
12. As a player, I want a reload to restore the same localStorage keys as today, including `pitbook-make-view` and `pitbook-make-kind`.
13. As a player, I want Send Duo to Pit to keep its confirm click in Roster.

## Implementation Decisions

### Drop resolution

`resolveDrop` lives in `port/src/engine.ts` on PitBookEngine. It is pure. It does not read the DOM and it does not set React state.

Inputs: the catalog, the current run, and a hit `{ dragId, slotId, slotKind }` where `slotKind` is `"ball"` or `"passive"`. `takeReady` is called as `(dragId, slotId)`: the dragged id is the result, the slot id is the anchor. "Applies" means the returned `applied === true`. A returned object with `applied` false or missing does not count.

Output:

- `{ kind: "ignore" }`
- `{ kind: "apply"; result: TransitionResult; clearAsk: boolean }`
- `{ kind: "confirm"; first: string; second: string }`

Order, matching `PitView.finish` then `askOrSwap`:

`resolveDrop` is called only when the pointerup hit is an element whose `data-slot-kind` is `ball` or `passive`. If there is no `[data-slot-id]` hit, or the kind is anything else, `PitView.finish` returns and does not call `resolveDrop`. `pointercancel` does not call it.

1. If `slotId === dragId`, return `ignore`, including a fusion dropped on itself. A `fuse:` id is not ignored merely because it is absent from the catalog. Equality still ignores.
2. If `itemById(dragId)` exists, its kind equals `slotKind`, and `takeReady(dragId, slotId).applied === true`, return `apply` of that result with `clearAsk: true`.
3. Otherwise, if `slotId` is non-empty, the dragged item exists and its kind is `"ball"`, `slotKind` is `"ball"`, both ids are in `held`, and `slotId` does not start with `fuse:`:
   - If `mustEvolve` is true for that pair on ball recipes, return `apply` of `swapPair` with `clearAsk: true`. This reorders. It does not evolve and it does not confirm.
   - Otherwise return `confirm` with `first` = drag id and `second` = slot id.
4. Otherwise return `apply` of `placeHeld(dragId, slotKind, slotId)` with `clearAsk: false`. This is the path for a `fuse:` drag id, a `fuse:` slot id, a missing catalog id, and a kind mismatch. `placeHeld` already turns those into the current notes and leaves `held` unchanged when the id is not a held item.

`BookState` is the only adapter that applies this output. `apply` writes `result.state` and, when `result.slotNote !== null`, replaces `slotNote` (an empty string clears it). `null` leaves the previous note. `clearAsk: true` sets `dropAsk` to null. `clearAsk: false` leaves `dropAsk` alone. `confirm` sets `dropAsk` and does not change the run or the note. `ignore` changes nothing.

Clicks stay out of `resolveDrop`. `useRun()` includes `takeReady(resultId, anchorId)`. The Evolve button calls that, with the recipe result and the first held ingredient as the anchor. It applies and clears `dropAsk` only when `applied === true`. It does not call `resolveDrop`.

`PitView` keeps a local focus ref. Inspect sets that ref, calls `setRunFocus`, and sets the radar tab to `inspect`. The plaque renders only on that tab. Occupied slots and Quick Add use the 4-pixel gate: if the pointer moved more than 4 pixels, their click does nothing. The empty-slot click does not use that gate. An occupied click, when not swallowed, calls `noteDrop` with the local focus ref, the slot kind, and the clicked id, only when that ref is set and differs, then inspects. An empty slot calls `noteDrop(runFocus, slotKind, "")` when `runFocus` is set, and does not inspect. A drag that clears the note can still be followed by that empty-slot click, which may set a new note. Keep that.

The dialog stays in `PitView`. Fuse calls `fuseOrEvolve` and clears `dropAsk`. Swap calls `swapPair` and clears `dropAsk`. Cancel clears `dropAsk`. The dialog's own Escape clears `dropAsk` and does not call `stopPropagation`, so Help's listener still closes Help when Help is open. Its Tab trap stays. Those paths do not go through `resolveDrop`.

### Run readings

These functions live in `port/src/engine.ts`. Views delete their private copies. `stepPieces` stays for the plaque and the fuse half. It is a different walk from the bench (first recipe only) and must not be merged into the bench.

- `readyRecipes` stays the deduped-by-result list: walk `catalog.recipes` in order, skip a result already kept. Home's ready count, the tray's ready cards, Evolution Radar, and Lookup's ready-id set (the `Set` of result ids) use it. Radar maps that list directly. That matches today's `readyUnique` filter. Delete the `readyUnique` filter.
- `allReadyRecipes` stays. Lookup's closed-bench forecast maps it one button per recipe id, including two or three recipes that share a result. Do not point that forecast at `readyRecipes`.
- `shelfReach(catalog, held)` returns `null` when `held` is empty (Lookup dims nothing). Otherwise it returns today's Lookup reach set: start from `held`, and for every recipe add the result when nothing is missing, and when exactly one ingredient is missing add the result and that token's ids. Lookup's `shelfClass` uses this set and no other dim rule.
- `benchSteps(catalog, id)` returns today's `stepNodes` id list. Mark `id` seen before walking its recipes. If it is already seen, or the item is missing, or its tier is base, or it has no recipe, return without pushing. Otherwise walk every recipe for that result, recurse each ingredient id, then push `id`. Lookup renders the bench from this list. Delete `stepNodes`.
- `slotSummary(catalog, held, fusions, loadout)` returns `{ ballCount, ballCap, passiveCount, passiveCap }` using today's `kindCount` and `slotCap`. Hero and tray render `Balls ${ballCount}/${ballCap}` and append ` · Passives ${passiveCount}/${passiveCap}` only when `passiveCap > 0`. `renderHeroGroup` still returns nothing when that kind's cap is 0, so a Ball Bearer shows no passive band and no `Passives 0/0`. Home's active meta line keeps `held.length + fusions.length` and `readyRecipes(...).length`. Home's empty meta line stays the literal `5 ball & 5 passive slots`. Loadout `<option>` labels stay the written strings.
- `freeFusePairs(catalog, held)` returns today's panel pairs: held ids in order, keep balls, then each pair `i < j` where `canFreeFuse` is true, as `{ a, b }`. The empty-copy branches stay in `PitView` (`balls.length < 2`, then zero pairs).

`oneAway`, `furtherTargets`, and `pairedHeld` stay as they are. Callers keep calling them.

### Two hooks, one provider

`port/src/bookState.tsx` keeps one provider and one `savePersistedState` effect.

- `useRun()` returns: `held`, `fusions`, `parked`, `loadout`, `slotNote`, `query`, `filter`, `rank`, `hideRisen`, `shelfSort`, `pitSort`, `selectedId`, `runFocus`, `helpOpen`, `helpTab`, `view`, `primaryId`, `secondId`, `dropAsk`, `searchInputRef`, `homeSearchRef`, `appVersion`, and the actions `toggleHeld`, `clearHeld`, `setLoadout`, `setView`, `setQuery`, `setFilter`, `setRank`, `setHideRisen`, `setShelfSort`, `setPitSort`, `setSelectedId`, `setRunFocus`, `setHelpOpen`, `setHelpTab`, `setPrimaryId`, `setSecondId`, `sendDuoToPit`, `splitFusion`, `restoreParked`, `noteDrop`, `takeReady`, `swapPair`, `fusePair`, `setDropAsk`, and the function that applies `resolveDrop`. It does not return updater state, Graphics Mode, Low-FX, UI Scale, `trayExpanded`, `fusedIds`, `makeView`, or `makeKind`.
- `useDesk()` returns: `version` (the string `Pit X Book v${appVersion}`), `updateState`, `updateStatus`, `updateBusy`, `updateEndpoint`, `checkForUpdate`, `installUpdate`, `lowFx`, `setLowFx`, `uiScale`, `setUiScale`, `trayExpanded`, `setTrayExpanded`, `graphicsInfo`, `graphicsNotice`, `graphicsRestartNeeded`, `saveGraphicsMode`, and `restartApp`. It does not return the run.
- `Page` calls both hooks. Tray calls both because it shows run items and the tray chrome. Pit, Lookup, Roster, and Home call `useRun()` only. Settings and `UiScaleStepper` call `useDesk()` only. Help calls `useRun()` for the dialog and `useDesk()` only inside `UiScaleStepper`.
- Do not export a hook that returns both bags. `useBookState` goes away.

`fusedIds` stays on the in-memory run because `takeReady` and `fuseOrEvolve` write it. No view reads it. It stays out of `savePersistedState`.

`makeView` and `makeKind` stay on the persisted record. The provider keeps writing the values loaded at startup, as it does today. They are not on `useRun()` or `useDesk()`.

### Key commands

`port/src/keys.ts` is a pure module. It does not touch `document`.

`interpretKey` inputs: `key`, `code`, `ctrl`, `meta`, `alt`, `shift`, the view, whether help is open, whether the target tag is `INPUT`, `SELECT`, or `TEXTAREA`, the target tag, whether the target's role is `separator`, whether `dropAsk` is open, whether the query is non-empty, the selected id or null, whether that id is held, the current UI Scale, and a shelf snapshot `{ ids: readonly string[]; columns: number }`.

`Page` still listens and does not call `stopPropagation`. For lookup arrows and Enter, `Page` measures the live shelf and passes the snapshot: ordered `data-shelf-item` ids. Tile width is the first tile's `offsetWidth + 8` when that width is greater than 0, otherwise 108. `columns` is `max(1, round(shelf.offsetWidth / tileWidth) || 1)`. If the shelf element is missing, the snapshot is `{ ids: [], columns: 1 }`.

First match wins:

UI Scale bounds are the exported constants in `port/src/storage.ts`: min 85, max 150, step 5, default 100.

1. If `(ctrl or meta) and not alt`: `+`, `=`, or `NumpadAdd` adds 5 only when scale is below 150, and `preventDefault` only then. `-`, `_`, or `NumpadSubtract` subtracts 5 only when scale is above 85, and `preventDefault` only then. `0` or `Numpad0` sets 100 only when scale is not already 100, and `preventDefault` only then. Each of these returns even when it does not change the scale. Any other key falls through.
2. Escape: if `dropAsk` is open, `clearDropAsk` and return. Help's own listener still runs, so when Help is also open this Escape also closes Help. If Help is open and `dropAsk` is not, `ignore` (do not clear the query). If the query is non-empty, `clearQuery`. Otherwise `clearSelection`.
3. If `key` is `?` and the target is not an input, select, or textarea: `preventDefault` and `toggleHelp`. Opening sets the tab with lookup → pit, run → run, cast → roster, anything else → home. Closing sets help closed.
4. If Help is open, or the target is an input, select, or textarea: `ignore`.
5. If the target role is `separator`: `ignore`.
6. If `key` is `/`: `preventDefault` and `focusFind`. `Page` performs it: when the view is home, focus and select `homeSearchRef` immediately and do not change view. Otherwise set the view to lookup and focus plus select `searchInputRef` after two animation frames.
7. `1`, `2`, and `3` set the filter to all, balls, and passives. They do not `preventDefault`.
8. `h`, `H`, or Space, when a selected id exists and ctrl/meta are not down: if the key is Space and the tag is `BUTTON`, `A`, or `SUMMARY`, `ignore`. Otherwise `preventDefault` and `toggleHeld`.
9. Backspace, when the query is empty and the selected id is held: `preventDefault` and `toggleHeld`.
10. Enter, when the view is lookup and nothing is selected: `selectShelf` of `ids[0]` when that id exists. No `preventDefault`. If `ids` is empty, `ignore`.
11. Arrow keys when the view is lookup: `preventDefault` even when `ids` is empty. The starting index is the selected id's index, or `0` when it is missing. Left -1, right +1, up `-columns`, down `+columns`. Clamp to `0 .. ids.length - 1`. `selectShelf` that id when it exists. An empty list leaves the selection unchanged.
12. Every other key returns `ignore`.

Help keeps its own document listener: Escape closes Help, and Tab cycles inside the sheet. It does not use `interpretKey`. The drop dialog keeps its own Escape and Tab handler.

`keyHelpRows` returns the Keys tab rows in today's order and wording, including the Shift-click pointer row that is not a keydown. Help renders that list. The rest of Help stays handwritten.

### Matchmaker

Roster keeps `handleSendDuo`, the second-click confirm, and the guide-row filter. Do not add a module for it.

## UI Surface Contract

No layout, color, type, motion, or copy change. `DESIGN.md` is not created. There is no art-direction change to record.

Reference `skills/ui-ux-standards/SKILL.md` and `skills/ui-ux-best-practices/SKILL.md`. Motion is unchanged, so `skills/motion-best-practices/SKILL.md` is not in scope.

- Hierarchy stays: Home, Ball Pit, In the Pit (Hero Loadout, Quick Add, Evolution Radar), Roster, Settings, Help, tray.
- Interactive states stay: drag highlight, drop dialog focus, shelf selection, ready and dim wells, disabled scale buttons at the ends of the range.
- The Keys tab shows the same ten rows, generated from `keyHelpRows`.
- Narrow split panes and `useSplitPane` stay as they are.

## Trust & Privacy Boundary

Reference `skills/security-standards/SKILL.md`.

- No new network, endpoint, updater, or secret. The existing updater and Graphics Mode commands stay behind `useDesk()` and are not modified.
- `resolveDrop`, the run readings, and `interpretKey` are pure. They do not log the run, the query, or keystrokes.
- `Page` remains the only adapter that reads shelf geometry. That geometry is not stored or sent.
- localStorage writes stay on the existing keys. No new key. No deletion of saved data.

## Data & Persistence Boundary

This is not a SQLite, PostgreSQL, Redis, or sync/outbox change. `skills/database-standards/SKILL.md` dialect rules are out of scope.

`loadPersistedState` and `savePersistedState` keep every current key, including `pitbook-make-view` and `pitbook-make-kind`. `fusedIds` stays memory-only. A reload restores the same fields as today.

## Testing Decisions

Test external behavior at the new interfaces. Do not render a view.

- `port/tests/engine.test.ts` already covers `readyRecipes` dedupe, `takeReady`, `swapPair`, and `fuseOrEvolve`. Add `resolveDrop` cases: same id ignores; `takeReady(dragId, slotId)` with `applied === true` applies and `clearAsk` is true; `applied === false` does not clear the ask and falls through; a `fuse:` drag id applies `placeHeld` with `clearAsk: false`; a forced-evolution pair returns swap with `clearAsk: true` and does not confirm; a non-evolution held ball pair returns `confirm`. Add `shelfReach` null on empty held, `benchSteps` marking seen before children, `slotSummary` numbers, and `freeFusePairs` order on a small fixture. `readyRecipes` remains the radar list.
- `port/tests/keys.test.ts` passes a fake shelf snapshot. Cover: scale at the max does not `preventDefault`; Escape with `dropAsk` and Help both open returns `clearDropAsk`; Escape with only Help open returns `ignore`; a separator role returns `ignore`; `/` on home is `focusFind` without a view change; arrow from a missing selection starts at index 0 so ArrowRight selects the second id; arrows on an empty snapshot `preventDefault` and do not select; Enter with a selection is `ignore`; `keyHelpRows` contains the Shift-click row.
- `port/tests/storage.test.ts` stays the persistence seam. Do not add a case unless a key write changes. It must not change.
- No view tests. No browser test.

Verification: `bun run check` at the repo root.

## Out of Scope

- Changing drop behavior, ready counts, dimming, bench steps, slot numbers, Home's empty line, or Help's prose.
- A second BookState provider.
- Deleting `makeView`, `makeKind`, or `fusedIds`.
- Moving column math or shelf measurement into PitBookEngine.
- Merging `stepPieces` into `benchSteps`.
- A Matchmaker send module.
- Tauri capabilities, the updater, Graphics Mode behavior, `App.css`, and ADR-0003.
- The security pass on the shell. That is a later pass.
