/goal
# Goal: Pitbook port, slice 61

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-60.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

The four home doors use the `.door` measurements from `app.css`: a bordered block, the name in Besley, the line in Atkinson. They stay in a row on a wide window and wrap when the window is narrow. Clicking one still opens that view.

## Phase 2

Verify in `docs/specs/port-slice-61-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. Each door name is Besley. Clicking Settings still opens Settings.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-62.md` and execute it.

## Out of scope

A fifth door.
