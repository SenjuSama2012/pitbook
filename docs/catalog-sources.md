# Ball x Pit Catalog Sources

Reference list for auditing `data/catalog.json`, `data/characters.json`, `images/`, and `characters/` whenever a new Ball x Pit patch or DLC lands.

## Primary & Official Sources
- **Official Website:** https://www.ballxpit.com/
- **Steam Store Page:** https://store.steampowered.com/app/2062430/BALL_X_PIT/
- **Steam Official News & Patch Notes (Regal, Shadow, Naturalist, Risen Ballbylon):** https://store.steampowered.com/news/app/2062430

## Community Wikis & Open Companion Databases
- **Official Community Wiki (wiki.gg):** https://ballxpit.wiki.gg/
- **Wiki.gg Balls & Evolved Balls (primary source for icons & base effects):** https://ballxpit.wiki.gg/wiki/Balls
- **Ball x Pit Companion (interactive planner & alternate recipe cross-check):** https://tomaskir.github.io/ball-x-pit-companion/
- **Ball x Pit Fandom Wiki (legacy cross-check):** https://ballpit.fandom.com/

## Curated Recipe Guides
- **Dexerto — All Ball x Pit Evolution Recipes & Combinations:** https://www.dexerto.com/ball-x-pit/all-ball-x-pit-evolution-recipes-combinations-2964319/ *(Note: Dexerto's Time table historically had copy-paste errors; cross-check Time recipes against wiki.gg and Steam guides.)*
- **Dexerto — All Ball x Pit Passives & Evolutions:** https://www.dexerto.com/ball-x-pit/all-ball-x-pit-passives-evolutions-2964344/
- **Steam Guide — Ultimate Guide of Evolutions (Risen Ballbylon):** https://steamcommunity.com/sharedfiles/filedetails/?id=3361533519
- **Steam Guide — All Balls and Passives Evolution Chart:** https://steamcommunity.com/sharedfiles/filedetails/?id=3353457121

## Update Checklist for Future DLCs
1. Check Steam Official News and `ballxpit.wiki.gg/wiki/Balls` for newly added balls, passives, characters, and evolutions.
2. Add confirmed items and recipes to `data/catalog.json` (and characters/guides to `data/characters.json`), ensuring every `image`/`portrait` is a clean local file in `images/` or `characters/` (no query strings like `?v=2`, no external URLs).
3. Run `bun --cwd port run check` and `bun --cwd port run build && bun --cwd port run verify:dist` to confirm every recipe ingredient ID resolves and every image bundles into `port/dist/`.
