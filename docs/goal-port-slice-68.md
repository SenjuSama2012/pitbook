/goal
# Goal: Pitbook port, slice 68

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-67.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

When `prefers-reduced-motion: reduce` is set, the bench does not use the `translateY` from the 980px rule. The flies do not animate. Nothing else about selection or fusion changes.

## Phase 2

Verify in `docs/specs/port-slice-68-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. With reduced motion on, the bench transform is `none`. With it off at 800 pixels, the layer can use the shift.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-69.md` and execute it.

## Out of scope

Deleting the narrow layout.
