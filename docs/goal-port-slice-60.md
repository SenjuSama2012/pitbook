/goal
# Goal: Pitbook port, slice 60

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-59.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

A pressed mode, filter, sort chip, or text-size button uses the pressed treatment from `.filter[aria-pressed="true"]` in `app.css`: brass-colored text and a visible line. An unpressed control does not use that treatment. `aria-pressed` stays the source of truth.

## Phase 2

Verify in `docs/specs/port-slice-60-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. On Ball Pit, Balls is pressed and All is not. Their computed colors differ.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-61.md` and execute it.

## Out of scope

A new control.
