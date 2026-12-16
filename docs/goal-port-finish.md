/goal
# Goal: Finish the Pitbook port

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless a step is blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Decision note: `docs/rebuild.md`
Sidecar decision: `docs/adr/0002-port-shell-is-a-sidecar.md`
Behavior record: `docs/specs/port-arc-rules-and-pit.md`
Last slice: `docs/goal-port-slice-78.md`
Last report: `docs/specs/port-slice-78-report.md`

The Grill with Senju pack update is already on this branch. Do not install it again. Do not copy skills from another repo. The update is merge `38fc3e2` (pull request #2, commit `a593f6c`). It brought these six trees in from grill-with-senju `e8f4dfc`. They already match that revision, and they are already linked from `.agents/skills`, `.cursor/skills`, and `.claude/skills`:

- `skills/creative-ui-design`
- `skills/desktop-os-nuances`
- `skills/motion-best-practices`
- `skills/research-pack`
- `skills/retro`
- `skills/ui-ux-best-practices`

`skills/commit-push-pr/SKILL.md` already has step 7, the post-merge retro. `skills/grill-with-senju/SKILL.md` is still the 9 December copy. The align commit left it that way. Follow the skill file in this repo. Where this goal names one of the six skills, load that file too.

## What is already built

Slices 1 through 78 are done. There is no slice 79. The shell is the sidecar in `port/`. The Stage 1 book stays in `index.html`, `app.css`, `app.js`, and `src/`.

Already in the tree, and not to be redone:

1. Stack. Rust, Tauri, Bun, Vite, React, and Tailwind, in `port/`.
2. Book rules. `src/book_logic.ts` stays the source. The window calls it through `port/src/core.ts`. The Rust sidecar `port/book-logic` answers `satisfied`, `isReady`, `slotCap`, `pairStatus`, and `mustEvolve` without spawning Bun. Leave the window on `port/src/core.ts`.
3. Emit. Root script `bun run emit`.
4. Fonts. Besley, Silkscreen, and Atkinson, local files, `@font-face`, no CDN.
5. State. React context in `port/src/bookState.tsx`. No second store.
6. Banner. Layout comes from component props. Styling stays in CSS.
7. Updater slot. Fail closed. Phase 3 is the whole of that decision.
8. Checks. Root script `bun run check` runs under Bun.

## How to work

- Subagents are allowed, and expected when the work splits. Do not walk the app one surface at a time in the parent chat if those surfaces can run side by side. Spin up a subagent per independent part: Home, Ball Pit, In the Pit, Roster, Settings, the book-logic sidecar, the Tauri shell, and the check commands. Goldfish still uses its three isolated readers as subagents.
- The same liberty holds when a step should skip the Grill with Senju pack. Skipping the pack is not a reason to do the work alone in one thread. Use subagents whenever a check, a repair, a file read, or a review can run in parallel.
- The parent keeps the fence. A subagent does not push, does not open a pull request, does not invent an update host or a minisign key, and does not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`. The parent writes the finish report and makes the local commit.
- Skip a fresh design interview. The stack and the eight decisions are chosen.
- Do not run `skills/setup-matt-pocock-skills/SKILL.md` on this goal. Specs stay under `docs/specs/`.
- Write one short spec, `docs/specs/port-finish.md`, from `docs/rebuild.md`, the sidecar ADR, and the slice 78 report. Then run `skills/goldfish/SKILL.md` on that file. Two rounds maximum. Early exit on a clean round 1.
- If Goldfish needs a tracker and `docs/agents/issue-tracker.md` is missing, write the leftover in the finish report under `Follow-ups`. Do not open a setup interview.
- After Goldfish passes, implement only a gap that Phase 1 or Phase 2 finds. One code-review pass, using `skills/code-review/SKILL.md`. Fix a hard failure once. Leave a non-blocking note in the finish report.
- When a step is blocked, ask. Do not guess a host, a key, a window size, or a new screen.
- Change only a file a failed check names. Do not restyle the book. Do not run `skills/creative-ui-design/SKILL.md` to invent a new look. The look is the Stage 1 page, already copied. The record is `docs/specs/port-arc-rules-and-pit.md`.
- If a UI file must change, load `skills/ui-ux-best-practices/SKILL.md` and `skills/ui-ux-standards/SKILL.md`. If the Tauri shell must change, also load `skills/desktop-os-nuances/SKILL.md` and `skills/security-standards/SKILL.md`. Load `skills/motion-best-practices/SKILL.md` only when the change is motion.
- Do not edit `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`.
- Do not put a machine home directory in a file. The repo line stays `$HOME/Projects/pitbook`.
- A local commit is allowed. End the message with a `Co-Authored-By:` trailer for the model that wrote the commit. Do not `git push`. Do not open a pull request. Do not merge. `skills/retro/SKILL.md` runs only after a merge, so do not run it here.
- Stop after the finish report. Do not add a slice 79.

## Phase 1

Read `docs/specs/port-slice-78-report.md` and `docs/specs/port-arc-rules-and-pit.md`. Confirm the six skill directories above exist. Do not reinstall them.

Run:

- `bun run build` with working directory `port/`
- `cargo check` with working directory `port/src-tauri`
- `bun run emit` at the repo root
- `bun run check` at the repo root

Open the shell the way the slice reports did, at `http://127.0.0.1:1420/` when that server is already up. If it is not up, start it from `port/` only long enough to verify, then stop it after the checks are recorded. Confirm:

- Home shows the logo, four flies, and four doors.
- Ball Pit shows wells and the bench.
- In the Pit shows the three panes.
- Roster shows portraits.
- Settings Details has the three honest lines and does not show `example.invalid`.
- `#bleed` selects Bleed.
- Enter in the search box selects the first well.

If a check fails, repair that failure from the slice file that owns it (`docs/goal-port-slice-N.md` and `docs/specs/port-slice-N.md`). Do not invent a new slice.

## Phase 2

Write `docs/specs/port-finish.md`. The fence is: this goal closes the sidecar port. It is the shell in `port/`. It does not replace the Stage 1 book. It does not add a screen, a store, or an update host.

Run Goldfish on that spec. Then compare the eight decisions in `docs/rebuild.md` to the tree. A decision that is already satisfied is not work. The updater is the open decision, and Phase 3 is its whole scope.

## Phase 3

`docs/rebuild.md` has no update host and no minisign public key. Do not invent either.

Leave `port/src-tauri/tauri.conf.json` as it is. `endpoints` stays `https://example.invalid/pitbook/update`. `pubkey` stays `""`. That URL is not a channel that can deliver a version. Leave `port/src-tauri/capabilities/default.json` with `"permissions": []`. Do not grant `updater:default`. Do not add `@tauri-apps/plugin-updater`. The window must not call the updater plugin.

Settings keeps the honest lines. It does not show `example.invalid`. The finish report keeps these two lines, in this order:

- `missing: update host URL`
- `missing: minisign public key`

If a real host URL and a real minisign public key are already written in `docs/rebuild.md` when this phase starts, stop and ask before wiring them. `example.invalid` is not that host.

## Phase 4

Write `docs/specs/port-finish-report.md`. Include the four commands with `exit` and the integer code, the seven surface checks from Phase 1, and the two missing lines from Phase 3.

A local commit may include the spec, the Goldfish report, the finish report, and a repair from Phase 1. Do not push. Do not open a pull request.

Stop. With the four commands at exit 0 and this report written, the recorded port is closed. A real update channel is the one item still waiting, and it waits on a host and a key from Jahmal.

## Out of scope

- Reinstalling or recopying the Grill with Senju pack
- A slice 79, a new visual pass, or a new `DESIGN.md`
- Replacing the Stage 1 book, the launcher, or the release packager
- Editing `index.html`, `app.css`, `src/book_logic.ts`, or `src/store.ts`
- Pointing the window at the Rust library instead of `port/src/core.ts`
- An update host, a signing key, `updater:default`, and a webview call into the updater
- `git push`, a pull request, and a merge
