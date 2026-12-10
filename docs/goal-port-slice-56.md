/goal
# Goal: Pitbook port, slice 56

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-55.md`

Run earlier goals first if a ready pair looks the same as any other held ball. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. The set is `pairedIds` in `src/app.ts`. Do not edit that file.

## Phase 1

A held id that is an ingredient of a ready recipe is marked paired on its pit icon and on its slot. Hold only Bleed. Bleed is not paired. Hold Vampire too. Bleed and Vampire are both paired, because Vampire Lord is ready. After they become Vampire Lord, Vampire Lord is not paired unless it is an ingredient of another ready recipe. The mark is visible. It does not change `held`.

## Phase 2

Verify in `docs/specs/port-slice-56-report.md` with the usual four commands. The Bleed-only check and the both-held check are in the report. Name the mark in the report.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-57.md` and execute it.

## Out of scope

A new ready rule, and pairing characters.
