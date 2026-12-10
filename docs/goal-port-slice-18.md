/goal
# Goal: Pitbook port, slice 18

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-17.md`

After this report, open `docs/goal-port-slice-19.md` and execute it. Do not wait for a paste.

The Stage 1 page already saves these keys. This slice uses the same keys on the port shell. Run earlier goals first if `held` does not exist. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Reads go through `PitStore` in `src/store.ts`: bad JSON does not throw and does not wipe the page. Do not add a second store. Do not edit `src/store.ts`.

## Phase 1

Remember the run. On load, read:

- `pitbook-held` through `PitStore.idList`, keeping only ids that exist in the catalog
- `pitbook-shelf-sort` as `game` or `az`, otherwise `game`
- `pitbook-filter` as `all`, `balls`, or `passives`, otherwise `balls`
- `pitbook-hide-risen` as pressed only when the value is `1`
- `pitbook-rank` and `pitbook-sort` as the Ball Pit rank and the pit sort, otherwise `all` and `game`
- `pitbook-loadout` as `ballbearer` or `hoary`, otherwise `standard`
- `pitbook-text` as `compact`, `game`, or `large`, otherwise `game`
- `pitbook-cast` and `pitbook-partner` as character ids, otherwise empty

When `held`, `shelfSort`, `filter`, `hideRisen`, rank, pit sort, `loadout`, text size, or the roster ids change, write those same keys. `pitbook-held` is a JSON array of id strings. Do not invent a new key.

## Phase 2

Verify in `docs/specs/port-slice-18-report.md` with the usual four commands. Mark Bleed held, reload the shell, and Bleed is held. Set `pitbook-held` in localStorage to `{` and reload. The page still opens and `held` is empty.

Do not push. Do not open a pull request. Local commits of this slice are allowed.

Then open `docs/goal-port-slice-19.md` and execute it. The update host URL and the minisign public key are still missing. List every verification gap.

## Out of scope

- A new localStorage key
- An update host or a signing key
- Replacing `index.html`, `app.css`, or `app.js`
- A second store or a new CI workflow
- Rewriting `src/book_logic.ts` or `src/store.ts`
