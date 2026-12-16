/goal
# Goal: Pitbook port, slice 19

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-18.md`

Run earlier goals first if the fuse dialog is missing. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. One context. No new store. Do not edit `index.html`, `src/book_logic.ts`, or `src/store.ts`. Do not invent an update host or a minisign key.

## Phase 1

Free fusion is not an evolution. `src/app.ts` `commitFusion` refuses a pair when `mustEvolve` is true, with the note `Those two have an evolution. Take that, not a fusion.` Keep the slice 11 path for that pair: Fuse on Bleed and Vampire still replaces them with Vampire Lord.

A pair of held balls where `mustEvolve` is false becomes one slot. Remove both ids from `held`. Store `{ id, a, b }` where `id` is `fuse:` plus `a` plus `+` plus `b`, matching `fusionFrom` in `src/app.ts`. The slot name is the two catalog names joined by ` + `. The note is `Fused. One ball slot opened.` The slot counts as one ball toward `slotCap`. It cannot be the first pick of another fuse. Save the list on the existing key `pitbook-fusions` through `PitStore.rows`. Do not invent a key.

## Phase 2

Verify in `docs/specs/port-slice-19-report.md` with `bun run build` in `port/`, `cargo check` in `port/src-tauri`, `bun run emit`, and `bun run check`. Fuse two base balls that `mustEvolve` rejects. The report names them. The slot reads `{name} + {name}`, both ids leave `held`, and the ball count toward the cap is 1. Bleed and Vampire still become Vampire Lord.

Local commit allowed. Do not push. Do not open a pull request. Then open `docs/goal-port-slice-20.md` and execute it.

## Out of scope

A new localStorage key, drag-and-drop, splitting the slot, an update host, and edits to `src/book_logic.ts`.
