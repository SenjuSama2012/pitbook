/goal
# Goal: Pitbook port, slice 34

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-33.md`

Run earlier goals first if Help has no tabs. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Read `catalog.dropped` from the parsed catalog. Do not edit `catalog.js`.

## Phase 1

Help shows the dropped-row note from `src/app.ts`. When `dropped` has entries, the note is `Left out {n} rows that did not parse into a recipe.` When it is missing or empty, the note is an empty string. Do not invent dropped ids. Descriptions shown in the plaque and the bench use the sentence rule from slice 23. `tormenters-mask` still displays as `Tormentor's Mask` everywhere a catalog name is shown.

## Phase 2

Verify in `docs/specs/port-slice-34-report.md` with the usual four commands. Record whether the dropped note is empty or the count sentence, and that it matches `catalog.dropped`. Search the shell for `Tormentor's Mask` if that id is in the catalog.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-35.md` and execute it.

## Out of scope

Repairing dropped rows, and editing `catalog.js`.
