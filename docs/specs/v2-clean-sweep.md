# Spec: Pit X Book v2 Clean Sweep & Home Overhaul

## Problem & Goal

Pit X Book `v2.0.0` ships the Tauri v2 desktop app (`port/`), but four major issues remain from the hurried port:
1. **Broken production images:** `port/vite.config.ts` (`repoAssets()`) only serves `/images/` and `/characters/` in dev/preview mode and has no `writeBundle` hook, so all 232 item icons and 31 character portraits 404 in the packaged `v2.0.0` app. It also hardcodes `Content-Type: image/png` for 8 `.jpg` portraits.
2. **Shallow, fragmented architecture & ~5,200 LOC of dead weight:** Legacy Stage 1 runtime files (`index.html`, `app.css`, `app.js`, `src/app.ts`, `src/update.ts`, `winlaunch.go`, `bin/pitbook`, `tools/book_server.py`, `tools/emit_scripts.ts`) and an unused 508-LOC Rust duplicate (`port/book-logic/`) remain in the repo. Domain rules and run state are split across 6 files (`bookState.tsx`, `run.ts`, `depth.ts`, `Lookup.tsx`, `PitView.tsx`, `App.tsx`) coupled to global singletons, and zero tests exercise `port/src/*`.
3. **Stale identity & version drift:** `port/src-tauri/tauri.conf.json` has `productName: "port"`, while `port/src/bookState.tsx` hardcodes `"Pit X Book 1.7"`.
4. **Home Page & Catalog gaps:** The Home Page needs a cohesive Codex Vault overhaul with search and live run status, and `data/catalog.json` needs a thorough audit against current Ball x Pit sources (including DLCs) with a reusable `docs/catalog-sources.md` reference guide.

## Fence

- **IS:** Fixing the Asset Seam (`writeBundle` + MIME types + typed JSON + hardened `safeSrc`), deleting `port/book-logic/` and retiring legacy Stage 1 runtime files (per [ADR-0003](../adr/0003-tauri-app-is-sole-book.md)), consolidating domain logic into a pure `PitBookEngine`, consolidating split-pane resizing + `rankOf` + typed search ref, branding `productName` as `"Pit X Book"` with dynamic version (`core:app:allow-version`), overhauling the Home Page to the Codex Vault layout, auditing/updating `data/catalog.json` with local bundled icons + `docs/catalog-sources.md`, and gating CI releases on Bun unit tests + a post-build asset-integrity check.
- **IS NOT:** Regenerating or altering the Tauri signing keypair (`~/.tauri/pitbook.key` / pubkey ID `909D25C679541970`), changing the Tauri bundle `identifier` (`app.pitbook.shell`), changing `localStorage` key names (existing user saved runs/settings must keep working), adding theme switching or data export/import, adding accounts/cloud sync/telemetry, or rewriting the core lookup/pit/roster gameplay mechanics.

---

## Architecture & Module Seams

### 1. Asset Seam (`port/vite.config.ts` + `port/src/assets.ts`)
- **`port/vite.config.ts` (`repoAssets()` plugin):**
  - Update `server.fs.allow` to `[portDir, fontsDir, dataDir, imagesDir, charactersDir]` (where `dataDir = path.resolve(portDir, "../data")`, removing the 5 retired Stage 1 paths).
  - Serve `/images/*` from `../images` and `/characters/*` from `../characters` in `configureServer` and `configurePreviewServer`:
    - Wrap `decodeURIComponent` in `try/catch` (return `null` on `URIError`).
    - Reject `..`, `/`, `\`, hidden filenames starting with `.`, symlinks, and directories by wrapping `fs.lstatSync` (`isFile() && !isSymbolicLink()`) and `fs.realpathSync` (`realFile.startsWith(realRoot + path.sep)`) in `try/catch` (returning `null` on `ENOENT` or `ERR_INVALID_ARG_VALUE`).
    - Whitelist MIME types strictly for `.png` (`image/png`), `.jpg`/`.jpeg` (`image/jpeg`), and `.webp` (`image/webp`); return `null` (404) for unknown extensions (never serve `.svg` from asset directories). Set `X-Content-Type-Options: nosniff`.
  - Capture `resolvedOutDir` via `configResolved(config)` and implement an idempotent `writeBundle(options)` using `outDir = options.dir ?? resolvedOutDir`:
    - Fail closed (throw) if `../images` or `../characters` is missing.
    - Copy all regular, non-hidden, non-symlink files matching the `.png`/`.jpg`/`.jpeg`/`.webp` allowlist into `<outDir>/images` and `<outDir>/characters` on every `vite build`.
- **`port/src/assets.ts` (replaces and deletes `port/src/data.ts` and `port/src/picture.ts`):**
  - Import `../../data/catalog.json` and `../../data/characters.json` directly as typed JSON modules and validate their shape at load time (no `?raw` string slicing of `window.CATALOG = `, no forbidden `as` casts).
  - Export pure `safeSrc(src: unknown): string` and `picture(src: string): string` (no `globalThis.PitText`).
  - `safeSrc` accepts only strings with `!value.includes("..")` matching `^(images|characters)/[a-zA-Z0-9][a-zA-Z0-9._-]*\.(png|jpe?g|webp)$` (rejecting query strings, schemes, leading slashes, leading dots, `..`, backslashes, and whitespace).
  - Clean `data/catalog.json:955` from `"images/voluptuous-egg-sac.png?v=2"` to `"images/voluptuous-egg-sac.png"` so every catalog image is a clean filename matching disk.
  - Export typed `catalog`, `characters`, `guides`, `byId` map, and domain data types (`Catalog`, `CatalogItem`, `Recipe`, `Ingredient`, `Character`, `CharacterBook`).
- **`port/index.html`:**
  - Replace `<link rel="icon" type="image/svg+xml" href="/vite.svg" />` with `<link rel="icon" type="image/png" href="/images/logo-pit.png" />` so deleting `port/public/vite.svg` produces zero 404s.

### 2. Pure Domain Module: `PitBookEngine` (`port/src/engine.ts`)
- Consolidates all pure Book rules, catalog queries, and run transitions into one deep module with **zero React, DOM, `localStorage`, or global singleton dependencies**:
  - **Types:**
    - `Loadout`: `"standard" | "ballbearer" | "hoary"`.
    - `RunState`: `{ held: string[]; fusions: Fusion[]; fusedIds: string[]; parked: string[]; loadout: Loadout; runFocus: string | null }` (Roster `primaryId`/`secondId` remain in `BookState`).
    - `TransitionResult`: `{ state: RunState; slotNote: string | null; applied?: boolean }`.
  - **Core rules** (absorbed from `src/book_logic.ts` and `port/src/core.ts`): `satisfied`, `isReady`, `slotCap`, `pairStatus`, `mustEvolve`, `rankOf`.
  - **Catalog queries** (taking `catalog` explicitly):
    - `depthOf(catalog, id)` memoized per `catalog` via `WeakMap<Catalog, Map<string, number>>`; tracks active recursion stack and removes `id` in `finally` (never memoizing cycle-broken fallback results).
    - `visibleItems(catalog, filters, scope: "lookup" | "pit")` (preserving `searchRank` sorting on non-empty lookup query vs shelf order in pit).
    - `readyRecipes(catalog, state)` (deduplicated by `recipe.result`, used for ready counts and Home Active Run Strip) and `allReadyRecipes(catalog, state)` (all matching recipe variants for Lookup/Pit detail lists).
    - `oneAway`, `twoAway`, `furtherTargets`, `analyze`, `tokenIds(token: Ingredient)`, `tokenLabel(catalog, token)`, `madeFrom(catalog, id: string)` (human-readable string summary of up to 2 recipes joined with `" or "`), `stepPieces`, `redactUpdateError(error: unknown): string`, plus existing view query helpers (`itemById`, `displayName`, `effectLine`, `norm`, `pairedHeld`, `loadoutLine`, `kindCount`, `fusionFrom`, `droppedIds`, `shortestMissing`, `reachLine`, `canFreeFuse`, `ballByName`).
  - **Pure run state transitions** (taking `(catalog, runState, ...args)` and returning `TransitionResult`): `toggleHeld`, `fuseOrEvolve`, `splitFusion`, `placeHeld`, `swapPair`, `noteDrop`, `takeReady` (sets `applied: true | false`), `restoreParked`, `chooseLoadout`, `clearRun`.
- Delete `port/book-logic/` completely (unused 508-LOC Rust duplicate).
- Delete `port/src/core.ts`, `port/src/run.ts`, `port/src/depth.ts`, `port/src/data.ts`, `port/src/picture.ts`, `port/src/Shelf.tsx`, `port/src/assets/react.svg`, `port/public/tauri.svg`, and `port/public/vite.svg`.

### 3. Thin React Adapter: `BookState` (`port/src/bookState.tsx`), `storage.ts`, & Shared UI Helpers
- **`port/src/storage.ts`:**
  - Consolidates all 15 existing `localStorage` keys verbatim (no key renames so existing user runs/settings persist).
  - Wraps every `getItem`/`setItem` in `try/catch` (gracefully ignoring `QuotaExceededError`/`SecurityError` without crashing).
  - Uses prototype-safe JSON parsing, validates and deduplicates loaded item IDs against `catalog`, and quarantines corrupt raw payloads under `<key>.corrupt` instead of silently overwriting them.
- **`port/src/bookState.tsx`:**
  - Thin React context adapter wiring `PitBookEngine`, `storage.ts`, dynamic version, and the Tauri updater.
  - **Dynamic version:** Defaults to `port/package.json` `version` (`v2.x.x`), and when inside Tauri calls `@tauri-apps/api/app` `getVersion()` (enabled by adding `"core:app:allow-version"` to `port/src-tauri/capabilities/default.json`). Displays `"vX.Y.Z"` on Home and `"Pit X Book vX.Y.Z"` in Settings (replacing hardcoded `"Pit X Book 1.7"`).
  - **Updater state machine:** Explicit discriminated state:
    - `idle` | `unsupported` (when `!isTauri()`, displays `"Updates run in the installed desktop app."`) | `checking` | `up-to-date` | `available` (`{ version: string }`, retains the `Update` handle and exposes an explicit `installUpdate()` action instead of auto-relaunching during `check()`) | `installing` | `error` (`{ message: string }` redacted via `redactUpdateError` from `port/src/engine.ts`). Share a single re-entrancy mutex (`updateLock`) across `checkForUpdate` and `installUpdate`, and call `update.close()` when replacing or unmounting an unconsumed `Update` handle.
- **Shared UI helpers (`port/src/useSplitPane.ts`):**
  - Extracts duplicated pointer-capture drag + keyboard arrow-key gutter resizing from `Lookup.tsx`, `Roster.tsx`, and `PitView.tsx`.
  - Uses a typed React `RefObject<HTMLInputElement | null>` (`searchInputRef`) in context for `#book-search` focus coordination instead of `document.getElementById("book-search")`.

### 4. Legacy Stage 1 Retirement & App Identity
- Retire legacy Stage 1 runtime files at repo root: `index.html`, `app.css`, `app.js`, `store.js`, `text.js`, `update.js`, `catalog.js`, `characters.js`, `src/`, `winlaunch.go`, `go.mod`, `bin/`, `tools/book_server.py`, `tools/emit_scripts.ts`, `tools/test_book_server.py`, `tools/test_book_logic.mjs`, `tools/test_update_report.mjs`, `tools/check_seams.mjs`, `tools/check_data_shape.mjs`, `tsconfig.json`, `tsconfig.emit.json`, `VERSION`, `update.json`, `pitbook.desktop`, `pitbook.svg`, `package-lock.json`, and root `dist/`.
- Update `tools/build_catalog.py` to stop emitting `catalog.js` (writes only `data/catalog.json`).
- Keep `data/catalog.json`, `data/characters.json`, `images/`, `characters/`, `fonts/`, `tools/build_catalog.py`, `scripts/pre-push-leak-check.mjs`, `docs/`, `skills/`, `.agents/`, `.claude/`, `.cursor/`, `.github/`, `.forgejo/`, and `port/`.
- Update root `package.json` scripts (`dev`, `build`, `check`, `test`) to delegate cleanly to `port/` (note: `bun --cwd port test` and `bun run check` work from repo root).
- In `port/src-tauri/tauri.conf.json`:
  - Set `"productName": "Pit X Book"`.
  - Keep `"identifier": "app.pitbook.shell"` (preserves user `localStorage`/app data). Note: Linux AppImage updates in-place cleanly via stable path; Windows/macOS users upgrading from `v2.0.0` (`"port"`) may do a one-time reinstall for the new app name.
  - Keep `plugins.updater.endpoints` and `plugins.updater.pubkey` (key ID `909D25C679541970`) untouched.

### 5. Ball x Pit Catalog Audit & Reference Guide (`data/catalog.json` + `docs/catalog-sources.md`)
- Dispatch a dedicated research pass across `ballxpit.wiki.gg`, Dexerto, `ballpit.fandom.com`, and official Ball x Pit patch/DLC notes (prioritizing `ballxpit.wiki.gg` / official notes when wikis conflict, noting Dexerto's known Time-table discrepancies).
- Add any confirmed missing balls or evolution recipes to `data/catalog.json` matching the existing schema (`image` must be a clean non-null `images/<id>.png` path present on disk).
- Document the vetted reference URLs and update checklist in `docs/catalog-sources.md` (outside `port/` source code) so future DLC updates can re-run the same audit cleanly.

### 6. Test Seam & CI Release Gate (`port/tests/` + `.github/workflows/release.yml`)
- Add `test`, `check` (`tsc --noEmit && bun test`), and `verify:dist` (`bun scripts/verify-dist.ts`) scripts to `port/package.json` (and add `@types/bun` devDependency + include `tests` and `scripts` in `port/tsconfig.json` or a dedicated check config).
- **`port/tests/engine.test.ts`:** Tests `PitBookEngine` with small fixture catalogs: slot caps, fusions, `mustEvolve`, `isReady`, `readyRecipes` deduplication, `oneAway`/`twoAway`, `analyze`, `depthOf` (including shared DAG diamonds and cycle safety), `toggleHeld`, `fuseOrEvolve`, `splitFusion`, `swapPair`, `takeReady`, `restoreParked`, `redactUpdateError`, `safeSrc` (rejecting `..`, `?v=2`, `.env`, schemes, backslashes), and `storage.ts` (prototype-pollution keys, `<key>.corrupt` quarantine, and `QuotaExceededError`/`SecurityError` graceful degradation).
- **`port/tests/catalog-assets.test.ts`:** Verifies `data/catalog.json` and `data/characters.json` schema, every recipe result & ingredient ID resolves to a valid item, every item `image` and character `portrait` passes `safeSrc` and exists on disk in `images/` or `characters/`, and `images/logo-pit.png` exists.
- **`port/scripts/verify-dist.ts`:** Runs after `vite build` to verify `port/dist/index.html`, `port/dist/images/logo-pit.png`, and every catalog/character image exist in `port/dist/`.
- **CI workflows (`.github/workflows/release.yml` and `.forgejo/workflows/release.yml`):** Add `persist-credentials: false` to `actions/checkout`, and run `bun test`, `bun run build`, and `bun run verify:dist` in `port/` before `tauri-apps/tauri-action`.

---

## UI Surface Contract (Home Page Overhaul — Codex Vault)

References `skills/ui-ux-standards/SKILL.md`:
- **Layout hierarchy (`port/src/HomeBanner.tsx` + `port/src/App.css`):**
  1. **Hero Banner:** Full-width atmospheric dark vault card featuring the bundled Ball x Pit logo (`images/logo-pit.png` with `<img onError>` text fallback `"PIT X BOOK"`), subtle floating ball accents (respecting `prefers-reduced-motion: reduce`), dynamic version badge (`v2.x.x`), and an integrated **Home search `<form>` + `<input>`** bound to shared `query` state (typing updates `query`; submitting/pressing Enter navigates to **Ball Pit** and focuses `#book-search` via `searchInputRef`; pressing `/` on Home focuses the Home search input).
  2. **Active Run Strip (conditional):** Shown only when `held.length > 0 || fusions.length > 0`. Displays held count, deduplicated ready-evolution count (with icon + text label, never color-only), and a semantic `<button>` **"Resume Run"** jumping to **In the Pit**.
  3. **2×2 Tactile Door Grid:** Four semantic `<button>` cards — **Ball Pit** (live ball + passive + recipe counts), **In the Pit** (live run tracker & evolution forecast), **Roster** (live character count & guide pairs), and **Settings** (text size & signed updates).
- **Interactive states & accessibility:**
  - Every clickable control is a native `<button>` or `<input>` with visible `:focus-visible` outlines.
  - Keyboard-navigable (`Tab`, `Enter`, `/`, `Escape`).
  - Responsive: 2×2 grid collapses to 1 column below `720px` width without horizontal overflow.
  - Settings updater panel clearly renders `idle`, `checking`, `up-to-date`, `available` (`vX.Y.Z` + **"Install & Restart"** button), `installing`, and `error` (redacted message).

---

## Trust & Privacy Boundary

References `skills/security-standards/SKILL.md`:
- **Offline-first assets:** 100% of images, portraits, and fonts are bundled locally inside `port/dist/`. Zero external hotlinked image/font URLs, zero analytics, zero telemetry.
- **CSP & Webview:** Preserve strict Tauri CSP (`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self' ipc: http://ipc.localhost`). Zero `dangerouslySetInnerHTML`, `innerHTML`, or `vm.runInContext`.
- **Path & FS validation:** `safeSrc` strictly rejects `..` and whitelists `^(images|characters)/[a-zA-Z0-9][a-zA-Z0-9._-]*\.(png|jpe?g|webp)$`; `serveDir` guards `decodeURIComponent`, rejects symlinks/directories via `lstatSync` + `realpathSync`, and sends `X-Content-Type-Options: nosniff`.
- **Updater & secrets:** Pinned to `https://github.com/SenjuSama2012/pitbook/releases/latest/download/latest.json` with minisign pubkey `909D25C679541970`; signing private key stays outside git at `~/.tauri/pitbook.key`; error messages redacted before display.
- **Pre-push gate:** `node scripts/pre-push-leak-check.mjs` must pass with 0 findings before any push.

---

## Acceptance Criteria

- [ ] `bun --cwd port run check` (`tsc --noEmit` + `bun test`) passes all `PitBookEngine`, `safeSrc`, `redactUpdateError`, and catalog/asset integrity tests.
- [ ] `bun --cwd port run build && bun --cwd port run verify:dist` passes, confirming `port/dist/images/` (including `logo-pit.png`) and `port/dist/characters/` contain 100% of referenced assets.
- [ ] `port/book-logic/` and retired Stage 1 runtime files are removed; `port/src-tauri/tauri.conf.json` has `productName: "Pit X Book"` and unchanged `identifier`/`pubkey`; `port/src-tauri/capabilities/default.json` includes `"core:app:allow-version"`.
- [ ] Displayed version in UI dynamically matches `port/package.json` / Tauri `getVersion()` (no `"Pit X Book 1.7"`).
- [ ] Home Page renders the Codex Vault layout cleanly in the live Vite dev server with all images loaded and zero console/network 404s.
- [ ] `data/catalog.json` audit findings applied with valid local icons, `docs/catalog-sources.md` written, and integrity tests passing.
- [ ] `.github/workflows/release.yml` and `.forgejo/workflows/release.yml` gate releases on `bun test` + `bun run build` + `bun run verify:dist` and set `persist-credentials: false`.
- [ ] `node scripts/pre-push-leak-check.mjs` exits 0 with 0 findings.
