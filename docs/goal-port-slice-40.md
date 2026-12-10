/goal
# Goal: Pitbook port, slice 40

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-39.md`

Run earlier goals first if the proof lines are still on the page. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the color tokens from `:root` in `app.css`. Do not copy the rest of that file. Do not edit `app.css`.

## Phase 1

The port page uses these tokens: `--ground` `#1a1216`, `--felt` `#24181c`, `--ink` `#fff1ff`, `--brass` `#f7b57f`, `--brass-dim` `#c9a8a0`, `--line` `#a1652f`, `--blood` `#c1742c`, `--well` `#181315`, `--ok` `#7dffb3`, `--miss` `#ffb4b8`. The page background is `--ground`. The text is `--ink`. Have and ready marks use `--ok`. Need and miss marks use `--miss`. Body text is Atkinson. The version line is Silkscreen. Door names are Besley. `--ts` from slice 35 stays.

## Phase 2

Verify in `docs/specs/port-slice-40-report.md` with the usual four commands. The computed background of the page is `rgb(26, 18, 22)`. The computed color of the page text is `rgb(255, 241, 255)`.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-41.md` and execute it.

## Out of scope

Copying layout rules from `app.css`, and a new palette.
