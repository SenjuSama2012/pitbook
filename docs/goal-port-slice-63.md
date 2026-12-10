/goal
# Goal: Pitbook port, slice 63

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-62.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

The Risen mark is the `.risen-mark` diamond: 7 by 7 pixels, brass, rotated 45 degrees, sitting on the well. Its title stays `Risen Ballbylon`. Hide Risen still removes Beast.

## Phase 2

Verify in `docs/specs/port-slice-63-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. Beast's mark is 7 by 7 and its title is Risen Ballbylon. With Hide Risen pressed, Beast is absent.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-64.md` and execute it.

## Out of scope

A new DLC flag.
