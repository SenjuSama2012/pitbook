# Port slice 5: search, rank, help

## Fence

This slice adds the lookup controls and help copy already in `index.html`. It does not add a store, localStorage, an update host, or a new help sentence.

## Solution

On the Ball Pit shelf, the search box label is `Find a ball or passive` and the placeholder is `Type a ball`. The show chips are `All`, `Balls`, and `Passives`, with `Balls` pressed at the start. Empty search leaves the filtered list. No match shows `Nothing named that.` The count is the number of visible items.

Rank is `all`, `base`, `evolved`, or `deep`, starting at `all`. Depth matches `depthOf` in `src/app.ts`: base tier is 0, `evolved` keeps depth 1, `deep` keeps depth 2 or more. `Hide Risen` starts released and, when pressed, hides `dlc` items.

Text chips are `Compact`, `Game`, and `Large`, with `Game` pressed. The value sets `data-text-size` on the document element. Help opens a dialog titled `Help` with the four home-page paragraphs from `index.html`. Close and Escape dismiss it and return focus to Close.

## Done

The controls filter the Ball Pit list. `docs/specs/port-slice-5-report.md` records the four exit codes.
