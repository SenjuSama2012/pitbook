/goal
# Goal: Pitbook port, slice 71

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-70.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

Footer pictures are 48 by 48, in one horizontal row that scrolls if it overflows. `None yet` stays when nothing is held. The Ready row stays absent until a result is ready. Clear still clears the run.

## Phase 2

Verify in `docs/specs/port-slice-71-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. Hold Bleed. The footer image is 48 by 48 and its address ends in bleed.png.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-72.md` and execute it.

## Out of scope

A second footer.
