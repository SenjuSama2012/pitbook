/goal
# Goal: Pitbook port, slice 59

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-58.md`

Run earlier goals first if Home is a flat color with no gilt. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

Home uses the radial background from `body` in `app.css`: ellipse 90% 70% at 30% 0%, from `#3a221c` through `--ground` to `#100c0e`. The four gilt marks from `.gilt` sit in the corners of the home banner. They are decorative and `aria-hidden`. The logo and the four flies stay.

## Phase 2

Verify in `docs/specs/port-slice-59-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. The computed background image of the page includes a radial gradient. Four gilt marks are in the home banner.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-60.md` and execute it.

## Out of scope

A new illustration.
