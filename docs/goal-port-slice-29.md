/goal
# Goal: Pitbook port, slice 29

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-28.md`

Run earlier goals first if Hide Risen does not exist. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. `pitbook-hide-risen` is already the key. Do not invent another.

## Phase 1

A catalog item with `dlc` true shows a mark whose title is `Risen Ballbylon` on Ball Pit and on In the Pit. Hide Risen removes those items from both lists. Beast is `dlc` true. With the chip pressed, Beast is absent from both. With the chip released, Beast is present and carries the mark. The saved value stays `1` only while the chip is pressed.

## Phase 2

Verify in `docs/specs/port-slice-29-report.md` with the usual four commands. The pressed and released Beast checks are in the report.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-30.md` and execute it.

## Out of scope

A new DLC flag, and hiding Risen characters. Hide Risen is the item list.
