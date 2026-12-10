/goal
# Goal: Pitbook port, slice 78

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-77.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

Read the page once more. Home shows the logo, four flies, and four doors. Ball Pit shows wells and the bench. In the Pit shows the three panes. Roster shows portraits. Settings Details still has the three honest lines and does not show `example.invalid`. `#bleed` still selects Bleed. Enter in the search box still selects the first well.

## Phase 2

Verify in `docs/specs/port-slice-78-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. Those six checks are in the report. The update host URL and the minisign public key are still missing.

Local commit allowed. Do not push. Do not open a pull request. No further goal file is queued. Stop after the report. There is no slice 79.

## Out of scope

An update host, a signing key, and a slice 79.
