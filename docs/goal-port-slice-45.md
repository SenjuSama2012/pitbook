/goal
# Goal: Pitbook port, slice 45

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-44.md`

Run earlier goals first if Ball Pit is still a plain text list. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. The well is the `.well` block in `app.css`. Copy the well, not the whole file. Do not edit `app.css`.

## Phase 1

The Ball Pit shelf is a grid of wells. Each well shows the catalog image, the catalog name, and a Risen mark titled `Risen Ballbylon` when `dlc` is true. A selected well is visually distinct. A held well is visually distinct. The grid column is about 108 pixels wide so Arrow keys still move by `width / 108`. Hide Risen still removes Beast. Search, rank, and sort still change which wells show.

## Phase 2

Verify in `docs/specs/port-slice-45-report.md` with the usual four commands. Bleed's well image ends in `bleed.png`. Beast's well has the Risen title. ArrowRight still changes the selected well.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-46.md` and execute it.

## Out of scope

The bench layout, which is the next slice, and a new image size.
