# Glossary

- **Book**: the Pit X Book desktop application (`port/`), containing Home, Ball Pit, In the Pit, Roster, and Settings.
- **Catalog**: the canonical Ball x Pit item and evolution dataset in `data/catalog.json` (items, recipes, dropped ids).
- **Character book**: the canonical Ball x Pit character, Matchmaker ban matrix, and guide-pair dataset in `data/characters.json`.
- **PitBookEngine**: the pure TypeScript domain module in `port/src/engine.ts` owning catalog queries, slot caps, fusions, evolutions, Matchmaker pairing/synergy, depth calculation, and run state transitions behind a small, fixture-testable interface.
- **Asset Seam**: the build-time and runtime module (`port/vite.config.ts` `repoAssets` + `port/src/assets.ts`) that copies `images/` and `characters/` into `port/dist/`, imports typed JSON catalog/roster data, and validates local image paths via `safeSrc`.
- **BookState**: the thin React context adapter (`port/src/bookState.tsx`) wiring `PitBookEngine`, `localStorage` persistence, and the Tauri updater/graphics commands to views.
- **Matchmaker**: Ball x Pit's two-character duo mechanic combining a Primary and Secondary character's starter balls and abilities, governed by symmetric in-game pairing bans and loadout overrides.
- **Graphics Mode**: Desktop runtime rendering profile (`auto`, `wayland-gpu`, `xwayland-gpu`, `compat`) persisted as a non-symlink file in the app data dir and applied before GTK/WebKitGTK initializes.
- **Low-FX Profile**: CSS performance mode (`html[data-perf="compat"]`) stripping heavy box-shadows, drop-shadows, and transitions so software rendering stays crisp and responsive.
