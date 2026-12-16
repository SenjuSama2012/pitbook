# Port slice 1: Tauri shell, local fonts, Bun check

## Fence

This slice scaffolds a sidecar desktop shell and proves three local font families render in it. It does not replace the Stage 1 book, wrap book logic in Rust, port the emit pipeline, add shared React state, move banner layout, or add an updater.

## Problem

`docs/rebuild.md` chooses Rust, Tauri, Bun, Vite, React, and Tailwind for a later port. The Stage 1 book is still the page in `index.html`, `app.css`, and the root scripts. The faces, the colors, and the launcher size already exist. What does not exist is a window that builds with the chosen stack, a frontend bundle that contains those font files, and a file that records whether the existing tests run under Bun.

## Solution

Add a sidecar app at `port/`. Leave the Stage 1 tree in place, including the root `package.json`, `src/`, `app.js`, `app.css`, `index.html`, `tools/book_server.py`, and `fonts/`. The font files stay the source of truth at `fonts/Besley.ttf`, `fonts/Silkscreen.ttf`, `fonts/Atkinson-Regular.ttf`, and `fonts/Atkinson-Bold.ttf`. The shell bundles those bytes. It does not download fonts and it does not copy the bytes to a second source path.

Scaffold with this command, run from the repo root. It is non-interactive. Tauri 2 is the line (`--tauri-version 2`). The template is `react-ts`. The package manager is Bun.

```
bunx create-tauri-app@4 port --template react-ts --manager bun --identifier app.pitbook.shell --tauri-version 2 --yes
```

If that command prompts, stop and ask. Do not pick a different template, manager, or identifier.

Then, inside `port/`, install Tailwind 4 with `bun add tailwindcss @tailwindcss/vite`. Register `tailwindcss()` in `port/vite.config.ts` next to the React plugin. Do not add a component library.

`port/src/App.css` contains only these two lines, in this order:

```
@import "tailwindcss";
@import "./fonts.css";
```

`port/src/fonts.css` contains only the four `@font-face` rules below, including `format("truetype")`, matching `app.css`. `port/src/App.tsx` imports `App.css` and does not import `fonts.css` itself.

The faces, with URLs relative to `port/src/` (`../../fonts/...`):

- family `Besley`, file `fonts/Besley.ttf`, weight `400 800`, style `normal`, display `swap`
- family `Silkscreen`, file `fonts/Silkscreen.ttf`, weight `400`, style `normal`, display `swap`
- family `Atkinson`, file `fonts/Atkinson-Regular.ttf`, weight `400`, style `normal`, display `swap`
- family `Atkinson`, file `fonts/Atkinson-Bold.ttf`, weight `700`, style `normal`, display `swap`

`port/vite.config.ts` is an ES module. Do not use `__dirname`. Use `import.meta.dirname` as the `port` directory. Set `server.fs.strict` to `true`, `server.cors` to `false`, and `server.fs.allow` to exactly two directories: `import.meta.dirname` and `path.resolve(import.meta.dirname, "../fonts")`. Do not allow the repo root. Set `server.host` to `false` so `TAURI_DEV_HOST` cannot move the dev server off loopback. `server.port` stays the template port.

A production build may hash filenames. The set of SHA-256 digests of the `.ttf` files under `port/dist/` equals the set of SHA-256 digests of the four source files. The built CSS `url()` targets are those files. Tauri's `frontendDist` stays the template's `../dist`.

The window size matches `winlaunch.go` (`--window-size=1440,900`). The title matches `index.html` (`Pit X Book`). In `port/src-tauri/tauri.conf.json` set width `1440`, height `900`, title `Pit X Book`, and `resizable` `true`.

The proof screen is `port/src/App.tsx`. It has no buttons and no other controls. The root element is one `div` with Tailwind classes `min-h-screen`, background `#1a1216`, and text `#fff1ff`. Inside it, the DOM order is an `h1` whose text is `Pit X Book`, then four `p` elements whose text is exactly `Besley`, `Silkscreen`, `Atkinson`, and `Atkinson Bold`. The families and weights are `Besley` at `400`, `Silkscreen` at `400`, `Atkinson` at `400`, and `Atkinson` at `700`. The font files load only through `fonts.css`. Each paragraph uses `whitespace-normal` and `break-words`. The page sets no fixed pixel width.

## Trust & Privacy Boundary

The security rules for this slice are only the bullets in this section.

- The webview loads the bundled frontend. In dev it loads the template's `localhost` dev URL. Do not change that URL to a LAN address. `server.host` is `false`, so an environment variable cannot bind a non-loopback address. `localhost` and `127.0.0.1` in that dev URL are allowed. The CSP string may also contain the tokens `ipc:` and `http://ipc.localhost`. No other address appears in `port/` source or config. Terminal output from `cargo` is not a `port/` log.
- Add no custom Tauri commands. Remove the template greet command if the scaffold added one.
- Remove the opener plugin if the scaffold added it. Delete the `tauri-plugin-opener` crate dependency, the `.plugin(tauri_plugin_opener::init())` registration, and every capability permission whose name starts with `opener:`.
- The main window's capability `permissions` array is empty. Do not grant `core:default` or any `core:path:` permission. The webview must not resolve a host path, open a URL, or reveal a filesystem path.
- `withGlobalTauri` stays false.
- Set `app.security.csp` to this exact value, not `null`: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self' ipc: http://ipc.localhost`. `'unsafe-inline'` is only on `style-src`, because the Tailwind build injects a style element. No remote script or font host is allowed.
- New-window requests stay denied by the Tauri default. No iframe, no `dangerouslySetInnerHTML`, no user-supplied paths.
- No tokens and no home-directory paths in `port/` source or config.
- Dependencies are the official `create-tauri-app@4` template plus `tailwindcss` and `@tailwindcss/vite`. A later local commit of this slice includes both `port/bun.lock` and `port/src-tauri/Cargo.lock`. Do not add further packages. If `bun install` at the repo root writes a new root lockfile, delete that lockfile and do not commit it.

## UI Surface Contract

The UI rules for this slice are only the bullets in this section.

- The page is the root `div`, the `h1`, and the four paragraphs in the DOM order above. There are no controls, so there is no loading, empty, or error state and no dead click.
- Text `#fff1ff` on `#1a1216` covers the window through `min-h-screen` on the root `div`. Do not introduce a light theme.
- The window remains resizable and closable by the desktop.
- The paragraphs wrap. The page does not set a fixed width that forces horizontal scroll at `640px`.

## Phases

### Phase 1

Run the scaffold command. `bun install` in `port/` if the scaffold did not install. Add Tailwind as specified. Set the window, the CSP, the empty capability, `server.host`, `server.cors`, and `server.fs.allow`. Remove greet and the opener plugin as specified. `bun run build` in `port/` exits 0. `cargo check` with working directory `port/src-tauri` exits 0.

### Phase 2

Add `App.css`, `fonts.css`, and the proof page. `bun run build` in `port/` exits 0. The set of SHA-256 digests of `.ttf` files under `port/dist/` equals the set of SHA-256 digests of the four source fonts.

From the repo root, serve the build with this command and no other bind: `python3 -m http.server 4174 --bind 127.0.0.1 --directory port/dist`. In a browser at `http://127.0.0.1:4174/`, wait for `document.fonts.ready`. All of these are true: `document.fonts.check("16px Besley")`, `document.fonts.check("16px Silkscreen")`, `document.fonts.check("400 16px Atkinson")`, and `document.fonts.check("700 16px Atkinson")`. `document.fonts` also contains a `FontFace` with `status === "loaded"` for family `Besley`, family `Silkscreen`, family `Atkinson` at weight `400`, and family `Atkinson` at weight `700`. Stop the static server when the check is recorded.

Then start `bun run tauri dev` from `port/` and confirm a window titled `Pit X Book` opens. Stop that process after the window is up. Do not start `tauri build`. If the window cannot open because a system library is missing, stop and ask. Do not install packages the user did not name.

### Phase 3

From `port/`, `bun run build` exits 0. `cargo check` with working directory `port/src-tauri` exits 0. Do not start `tauri build`.

From the repo root, if `node_modules/typescript` is missing, run `bun install` without editing `package.json`. Then run the existing harness. Use the pinned compiler at `node_modules/typescript`, not a floating `bunx tsc`. Do not edit the harness or the root scripts.

1. `bun ./node_modules/typescript/bin/tsc --noEmit`
2. `bun ./node_modules/typescript/bin/tsc -p tsconfig.emit.json --noEmit`
3. `bun tools/check_seams.mjs`
4. `bun tools/check_data_shape.mjs`
5. `bun tools/test_update_report.mjs`
6. `bun tools/test_book_logic.mjs`
7. `python3 tools/test_book_server.py`

Write `docs/specs/port-slice-1-bun-check.md` with one line per command: the command, then `exit`, then the integer code. A non-zero code is the gap. Do not add another marker. Do not change a test to make it pass. The slice is still complete when the file lists all seven codes.

## Out of scope

- Rust wrapping of `src/book_logic.ts` or any other Stage 1 module
- Porting `tools/emit_scripts.mjs` or changing emit
- React context, banner props, and the Tauri updater
- Replacing `index.html` or `app.css`
- `git push` and pull requests

## Done

- `port/` builds with Bun, Vite, React, Tailwind, and the Tauri 2 crate.
- The window is `1440` by `900`, titled `Pit X Book`, and resizable, and `bun run tauri dev` opened that window.
- CSP is the exact policy above. The opener plugin is absent. The main capability permissions array is empty.
- The four built `.ttf` SHA-256 digests match the four source fonts, and the browser check on `http://127.0.0.1:4174/` recorded the four `check` calls and the four loaded faces.
- `docs/specs/port-slice-1-bun-check.md` lists seven exit codes.
- Stage 1 sources are unchanged. The root `.gitignore` gains `port/dist/` and `port/src-tauri/target/`. The root `node_modules/` rule already covers `port/node_modules/`. No new root lockfile is added.
