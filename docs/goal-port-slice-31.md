/goal
# Goal: Pitbook port, slice 31

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-30.md`

Run earlier goals first if the roster sheet has no `Check a partner` heading. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Use `pairStatus` from the book core. The sentences below are the ones in `renderCast`. Do not show the raw words `neverPartner` or `partnerOnlyByVote`.

## Phase 1

A normal click on a portrait sets the primary character. Shift-click sets the second and writes `pitbook-partner`. With no second, `Check a partner` says `Shift-click a portrait to test them as the second. A normal click opens them.` The Itchy Finger with The Tactician says `The Tactician cannot be the second character with The Itchy Finger.` The False Messiah as the primary with any second says `The False Messiah only takes a partner if the Twitch vote is on. The Matchmaker cannot add one.` A pair `pairStatus` calls `works` says `{primary} can run with {second} as the second.` Any other pair says `The published pages do not say whether {primary} can take {second}. The wiki's ban table is still empty.`

## Phase 2

Verify in `docs/specs/port-slice-31-report.md` with the usual four commands. Shift-click The Tactician while The Itchy Finger is open and the refused sentence is on the sheet. A normal click on The Warrior replaces the primary and does not leave The Tactician as the primary.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-32.md` and execute it.

## Out of scope

New pair rules, and edits to `src/book_logic.ts`.
