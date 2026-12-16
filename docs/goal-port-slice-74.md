/goal
# Goal: Pitbook port, slice 74

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-73.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

The header stays at the top while the shelf, the pit, or the roster scrolls. The search box, the count, and Help remain reachable. The count uses Silkscreen. The tray stays at the bottom.

## Phase 2

Verify in `docs/specs/port-slice-74-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. Scroll the Ball Pit shelf. The header is still at the top of the viewport and the count is Silkscreen.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-75.md` and execute it.

## Out of scope

A second header.
