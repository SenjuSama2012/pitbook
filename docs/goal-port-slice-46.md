/goal
# Goal: Pitbook port, slice 46

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-45.md`

Run earlier goals first if the bench is still a stack of plain paragraphs. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Keep the forecast sentences from slice 27. Do not edit `src/app.ts`.

## Phase 1

The bench has two states. With nothing held, it says `Click the balls you have. What you can make, and what you are one piece from, shows up here.` With something held, `Ready Now`, `One Away`, `If You Pick`, and `Two Away` stay above the selected item. The selected item shows its picture, its name in Besley, the description as a sentence, `Made from`, and `Used in`. Have is `--ok`. Need is `--miss`. `Laser` stays the label for an `{ any }` ingredient. Clicking a forecast name still selects that item.

## Phase 2

Verify in `docs/specs/port-slice-46-report.md` with the usual four commands. With nothing held, the empty sentence is present. Hold Bleed, select Vampire Lord, and Bleed is green while Vampire is rose.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-47.md` and execute it.

## Out of scope

A new bench sentence, and the pit columns.
