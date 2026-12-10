/goal
# Goal: Pitbook port, slice 8

Hand this prompt to `skills/grill-with-senju/SKILL.md`. The decisions are already recorded. Do not reopen them unless a step is blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild` (stay on it)
Decision note: `docs/rebuild.md`
Previous goal: `docs/goal-port-slice-7.md`

Run this only after slice 7 shows the character sheet and Guide names. If those are missing, execute `docs/goal-port-slice-7.md` first. Do not wait for a new paste.

This is the last queued slice. No goal file follows it.

Write a short spec, run the Goldfish gate, then implement. Skip a fresh design interview.

## Phase 1

Settings lines. The Stage 1 panel uses the labels Status, Endpoint, and Reason. On the port settings view, under the existing `Update` button, show those three labels.

- Status is `Update channel is not configured.`
- Endpoint is `No update host on record.`
- Reason is `Missing the update host URL and the minisign public key.`

Do not print `https://example.invalid/pitbook/update` in the panel. Leave that string in `tauri.conf.json` so the plugin still has a URL-shaped endpoint. Leave `pubkey` as `""`. Do not call the updater plugin. Do not grant `updater:default`. The button label stays `Update`, and clicking it does not change those three lines.

## Phase 2

Full pass, then stop. Record exit codes in `docs/specs/port-slice-8-report.md` for `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`.

Open the shell and click, in order, Ball Pit, In the Pit, Roster, Settings, and Home. Ball Pit still lists catalog names and a selected bench. In the Pit still shows slot counts. Roster still shows a character and a pair status. Settings shows the three lines above. Home returns to the banner.

A non-zero check is a gap. Do not change a test to hide a failure. Do not push. Do not open a pull request. Local commits of this slice are allowed.

No further work in this file. After the report, do not wait for a paste. Open `docs/goal-port-slice-9.md` and execute it. A blocked question is the only stop.

## Out of scope

- Inventing an update host, a channel URL, or a minisign key
- An installer build
- Replacing `index.html`, `app.css`, or `app.js`
- A second store, localStorage, or a new CI workflow
- Rewriting `src/book_logic.ts`
