/goal
# Goal: Pitbook port, slice 66

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-65.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

In the Pit has a separator between Mark What You Have and the slots, and another between the slots and You Can Make. Each is named `Resize pit`. Dragging one changes that pane. A pane does not go below 140 pixels. The other side does not go below 200. Under 1100 pixels the separators resize by row, matching the gutter rule in `app.css`. Do not add a library.

## Phase 2

Verify in `docs/specs/port-slice-66-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. Both separators are present. A drag leaves the touched pane at least 140 pixels.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-67.md` and execute it.

## Out of scope

A gutter on Roster.
