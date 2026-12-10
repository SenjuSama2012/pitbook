/goal
# Goal: Pitbook port, slice 37

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-36.md`

Run earlier goals first if the tray is missing on Home. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Follow `renderTray` in `src/app.ts`. Do not edit that file.

## Phase 1

The tray shows pictures, not only names. Each held ball, each free fusion, and each ready result uses its catalog image through `PitText.safeSrc`. A rejected path draws no image. When nothing is held and no fusion is stored, the held row says `None yet`. The Ready row is absent when nothing is ready, and present when a result is ready. Clicking a tray picture selects that id. Clicking a ready picture opens Ball Pit on that result. Clear still clears the run, including free fusions and parked ids.

## Phase 2

Verify in `docs/specs/port-slice-37-report.md` with the usual four commands. With nothing held, the tray says `None yet` and has no Ready row. Hold Bleed and the tray image address ends in `bleed.png`. Hold Vampire too and the Ready row shows Vampire Lord.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-38.md` and execute it.

## Out of scope

A second tray, and a new image host.
