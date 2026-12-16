/goal
# Goal: Pitbook port, slice 9

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-8.md`

If Help only shows the home paragraphs, this is the next slice. If slices 4 through 8 are missing, run those goal files in order first. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. One context. No new store. Do not edit `index.html`.

## Phase 1

Help tabs. The dialog already titled `Help` gains the five tabs from `index.html`, in order: `Home`, `Ball Pit`, `In the Pit`, `Roster`, `Keys`. `Home` starts pressed. Each tab shows only the copy already in that `data-help-page`. Do not write new sentences. `Close` and Escape still close the dialog and return focus to `Help`.

## Phase 2

Verify in `docs/specs/port-slice-9-report.md`: `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, `bun run check`. Open Help, press Keys, and confirm the list includes `Find` and `This help`.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-10.md` and execute it.

## Out of scope

New help copy, an update host, a signing key, and edits to `index.html` or `src/book_logic.ts`.
