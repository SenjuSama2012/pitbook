/goal
# Goal: Pitbook port, slice 39

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-38.md`

Run earlier goals first if the shell still prints a `View:` line. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. One context. Do not edit `index.html` or `app.css`. Do not remove the local fonts.

## Phase 1

Take the proof lines off the page. The four sample lines `Besley`, `Silkscreen`, `Atkinson`, and `Atkinson Bold` are gone. The line `View: {view}` is gone. The document title stays `Pit X Book`. The heading `Pit X Book` may stay. Home, Ball Pit, In the Pit, Roster, and Settings still open.

## Phase 2

Verify in `docs/specs/port-slice-39-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. The page text does not include `Atkinson Bold` or `View: home`. Ball Pit still opens.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-40.md` and execute it.

## Out of scope

A new theme, copying `app.css` whole, and an update host.
