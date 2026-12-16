/goal
# Goal: Pitbook port, slice 27

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-26.md`

Run earlier goals first if the Ball Pit bench does not show the selected item. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy the forecast groups from `renderForecast` in `src/app.ts`. Do not edit that file.

## Phase 1

When Ball Pit has nothing held, the bench says `Click the balls you have. What you can make, and what you are one piece from, shows up here.` When something is held, the bench shows the forecast above the selected item. `Ready Now` lists ready results. If none are ready, the line is `Nothing is ready yet. The next picks are below.` `One Away` groups the missing piece under `If You Pick`. `Two Away` lists at most 16 recipes that are missing two pieces and already have one piece, each with `Needs` and `And`. Clicking a forecast name selects that catalog id. You Can Make on In the Pit stays as slices 24 through 26 left it.

## Phase 2

Verify in `docs/specs/port-slice-27-report.md` with the usual four commands. With nothing held, the empty sentence is present. Hold Bleed and the bench shows `One Away` with Vampire under `If You Pick`.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-28.md` and execute it.

## Out of scope

A new search index, and edits to the You Can Make bands.
