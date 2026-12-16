/goal
# Goal: Pitbook port, slice 3

Hand this prompt to `skills/grill-with-senju/SKILL.md`. The decisions are already recorded. Do not reopen them unless a step is blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild` (stay on it)
Decision note: `docs/rebuild.md`
Shell spec: `docs/specs/port-slice-1.md`
Banner and updater spec: `docs/specs/port-slice-2.md`
ADR: `docs/adr/0002-port-shell-is-a-sidecar.md`

The stack is Rust, Tauri, Bun, Vite, React, and Tailwind. This branch explores that port. It is not a rewrite of the Stage 1 book. Slice 1 landed the shell and the local fonts. Slice 2 landed React context for shelf and home-banner state, banner layout in component props, and a Tauri updater slot. Keep that work. Do not redo it.

Write a short spec from `docs/rebuild.md` and these phases, then run the Goldfish gate, then implement.

## Phase 1

Commit the still-uncommitted book-logic sidecar and the Bun emit script. Local commit only. Do not push. Do not open a pull request.

The sidecar is `port/book-logic/`: the Rust library (`Cargo.toml`, `Cargo.lock`, `src/lib.rs`, `src/main.rs`), `binding.ts`, `check.ts`, and `runner.ts`. There is no `port/src/bookLogic.ts`. The thin binding is `port/book-logic/binding.ts`.

The emit change is `tools/emit_scripts.ts` replacing `tools/emit_scripts.mjs`, plus the `emit` script in `package.json` that runs that file under Bun, and the `.gitignore` line for `port/book-logic/target/`.

Do not rewrite the book logic. Do not change what the emit script copies. The page-facing names stay `text.js`, `store.js`, `update.js`, and `app.js`.

## Phase 2

Finish the updater only as far as `docs/rebuild.md` records it. That note says to use Tauri's built-in updater with one simple update channel so a version can be pulled without a reinstall. It does not name a host, a signing key, or a channel URL.

`docs/specs/port-slice-2.md` set `plugins.updater.endpoints` to `https://example.invalid/pitbook/update` and `pubkey` to `""` because a real URL would not parse as empty and no key exists. The Update button sets the status to `Update channel is not configured.` and does not call the plugin.

If `docs/rebuild.md` still has no host and no key, do not invent either. Write down, in the slice report, that the missing pieces are the update host URL and the minisign public key. Keep the Update button on that honest status. Do not leave `example.invalid` looking like a working channel, and do not grant `updater:default` to the webview.

## Phase 3

Read `docs/rebuild.md` again. After slices 1 and 2, and after Phase 1 commits the sidecar and the emit script, one recorded decision is still open:

8. **Test harness.** Run the existing test harness under Bun so CI matches the runtime.

Slice 1 ran those checks once and wrote `docs/specs/port-slice-1-bun-check.md`. It did not change the `check` script, which still starts with `tsc` and `node tools/...`. The release workflows in `.github/workflows/release.yml` and `.forgejo/workflows/release.yml` do not run that harness. Point the existing `check` script at Bun for the JavaScript steps. Leave `python3 tools/test_book_server.py` on Python. Do not add a new workflow, and do not rewrite a test to hide a failure.

Decisions 1, 4, 5, and 6 are already done. Decisions 2 and 3 are the Phase 1 commit. Decision 7 cannot pull a version until the user supplies the host and the key named in Phase 2. No other decision is recorded in `docs/rebuild.md`.

## Phase 4

Run the full verification suite and record each exit code:

1. `bun run build` in `port/`
2. `cargo check` in `port/src-tauri`
3. `bun run emit` from the repo root
4. The existing harness under Bun: `bun ./node_modules/typescript/bin/tsc --noEmit`, `bun ./node_modules/typescript/bin/tsc -p tsconfig.emit.json --noEmit`, `bun tools/check_seams.mjs`, `bun tools/check_data_shape.mjs`, `bun tools/test_update_report.mjs`, `bun tools/test_book_logic.mjs`, and `python3 tools/test_book_server.py`

Report every gap or failure. Do not rewrite a test to make it pass. The known gap from slice 1 is that `tools/test_book_logic.mjs` still shells out to `npx tsc`.

## Phase 5

Stop after the report. Do not start work that `docs/rebuild.md` does not record. Do not replace the Stage 1 book with the Tauri bundle.

## How to work

- Follow grill-with-senju for this slice only: a short spec taken from `docs/rebuild.md` and these phases, then the Goldfish gate, then implementation. Skip a fresh design interview. The stack and the eight decisions are already chosen.
- When a step is blocked, ask the user. Do not guess an update host, a signing key, a channel URL, or a test failure.
- Change only what these phases need. Leave the Stage 1 book sources in place except the `check` script change in Phase 3 and the emit files named in Phase 1.
- Local commits of this slice are allowed. Do not `git push`. Do not open a pull request.
- Stop after the report. List what was committed, what the updater still needs from the user, and every verification gap.
