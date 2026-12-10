# TypeScript migration

## Fence

This work types the existing Pitbook browser scripts and groups `app.js` behavior inside one source file that still emits one classic `app.js`. It does not change what the book looks like, what the page requests, or what the Python server and Go wrapper do.

## Problem

The book is one HTML page, one stylesheet, and classic scripts. `app.js` is about 1,800 lines. The catalog and character data are untyped globals. A builder cannot change lookup, recipes, the run tray, or the updater without reading the whole script. The painted book in `app.css` and `index.html` is the product and must stay.

## Solution

TypeScript is the source for the browser scripts this spec names. The page keeps loading classic scripts, not modules. Runtime source files (`src/text.ts`, `src/store.ts`, `src/update.ts`, `src/app.ts`) contain no `import` and no `export`. Types live in `src/types/global.d.ts`, which also has no import and no export, so its declarations are global. `tsc` is the devDependency `typescript` at version `5.7.2`, invoked as `npx tsc`. Compiler target is `ES2022`. `lib` is `ES2022` and `DOM`. `module` is `ES2022`. A file with no import and no export emits as a classic script the page can load.

`index.html` script order stays:

1. `catalog.js`
2. `characters.js`
3. `text.js`
4. `store.js`
5. `app.js`
6. `update.js`

Globals stay:

- `window.CATALOG`
- `window.CHARACTERS`
- `globalThis.PitText` with `escapeHTML` and `safeSrc`
- `globalThis.PitStore` with `readJSON`, `idList`, and `rows`
- `globalThis.pitbookStatusText`, `pitbookUpdateReason`, `pitbookDetailLines`, and `pitbookReportIssueUrl`

The Linux AppImage and deb copy lists in `.github/workflows/release.yml` and `.forgejo/workflows/release.yml` omit `update.js` today. This migration does not edit those lists. `winlaunch.go` already embeds `update.js`. Emitted root `.js` files stay where the page and `winlaunch.go` already read them.

## Phases

### Phase 0

Add `package.json` with one devDependency, `typescript` version `5.7.2`, and `tsconfig.json`:

- `strict`: true
- `noEmit`: true
- `allowJs`: false
- `target`: `ES2022`
- `lib`: `ES2022`, `DOM`
- `module`: `ES2022`
- `include`: `src/types/global.d.ts` only

`src/types/global.d.ts` has no import and no export. It declares these types in script scope:

- `CatalogItem`: `id`, `name`, `kind` (`"ball"` or `"passive"`), `tier` (`"base"` or `"evolved"`), `dlc` boolean, `description` string, `image` string.
- `Recipe`: `id` string, `result` string, `kind` (`"ball"` or `"passive"`), `dlc` boolean, `ingredients` as an array of either a string id or `{ any: string[] }`.
- `Catalog`: `{ items: CatalogItem[]; recipes: Recipe[]; dropped: string[] }`.

Done when `npx tsc --noEmit` exits 0. Do not edit `index.html`, `app.css`, `app.js`, `catalog.js`, `characters.js`, `text.js`, `store.js`, `update.js`, `tools/book_server.py`, or `winlaunch.go`.

### Phase 1

Extend `src/types/global.d.ts` in the same file, still with no import and no export. Add:

- `interface Window` with `CATALOG: Catalog` and `CHARACTERS: CharacterBook`. Because the file is not a module, this merges with the DOM `Window`.
- `CharacterBook`: `note` string, `characters` array, `guides` as `string[][]`.
- Each character: `id`, `name`, `flavor`, `ability`, `ball`, `unlock`, `set` (`"base"` or `"risen"`), `portrait` string, optional `allowsAllExcept: string[]`, `bans: string[]`, `neverPartner: boolean`, `partnerOnlyByVote: boolean`.
- `var PitText` with `escapeHTML` and `safeSrc`, `var PitStore` with `readJSON`, `idList`, and `rows`, and the four `pitbook*` functions already on `globalThis`.

`tsconfig.json` `include` stays `src/types/global.d.ts` only, so `tsc` checks that file and does not typecheck live `.js` files.

`catalog.js` stays the generated assignment. Do not hand-edit its JSON. `characters.js` stays the data file. Do not change script tags.

Add `tools/check_data_shape.mjs`. It loads root `catalog.js` and `characters.js` in `vm` and fails if any of these is wrong: a catalog item lacks a required field; `kind` or `tier` is outside the unions; a recipe lacks `id`, `result`, `kind`, or `dlc`; `dropped` is not an array of strings; an ingredient is neither a string nor `{ any: string[] }`; a character lacks a required field; `set` is outside the union; `guides` is not `string[][]`. Phase 1 is done when `npx tsc --noEmit` and `node tools/check_data_shape.mjs` both exit 0.

### Phase 2

Convert one small script at a time. Source has no import and no export. `npx tsc -p tsconfig.emit.json` writes classic JavaScript. `tsconfig.emit.json` matches Phase 0 except `noEmit` is false, `outDir` is `build/emit`, and `include` is the `src` files converted so far. `tools/emit_scripts.mjs` copies `build/emit/text.js`, `build/emit/store.js`, and `build/emit/update.js` onto the same names in the repo root. It copies `build/emit/app.js` to root `app.js` only when that emit file exists. It does not concatenate. Phase 2 does not add `src/app.ts`, so this phase does not replace root `app.js`.

1. `src/text.ts` emits `text.js` with the same `PitText.escapeHTML` and `PitText.safeSrc` behavior, including the same rejection rules for `safeSrc`.
2. `src/store.ts` emits `store.js` with the same `PitStore.readJSON`, `idList`, and `rows` behavior, including fail-closed JSON parse. `PitStore` stays read-only. It does not gain a write function.
3. `src/update.ts` emits `update.js`. `tools/test_update_report.mjs` keeps loading root `update.js` only. Do not point that test at `src/update.ts`. Do not weaken assertions.
4. Do not convert `characters.js`. Every field on a character is already named on `CharacterBook`.

After each file, run `node tools/check_seams.mjs` and, once `update.js` has been emitted, `node tools/test_update_report.mjs`. The book still opens. Do not change `app.css`.

### Phase 3

There is one source file, `src/app.ts`, which emits one root `app.js` through the same emit config. Do not split it into modules and do not add a bundler. Behavior stays in one classic script so the closure can keep one shared state object.

Do not reorder functions. `saveHeld` stays before `visibleItems`. `renderTray` stays before the fusion helpers. `renderPit` stays after those helpers. Add a one-line comment above `visibleItems`, `renderShelf`, `renderForecast`, `renderBench`, `renderPit`, `renderTray`, `saveHeld`, `renderCast`, and the `[data-view]` listener naming that group. Do not move those functions to match the comment list.

`saveHeld` still writes exactly `pitbook-held`, `pitbook-fusions`, and `pitbook-parked`. `bans` and `allowsAllExcept` stay `string[]`. `neverPartner` and `partnerOnlyByVote` stay booleans. The `[data-view]` listener stays the only view router. The updater stays in `update.js`.

Keep every existing element id and CSS class. Do not move markup in `index.html`. Do not change colors, spacing, type, or layout. After Phase 3, Home, Ball Pit, In the Pit, Roster, and Settings still contain the same ids and classes they had before that phase.

### Phase 4

Inside `src/app.ts` only:

- The existing `items` Map stays the only catalog index. A repeated id keeps the last item, which is what `new Map` already does. Do not add `itemById`. Type that Map as `Map<string, CatalogItem>`.
- `recipesOf`, `recipesUsing`, `isReady`, and `missingCount` keep their current behavior and use the global `Recipe` type.
- The run tray still uses `saveHeld` as specified in Phase 3. Do not add a `PitStore` write API and do not add a storage key.

`src/update.ts` keeps the current status strings, the report-issue URL, and the `X-Pitbook-Token` header on `POST /api/update`. It does not select a tarball and it does not send a Forgejo or GitHub token. Tarball selection, Forgejo `Authorization`, archive path checks, and symlink skips stay in `tools/book_server.py`, which is not rewritten.

## UI Surface Contract

Reference `skills/ui-ux-standards/SKILL.md`. This migration does not redesign the surface.

- Hierarchy stays the current page: top modes, home doors, shelf, pit, roster, settings.
- Roles stay the current elements. No new components.
- Interactive states already on the page stay: update status text, the details lines (Status, Endpoint, Reason), and the report line that appears only on a failed check.
- Responsive rules stay whatever `app.css` already does. Do not add breakpoints.
- `app.css` is not edited. Class names are not renamed. DOM ids are not renamed.

## Trust & Privacy Boundary

Reference `skills/security-standards/SKILL.md`.

- No new network endpoint, listener, or secret. The page still calls only the local `/api/update` route. The value in `X-Pitbook-Token` is the session token from that local server, not a Forgejo or GitHub token. Forgejo and GitHub tokens stay inside `tools/book_server.py`. The page must not display either of those tokens or the session token.
- `escapeHTML` and `safeSrc` keep their current rejection rules. Typed code must not build HTML from catalog or character strings except through `escapeHTML`. Image URLs must still pass `safeSrc`.
- `PitStore` still fail-closes on bad JSON and still only reads. Writers stay the existing `localStorage.setItem` calls. No new key.
- Archive apply stays in `book_server.py`. This spec does not change path checks, symlink skips, or the tarball URL selection.
- Specs, types, and commits must not add private IPs, home directory paths, or tokens.

## Out of scope

- React, JSX, Tailwind, or any component framework.
- A bundler, `type="module"`, or concatenating several modules into `app.js`.
- A visual refresh, including renaming CSS or moving markup.
- Editing the Linux release copy lists.
- Rewriting `tools/book_server.py` or `winlaunch.go` in TypeScript.
- Hand-editing `catalog.js` or converting `characters.js`.
- A new release tag or a push. Checkpoints are local commits unless the user asks to push.

## Done

Each phase that writes files has a local commit. Phase 0 passes `npx tsc --noEmit`. Phase 1 also passes `node tools/check_data_shape.mjs`. Phase 2 and the final tree pass `node tools/check_seams.mjs`, `node tools/test_update_report.mjs`, and `python3 tools/test_book_server.py`. The five screens still use the same ids and classes. `app.css` has an empty diff from the commit where this spec landed through the last phase commit.
