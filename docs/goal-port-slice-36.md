/goal
# Goal: Pitbook port, slice 36

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-35.md`

Run earlier goals first if slot bands and free fusions are missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. These notes are the ones in `placeOnSlot` in `src/app.ts`. Do not write new notes. Clicking is enough. Do not add a drag library.

## Phase 1

Wrong drops get the existing notes. Putting a passive on a ball slot, or a ball on a passive slot, says `Balls go in the ball row. Passives go in the passive row.` Dropping a free fusion onto another held ball says `A fused ball cannot fuse again.` Dropping a ball onto a fused slot says `That slot is a fusion. Double-click it to split it.` Asking a free fusion to land in the passive row says `Fusions go in a ball slot.` The fuse dialog from slice 11 still handles two held balls.

## Phase 2

Verify in `docs/specs/port-slice-36-report.md` with the usual four commands. Put a passive on a ball slot and the first sentence appears. Drop a ball on a fused slot and the double-click sentence appears.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-37.md` and execute it.

## Out of scope

A drag-and-drop library, and new note copy.
