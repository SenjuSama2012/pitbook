/goal
# Goal: Pitbook port, slice 53

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-52.md`

Run earlier goals first if Help is still a block in the page flow. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. The dialog copy stays the copy from slice 9. Do not write new help sentences.

## Phase 1

Help is a layer over the page, with role `dialog`, title `Help`, and the five tabs in order: `Home`, `Ball Pit`, `In the Pit`, `Roster`, `Keys`. `Home` starts pressed. `Close` and Escape close it and return focus to the Help control. `?` still toggles it. Keys still includes `Find` and `This help`. The dropped-row note from slice 34 stays at the bottom. The page behind the dialog does not scroll the dialog off the screen.

## Phase 2

Verify in `docs/specs/port-slice-53-report.md` with the usual four commands. Open Help. The dialog is on top of the page, Home is pressed, and Close returns focus to Help.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-54.md` and execute it.

## Out of scope

New help pages, and a second dialog.
