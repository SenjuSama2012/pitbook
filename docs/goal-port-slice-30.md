/goal
# Goal: Pitbook port, slice 30

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-29.md`

Run earlier goals first if Roster has no portraits. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. Copy the sheet headings and sentences from `renderCast` in `src/app.ts`. Do not write new sentences. Do not edit that file.

## Phase 1

The roster grid drops a leading `The ` from each short name. The sheet headings, in order, are `Does`, `Starts with`, `Unlock`, `Refused`, `Guides pair this with`, and `Check a partner`. `Starts with` is a button of the starter ball name. Clicking it opens Ball Pit with that ball selected. No published ban says `No named ban is published for this character.` The sheet always includes `The False Messiah can never be picked as the second character. As the lead, they only get a partner if the Twitch vote is on.` A guide row ends with `A guide recommendation. Not a rule about who the game allows.` No guide says `No guide pair is filed for this character.` On Roster the search placeholder is `Type a character`, and the query matches the character name or the starter ball. The count is how many characters match.

## Phase 2

Verify in `docs/specs/port-slice-30-report.md` with the usual four commands. The Warrior sheet shows `Does` and `Available from the start.` The starter button opens Ball Pit on Bleed. Search `Freeze` leaves The Repentant in the list.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-31.md` and execute it.

## Out of scope

The pair-status sentences, which are the next slice, and a second character store.
