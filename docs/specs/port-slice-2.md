# Port slice 2: shelf context, banner props, update channel

## Fence

This slice adds shared shelf and home-banner state, a home banner whose layout comes from props, and one Tauri updater channel slot on the port shell. It does not replace the Stage 1 book, rewrite book logic, change the emit pipeline, redo the font proof, or choose a real update host or signing key.

## Problem

`docs/rebuild.md` already chooses React context for shelf and home-banner state, banner layout in component props with Tailwind styling, and Tauri's built-in updater with one channel. The port shell in `port/src/App.tsx` is still the font proof. The Stage 1 page in `index.html` already names the shelf sort and the home banner contents. No repo doc names a real updater URL or a signing key. `tauri-plugin-updater` 2.14.1 deserializes `endpoints` as URLs, so `""` cannot be stored there. `skills/security-standards/SKILL.md` says a schema that requires a URL uses `https://example.invalid/...` and nowhere else.

## Solution

Keep the title `Pit X Book` and the four font lines. Add one React context and two components under `port/src/`. Do not add a store library. Do not edit `src/`, `app.js`, `app.css`, `index.html`, `tools/emit_scripts.ts`, or `port/book-logic/`.

The page order, on every view, is the title, the four font lines, `HomeBanner`, `Shelf`, then one line whose text is `View: ` plus the current `view`. When `view` is `settings`, that line is followed by the update status and the Update button. `lookup`, `run`, and `cast` add no further elements. The banner and the shelf stay mounted.

### State

`port/src/bookState.tsx` exports `BookStateProvider` and `useBookState`. Outside the provider, `useBookState` throws `Error("missing BookStateProvider")`. The context value is exactly:

- `shelfSort`: `"game"` or `"az"`. The default is `"game"`.
- `setShelfSort`: sets that field.
- `version`: the string `Pit X Book 1.7`. It does not change.
- `view`: `"home"`, `"lookup"`, `"run"`, `"cast"`, or `"settings"`. The default is `"home"`.
- `setView`: sets that field.
- `updateStatus`: a string. The default is `Update channel is not configured.`
- `checkForUpdate`: sets `updateStatus` to `Update channel is not configured.` It does not take arguments, does not call the updater plugin, and does not open a network connection.

`App.tsx` wraps the page in `BookStateProvider`. There is no second context. State lives in React `useState` inside the provider. Clicks call the setters from the handler. No effect copies that state.

### Banner layout

`port/src/HomeBanner.tsx` exports `HomeBanner`. Its props are the layout. `App.tsx` passes them. They are not read from context.

Inside the banner, the in-flow order is: the logo paragraph, the version line, the four door buttons, then the `Home` button. The flies are absolute and sit in the DOM after the logo paragraph.

- `logoAlt`: `BALL x PIT`. Render it as a paragraph of that text. Do not render an `img`.
- `flies`: `{ id: "bleed", left: "22%", top: "18%" }`, `{ id: "burn", left: "68%", top: "28%" }`, `{ id: "iron", left: "40%", top: "62%" }`, `{ id: "ghost", left: "74%", top: "70%" }`. The banner box is `relative` with a minimum height of `8rem`. Each fly is a `span`, keyed by `id`, whose text is the `id`, positioned `absolute` at that `left` and `top`.
- `doors`: four objects, in order, with fields `view`, `name`, and `line`: `lookup` / `Ball Pit` / `Look up a ball or a passive.`, `run` / `In the Pit` / `What you are holding, and what you can make.`, `cast` / `Roster` / `Who they are, and who they can run with.`, `settings` / `Settings` / `Update this book.` The button shows `name` then `line`. A click sets `view` to that door's `view`.
- The `Home` button's visible label is `Home`. It sets `view` to `home`.

The version line shows `version` from context in the `Silkscreen` family. Door names use `Besley`. Door lines, the Home button, and the `View:` line use `Atkinson`. The page root has background `#1a1216` and text `#fff1ff`. Do not load the Stage 1 images. The settings cluster is a paragraph of `updateStatus`, then a button whose visible label is `Update`.

### Shelf

`port/src/Shelf.tsx` exports `Shelf`. It reads `shelfSort` and `setShelfSort` from the same context. Two buttons read `Game` and `A to Z`. `Game` sets `"game"`. `A to Z` sets `"az"`. The button whose sort equals `shelfSort` has `aria-pressed="true"` and the Tailwind class `underline`. The other has `aria-pressed="false"` and no underline. Shelf text uses `Atkinson`.

### Update channel

`port/src-tauri/tauri.conf.json` gets one `plugins.updater` object:

- `endpoints` is an array of one URL, `https://example.invalid/pitbook/update`.
- `pubkey` is `""`.
- Do not set `dangerousInsecureTransportProtocol`, `dangerousAcceptInvalidCerts`, or `dangerousAcceptInvalidHostnames`.

`port/src-tauri/Cargo.toml` depends on `tauri-plugin-updater` version `2`. `port/src-tauri/src/lib.rs` registers `tauri_plugin_updater::Builder::new().build()`. `port/src-tauri/capabilities/default.json` keeps `"permissions": []`. Do not grant `updater:default`, `core:default`, `opener:default`, or any `core:path:` permission. Do not add `@tauri-apps/plugin-updater`. The webview cannot invoke the updater commands.

The settings block's Update button calls `checkForUpdate`. The status text stays `Update channel is not configured.`

The CSP string in `port/src-tauri/tauri.conf.json` stays. Do not add a `server` key there. `server.fs.allow` in `port/vite.config.ts` stays the `port` directory and the `fonts` directory.

## Trust & Privacy Boundary

The rules for this slice are only these bullets.

- The webview still loads only the bundled frontend and the loopback dev URL.
- The updater endpoint is the reserved name `example.invalid`. This slice does not request it.
- The webview has no updater permission, so it cannot pass a proxy, a header, or an artifact URL.
- No token, home path, or private address is added.

## UI Surface Contract

The rules for this slice are only these bullets.

- The title and the four font lines stay on the page.
- The shelf buttons change `shelfSort` and `aria-pressed`.
- The door buttons and the Home button change `view`, and the `View:` line shows that value.
- The settings view shows the update status. The Update button calls `checkForUpdate`.
- Text stays `#fff1ff` on `#1a1216`.

## Out of scope

- Book logic, the emit pipeline, and the Stage 1 page
- A second state library
- A real update host, a generated signing key, an installer build, and calling the updater from the webview

## Done

- One context holds the state list above. Banner layout stays in props.
- Banner positions and door copy come from props passed by `App.tsx`.
- `plugins.updater.endpoints` is `https://example.invalid/pitbook/update` and `pubkey` is `""`.
- The plugin is registered and the capability permissions array is empty.
- `bun run build` in `port/` exits 0 and `cargo check` in `port/src-tauri` exits 0.
- The Stage 1 sources named above are unchanged.
