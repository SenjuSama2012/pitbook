# ADR-0003: The Tauri app in `port/` is the sole Pit X Book

- **Status:** Accepted
- **Date:** 2026-12-16
- **Supersedes:** [0001-typescript-emits-root-scripts.md](0001-typescript-emits-root-scripts.md), [0002-port-shell-is-a-sidecar.md](0002-port-shell-is-a-sidecar.md)

## Context

`v2.0.0` ships the Tauri v2 desktop app (`port/`) through GitHub Actions (`tauri-action`) with signed installers and `latest.json`. Keeping the legacy Stage 1 static-page runtime (`index.html`, `app.css`, emitted `*.js`, `src/app.ts`, `src/update.ts`, `winlaunch.go`, `bin/pitbook`, `tools/book_server.py`, `tools/emit_scripts.ts`) alongside `port/` leaves ~4,700 LOC of dead code, causes version drift across three files, and keeps `bun run check` testing the unshipped Stage 1 scripts instead of `port/`.

Separately, `port/book-logic/` (508 LOC of Rust + subprocess wrappers) duplicated 57 LOC of pure TypeScript rules (`satisfied`, `isReady`, `slotCap`, `pairStatus`, `mustEvolve`) and was never wired into `port/src-tauri/` or `port/src/`.

## Decision

1. Retire the legacy Stage 1 runtime, launchers, and emit pipeline. The Tauri app in `port/` is the sole Pit X Book.
2. Delete the unused `port/book-logic/` Rust duplicate and place all Book rules, catalog queries, and run transitions in one pure TypeScript module (`PitBookEngine`) tested directly by Bun.
3. Keep `data/catalog.json`, `data/characters.json`, `images/`, `characters/`, and `fonts/` at the repo root as canonical shared assets/data consumed at build time by `port/` via the Asset Seam (`vite.config.ts` `writeBundle` + typed JSON imports).
4. Rename `productName` in `port/src-tauri/tauri.conf.json` to `"Pit X Book"` while keeping `identifier: "app.pitbook.shell"` so existing user data/settings persist seamlessly.

## Consequences

- Cuts ~5,200 LOC of dead code and removes the dual-app maintenance burden.
- Every test, build gate, and release workflow targets the exact app users install.
- Future updates only need to edit `port/` and `data/`/`images/`/`characters/`.
