/goal
# Goal: Pitbook port, slice 12

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-11.md`

The help line already says the slots stay filled when you go Home. This slice makes that true on the port shell. Run earlier goals first if `held` does not exist. Do not wait for a paste.

Write a short spec, run Goldfish, then implement.

## Phase 1

Tray. On every view, including Home, show a row labeled `In the Pit` with the held names, and a `Clear` button that empties `held`. When at least one ready result exists, show a second row labeled `Ready` with those names. Home does not clear `held`.

## Phase 2

Verify in `docs/specs/port-slice-12-report.md` with the usual four commands. Mark Bleed held, go Home, and Bleed is still in the tray.

Local commit allowed. Do not push. Then execute `docs/goal-port-slice-13.md`.

## Out of scope

localStorage, a second store, and edits to `index.html`.
