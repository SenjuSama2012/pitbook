# Stranger read: typescript-migration

## Round 1

Fence: This work types the existing Pitbook browser scripts and groups app.js behavior inside one source file that still emits one classic app.js. It does not change what the book looks like, what the page requests, or what the Python server and Go wrapper do.

Readers: Naive ran, Skeptic ran, Hostile ran.

Verdict: not a pass. Blockers and Majors were valid. Autonomous fixes were applied to `docs/specs/typescript-migration.md` before Round 2.

Fixes:

- `Catalog` is a third exported type, not an unnamed extra.
- Phase 1 uses `tools/check_data_shape.mjs` to check live data. The `.d.ts` file is not that check.
- Character optional fields have types.
- Emit is classic script output from files with no import and no export. `app.js` stays one `src/app.ts`. No bundler and no concat.
- `tools/check_seams.mjs` is required. The update test loads root `update.js` only.
- Release copy lists are not described as already copying `update.js`. This migration does not edit them.
- Forecast, bench, pit, and fusion stay in `src/app.ts` and are not folded into settings. The view router stays one listener.
- `itemById` wraps the existing items Map.
- Tray keys stay `pitbook-held`, `pitbook-fusions`, and `pitbook-parked`. `PitStore` stays read-only.
- Tarball selection and Forgejo auth stay in `tools/book_server.py`. The page keeps only `X-Pitbook-Token`.

## Round 2

Readers: Naive ran, Skeptic ran, Hostile ran.

Verdict: not a pass as first read. Remaining blockers were unambiguous and were fixed in `docs/specs/typescript-migration.md` before this gate closed. No Round 3.

Fixes:

- Types live in `src/types/global.d.ts` with no import and no export, so later scripts can name them.
- `typescript` is pinned at `5.7.2`.
- Function order in `app.js` stays. Comments do not move functions.
- `tools/emit_scripts.mjs` copies `app.js` only when `src/app.ts` was emitted.
- The existing `items` Map stays. A repeated id keeps the last item. No `itemById`.
- `tools/check_data_shape.mjs` also checks recipe fields, `dropped`, and `guides`.

This round closed as a completed pass after those fixes.
