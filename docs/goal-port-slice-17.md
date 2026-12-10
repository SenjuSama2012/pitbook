/goal
# Goal: Pitbook port, slice 17

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-16.md`

Run earlier goals first if the shelf has names and no pictures. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Do not edit `catalog.js` or `characters.js`.

## Phase 1

Pictures. `port/vite.config.ts` `server.fs.allow` gains the repo `images/` directory and the repo `characters/` directory, and still does not allow the rest of the repo root.

On Ball Pit, each item shows its `image` path from the catalog, next to the name. On the bench, the selected item shows that same image. On Roster, each character shows `portrait`. Use `PitText.safeSrc` from `src/text.ts` before putting a path in `src`. A path `safeSrc` rejects does not render an image.

## Phase 2

Verify in `docs/specs/port-slice-17-report.md` with the usual four commands. Ball Pit shows an image whose address ends in `bleed.png`. A character row shows an image whose address contains `characters/`.

Local commit allowed. Do not push. Then execute `docs/goal-port-slice-18.md`.

## Out of scope

A CDN, new art, and allowing the whole repo root.
