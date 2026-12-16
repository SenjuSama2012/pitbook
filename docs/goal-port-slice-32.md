/goal
# Goal: Pitbook port, slice 32

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-31.md`

Run earlier goals first if `/`, `?`, `1`, `2`, `3`, and `H` are missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Follow the `keydown` listener in `src/app.ts`. Do not steal keys while the search box, a select, or Help is focused, except Escape.

## Phase 1

Arrow keys move the Ball Pit selection. The column count is the shelf width divided by 108, and at least 1. Left and right move one item. Up and down move one row. Enter selects the current item. Space and Backspace toggle that item in `held` when the search is empty, the same as `H`. Escape closes the fuse dialog first, then Help, then clears the search, then clears the selection. `?` toggles Help. The keys from slice 16 still work.

## Phase 2

Verify in `docs/specs/port-slice-32-report.md` with the usual four commands. On Ball Pit, ArrowRight changes the selected name. Enter keeps that name on the bench. Space holds it. Escape with an empty search clears the selection. `?` while Help is open closes Help.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-33.md` and execute it.

## Out of scope

New shortcuts, and binding keys while the search box is focused.
