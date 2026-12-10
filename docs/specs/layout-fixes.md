# Layout and style fixes

## Fence

This work fixes home stacking, door columns, focus, pit sizing, color-token use, and CSS duplication, and adds check/emit commands plus tests for four book decisions. It does not redesign the book, rename classes, or change the tech stack.

## UI Surface Contract

Reference `skills/ui-ux-standards/SKILL.md`. The painted book stays. Fonts, gilt corners, and pixel-art ball pictures stay. Brass, orange, green, and rose stay the same hex values. Only stacking, the home door column count under 800px, the search focus ring, the settings version margin, pit column sizing, and shared frame sizing rules change.

## Fixes

### 1. Home stacking

In `app.css`, `.pit-lane` gets `z-index: 0`. `.home-logo`, `.home-ver`, and `.doors` get `position: relative` and `z-index: 1`. `.gilt` stays `z-index: 2`. `.fly` positions and filters do not change.

### 2. Tooling

`package.json` scripts:

- `check`: `tsc --noEmit`, `tsc -p tsconfig.emit.json --noEmit`, `node tools/check_seams.mjs`, `node tools/check_data_shape.mjs`, `node tools/test_update_report.mjs`, `node tools/test_book_logic.mjs`, `python3 tools/test_book_server.py`
- `emit`: `tsc -p tsconfig.emit.json` then `node tools/emit_scripts.mjs`

`tools/emit_scripts.mjs` copies `text.js`, `store.js`, and `update.js` from `build/emit` to the repo root. It writes root `app.js` as `build/emit/book_logic.js` followed by `build/emit/app.js`. If `text.js`, `store.js`, `update.js`, `book_logic.js`, or `app.js` is missing from `build/emit`, the script exits 1 and does not copy a partial set.

### 3. Book-logic tests

`src/book_logic.ts` is a classic script with no import and no export. It assigns `globalThis.PitBook` these four functions, copied from the current behavior in `src/app.ts`:

- `isReady(ingredients, held)`: true when every ingredient is satisfied. A string ingredient is satisfied when `held` has that id. An `{ any: string[] }` ingredient is satisfied when `held` has one of those ids.
- `slotCap(loadout, kind)`: `standard` is 5 ball and 5 passive. `ballbearer` is 10 ball and 0 passive. `hoary` is 2 ball and 8 passive. Any other loadout uses `standard`.
- `pairStatus(primary, second)`: `""` when `primary` or `second` is missing or the ids match. Then `"refused"` when `second.neverPartner`. Then `"vote"` when `primary.partnerOnlyByVote`, before bans. Then `"refused"` when either `bans` list contains the other id. Then `"works"` when either `allowsAllExcept` is set and does not include the other id. Otherwise `"unknown"`.
- `mustEvolve(recipes, a, b)`: true when `a` or `b` is empty or `a === b`. Otherwise true when some ball recipe with exactly two ingredients matches both ids, including `{ any: string[] }` tokens. Otherwise false. This is the current `src/app.ts` guard.

`PitBook` also has `satisfied(token, held)`, the per-token check `isReady` uses. `src/app.ts` deletes its local `satisfied`, `isReady`, `slotCap`, `pairStatus`, and `mustEvolve`, and calls `PitBook` for those names, including every current `satisfied(...)` call. `tsconfig.emit.json` `include` adds `src/book_logic.ts`. `src/types/global.d.ts` declares `var PitBook` with those signatures. `index.html` still loads one `app.js`. `tools/test_book_logic.mjs` runs `npx tsc --pretty false --module ES2022 --target ES2022 --lib ES2022,DOM --outDir` a temporary directory on `src/book_logic.ts` only, then loads that emitted file in `vm`. It does not need `build/emit` and does not open the page. `npm run check` can therefore pass before `npm run emit`.

### 4. Narrow doors

At `max-width: 800px`, `.doors` uses two columns. Door colors, type, and borders stay.

### 5. Color tokens

Replace raw hex that equals an existing `:root` variable with that variable: `--ground` `#1a1216`, `--ink` `#fff1ff`, `--brass` `#f7b57f`, `--brass-dim` `#c9a8a0`, `--line` `#a1652f`, `--blood` `#c1742c`, `--well` `#181315`. `--gold` is removed and its uses become `--brass`, because both are `#f7b57f`. Add `--ok: #7dffb3` and `--miss: #ffb4b8` and use them where those exact hexes already appear. Leave `#1f6b45` and `#8a3040` as raw hex. Do not add any other color.

### 6. CSS structure

Add one comment banner before each of these regions in `app.css`: top bar, shelf and bench, help, run, pit, roster, home. Fold duplicate selectors into the later rule that currently wins: `.door:hover` (the block near the end of the file, which sets border, background, and shadow), `.bench-desc`, `.recipe`, `.ghost`, `.slot`, and `.plaque-copy p`. Do not change the winning computed values.

### 7. Focus and version margin

`#q:focus`, `#q:focus-visible`, `.app.is-run #q:focus`, and `.app.is-run #q:focus-visible` use `outline: 2px solid var(--brass)` and `outline-offset: 3px`. They keep their current border colors. `.home-ver` loses the negative top margin. `.app.is-home .home-ver` gets `margin: -8px 0 8px`.

### 8. Pit columns

`#pit-pick` uses `flex: 1 1 240px` and `min-width: 0`. `#pit-options` uses `flex: 1 1 420px` and `min-width: 0`. The `max-width: 1100px` rule that sets `#pit-pick, #pit-hand, #pit-options` to `flex: 1 1 0` changes so only `#pit-hand` stays `flex: 1 1 0`. `#pit-pick` and `#pit-options` keep the new basis inside that query too. `.make-head` uses `padding-right: 0` at `max-width: 1100px`. Above that width, `padding-right` stays `196px`.

### 9. Shared frame

Group the border and inset shadow that `.well` and `.pit-frame` already share (`border: 2px solid var(--line)` and `box-shadow: inset 0 0 0 2px #3a221c`) into one rule, `.well, .pit-frame`. Leave each selector's gradient background, size, and radius where they are. Do not add a border to `.slot .pit-frame` or `.upgrade .art`. Do not add a `frame` class to markup.

## Trust & Privacy Boundary

Reference `skills/security-standards/SKILL.md`. No new endpoint, secret, or network call. Tests use fixture ids only. No private IPs, home paths, or tokens in the spec, tests, or commits. `escapeHTML` and `safeSrc` stay the only HTML and URL gates.

## Out of scope

React, JSX, Tailwind, a bundler, class renames, a visual redesign, and any tech-stack rewrite. A later `rebuild` branch is not part of this spec.

## Done

`npm run check` and `npm run emit` exit 0. `app.css` still contains the Besley, Silkscreen, and Atkinson font faces and the `.gilt` rules. `.doors` has `z-index: 1` and `.pit-lane` has `z-index: 0`.
