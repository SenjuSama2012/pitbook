/goal
# Goal: Pitbook port, slice 42

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-41.md`

Run earlier goals first if the header has no search box. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Follow the controls block in `index.html`. Do not edit that file.

## Phase 1

The header also holds `All`, `Balls`, `Passives`, `Hide Risen`, `Rank`, `Sort` with `Game` and `A to Z`, the count, `Help`, and `Text` with `Compact`, `Game`, and `Large`. These are the same controls the pages already use. They are not a second copy. The count is how many shelf rows are visible on Ball Pit, and how many characters match on Roster. `Sort` is hidden while the view is In the Pit, matching `.app.is-run .wiki-sort` in `app.css`. Pit sort and rank stay on In the Pit.

## Phase 2

Verify in `docs/specs/port-slice-42-report.md` with the usual four commands. On Ball Pit the count is a number and Sort is visible. On In the Pit the Sort pair is not visible. Pressing `2` still presses `Balls`.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-43.md` and execute it.

## Out of scope

Restyling the home doors, and a second rank select.
