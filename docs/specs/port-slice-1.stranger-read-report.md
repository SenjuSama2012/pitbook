# Stranger read: port-slice-1

## Round 1

Fence: This slice scaffolds a sidecar desktop shell and proves three local font families render in it. It does not replace the Stage 1 book, wrap book logic in Rust, port the emit pipeline, add shared React state, move banner layout, or add an updater.

Readers: Naive, Skeptic, and Hostile ran.

Verdict: not a pass. Blockers and Majors were unambiguous contradictions. They were fixed in `docs/specs/port-slice-1.md` before Round 2.

Deduplicated findings:

- **Blocker.** CSP "stays the template default" and "must not allow remote scripts or remote fonts." The react-ts template sets `csp` to `null`, so both clauses cannot be true. Fixed: `app.security.csp` is one exact policy, not `null`.
- **Blocker.** Removing greet leaves `tauri-plugin-opener` and `opener:default`, which can open URLs and reveal filesystem paths. Fixed: remove the opener crate, its registration, and every `opener:` capability.
- **Major.** Tailwind lives in an unnamed stylesheet and also in `fonts.css`. Fixed: `App.css` is only the two imports. `fonts.css` is only the four faces. `App.tsx` imports `App.css`.
- **Major.** `port/dist/` "contains those files" fights Vite's hashed names. Fixed: success is four `.ttf` files under `port/dist/` that the built CSS `url()` targets, hashed names allowed.
- **Major.** `../../fonts/` is outside the Vite root, and a parent allow-list would expose the repo. Fixed: `server.fs.allow` is exactly `port/` and `fonts/`.
- **Major.** `font-display: swap` plus a screenshot can pass on a system face. Fixed: proof is `document.fonts.check` for the four faces after `document.fonts.ready` on the built page.
- **Major.** Exit codes had no path, and `bunx tsc` is not the pinned `typescript@5.7.2`. Fixed: record codes in `docs/specs/port-slice-1-bun-check.md`, and invoke `./node_modules/typescript/bin/tsc`.
- **Minor, fixed.** `format("truetype")` is required. Visible strings are exact. DOM order is heading then four paragraphs. Both lockfiles are committed. `server.host` is `false`. `localhost` is allowed and other addresses are not. UI rules are only the bullets in the contract. The title comes from `index.html`; the size comes from `winlaunch.go`. Gitignore adds `port/dist/` and `port/src-tauri/target/` only.

Nits outside the fence were dropped.

## Round 2

Readers: Naive, Skeptic, and Hostile ran on the spec after the Round 1 fixes. This is the final round. No Round 3.

Blockers fixed in `docs/specs/port-slice-1.md` before implementation:

- `cargo check` always uses working directory `port/src-tauri`.
- `http://ipc.localhost` and `ipc:` are the only non-loopback tokens, and only inside the CSP string.
- The main capability `permissions` array is empty. `core:default` and `core:path:` are not granted.
- `server.fs.allow` uses `import.meta.dirname`, not `__dirname`.
- Font proof is SHA-256 set equality plus `FontFace.status === "loaded"` on `http://127.0.0.1:4174/` served by `python3 -m http.server 4174 --bind 127.0.0.1 --directory port/dist`, then a `tauri dev` window titled `Pit X Book`.
- The proof page root is one `min-h-screen` `div`. The heading is an `h1`.
- Security and UI rules are only the bullets in those sections.
- Gitignore lines go in the root `.gitignore`. A root `bun install` lockfile is not committed.

**Pass.**

Fixes applied: the list above, all in `docs/specs/port-slice-1.md`. No `goldfish-followup` issues. The leftovers were unambiguous and were written into the spec.
