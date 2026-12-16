/goal
# Goal: Pitbook port, slice 14

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-13.md`

Run earlier goals first if the bench has no Made from list. Do not wait for a paste.

Write a short spec, run Goldfish, then implement.

## Phase 1

Pieces in this run. On a Made from row, each ingredient name is green `#7dffb3` when that id is in `held`, and rose `#ffb4b8` when it is not. Those are the existing `--ok` and `--miss` values. A `{ any: string[] }` ingredient is green when any of those ids is held, because that is how `satisfied` treats `any`.

## Phase 2

Top line steps. When the selected item's depth from `depthOf` is 2 or more, under the description list every recipe step back to a base item, in order, using catalog names. A base item lists no steps.

## Phase 3

Verify in `docs/specs/port-slice-14-report.md` with the usual four commands. Select Vampire Lord with Bleed held and Vampire not held. Bleed is green and Vampire is rose. Select a base ball and the step list is empty.

Local commit allowed. Do not push. Then execute `docs/goal-port-slice-15.md`.

## Out of scope

New colors, and edits to `app.css`.
