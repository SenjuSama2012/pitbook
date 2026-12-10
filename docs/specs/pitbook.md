# Pit X Book baseline

## Fence

This spec describes Pit X Book as it already works: a local Ball x Pit codex. It is not a request for new pages, new game data, accounts, or online play. Findings that propose new features are out of fence. Findings about contradictions, missing failure behavior, or unsafe handling of the surfaces below are in fence.

## What it is

Pit X Book is a local lookup for Ball x Pit balls, passives, evolution recipes, the current run, and the character roster. The shelf is Ball Pit. In the Pit tracks what the player is holding and what is ready to fuse. Roster is the character sheet. Version on the home page is Pit X Book 1.5.

Pictures and recipe text come from the Dexerto Ball x Pit pages, including Risen Ballbylon (12 Nov 2026). Base-ball effects those pages never state come from the wiki.gg balls page. Some evolutions have more than one recipe. Inferno is Burn with Wind, or Burn with Time. Level each piece to 3, then take the evolution at a Fusion Reactor. Two level-3 balls with no evolution still fuse and keep both effects. The book can show that pair as one ball. The shelf does not list those pairs.

## How it opens

On Linux, `bin/pitbook` resolves its own directory and opens Chromium in app mode on `file://` of that directory's `index.html`. If `uwsm-app` is on `PATH` it launches through that. It does not start a network server. The page loads `catalog.js`, `characters.js`, `text.js`, `store.js`, and `app.js` as classic scripts. `catalog.js` assigns `window.CATALOG`. `characters.js` assigns `window.CHARACTERS`. `text.js` assigns `PitText`. `store.js` assigns `PitStore`.

`winlaunch.go` is the Windows launcher. It unpacks the embedded site under `%LOCALAPPDATA%\Pit X Book` (or the temp dir when that variable is empty) and opens that `index.html` in Edge, then Chrome. If neither browser exists it hands the file to the Windows URL handler. It also plants a Start Menu and Desktop shortcut. Shortcut paths are passed as environment variables, not spliced into the PowerShell script. If the unpack directory is a symlink, the launcher stops and does not open the book. If a file or an intermediate folder inside that directory is a symlink, that write is skipped and the bytes are not written through it.

`tools/build_catalog.py` rebuilds the catalog from the source pages. It is a maintainer tool, not part of opening the book.

## Pages

- Home offers Ball Pit, In the Pit, and Roster.
- Ball Pit lists balls and passives. Search is a case-insensitive substring: a name hit ranks above a description hit. Filters are All, Balls, and Passives. Rank is All, Base, Evolved, or Top line. Top line means a deep evolution (depth 2 or more in the recipe tree). Sort is catalog order ("game") or A to Z. Hide Risen hides entries flagged as Risen Ballbylon. Opening a ball shows its effect, the recipes that make it, and the recipes it is an ingredient of.
- In the Pit: the player marks what they are holding. The book does not track in-game level. A recipe is ready when every ingredient is held. One-away and two-away groups count missing ingredients, including recipes with more than two ingredients and "either laser" ingredients. Slots follow the loadout, which is separate from the roster character: Standard is five balls and five passives, Ball Bearer is ten balls and no passives, Hoary Hoarder is two balls and eight passives. Pieces that do not fit wait under the slots and return when a slot of that kind is open. Dropping one ball on another asks fusion or swap, unless those two already have a catalog evolution, in which case they swap with no question. Cancel or Escape leaves them in place. Fusion here is the freeform pair of two held balls that have no catalog evolution together. That pair takes one ball slot, shows both pictures, and cannot be fused again. Double-click splits that pair back into the two balls in this book only. Catalog evolutions stay separate shelf entries.
- Roster: a portrait opens the sheet. Shift-click sets the second character. Refused pairings are the `bans` lists in `characters.js`. The Itchy Finger and The Tactician refuse each other. The False Messiah can never be the second character (`neverPartner`). As the lead, the sheet says they only get a partner if the Twitch vote is on. This book does not store a vote switch. Guide pairs are recommendations, not rules.

## Keys

The search box starts focused. `/` focuses it again when it is not. Letters type into it only while it is focused. Arrows move the shelf. Enter opens. H or Space holds for this run. Shift-click holds or drops, or sets the second character on the roster. Escape clears search, then closes the open ball, and also cancels a fusion-or-swap question. 1 / 2 / 3 switch All, Balls, and Passives on the shelf. `?` opens help on the page you are on. The Keys tab is inside that help.

## Trust and privacy

The book is one person on one machine. There is no account, no server, and no remote data at runtime. The run (held balls, fusions, parked pieces, character, partner, filters, text size) is stored in `localStorage` on this origin. Catalog and character text are local files shipped with the book, not typed in by the player.

Corrupt or unexpected stored JSON must not blank the book. The book drops that value and uses the empty default.

Catalog names, descriptions, ids, image paths, and portrait paths are inserted into the page only as text or as a relative image path. A quote, angle bracket, or `javascript:` path in that data must not become markup or a script. Image paths stay relative files under this folder (`images/` and `characters/`), including a cache query such as `?v=2`.

The Linux launcher entry tracked in the repo must not contain a concrete home-directory path. The Windows shortcut planter must not splice a filesystem path into a shell command string. Unpacking the Windows copy must not write through a symlink.

## Out of scope

Publishing to Forgejo or GitHub, new balls, new characters, accounts, multiplayer, and a networked dev server as the normal way to open the book.
