/goal
# Goal: Pitbook port, slice 15

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-14.md`

Run earlier goals first if Ball Pit search only matches name and description. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Do not edit `src/app.ts`.

## Phase 1

Ingredient search. The Ball Pit search also matches an item when a recipe that results in that item has an ingredient whose catalog name contains the query. An `{ any: string[] }` ingredient matches the word `Laser`, the same label `tokenName` uses. Name and description matches stay. Empty query still shows the filtered list. No match still shows `Nothing named that.`

## Phase 2

Verify in `docs/specs/port-slice-15-report.md` with the usual four commands. Search `Vampire` and Vampire Lord remains in the list because Bleed plus Vampire makes it. Search `zzzz-not-a-ball` and the empty sentence shows.

Local commit allowed. Do not push. Then execute `docs/goal-port-slice-16.md`.

## Out of scope

A new search field, and edits to `catalog.js`.
