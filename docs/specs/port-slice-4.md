# Port slice 4: Ball Pit, In the Pit, Roster

## Fence

This slice fills the lookup, run, and cast views on the port shell from the existing catalog and character data, and calls the existing book core for slot counts, ready results, and pair status. It does not rewrite `src/book_logic.ts`, invent an update host or key, add a store, or replace the Stage 1 page.

## Solution

`port/src/data.ts` reads repo-root `catalog.js` and `characters.js` with Vite `?raw` imports. Strip the prefix `window.CATALOG = ` or `window.CHARACTERS = ` and the trailing semicolon, then `JSON.parse`. Recipes are `catalog.recipes`. Do not edit those files.

`port/vite.config.ts` `server.fs.allow` is the port directory, the fonts directory, `catalog.js`, `characters.js`, and `src/book_logic.ts`. It does not allow the rest of the repo root.

`port/book-logic/binding.ts` stays the Bun process wrapper. The window cannot call it. `port/src/core.ts` imports `../../src/book_logic.ts` for its side effect and calls `globalThis.PitBook`. Before `isReady`, it copies `held: string[]` into `new Set(held)`, which is what `port/book-logic/runner.ts` does. `slotCap(loadout, kind)` passes the loadout string and `"ball"` or `"passive"`. `mustEvolve(recipes, a, b)` passes the catalog's ball recipes and two string ids. `pairStatus(primary, second)` passes the character records from `characters.js`, or `undefined` when a select is empty.

`BookStateProvider` keeps `shelfSort` (`"game"` default). It gains `selectedId: string | null` (default null), `held: string[]` (default `[]`), `toggleHeld`, `clearHeld`, `loadout` (`"standard"` | `"ballbearer"` | `"hoary"`, default `"standard"`), `setLoadout`, `primaryId: string | null`, `secondId: string | null`, `setPrimaryId`, and `setSecondId`.

Lookup reads `shelfSort`. `game` keeps file order. `az` sorts by `name`. A click sets `selectedId` to the item `id`. The bench shows that item's `name`, `kind`, `tier`, and `description`. No selection shows an empty bench.

When `view` is `run`, list items whose `kind` is `"ball"`. A click toggles that `id` in `held`. `Clear` sets `held` to `[]`. Show the loadout select and both `slotCap` numbers. A ready result is included when `isReady(recipe.ingredients, held)` is true. If that recipe's `kind` is `"ball"`, it has two string ingredients, and both are held, include it only when `mustEvolve` of those two ids is true. Show each result's catalog `name` once.

When `view` is `cast`, list `name`, `flavor`, `ability`, `ball`, and `set`. The two selects store character ids. `pairStatus` receives those two records in select order. Show the returned word. `""` adds no extra word.

`tools/test_book_logic.mjs` calls `execFileSync("bun", ["./node_modules/typescript/bin/tsc", ...])`. Assertions stay. The updater config and settings paragraph stay. `docs/specs/port-slice-4-report.md` records `missing: update host URL`, `missing: minisign public key`, and the four exit codes.

## Done

Lookup, run, and cast show the surfaces above. The test file does not call `npx`. The four verification commands have exit codes.
