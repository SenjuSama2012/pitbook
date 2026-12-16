/goal
# Goal: Pitbook port, slice 67

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-66.md`

Run earlier goals first if the previous slice's surface is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy only the named rules from `app.css` or `src/app.ts`. Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

At `max-width: 980px`, the Ball Pit bench is a layer over the shelf, from the rule on `#bench` in `app.css`. It is hidden when nothing is selected. Selecting a well shows it. A Close control on that layer clears the selection and hides the bench. Wider than 980 pixels, the bench stays beside the shelf.

## Phase 2

Verify in `docs/specs/port-slice-67-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. At 800 pixels, with nothing selected, the bench is not visible. Select Bleed and the bench shows Bleed.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-68.md` and execute it.

## Out of scope

Removing the bench on a wide window.
