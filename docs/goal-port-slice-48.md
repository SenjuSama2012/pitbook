/goal
# Goal: Pitbook port, slice 48

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-47.md`

Run earlier goals first if Ball Pit has no split between the shelf and the bench. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. The limits are the ones in the gutter handler in `src/app.ts`: edge minimum 140, the other side minimum 200. Do not edit that file. Do not add a library.

## Phase 1

Ball Pit has a separator between the shelf and the bench. Its accessible name is `Resize lookup`. Dragging it changes the shelf width. The shelf does not go below 140 pixels. The bench does not go below 200. The separator can take keyboard focus. In the Pit does not gain a gutter in this slice.

## Phase 2

Verify in `docs/specs/port-slice-48-report.md` with the usual four commands. The separator is present on Ball Pit. After a drag toward the bench, the shelf is still at least 140 pixels wide.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-49.md` and execute it.

## Out of scope

A gutter on In the Pit or Roster, and a drag library.
