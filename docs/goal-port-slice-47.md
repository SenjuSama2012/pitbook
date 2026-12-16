/goal
# Goal: Pitbook port, slice 47

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-46.md`

Run earlier goals first if In the Pit is one scrolling column on a wide window. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. The break is the one in `app.css` at `max-width: 1100px`. Do not edit that file.

## Phase 1

On a window wider than 1100 pixels, In the Pit shows three columns: `Mark What You Have`, `In the Pit`, and `You Can Make`. On a window 1100 pixels wide or narrower, those three stack. Fold still hides only the body of the pane whose button was pressed. The slot counts, the plaque, and the make bands stay as slices 22 through 26 left them.

## Phase 2

Verify in `docs/specs/port-slice-47-report.md` with the usual four commands. At a wide width the three headings sit side by side. At 800 pixels wide they stack, and folding `You Can Make` still hides its cards.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-48.md` and execute it.

## Out of scope

The resize gutter, which is the next slice.
