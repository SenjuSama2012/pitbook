/goal
# Goal: Pitbook port, slice 41

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-40.md`

Run earlier goals first if the five modes are not in one row. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. The header order is the one in `index.html`. Do not edit that file.

## Phase 1

One header holds the modes, in order: `Home`, `Ball Pit`, `In the Pit`, `Roster`, `Settings`. The open mode is `aria-pressed` true. The search box lives in that header on every view. Its label is `Find a ball or passive`. The placeholder is `Type a ball`, except on Roster, where it is `Type a character`. `/` still focuses it. The old door row under the logo is unchanged until the next slice.

## Phase 2

Verify in `docs/specs/port-slice-41-report.md` with the usual four commands. Open In the Pit. That mode is pressed, and the search box is still on the page. On Roster the placeholder is `Type a character`.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-42.md` and execute it.

## Out of scope

Moving the filters into the header, which is the next slice.
