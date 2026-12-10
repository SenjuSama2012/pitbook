/goal
# Goal: Pitbook port, slice 57

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-56.md`

Run earlier goals first if a hash does not select a ball. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. The rule is the hash check in `src/app.ts`. Do not edit that file. Do not add a router.

## Phase 1

When the hash is a catalog id, open Ball Pit and select that item. `#bleed` selects Bleed. A hash that is not a catalog id does not change the view and does not select an item. The hash is not written when the selection changes. Do not invent a second address scheme.

## Phase 2

Verify in `docs/specs/port-slice-57-report.md` with the usual four commands. Open `#bleed`. Ball Pit is showing and Bleed is selected. Open `#zzzz`. The view stays where it was, and no item named zzzz is selected.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-58.md` and execute it.

## Out of scope

A router, and writing the hash on every click.
