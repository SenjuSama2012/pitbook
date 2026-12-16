/goal
# Goal: Pitbook port, slice 16

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-15.md`

The Keys help page already lists these shortcuts. This slice makes them work on the port shell. Run earlier goals first if Help has no Keys tab. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Do not steal keys while the search box, a select, or the help dialog is focused, except Escape.

## Phase 1

Keys. `/` focuses the search box. `1` sets the show filter to `all`, `2` to `balls`, `3` to `passives`. `?` opens Help. Escape, when Help is closed, clears the search text. Escape, when Help is open, still only closes Help. `H` toggles the selected catalog id in `held` when a Ball Pit item is selected and the search is empty.

## Phase 2

Verify in `docs/specs/port-slice-16-report.md` with the usual four commands. Press `?` and Help opens. Press `2` and Balls is pressed. Press `/` and the search box is focused.

Local commit allowed. Do not push. Then execute `docs/goal-port-slice-17.md`.

## Out of scope

Arrow-key movement, and a second help list.
