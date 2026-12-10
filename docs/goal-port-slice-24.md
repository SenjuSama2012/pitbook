/goal
# Goal: Pitbook port, slice 24

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-23.md`

Run earlier goals first if You Can Make has no Ready cards. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. One context. Use `isReady` from the existing book core. Do not edit `src/book_logic.ts`.

## Phase 1

You Can Make gains the bands from `renderPit`. `Ready` stays the recipes `isReady` accepts. `One Piece Away` is every other recipe missing exactly one ingredient. Each piece on the card says `Have` or `Need`. Hold only Bleed. Vampire Lord is under `One Piece Away`, with Bleed as `Have` and Vampire as `Need`, and it is not under `Ready`. Hold Vampire too and Vampire Lord moves to `Ready`. Split and One still filter by kind the way slice 10 required.

## Phase 2

Verify in `docs/specs/port-slice-24-report.md` with the usual four commands. The Bleed-only check and the both-held check are in the report.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-25.md` and execute it.

## Out of scope

The reach percent, the top-line band, and a new formula for readiness.
