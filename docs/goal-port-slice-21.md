/goal
# Goal: Pitbook port, slice 21

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-20.md`

Run earlier goals first if loadouts do not change `slotCap`. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. One context. Reads of `pitbook-parked` go through `PitStore.idList`. Do not edit `src/store.ts`. Do not invent a key.

## Phase 1

Balls that do not fit wait under the slots. Copy `refitSlots` from `src/app.ts`. The heading is `Doesn't fit`. The sentence is `This character has no room. Switch back and they return if a slot is open.` Hoary keeps two balls. A third held ball moves here. Ballbearer has no passive slots, so held passives move here. The note when the cap is zero is `This character has no ball slots.` or `This character has no passive slots.` Clicking a parked id with no room sets `No room for that on this character.` Switching back to Standard returns each parked id that fits. Save `pitbook-parked` as a JSON array of id strings. A stored `{` does not throw.

## Phase 2

Verify in `docs/specs/port-slice-21-report.md` with the usual four commands. Hold three balls, choose Hoary, and the third name is under `Doesn't fit`. Choose Standard and it is held again.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-22.md` and execute it.

## Out of scope

A new key, rewriting `slotCap`, and edits to `src/book_logic.ts`.
