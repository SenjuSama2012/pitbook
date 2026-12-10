/goal
# Goal: Pitbook port, slice 22

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-21.md`

Run earlier goals first if In the Pit has no loadout select. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. One context. No new store.

## Phase 1

Show the slots the way `renderPit` does. Two bands, `Balls {count}/{cap}` and `Passives {count}/{cap}`. Filled slots are the held items of that kind. A free fusion counts in the ball count and occupies one ball slot. Empty frames fill the band out to the cap. The loadout line is one of these, from `LOADOUTS` in `src/app.ts`:

- Standard: `Five ball slots. Five passive slots.`
- Ballbearer: `All balls. No passive slots.`
- Hoary: `Two ball slots. The rest are passive.`

When the cap is full and another of that kind is chosen, the note is `Ball slots are full.` or `Passive slots are full.` Ballbearer hides the passive band because its cap is 0.

## Phase 2

Verify in `docs/specs/port-slice-22-report.md` with the usual four commands. Standard shows `Balls 0/5` and `Passives 0/5` with the five-and-five sentence. Hoary shows `Balls 0/2` and `Passives 0/8`.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-23.md` and execute it.

## Out of scope

The blue reading box, drag-and-drop, and edits to `src/app.ts`.
