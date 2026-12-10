/goal
# Goal: Pitbook port, slice 6

Hand this prompt to `skills/grill-with-senju/SKILL.md`. The decisions are already recorded. Do not reopen them unless a step is blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild` (stay on it)
Decision note: `docs/rebuild.md`
Previous goals: `docs/goal-port-slice-4.md`, `docs/goal-port-slice-5.md`

Run this only after slices 4 and 5 are on the shell. If Ball Pit has no catalog, or the search box is missing, execute those goal files first, in order, then return here. Do not wait for a new paste.

The stack stays Rust, Tauri, Bun, Vite, React, and Tailwind. One context. No heavier store. Book rules stay in `src/book_logic.ts`, called the same way `port/src/core.ts` already calls them. Do not edit that core.

Write a short spec, run the Goldfish gate, then implement. Skip a fresh design interview.

## Phase 1

Bench recipes. When a catalog item is selected, the bench keeps `name`, `kind`, `tier`, and `description`, and adds two lists from `catalog.recipes`.

Made from: recipes whose `result` is the selected id, the same set as `recipesOf` in `src/app.ts`. Used in: recipes whose ingredients include that id, the same set as `recipesUsing` there.

A string ingredient shows that item's `name`. An ingredient that is `{ any: string[] }` shows `Laser`, which is what `tokenName` in `src/app.ts` returns. Each row shows the other names and the result name. No recipe shows an empty list, not an error.

## Phase 2

Pit slots. The In the Pit list includes passives as well as balls. `toggleHeld` adds an id only when the number of held items of that `kind` is below `slotCap(loadout, kind)`. At the cap, the click leaves `held` unchanged and the button stays unpressed. `Clear` still empties `held`. Ready names stay the slice 4 rule.

## Phase 3

Verify, then continue. Record exit codes in `docs/specs/port-slice-6-report.md` for `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. On Ball Pit, select Bleed and confirm a made-from or used-in row is visible. On In the Pit, fill ball slots to the Standard cap of 5 and confirm a sixth ball does not stick.

Do not push. Do not open a pull request. Local commits of this slice are allowed.

Then keep going. Open `docs/goal-port-slice-7.md` and execute it. Do not wait for a paste. A blocked question is the only stop.

## Out of scope

- A real update host, a signing key, and `updater:default`
- localStorage, gutters, and a second store
- Edits to `index.html`, `app.css`, `app.js`, and `src/book_logic.ts`
- New recipe words beyond `Laser` and the catalog names
