/goal
# Goal: Pitbook port, slice 69

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-68.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

Selecting a shelf well scrolls it into the nearest visible position, as `select` does in `src/app.ts`. Arrow keys that move to a well below the fold bring that well into view. The selection does not jump the whole page to the top.

## Phase 2

Verify in `docs/specs/port-slice-69-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. Arrow down until the selected well would be below the shelf. Its top is inside the shelf's visible box.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-70.md` and execute it.

## Out of scope

A new scroll library.
