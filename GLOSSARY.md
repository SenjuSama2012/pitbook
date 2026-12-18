# Glossary

- **Book**: the Pit X Book desktop application (`port/`), containing Home, Ball Pit, In the Pit, Roster, and Settings.
- **Catalog**: the canonical Ball x Pit item and evolution dataset in `data/catalog.json` (items, recipes, dropped ids).
- **Character book**: the canonical Ball x Pit character, Matchmaker ban matrix, and guide-pair dataset in `data/characters.json`.
- **PitBookEngine**: the pure TypeScript domain module in `port/src/engine.ts` owning catalog queries, slot caps, fusions, evolutions, Matchmaker pairing/synergy, depth calculation, and run state transitions behind a small, fixture-testable interface.
- **Asset Seam**: the build-time and runtime module (`port/vite.config.ts` `repoAssets` + `port/src/assets.ts`) that copies `images/` and `characters/` into `port/dist/`, imports typed JSON catalog/roster data, and validates local image paths via `safeSrc`.
- **BookState**: the one React provider (`port/src/bookState.tsx`) that persists the run and wires PitBookEngine to views. `useRun()` is the run interface. `useDesk()` is the desktop-chrome interface (updater, Graphics Mode, Low-FX Profile, UI Scale). One provider, one save.
- **Drop resolution**: PitBookEngine's answer to a Hero Loadout drag. It ignores the hit, applies a run transition, or asks Fuse-or-swap. A click is not a drop resolution.
- **Run reading**: a PitBookEngine function that answers one visibility question (ready results, shelf reach, bench steps, slot summary, free-fuse pairs) so a view does not walk the catalog on its own.
- **Matchmaker**: Ball x Pit's two-character duo mechanic combining a Primary and Secondary character's starter balls and abilities, governed by symmetric in-game pairing bans and loadout overrides.
- **Graphics Mode**: Desktop runtime rendering profile (`auto`, `wayland-gpu`, `xwayland-gpu`, `compat`) persisted as a non-symlink file in the app data dir and applied before GTK/WebKitGTK initializes.
- **Low-FX Profile**: CSS performance mode (`html[data-perf="compat"]`) stripping heavy box-shadows, drop-shadows, and transitions so software rendering stays crisp and responsive.
- **UI Scale**: Single CSS multiplier (`--ui-scale`, `0.85`–`1.50` in `0.05` steps, persisted as `pitbook-ui-scale` in `localStorage`) governing all font sizes, orb frames, slot boxes, and tray elements proportionally, controlled via top-bar stepper, Settings slider, and `Ctrl+` / `Ctrl-` / `Ctrl0` shortcuts.
- **Hero Loadout**: Full-width pinned top strip in *In the Pit* displaying large, high-contrast active ball and passive slots above the split Quick Add + Evolution Radar columns.
- **Release Showcase Contract**: Repo-enforced release standard (`AGENTS.md` + `scripts/publish-release-showcase.mjs`) ensuring every version bump ships emoji-rich GitHub Release notes, a platform installer table, and updated `latest.json` updater notes.
