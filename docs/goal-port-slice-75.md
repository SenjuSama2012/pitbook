/goal
# Goal: Pitbook port, slice 75

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-74.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

`Ready Now` and `If You Pick` show the catalog picture beside the name. Clicking the picture selects that item, same as clicking the name. `Two Away` shows `Needs` and `And` with the missing pictures dimmed.

## Phase 2

Verify in `docs/specs/port-slice-75-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. Hold Bleed. The If You Pick row for Vampire includes an image whose address ends in vampire.png.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-76.md` and execute it.

## Out of scope

A new forecast group.
