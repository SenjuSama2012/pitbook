# Port slice 3: commit the sidecar and emit script, name the updater gap, run checks under Bun

## Fence

This slice commits the book-logic sidecar and the Bun emit script, records that the updater has no real host or public key, and points the existing `check` script's JavaScript steps at Bun. It does not rewrite book logic, change what emit copies, invent an update host or a signing key, add a CI workflow, or replace the Stage 1 book.

## Problem

`docs/rebuild.md` items 2 and 3 are implemented and uncommitted. Item 7 names one Tauri update channel and does not name a host or a key. Item 8 says the existing harness runs under Bun. `package.json` `check` still starts with `tsc` and `node tools/...`.

## Solution

### Commit

The first local commit, and no push, contains only:

- `port/book-logic/Cargo.toml`
- `port/book-logic/Cargo.lock`
- `port/book-logic/src/lib.rs`
- `port/book-logic/src/main.rs`
- `port/book-logic/binding.ts`
- `port/book-logic/check.ts`
- `port/book-logic/runner.ts`
- `tools/emit_scripts.ts`
- the deletion of `tools/emit_scripts.mjs`
- the `emit` script in `package.json`
- the `.gitignore` line `port/book-logic/target/`

There is no `port/src/bookLogic.ts`. Do not add one. Do not edit the sidecar's behavior in this commit. In that first commit, `package.json` changes the `emit` script only. The `check` script stays on `tsc` and `node` until the second commit.

### Updater gap

`docs/rebuild.md` has no update host and no minisign public key. This slice does not invent either. `port/src-tauri/tauri.conf.json` keeps `endpoints` as `https://example.invalid/pitbook/update` and `pubkey` as `""`, because `tauri-plugin-updater` 2.14.1 rejects an empty endpoint string. That URL is not a channel that can deliver a version. The capability permissions stay `[]`. Do not grant `updater:default`.

`checkForUpdate` in `port/src/bookState.tsx` keeps setting `updateStatus` to `Update channel is not configured.` It does not call the plugin. In `port/src/App.tsx` the settings view keeps a paragraph whose text is that sentence, and a button whose label is `Update`. `port/src-tauri/capabilities/default.json` keeps `"permissions": []`.

The slice report states the two missing pieces in these words: the update host URL, and the minisign public key.

### Check script

Replace the `check` script in `package.json` with this exact string:

`bun ./node_modules/typescript/bin/tsc --noEmit && bun ./node_modules/typescript/bin/tsc -p tsconfig.emit.json --noEmit && bun tools/check_seams.mjs && bun tools/check_data_shape.mjs && bun tools/test_update_report.mjs && bun tools/test_book_logic.mjs && python3 tools/test_book_server.py`

Do not edit `tools/test_book_logic.mjs`. It still calls `npx tsc`. That call is a reported gap. Do not edit `.github/workflows/release.yml` or `.forgejo/workflows/release.yml`.

The second local commit contains the `check` script change, this spec file, `docs/specs/port-slice-3.stranger-read-report.md`, and `docs/specs/port-slice-3-report.md`. That report file has these lines, in this order: `missing: update host URL`, `missing: minisign public key`, `gap: tools/test_book_logic.mjs calls npx tsc`, then one line per verification command with the command and `exit` and the integer code.

## Verification

From the repo root, after the commit and the `check` script edit, record each exit code:

1. `bun run build` in `port/`
2. `cargo check` in `port/src-tauri`
3. `bun run emit`
4. `bun run check`

A non-zero code is a gap. Do not change a test to make it pass.

## Out of scope

- A real update host, a generated signing key, and `updater:default`
- A new CI workflow
- Replacing the Stage 1 book

## Done

- The sidecar and emit files listed above are in the first local commit. The branch is not pushed.
- `docs/specs/port-slice-3-report.md` names the missing update host URL, the missing minisign public key, the `npx tsc` gap, and the four exit codes.
- The settings paragraph shows `Update channel is not configured.` The button label stays `Update`.
- The second local commit sets `package.json` `check` to the Bun string above, and `python3 tools/test_book_server.py` is still the last step.
