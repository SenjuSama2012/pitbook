/goal
# Goal: Pitbook port, slice 23

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-22.md`

Run earlier goals first if the slot bands are missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. One context. No new store. Copy sentences from `src/app.ts`. Do not write new ones.

## Phase 1

The blue box is the plaque. With nothing selected it says `Click a picture to read it. Drop one ball on another and they become one slot.` Clicking a slot or a pit picture selects it. Show the catalog name, with `tormenters-mask` displayed as `Tormentor's Mask`. Description becomes a sentence: first letter capital, and a period when the text has no `.`, `!`, or `?`. Ingredients from the best recipe say `Have` or `Need`. A base item with no recipe lists up to six `Becomes` names. A free-fusion slot shows both halves, the flag `In the fuse`, and the sentence `Keeps both effects. A fused ball cannot fuse again. The open slot can take another ball, and that one can still evolve.`

## Phase 2

Verify in `docs/specs/port-slice-23-report.md` with the usual four commands. The empty plaque is the sentence above. Click Bleed and the plaque shows Bleed and its description as a sentence.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-24.md` and execute it.

## Out of scope

One Piece Away cards, a new key, and edits to `src/app.ts`.
