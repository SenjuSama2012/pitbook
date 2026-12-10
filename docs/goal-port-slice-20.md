/goal
# Goal: Pitbook port, slice 20

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-19.md`

Run earlier goals first if no free-fusion slot exists. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. One context. No new store. Do not edit `index.html`, `src/book_logic.ts`, or `src/store.ts`.

## Phase 1

Split a free fusion. `splitFusion` in `src/app.ts` removes that fusion and puts both ball ids back into `held` when a ball slot is open for each. The note is `Split. Both balls are back, if a slot was open.` Double-click the fused slot, and also offer a button labeled `Split` on that slot. Vampire Lord is an evolution result, not a `fuse:` id, and Split does not apply to it. Write `pitbook-fusions` again. Do not invent a key.

## Phase 2

Verify in `docs/specs/port-slice-20-report.md` with the usual four commands. Split the free fusion from slice 19. Both names are held again, the fused slot is gone, and the note is the sentence above.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-21.md` and execute it.

## Out of scope

Parking overflow, a new key, and edits to `src/book_logic.ts`.
