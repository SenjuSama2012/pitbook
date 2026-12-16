/goal
# Goal: Pitbook port, slice 51

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-50.md`

Run earlier goals first if the tray sits in the middle of the page. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. The tray is the footer in `index.html`. Do not edit that file.

## Phase 1

The tray is a footer on every view, under the page, not between the header and the list. The held row is labeled `In the Pit`. It shows pictures for held balls and free fusions. With nothing held and no fusion, it says `None yet`. The Ready row is absent until a result is ready, then it is labeled `Ready` and shows that result's picture. `Clear` clears held, fusions, and parked ids. Clicking a ready picture still opens Ball Pit on that result.

## Phase 2

Verify in `docs/specs/port-slice-51-report.md` with the usual four commands. On Home with nothing held, the footer says `None yet` and has no Ready row. Hold Bleed and the footer image ends in `bleed.png`.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-52.md` and execute it.

## Out of scope

A second tray, and moving Clear off the footer.
