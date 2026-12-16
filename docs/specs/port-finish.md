# Close the Pitbook sidecar port

## Fence

This goal closes the sidecar port in `port/`. It does not replace the Stage 1 book. It does not add a screen, a store, or an update host. All eight decisions in `docs/rebuild.md` are accounted for here. Decisions 1 through 6 and 8 are already in the tree, as written below. Decision 2 is the sidecar split: `port/book-logic` answers `satisfied`, `isReady`, `slotCap`, `pairStatus`, and `mustEvolve` in Rust, and the window keeps calling `src/book_logic.ts` through `port/src/core.ts`. Decision 7 stays fail-closed. This goal does not wire an updater.

## Trust & Privacy Boundary

No new network call is added. The control whose visible text is Update sits in `.settings-panel`. It is not one of the four home doors. Its click calls `checkForUpdate` in `port/src/bookState.tsx`. That function sets the status string `Update channel is not configured.` and returns. It does not fetch. `port/src-tauri/capabilities/default.json` keeps `"permissions": []`. That empty list is what denies updater commands. `updater:default` is not granted. `@tauri-apps/plugin-updater` is not added to `port/package.json`. `@tauri-apps/api` may already be a dependency. It is not the updater plugin. Settings text does not contain `example.invalid`.

`port/src-tauri/tauri.conf.json` keeps `plugins.updater.endpoints` as `https://example.invalid/pitbook/update` and `pubkey` as `""`. That URL is not a channel that can deliver a version. `port/src-tauri/src/lib.rs` keeps `tauri_plugin_updater::Builder::new().build()` registered. The webview still cannot invoke updater commands.

This goal does not read `docs/rebuild.md` for a host or a key, and it does not wire the updater. The finish report always includes the two `missing:` lines below. `example.invalid` is not a host.

No machine home path is written into a tracked file. A home path is an absolute path of this machine's user directory, or a string that starts with a tilde. Command output is not copied into the finish report.

These trust checks are gates, in addition to the four commands and the seven bullets. Read the files. Do not edit them.

- `port/src-tauri/capabilities/default.json` has `"permissions": []`.
- `port/package.json` has no dependency named `@tauri-apps/plugin-updater`.
- `port/src/bookState.tsx` `checkForUpdate` assigns the status string and returns.
- The three docs this goal writes contain no home path.

## UI Surface Contract

The look stays the Stage 1 page already copied into `port/`. This goal checks the seven bullets below and does not restyle. It does not add a `DESIGN.md`. `docs/specs/port-arc-rules-and-pit.md` is the longer behavior record. A line in that record that is not one of these seven bullets is not a gate for this goal.

The dev server command is `bun run dev --host 127.0.0.1 --port 1420` with working directory `port/`. If TCP port 1420 is already accepting connections, open `http://127.0.0.1:1420/` and read `document.title`. Use that server only when the title is `Pit X Book`. If the title is anything else, do not send the seven bullets to it, do not kill that process, and stop after writing `port 1420 is not Pit X Book` in the finish report. If this goal started the server, stop only that process after the bullets are recorded or after the first failed bullet.

Each bullet is a fresh load of `http://127.0.0.1:1420/`, except the hash bullet, which loads `http://127.0.0.1:1420/#bleed`. A bullet does not inherit the previous bullet's selection. The page-group buttons are the five buttons in `[aria-label="Page"]`: Home, Ball Pit, In the Pit, Roster, and Settings. "Named" means the element's visible text.

- Home. On the fresh load, run `localStorage.removeItem("pitbook-view")` and load the URL again. The page then has one `img.home-logo`, four `img.fly` elements, and four `.home-banner .door-name` elements whose texts are Ball Pit, In the Pit, Roster, and Settings, in that order.
- Ball Pit. Click the page-group button whose text is Ball Pit. The page has at least one `[data-shelf-item]` and one `[data-bench]`.
- In the Pit. Click the page-group button whose text is In the Pit. The page has three `h2.pit-title` elements whose texts are Mark What You Have, In the Pit, and You Can Make, in that order, and three `.pane-body` elements. No `h2.pit-title` is inside a `.pane-body`.
- Roster. Click the page-group button whose text is Roster. `.roster-sheet img` has at least one element. Do not read `pitbook-cast`. Do not require the name The Warrior.
- Settings. Click the page-group button whose text is Settings. Click the `summary` element whose text is Details. `.settings-panel` text then contains these strings in this order: `Status`, `Update channel is not configured.`, `Endpoint`, `No update host on record.`, `Reason`, `Missing the update host URL and the minisign public key.` That text does not contain `example.invalid`.
- Hash. Load `http://127.0.0.1:1420/#bleed`. The element `[data-shelf-item="bleed"]` has `aria-pressed="true"`. The book element has class `is-lookup`.
- Enter. Load `http://127.0.0.1:1420/` and click the page-group button whose text is Ball Pit. Set `#book-search` to the empty string. Press Enter in that box. The first `[data-shelf-item]` in document order has `aria-pressed="true"`.

## Decisions already in the tree

1. Stack. `port/` is Rust, Tauri, Bun, Vite, React, and Tailwind. `port/package.json` names those frontend tools. `port/src-tauri` is the Rust shell.
2. Book rules. `src/book_logic.ts` stays the source. The window calls it through `port/src/core.ts`, which imports `../../src/book_logic.ts`. `port/book-logic` answers the five operations without spawning Bun. This goal does not point the window at the Rust library.
3. Emit. The repo root script `bun run emit` runs `tsc -p tsconfig.emit.json` and `tools/emit_scripts.ts`. That script may rewrite repo-root `text.js`, `store.js`, `update.js`, and `app.js`. After the command exits 0, if `git diff -- text.js store.js update.js app.js` is empty, the emit check holds. If any of those four files differ from `HEAD`, restore them with `git checkout -- text.js store.js update.js app.js`. Do not commit them. Restoring them still counts as `bun run emit exit 0` when the command's exit code was 0.
4. Fonts. Besley, Silkscreen, and Atkinson load from local files with `@font-face` in `port/src/fonts.css`. No CDN.
5. State. Shared shelf and home-banner state live in the React context `port/src/bookState.tsx`. There is no second store.
6. Banner. `port/src/HomeBanner.tsx` takes `logoAlt`, `flies`, and `doors` as props. Styling stays in CSS.
7. Updater. The slot exists and stays fail-closed, as written under Trust & Privacy Boundary.
8. Checks. The repo root script `bun run check` runs under Bun: `tsc --noEmit`, `tsc -p tsconfig.emit.json --noEmit`, `tools/check_seams.mjs`, `tools/check_data_shape.mjs`, `tools/test_update_report.mjs`, `tools/test_book_logic.mjs`, and `python3 tools/test_book_server.py`.

## Work

Run these commands, in this order, and stop at the first non-zero exit. Each success is exit 0:

- `bun run build` with working directory `port/`
- `cargo check` with working directory `port/src-tauri`
- `bun run emit` at the repo root, then the restore rule in decision 3
- `bun run check` at the repo root

Then run the trust gates, then the seven bullets. The current branch for the optional commit is `rebuild`. If `git branch --show-current` is not `rebuild`, write `branch is not rebuild` in the finish report and do not commit.

Application source means every tracked file except `docs/goal-port-finish.md`, `docs/specs/port-finish.md`, `docs/specs/port-finish.stranger-read-report.md`, and `docs/specs/port-finish-report.md`.

If every command exits 0, every trust gate holds, and every bullet holds, change no application source. Write `docs/specs/port-finish-report.md` with these lines, in this order:

- `bun run build exit 0`
- `cargo check exit 0`
- `bun run emit exit 0`
- `bun run check exit 0`
- `Home held: logo, four flies, four doors`
- `Ball Pit held: wells and the bench`
- `In the Pit held: three panes`
- `Roster held: portraits`
- `Settings held: three lines, no example.invalid`
- `#bleed held: Bleed selected`
- `Enter held: first well selected`
- `missing: update host URL`
- `missing: minisign public key`

If a command exits non-zero, write one line, `failed: <command> exit <integer>`, and stop. If a bullet or a trust gate does not hold, write one line, `failed: <bullet or gate name>`, and stop. Do not paste stdout or stderr. Do not write a filesystem path. Do not run the remaining commands or bullets. Do not edit application source. Do not invent a slice.

The frozen names `index.html`, `app.css`, `src/book_logic.ts`, and `src/store.ts` mean those files at the repo root. `port/index.html` and `port/src/App.css` are different files. This goal edits none of them.

After the report file exists and the branch is `rebuild`, a local commit may contain only `docs/goal-port-finish.md`, this spec, `docs/specs/port-finish.stranger-read-report.md`, and `docs/specs/port-finish-report.md`. Do not `git push`. Do not open a pull request. Do not merge.

## Out of scope

- Reinstalling or recopying the Grill with Senju pack
- A slice 79, a new visual pass, or a new `DESIGN.md`
- Replacing the Stage 1 book, the launcher, or the release packager
- Editing repo-root `index.html`, repo-root `app.css`, `src/book_logic.ts`, or `src/store.ts`
- Editing `port/index.html` or `port/src/App.css`
- Pointing the window at the Rust library instead of `port/src/core.ts`
- An update host, a signing key, `updater:default`, and a webview call into the updater
- Editing `port/src-tauri/capabilities/default.json`, including its existing `"windows": ["main"]` key
- `git push`, a pull request, and a merge
