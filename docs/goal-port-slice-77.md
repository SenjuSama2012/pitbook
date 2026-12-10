/goal
# Goal: Pitbook port, slice 77

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-76.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

When a resize handle has focus, ArrowLeft and ArrowRight change a vertical gutter by 16 pixels. ArrowUp and ArrowDown change a horizontal gutter by 16 pixels. The 140 and 200 limits still hold. The shelf arrow keys do not run while the handle has focus.

## Phase 2

Verify in `docs/specs/port-slice-77-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. Focus Resize lookup and press ArrowLeft. The shelf width changes by 16 pixels and stays at least 140.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-78.md` and execute it.

## Out of scope

A new shortcut while the search box is focused.
