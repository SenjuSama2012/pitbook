/goal
# Goal: Pitbook port, slice 54

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-53.md`

Run earlier goals first if Settings is still a loose stack of paragraphs. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. The details block is the one in `index.html`. Do not edit that file. Do not show `example.invalid`.

## Phase 1

Settings shows the version `Pit X Book 1.7`, a door labeled `Update` with the line `Get the latest release.`, and the status `Update channel is not configured.` A disclosure labeled `Details` holds three lines: `Status` / `Update channel is not configured.`, `Endpoint` / `No update host on record.`, and `Reason` / `Missing the update host URL and the minisign public key.` Clicking `Update` does not change those lines and does not call the updater plugin.

## Phase 2

Verify in `docs/specs/port-slice-54-report.md` with the usual four commands. Open Details. The three lines are present. The page text does not include `example.invalid`. Clicking Update leaves the status line unchanged.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-55.md` and execute it.

## Out of scope

An update host, a signing key, and a report-issue link.
