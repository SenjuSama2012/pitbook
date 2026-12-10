/goal
# Goal: Pitbook port, slice 55

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-54.md`

Run earlier goals first if two held balls still fuse only through the Fuse buttons. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Dragging calls the same notes as `placeOnSlot` in `src/app.ts`. Do not write new notes. Do not add a drag library. Do not edit that file.

## Phase 1

A held ball can be dragged onto another held ball. That opens the existing dialog titled `Confirm`, with the line `{name} on {name}. Fuse them, or just swap?` Cancel and Escape leave `held` unchanged. Fuse on Bleed and Vampire still becomes Vampire Lord. Fuse on a pair `mustEvolve` rejects still becomes one free-fusion slot. Dragging a passive onto a ball slot says `Balls go in the ball row. Passives go in the passive row.` Dragging a ball onto a fused slot says `That slot is a fusion. Double-click it to split it.` The Fuse buttons from slice 19 still work.

## Phase 2

Verify in `docs/specs/port-slice-55-report.md` with the usual four commands. Drag Bleed onto Burn, press Cancel, and both stay held. Drag Bleed onto Vampire and Fuse. The held name is Vampire Lord.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-56.md` and execute it.

## Out of scope

A drag library, and new note copy.
