/goal
# Goal: Pitbook port, slice 10

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-9.md`

Run slices 4 through 9 first if You Can Make is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. One context. Rules stay in `src/book_logic.ts` via `port/src/core.ts`.

## Phase 1

You Can Make. On In the Pit, under the ready names, add the heading `You Can Make`. The note under it is `Green is ready. Drop one ball on another to fuse them.`

Two view chips: `Split` starts pressed, `One` is the other. Two show chips, visible only when `One` is pressed: `Balls` starts pressed, `Passives` is the other. `Split` lists balls and passives. `One` lists only the pressed kind.

A card is included when `isReady` is true for that recipe. Show the result `name` once. Ready cards are marked ready. A recipe that is not ready is not a card in this slice.

## Phase 2

Verify in `docs/specs/port-slice-10-report.md` with the usual four commands. Hold Bleed and Vampire. Vampire Lord is ready. Press One, then Passives, and Vampire Lord leaves the list.

Local commit allowed. Do not push. Then execute `docs/goal-port-slice-11.md`.

## Out of scope

Drag and drop, gutters, a second store, and edits to `src/book_logic.ts`.
