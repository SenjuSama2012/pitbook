/goal
# Goal: Pitbook port, slice 73

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-72.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

The Help layer covers the viewport. The dialog's tabs and Close stay visible while the help text scrolls inside the dialog. The dialog does not grow past the viewport. Escape and `?` still close it, and focus returns to Help.

## Phase 2

Verify in `docs/specs/port-slice-73-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. Open Help, scroll the keys list, and Close is still visible. Escape closes the dialog.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-74.md` and execute it.

## Out of scope

New help copy.
