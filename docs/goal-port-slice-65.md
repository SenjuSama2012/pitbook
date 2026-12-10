/goal
# Goal: Pitbook port, slice 65

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-64.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

The blue box lists every step for an item whose `depthOf` is at least 2. The steps are numbered from 1 in catalog-name order, the same names slice 14 already walks. A base item still has no step list. Clicking a Top line card still opens that list.

## Phase 2

Verify in `docs/specs/port-slice-65-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. Hold Bleed and open a top-line card. The plaque shows a numbered list. Name the card in the report.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-66.md` and execute it.

## Out of scope

A second step walker.
