/goal
# Goal: Pitbook port, slice 72

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-71.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

Each roster portrait is a square frame, at least 84 pixels, with the short name under it. On a wide window the grid and the sheet are two columns. On a window 1100 pixels or narrower they stack. Shift-click and the starter button still behave as slices 30 and 31 require.

## Phase 2

Verify in `docs/specs/port-slice-72-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. The Warrior portrait contains `characters/` and the short name is Warrior. At 800 pixels the sheet is below the grid.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-73.md` and execute it.

## Out of scope

New character art.
