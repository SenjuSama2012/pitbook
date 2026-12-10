/goal
# Goal: Pitbook port, slice 13

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-12.md`

Run earlier goals first if In the Pit has no list. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. One context. The lookup rank and sort stay independent.

## Phase 1

Pit sort and rank. On In the Pit, under the title `Mark What You Have`, add Sort chips `Game` and `A to Z`, and a Rank select `All ranks`, `Base`, `Evolved`, `Top line`. These are `pitSort` and `pitRank` on the existing context. Defaults are `game` and `all`. They do not change `shelfSort` or the Ball Pit rank.

`game` keeps file order. `az` sorts by `name`. Rank uses `depthOf` the same way Ball Pit does. The list still includes balls and passives and still respects `slotCap`.

## Phase 2

Verify in `docs/specs/port-slice-13-report.md` with the usual four commands. On In the Pit, press A to Z and confirm the first ball name is not the file-order first name. Ball Pit's sort chip stays on Game.

Local commit allowed. Do not push. Then execute `docs/goal-port-slice-14.md`.

## Out of scope

A second store, and edits to `src/app.ts`.
