/goal
# Goal: Pitbook port, slice 49

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-48.md`

Run earlier goals first if the slot bands are still loose buttons. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. The row is the `.five` block from `renderPit` in `src/app.ts`. Do not edit that file.

## Phase 1

Each slot band is a row of frames, at most five across. Filled frames show the picture and the name. Empty frames are visible out to the cap. A free fusion frame shows both pictures and the name `{name} + {name}`. The headings stay `Balls {count}/{cap}` and `Passives {count}/{cap}`. Ballbearer still has no passive band. Double-click and `Split` still split a free fusion.

## Phase 2

Verify in `docs/specs/port-slice-49-report.md` with the usual four commands. Standard with nothing held shows five empty ball frames and five empty passive frames. Bleed + Burn still occupies one ball frame.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-50.md` and execute it.

## Out of scope

Restyling the You Can Make cards, which is the next slice.
