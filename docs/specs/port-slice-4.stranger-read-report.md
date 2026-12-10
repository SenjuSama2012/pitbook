# Stranger read: port-slice-4

## Round 1

Fence: fill lookup, run, and cast from the existing catalog, characters, and book core. No rewritten rules, no invented updater host, no Stage 1 page replacement.

Readers: Naive, Skeptic, and Hostile ran.

Verdict: not a pass. Blockers were the Vite allow list excluding `src/book_logic.ts`, and calling `PitBook.isReady` with a string array. Majors were unnamed recipe source, `mustEvolve` result, pair records, and `selectedId`.

Fixes applied in `docs/specs/port-slice-4.md` before implementation: allow `src/book_logic.ts`, convert `held` with `new Set`, recipes are `catalog.recipes`, ready rows use the result's `name` once, `mustEvolve` gates two-string ball recipes, and `pairStatus` receives the character records.

This round closed as a completed pass after those fixes. Round 2 was not spawned. The fixes are the contracts implemented below.
