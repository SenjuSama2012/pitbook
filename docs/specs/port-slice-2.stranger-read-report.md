# Stranger read: port-slice-2

## Round 1

Fence: This slice adds shared shelf and home-banner state, a home banner whose layout comes from props, and one Tauri updater channel slot on the port shell. It does not replace the Stage 1 book, rewrite book logic, change the emit pipeline, redo the font proof, or choose a real update host or signing key.

Readers: Naive, Skeptic, and Hostile ran.

Verdict: not a pass. Blockers and Majors were unambiguous. They were fixed in `docs/specs/port-slice-2.md` before Round 2.

Deduplicated findings:

- **Blocker.** `endpoints` of `""` is not a URL, so the updater plugin cannot load that config. Fixed: the one endpoint is `https://example.invalid/pitbook/update`, the placeholder required by `skills/security-standards/SKILL.md` when a schema needs a URL.
- **Blocker.** `updater:default` lets the webview pass a proxy and install. Fixed: the capability permissions stay empty, the JavaScript package is not added, and `checkForUpdate` does not call the plugin.
- **Major.** The screen map, fly rendering, logo, pressed shelf state, and the non-empty check branch were unspecified. Fixed: the title, font lines, banner, and shelf stay mounted; flies are labeled spans; the logo is text; pressed buttons use `aria-pressed` and `underline`; `checkForUpdate` only sets the fixed status string.
- **Major.** A door click had no way back to home. Fixed: a Home button sets `view` to `home`.

Nits outside the fence were dropped.

## Round 2

Readers: Naive, Skeptic, and Hostile ran. This is the final round. No Round 3.

Blockers: none.

Majors fixed in `docs/specs/port-slice-2.md` before implementation:

- Banner in-flow order is logo, version, doors, then Home. Flies are absolute after the logo.
- Door fields are `view`, `name`, and `line`.
- `server.fs.allow` stays in `port/vite.config.ts`. No `server` key is added to `tauri.conf.json`.

**Pass.**

Fixes applied: the list above, in `docs/specs/port-slice-2.md`. No `goldfish-followup` issues. The leftovers were unambiguous and were written into the spec.
