# Stranger-Read Report: `docs/specs/v2-clean-sweep.md`

## Fence
- **IS:** Fixing the Asset Seam (`writeBundle` + MIME types + typed JSON + hardened `safeSrc`), deleting `port/book-logic/` and retiring legacy Stage 1 runtime files, consolidating domain logic into pure `PitBookEngine`, thin `BookState` + `storage.ts` + `useSplitPane` + typed search ref, renaming `productName` to `"Pit X Book"` with dynamic version (`core:app:allow-version`), Codex Vault Home Page overhaul, Ball x Pit catalog audit with local bundled icons + `docs/catalog-sources.md`, and Bun test + CI post-build asset gate.
- **IS NOT:** Regenerating Tauri signing keys, changing `identifier` (`app.pitbook.shell`), changing `localStorage` keys, adding theme switching/export-import/cloud sync/telemetry, or rewriting core lookup/pit/roster gameplay mechanics.

---

## Round 1

### Reader Status
- **Naive:** completed
- **Skeptic:** completed
- **Hostile:** completed

### Deduplicated Findings & Triage

| ID | Severity | Readers | Summary | Move | Resolution |
| --- | --- | --- | --- | --- | --- |
| R1-1 | Blocker | Naive, Skeptic, Hostile | `data/catalog.json:955` has `?v=2` on `voluptuous-egg-sac.png` AND `safeSrc` regex allowed `images/..` | Fix | Specified cleaning `data/catalog.json:955` and hardening `safeSrc` with `!value.includes("..")` + `^(images\|characters)/[a-zA-Z0-9][a-zA-Z0-9._-]*\.(png\|jpe?g\|webp)$`. |
| R1-2 | Blocker | Naive, Hostile | `@tauri-apps/api/app` `getVersion()` blocked by missing `"core:app:allow-version"` in `port/src-tauri/capabilities/default.json` | Fix | Added `"core:app:allow-version"` capability requirement to Section 3 & AC. |
| R1-3 | Blocker | Naive, Skeptic, Hostile | `port/vite.config.ts` `server.fs.allow` with `strict: true` blocks `../../data/*.json` | Fix | Specified updating `server.fs.allow` to include `../data` and remove retired Stage 1 paths. |
| R1-4 | Blocker | Naive, Skeptic, Hostile | Deleting `port/public/vite.svg` leaves broken `/vite.svg` favicon in `port/index.html:5` | Fix | Specified updating `port/index.html` favicon to `/images/logo-pit.png`. |
| R1-5 | Blocker | Naive, Skeptic, Hostile | Keeping `tools/check_data_shape.mjs` while deleting `catalog.js`/`characters.js` throws `ENOENT`; `tools/build_catalog.py:430` recreates `catalog.js` | Fix | Retired `tools/check_data_shape.mjs` (superseded by `catalog-assets.test.ts` without `vm.runInContext`) and updated `tools/build_catalog.py` to write only `data/catalog.json`. |
| R1-6 | Major | Hostile, Naive | `serveDir` lacked `decodeURIComponent` guard, `lstatSync`/`realpathSync`, extension whitelist, and `nosniff`; `writeBundle` needed `configResolved` `outDir` fallback + symlink/dotfile filtering | Fix | Added full FS/MIME/idempotency hardening contract to Section 1. |
| R1-7 | Major | Naive, Skeptic, Hostile | Settings card copy advertised un-specced `theme` + `data export/import`; updater state machine & error redaction underspecified | Fix | Aligned Settings card to real features (`text size & signed updates`), added explicit updater state machine (`available` + `installUpdate()`) and `redactUpdateError` rules. |
| R1-8 | Major | Hostile | `productName: "Pit X Book"` upgrade path from `v2.0.0` (`"port"`) | Fix | Documented identifier continuity + Linux AppImage in-place vs Windows/macOS one-time reinstall note in Section 4. |
| R1-9 | Major | Hostile | `port/src/storage.ts` lacked `localStorage` exception guards and corrupt-data quarantine | Fix | Added `try/catch`, prototype-safe parsing, ID dedupe/validation, and `<key>.corrupt` quarantine contract to Section 3. |
| R1-10 | Major | Naive, Skeptic, Hostile | `PitBookEngine` `RunState`, `TransitionResult`, `readyRecipes` deduplication, `swapPair`/`noteDrop`, and existing view helpers underspecified | Fix | Defined exact `RunState`, `TransitionResult`, `readyRecipes` vs `allReadyRecipes`, `tokenIds`/`madeFrom`, and full exported helper list in Section 2. |
| R1-11 | Minor | Hostile | `depthOf` stack unwind bug in `port/src/depth.ts` | Fix | Specified `finally` stack cleanup and never memoizing cycle-broken results. |
| R1-12 | Minor | Naive, Skeptic, Hostile | Home search behavior, version format, `HomeBanner` `<img onError>`, `port/package.json` scripts, `persist-credentials: false`, and `catalog-sources.md` | Fix | Clarified all details in Sections 3, 5, 6, and UI Surface Contract. |

**Round 1 Verdict:** 5 Blockers, 5 Majors — all resolved autonomously in `docs/specs/v2-clean-sweep.md`. Proceeding to **Round 2 (final verification round)**.

---

## Round 2 (Final Verification Round)

### Reader Status
- **Naive:** completed (`0 Blockers, 1 Major, 3 Minors, 1 Nit`)
- **Skeptic:** completed (`0 Blockers, 2 Majors, 2 Minors, 1 Nit`)
- **Hostile:** completed (`0 Blockers, 1 Major, 3 Minors, 1 Nit`)

### Deduplicated Findings & Triage

| ID | Severity | Readers | Summary | Move | Resolution |
| --- | --- | --- | --- | --- | --- |
| R2-1 | Major | Naive, Skeptic, Hostile | `RunState` used undefined `ParkedSlot[]`, `loadout: string[]`, and `charId` instead of `parked: string[]` and `loadout: Loadout` | Fix | Aligned `RunState` to `{ held: string[]; fusions: Fusion[]; fusedIds: string[]; parked: string[]; loadout: Loadout; runFocus: string | null }` (Roster `primaryId`/`secondId` in `BookState`). |
| R2-2 | Major | Skeptic, Naive | `port/src/assets.ts` omitted `guides` and data types needed by `Roster.tsx` | Fix | Added `guides` and data types to `port/src/assets.ts` exports. |
| R2-3 | Minor | Naive, Skeptic | `madeFrom(catalog, recipe)` vs `PitView.tsx`'s `madeFrom(catalog, id: string)` | Fix | Aligned signature to `madeFrom(catalog, id: string)`. |
| R2-4 | Minor | Hostile | `serveDir` `lstatSync`/`realpathSync` `try/catch` + `writeBundle` extension allowlist | Fix | Added `try/catch` around `lstatSync`/`realpathSync` and `.png`/`.jpg`/`.jpeg`/`.webp` allowlist to `writeBundle`. |
| R2-5 | Minor | Hostile, Naive | Updater shared `updateLock` mutex, `update.close()` cleanup, `unsupported` state for `!isTauri()`, and `redactUpdateError` module home | Fix | Added `unsupported` state, `updateLock` + `update.close()`, and placed `redactUpdateError` in `port/src/engine.ts`. |
| R2-6 | Minor | Hostile | Missing unit tests for `storage.ts` security controls | Fix | Added `storage.ts` prototype-pollution, `<key>.corrupt` quarantine, and quota/SecurityError tests to `port/tests/engine.test.ts`. |

### Verdict

**Pass.** Zero Blockers, zero remaining Majors, Spec Hygiene Gate clean, 0 `goldfish-followup` issues needed. Card UI server stopped; proceeding directly into the Autonomous Build Engine (`to-tickets` -> `implement-spec` -> `commit-push-pr`).
