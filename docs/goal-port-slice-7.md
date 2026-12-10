/goal
# Goal: Pitbook port, slice 7

Hand this prompt to `skills/grill-with-senju/SKILL.md`. The decisions are already recorded. Do not reopen them unless a step is blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild` (stay on it)
Decision note: `docs/rebuild.md`
Previous goal: `docs/goal-port-slice-6.md`

Run this only after slice 6 shows bench recipes and pit slot caps. If those are missing, execute `docs/goal-port-slice-6.md` first, which itself runs slices 4 and 5 when needed. Do not wait for a new paste.

One context. No heavier store. `pairStatus` stays the call already in `port/src/core.ts`. Do not invent a status word.

Write a short spec, run the Goldfish gate, then implement. Skip a fresh design interview.

## Phase 1

Character sheet. Choosing a character in the roster list, or changing the Primary select, shows that record's `unlock`, `bans`, `neverPartner`, `partnerOnlyByVote`, and `allowsAllExcept` under the name. Missing arrays show an empty list. Missing flags show nothing, not a guessed word.

## Phase 2

Guides. `characters.js` has `guides`, an array of id pairs. The file note says they are recommendations, not game rules. When the selected character's id is in a pair, show the other character's `name` under the heading `Guide`. Do not pass a guide into `pairStatus`. The two selects and the pair-status line stay as slice 4 left them.

## Phase 3

Verify, then continue. Record exit codes in `docs/specs/port-slice-7-report.md` for `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. Open Roster, choose The Warrior, and confirm the unlock line is the one in `characters.js`. If that character is in a guide pair, the other name is under `Guide`.

Do not push. Do not open a pull request. Local commits of this slice are allowed.

Then keep going. Open `docs/goal-port-slice-8.md` and execute it. Do not wait for a paste. A blocked question is the only stop.

## Out of scope

- Treating a guide as a pair-status result
- A real update host or a signing key
- localStorage and a second store
- Edits to `characters.js`, `src/book_logic.ts`, `index.html`, `app.css`, and `app.js`
