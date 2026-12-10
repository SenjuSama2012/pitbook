/goal
# Goal: Pitbook port, slice 28

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-27.md`

Run earlier goals first if search does not match ingredient names. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Use the `norm` and `rank` functions in `visibleItems` from `src/app.ts`. Do not edit that file.

## Phase 1

Search ignores case and strips characters that are not letters or digits before it compares. An empty query keeps the current shelf sort. A non-empty query sorts by rank, then name. A name that starts with the query ranks before a name that merely contains it, then a description match, then an ingredient-only match. `Vampire` still keeps Vampire Lord. `zzzz-not-a-ball` still shows `Nothing named that.`

## Phase 2

Verify in `docs/specs/port-slice-28-report.md` with the usual four commands. Search `vamp`. The first listed name starts with Vampire. A description-only match, if one is on the page, is after every name match. Name that later row in the report.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-29.md` and execute it.

## Out of scope

A new catalog field, and changing which items match.
