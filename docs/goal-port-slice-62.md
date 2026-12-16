/goal
# Goal: Pitbook port, slice 62

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-61.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

Each shelf picture sits in an 84 by 84 frame, background `--well`, as `.well` specifies. The ball name under it is brass colored and clamps to two lines. A selected well and a held well are visually distinct from each other and from a plain well. Arrow keys still move by about 108 pixels per column.

## Phase 2

Verify in `docs/specs/port-slice-62-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. Bleed's image box is 84 by 84. A selected well's outline differs from an unselected well.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-63.md` and execute it.

## Out of scope

A new image size for roster portraits.
