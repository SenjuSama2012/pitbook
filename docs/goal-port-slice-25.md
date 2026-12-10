/goal
# Goal: Pitbook port, slice 25

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-24.md`

Run earlier goals first if One Piece Away is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy `analyze`, `reachPercent`, and `roomOk` from `src/app.ts`. Do not invent a scoring formula. Do not edit `src/app.ts`.

## Phase 1

Each You Can Make card shows a reach line. A ready card says `Ready` and the percent. `reachPercent` returns 100 when `picks` is 0, so a ready Vampire Lord says `Ready 100%`. A card that is one piece away says `Reach` and that percent. A plan that does not fit the current slot cap says `No Room`. Ballbearer has no passive slots, so a passive card says `No Room`.

## Phase 2

Verify in `docs/specs/port-slice-25-report.md` with the usual four commands. Bleed and Vampire held: the Vampire Lord card includes `Ready 100%`. Bleed only: the same card includes `Reach` and does not include `Ready 100%`.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-26.md` and execute it.

## Out of scope

A different percent formula, and the Ball Pit forecast.
