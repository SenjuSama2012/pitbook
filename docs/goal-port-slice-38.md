/goal
# Goal: Pitbook port, slice 38

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-37.md`

This is the last queued slice. No goal file follows it.

Run earlier goals first if In the Pit is one long column with no panes. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. The pane control is the one on `.pane-fold` in `src/app.ts`. Do not edit that file.

## Phase 1

In the Pit has three panes: `Mark What You Have`, `In the Pit`, and `You Can Make`. Each has a button labeled `Fold`. Pressing it folds that pane and the button says `Open` with `aria-expanded` false. Pressing `Open` shows the pane again and the button says `Fold` with `aria-expanded` true. Folding one pane leaves the other two open. Home, Ball Pit, Roster, and Settings do not gain fold buttons.

## Phase 2

Verify in `docs/specs/port-slice-38-report.md` with the usual four commands. Fold `You Can Make` and its cards are hidden. Open it and Vampire Lord's ready card can show again after Bleed and Vampire are held. The other two headings stay visible while it is folded.

Do not push. Do not open a pull request. Local commits of this slice are allowed.

No further goal file is queued. Stop after the report. The update host URL and the minisign public key are still missing. There is no slice 39.

## Out of scope

Draggable pane gutters, an update host, a signing key, replacing `index.html`, and a new CI workflow.
