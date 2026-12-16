/goal
# Goal: Pitbook port, slice 35

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-34.md`

Run earlier goals first if the Compact, Game, and Large buttons are missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. The scale is already in `app.css`. Do not copy the whole stylesheet into the port.

## Phase 1

Text size changes the type scale. `html[data-text-size="compact"]` sets `--ts` to `1`. `game` sets it to `1.15`. `large` sets it to `1.32`. The port body font size uses `calc(17px * var(--ts))`. The buttons still write `pitbook-text`. Compact, Game, and Large keep their pressed state.

## Phase 2

Verify in `docs/specs/port-slice-35-report.md` with the usual four commands. Press Large and read the computed `font-size` on `body`. It is `17px` times `1.32`. Press Compact and it is `17px`.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-36.md` and execute it.

## Out of scope

Porting `app.css` as a whole, and a fourth text size.
