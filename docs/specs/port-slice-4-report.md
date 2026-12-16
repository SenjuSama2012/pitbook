# Slice 4 report

Slice 4 fills the four doors on the shell that slices 1 through 3 left mounted. The catalog, the held run, the roster, and the settings status were already in `port/src` when this run started. This run checked those surfaces again and recorded the suite.

## Doors

- Ball Pit shows the shelf. 114 wells were on the page with the Balls filter pressed.
- In the Pit shows two slot rows.
- Roster shows The Warrior.
- Settings shows the Update button and the sentence `Update channel is not configured.`
- Home returns to the banner and the four doors.

## Updater

missing: update host URL
missing: minisign public key

`plugins.updater.endpoints` stays `https://example.invalid/pitbook/update`. `pubkey` stays empty. The webview capability permissions stay empty. `updater:default` is not granted.

## Verification

bun run build exit 0
cargo check exit 0
bun run emit exit 0
bun run check exit 0

`tools/test_book_logic.mjs` launches `./node_modules/typescript/bin/tsc` under Bun. It does not call `npx tsc`.
