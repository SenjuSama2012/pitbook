# Stranger read: layout-fixes

## Round 1

Fence: This work fixes home stacking, door columns, focus, pit sizing, color-token use, and CSS duplication, and adds check/emit commands plus tests for four book decisions. It does not redesign the book, rename classes, or change the tech stack.

Readers: Naive, Skeptic, and Hostile ran.

Verdict: not a pass as first read. Blockers were unambiguous contradictions with `src/app.ts` and `app.css`. They were fixed in `docs/specs/layout-fixes.md` before implementation. No Round 2.

Fixes:

- `mustEvolve` returns true for empty or identical ids, matching `src/app.ts`.
- `pairStatus` returns `"vote"` before bans, matching `src/app.ts`.
- `PitBook.satisfied` stays, and `src/app.ts` calls it.
- The book-logic test compiles `src/book_logic.ts` itself, so `npm run check` does not need a prior emit.
- `src/book_logic.ts` is on the emit include list. The emit guard names all five files.
- The shared frame is the border and inset shadow already on `.well` and `.pit-frame`. No new class, and no new border on `.upgrade .art`.
- The run-mode search focus uses the same outline.
- The 1100px pit rule no longer resets `#pit-pick` and `#pit-options` to `flex: 1 1 0`.
- `#1f6b45` and `#8a3040` stay raw hex.

This round closed as a completed pass after those fixes.
