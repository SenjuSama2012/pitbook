/goal
# Goal: Pitbook port, slice 33

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-32.md`

Run earlier goals first if slice 18 does not restore `held`. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. These keys already exist on the Stage 1 page. Do not invent a key. Do not edit `src/store.ts`.

## Phase 1

Remember the door and the make chips. `pitbook-view` is `home`, `lookup`, `run`, `cast`, or `settings`. Anything else is `home`. `pitbook-make-view` is `split` or `one`, otherwise `split`. `pitbook-make-kind` is `ball` or `passive`, otherwise `ball`. Load them with the other slice 18 values. Write them when the door, Split/One, or Balls/Passives changes. Reload opens the same door and the same make chips.

## Phase 2

Verify in `docs/specs/port-slice-33-report.md` with the usual four commands. Open In the Pit, press One, reload, and In the Pit is showing with One pressed. Set `pitbook-view` to `nope` and reload. The page opens on Home.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-34.md` and execute it.

## Out of scope

A new key, and restoring a fuse dialog that was open.
