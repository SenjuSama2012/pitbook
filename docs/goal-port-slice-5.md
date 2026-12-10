/goal
# Goal: Pitbook port, slice 5

Hand this prompt to `skills/grill-with-senju/SKILL.md`. The decisions are already recorded. Do not reopen them unless a step is blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild` (stay on it)
Decision note: `docs/rebuild.md`
Previous goal: `docs/goal-port-slice-4.md`
Prior specs: `docs/specs/port-slice-1.md`, `docs/specs/port-slice-2.md`, `docs/specs/port-slice-3.md`
ADR: `docs/adr/0002-port-shell-is-a-sidecar.md`

Run this only after slice 4 has landed the Ball Pit list, the held set, and the roster on the port shell. If those surfaces are missing, execute `docs/goal-port-slice-4.md` first, then return here. Do not wait for a new paste.

The stack stays Rust, Tauri, Bun, Vite, React, and Tailwind. One React context. No heavier store. Banner layout stays props. Book rules stay behind `port/book-logic/binding.ts`. The Stage 1 page stays in `index.html`, `app.css`, and `app.js`.

This slice adds the lookup controls that `index.html` already has and that slice 4 left off the shell. The words below are copied from that page and from `src/app.ts`. Do not invent a new filter.

Write a short spec from `docs/rebuild.md` and these phases, then run the Goldfish gate, then implement. Skip a fresh design interview.

## Phase 1

Search and kind. On the Ball Pit shelf, add the search box from `index.html`: label `Find a ball or passive`, placeholder `Type a ball`.

Add the three show chips, in order: `All`, `Balls`, `Passives`. `Balls` starts pressed, matching `index.html`. `Balls` keeps `kind === "ball"`. `Passives` keeps `kind === "passive"`. `All` keeps both.

Match the typed text against `name` and `description`. An empty box leaves the slice 4 list. No match shows the sentence `Nothing named that.` The count of visible items sits beside the chips.

These fields live on the existing `BookStateProvider`. Do not add a store.

## Phase 2

Rank and Hide Risen. Add the rank select from `index.html`: `All ranks` (`all`), `Base` (`base`), `Evolved` (`evolved`), `Top line` (`deep`). It starts on `all`.

Rank uses the same depth rule as `depthOf` in `src/app.ts`: a `base` tier item is depth 0. `base` keeps depth 0. `evolved` keeps depth 1. `deep` keeps depth 2 or more. Call the existing recipes to compute that depth. Do not write a second evolution rule.

Add the `Hide Risen` chip. It starts released. Pressed, it hides items whose `dlc` field is true, which is what `src/app.ts` does. The chip shows `aria-pressed`.

## Phase 3

Text size and help. Add the three text chips from `index.html`: `Compact`, `Game`, `Large`. `Game` starts pressed. The pressed value sets `data-text-size` on the document element to `compact`, `game`, or `large`. Do not add a fourth size.

Add a `Help` button. It opens a dialog titled `Help` with the four paragraphs already written in `index.html` under `data-help-page="home"`: the opening line, then the Ball Pit, In the Pit, and Roster lines. A `Close` button and Escape close it and return focus to `Help`. Do not write new help copy.

## Phase 4

Verify and stop. Record each exit code in `docs/specs/port-slice-5-report.md`:

1. `bun run build` in `port/`
2. `cargo check` in `port/src-tauri`
3. `bun run emit` from the repo root
4. `bun run check` from the repo root

Open the shell. On Ball Pit, type a name that exists and a name that does not. Press Passives, Hide Risen, and Top line, and confirm the list changes. Open Help and close it with Escape. A non-zero check is a gap. Do not change a test to hide a failure.

No further goal file is queued. Stop after the report.

## Out of scope

- Replacing `index.html`, `app.css`, or `app.js`
- A second state library, a drag-and-drop gutter, or localStorage
- A real update host, a generated signing key, and `updater:default`
- A new CI workflow
- Rewriting `src/book_logic.ts` or the emit copy list
- New help sentences

## How to work

- Follow grill-with-senju for this slice only: the short spec, then the Goldfish gate, then implementation. Skip a fresh design interview.
- When a step is blocked, ask the user. Do not guess a rank rule, a help sentence, an update host, or a test failure.
- Change only `port/src/` and this slice's spec and report. Leave the Stage 1 page in place.
- Local commits of this slice are allowed. Do not `git push`. Do not open a pull request.
- Finish the report first. List what the new controls filter, and every verification gap.
- Then keep going. Do not wait for the user to paste another prompt. Open `docs/goal-port-slice-6.md` and execute it as the next goal: its own short spec, its own Goldfish gate, then its phases. A blocked question is the only reason to stop between the two.
