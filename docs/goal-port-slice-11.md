/goal
# Goal: Pitbook port, slice 11

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-10.md`

Run the earlier goals first if In the Pit cannot hold two balls. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. One context. Do not edit `src/book_logic.ts`.

## Phase 1

Fuse or swap. On In the Pit, choosing a held ball and then another held ball opens the dialog already titled `Confirm` in `index.html`. The line is the one in `src/app.ts`: the first ball's name, ` on `, the second ball's name, `. Fuse them, or just swap?`

Buttons: `Fuse`, `Swap`, `Cancel`. Escape and Cancel close the dialog and leave `held` unchanged. Swap exchanges their order in `held`. Fuse replaces the two ids with the recipe `result` when `mustEvolve` of those two ids is true and a ball recipe has those two string ingredients. If no such recipe exists, Fuse does not change `held` and the dialog closes. A fused id held again cannot be the first pick of another fuse.

## Phase 2

Verify in `docs/specs/port-slice-11-report.md` with the usual four commands. Hold Bleed and Vampire, fuse them, and the held name becomes Vampire Lord. Cancel on a second pair leaves both names.

Local commit allowed. Do not push. Then execute `docs/goal-port-slice-12.md`.

## Out of scope

Drag and drop, a second store, and a new dialog title.
