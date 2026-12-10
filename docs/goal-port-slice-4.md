/goal
# Goal: Pitbook port, slice 4

Hand this prompt to `skills/grill-with-senju/SKILL.md`. The decisions are already recorded. Do not reopen them unless a step is blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild` (stay on it)
Decision note: `docs/rebuild.md`
Prior specs: `docs/specs/port-slice-1.md`, `docs/specs/port-slice-2.md`, `docs/specs/port-slice-3.md`
ADR: `docs/adr/0002-port-shell-is-a-sidecar.md`

The stack is Rust, Tauri, Bun, Vite, React, and Tailwind. The port shell lives in `port/`. The Stage 1 page stays in `index.html`, `app.css`, `app.js`, and `src/`. This slice fills the four doors that are already on the shell. It does not replace the Stage 1 book in place, and it does not invent a second stack.

Already done. Do not redo it.

- The Tauri window, Vite, React, Tailwind, and the local Besley, Silkscreen, and Atkinson faces.
- `BookStateProvider` in `port/src/bookState.tsx`: `shelfSort`, `view`, `version`, and `updateStatus`. No heavier store.
- `HomeBanner` layout comes from props in `port/src/App.tsx`.
- The book-logic sidecar in `port/book-logic/`. The thin binding is `port/book-logic/binding.ts`. The core stays `src/book_logic.ts`.
- Emit is `tools/emit_scripts.ts`, run by `bun run emit`. Page-facing names stay `text.js`, `store.js`, `update.js`, and `app.js`.
- `package.json` `check` already runs the JavaScript steps under Bun and leaves `python3 tools/test_book_server.py` last.

Write a short spec from `docs/rebuild.md` and these phases, then run the Goldfish gate, then implement. Skip a fresh design interview.

## Phase 1

Ball Pit. When `view` is `lookup`, show the existing catalog on the shelf that is already mounted.

Read items from the existing `catalog.js` data. Do not regenerate it and do not edit it. Each item has `id`, `name`, `kind` (`ball` or `passive`), `tier` (`base` or `evolved`), `dlc`, `description`, and `image`.

`shelfSort` already lives in context. `game` keeps file order. `az` sorts by `name`. The Game and A to Z buttons stay the controls. Add no second store.

Selecting an item shows its `name`, `kind`, `tier`, and `description` in a bench beside the shelf. The home banner stays mounted and still receives its layout from props. Colors stay `#1a1216` and `#fff1ff`. Type stays Besley, Silkscreen, and Atkinson through the faces already loaded. Do not copy `app.css` into the port.

## Phase 2

In the Pit. When `view` is `run`, the same context holds the held ids. That field is new state on the existing provider, not a new store.

The loadouts already named in `index.html` are `standard`, `ballbearer`, and `hoary`. Slot counts come from `slotCap` on `port/book-logic/binding.ts`. What can be made comes from `isReady` and `mustEvolve` on that same binding. Do not reimplement those rules. Do not edit `src/book_logic.ts`.

A person can mark a catalog ball as held and clear the held set. Show the names of the held ids and the names of the ready results. Empty held is an empty list, not an error.

## Phase 3

Roster. When `view` is `cast`, read characters from the existing `characters.js` data. Do not edit that file. Show `name`, `flavor`, `ability`, `ball`, and `set`.

Choosing two characters shows `pairStatus` from `port/book-logic/binding.ts`. The status strings the core already returns are `""`, `refused`, `vote`, `works`, and `unknown`. Display those words. Do not invent a sixth status.

## Phase 4

The test gap. `tools/test_book_logic.mjs` still runs `npx tsc`. Point that invocation at the pinned compiler the `check` script already uses, `./node_modules/typescript/bin/tsc`, launched by Bun. Do not change an assertion. Do not add a CI workflow. `.github/workflows/release.yml` and `.forgejo/workflows/release.yml` stay as they are.

## Phase 5

Updater. `docs/rebuild.md` still does not name an update host or a minisign public key. Do not invent either. Leave `plugins.updater.endpoints` as `https://example.invalid/pitbook/update` and `pubkey` as `""`. Leave the settings paragraph as `Update channel is not configured.` Leave the button label as `Update`. Do not grant `updater:default`. If a host and a key are still absent at the start of this phase, write that pair again in the slice report and move on.

## Phase 6

Verify and stop. Record each exit code in `docs/specs/port-slice-4-report.md`:

1. `bun run build` in `port/`
2. `cargo check` in `port/src-tauri`
3. `bun run emit` from the repo root
4. `bun run check` from the repo root

A non-zero code is a gap. Do not change a test to hide a failure. Open the shell and click Ball Pit, In the Pit, Roster, and Settings. Each door must show the surface from its phase, and Home must return to the banner.

## Out of scope

- Replacing `index.html`, `app.css`, or `app.js`
- A second state library, a drag-and-drop gutter, or localStorage
- A real update host, a generated signing key, and an installer build
- A new CI workflow
- Rewriting `src/book_logic.ts` or the emit copy list

## How to work

- Follow grill-with-senju for this slice only: the short spec, then the Goldfish gate, then implementation. Skip a fresh design interview.
- When a step is blocked, ask the user. Do not guess an update host, a signing key, a catalog field that is not in `src/types/global.d.ts`, or a test failure.
- Change only `port/src/`, the one `npx` invocation, and the slice spec and report. Leave the Stage 1 page in place.
- Local commits of this slice are allowed. Do not `git push`. Do not open a pull request.
- Finish the report first. List what each door shows, the two updater pieces that are still missing, and every verification gap.
- Then keep going. Do not wait for the user to paste another prompt. Open `docs/goal-port-slice-5.md` and execute it as the next goal: its own short spec, its own Goldfish gate, then its phases. A blocked question is the only reason to stop between the two.
