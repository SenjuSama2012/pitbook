# Goal: Pitbook port, slice 1

Hand this prompt to `skills/grill-with-senju/SKILL.md`. The decisions are already recorded. Do not reopen them unless a step is blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild` (stay on it)
Decision note: `docs/rebuild.md`

Start the Pitbook port conversion on the `rebuild` branch using the stack and decisions in `docs/rebuild.md`. The stack is Rust, Tauri, Bun, Vite, React, and Tailwind. This slice is the shell, the local fonts, and a Bun check of the existing tests. It is not a rewrite of the Stage 1 book.

Decisions in `docs/rebuild.md` that are out of scope for this goal, and must not be started: wrapping the TypeScript book core as a Rust library, porting the emit pipeline, React context for shelf and home-banner state, moving banner layout into component props, and Tauri's built-in updater.

## Phase 1

Scaffold the Tauri shell (Rust backend and Tauri window config). Wire Bun as the package manager and runtime. Get Vite, React, and Tailwind building inside the Tauri window.

## Phase 2

Add the three local font families to the Tauri asset bundle and load them with a CSS `@font-face` rule. No CDN. The files already in the repo are `fonts/Besley.ttf`, `fonts/Silkscreen.ttf`, `fonts/Atkinson-Regular.ttf`, and `fonts/Atkinson-Bold.ttf` (Atkinson is one family, two weights). Prove the visual layer renders with those faces.

## Phase 3

Verify that Bun plus Vite behaves correctly under the Tauri shell. Run the existing test harness under Bun. Report any gaps or failures. Do not rewrite the harness to make a failure disappear.

## How to work

- Follow grill-with-senju for this slice only: a short spec taken from `docs/rebuild.md` and these three phases, then the Goldfish gate, then implementation. Skip a fresh design interview. The stack and the eight decisions are already chosen.
- When a step is blocked, ask the user. Do not guess a stack, a font source, a window size, or a test failure.
- Change only the scaffold, the font wiring, and the config these three phases need. Leave the Stage 1 book (`src/`, `app.js`, `app.css`, `index.html`, `tools/book_server.py`, and the rest of the current book) in place.
- Local commits of this slice are allowed. Do not `git push`. Do not open a pull request.
- Stop after Phase 3 and report what built, what rendered, what the Bun test run did, and every gap or failure. Do not continue into book logic or the emit pipeline.
