# Stranger read: book-seams

## Round 1

**Fence:** Move the existing Hero Loadout drop decisions, visibility walks, BookState hooks, and key commands behind the interfaces in `docs/specs/book-seams.md`, preserving current player-visible behavior. Not a visual redesign, a drop-behavior change, a Matchmaker module, a Tauri or updater pass, deletion of `fusedIds` or `makeView` / `makeKind`, or a merge of `stepPieces` into `benchSteps`.

**Readers:** Naive ran. Skeptic ran. Hostile ran.

### Findings

| ID | Severity | Move | Title |
| --- | --- | --- | --- |
| N1 | Blocker | Fix | A non-catalog drag was specified as `ignore`, which drops today's fusion notes. `placeHeld` is that path. |
| N2 | Major | Fix | `takeReady` was not given argument order or the `applied === true` gate. |
| N3 | Major | Fix | `apply` did not say when `slotNote` is replaced, and `useRun()` omitted `slotNote`. |
| N4 | Major | Fix | Fuse was not said to clear `dropAsk`. |
| N5 | Major | Fix | The hook lists omitted fields the locked views still read (`appVersion`, `version`, `sendDuoToPit`, `setLowFx`, and the rest of the action lists). |
| N6 | Major | Fix | Key commands were names, not a first-match table. |
| N7 | Major | Fix | `benchSteps` did not mark an id seen before its children. |
| S1 | Major | Fix | Same hook gap as N5, including Home `appVersion` and Settings `version`. |
| S2 | Major | Fix | Same key gap as N6, including separator role and Home Find. |
| S3 | Major | Fix | Help's own Escape and Tab listener was not kept. |
| H1 | Major | Fix | Escape with both dialogs open was contradictory. Both listeners stay, and neither stops propagation. |
| H2 | Major | Fix | `focusFind` is two `Page` behaviors. Home is immediate. Lookup is two frames. |
| H3 | Major | Fix | Arrow index starts at 0 when the selection is missing. Columns use `round(offsetWidth / tileWidth)`. |
| H4 | Major | Fix | Same `takeReady` gate as N2. |
| H5 | Major | Fix | Same closed hook bags as N5. |
| H6 | Major | Fix | Zero passive cap must not render `Passives 0/0`. |
| H7 | Major | Contest | The Ball Pit radar already maps `readyUnique`. `readyRecipes` is that same first-recipe-per-result list. There is no undeduped button list to preserve. Spec now says so at `docs/specs/book-seams.md:65`. |
| H8 | Major | Fix | Occupied click, empty click, and the 4-pixel drag gate were collapsed into one sentence. |
| M1 | Minor | Fix | Tests now name the branches above. |
| N-m1 | Minor | Fix | Same click gate as H8. |
| N-m2 | Minor | Fix | Same zero-cap copy as H6. |
| N-m3 | Minor | Fix | `helpTabForView` map is now written in the key table. |

**Round 1 verdict:** 1 Blocker, 8 Majors after dedupe. Not a pass. Fixes applied in `docs/specs/book-seams.md` under Drop resolution, Run readings, Two hooks, Key commands, and Testing Decisions. No hand-back: each gap was today's code, which the settled decision already said to preserve.

Round 2 reads the fixed spec.

## Round 2

**Readers:** Naive ran. Skeptic ran. Hostile ran.

### Findings

| ID | Severity | Move | Title |
| --- | --- | --- | --- |
| R2-H1 | Blocker | Fix | Lookup's closed-bench forecast is one button per recipe id via `allReadyRecipes`. Deleting it would drop extra buttons for a shared result. `allReadyRecipes` stays for that forecast. `readyRecipes` stays for counts, tray, radar, and the ready-id set. |
| R2-H2 | Blocker | Fix | The Evolve click calls `takeReady` and is not a drop. `useRun()` includes `takeReady`. |
| R2-N1 | Major | Fix | `resolveDrop` is called only for a ball or passive slot hit. A miss or `pointercancel` does not call it. |
| R2-N2 | Major | Fix | Inspect sets the local focus ref, `setRunFocus`, and the radar tab to `inspect`. The empty-slot click does not use the 4-pixel gate. |
| R2-N3 | Major | Fix | UI Scale is min 85, max 150, step 5, default 100. |
| R2-H3 | Major | Fix | Same empty-slot gate as R2-N2. A following click may replace a cleared note. Keep that. |
| R2-H4 | Major | Fix | Same inspect tab as R2-N2. |
| R2-m1 | Minor | Fix | Any unmatched key returns `ignore`. |
| R2-m2 | Minor | Fix | A fusion dropped on itself still ignores. A `fuse:` id is not ignored only because it is missing from the catalog. |
| S0 | — | — | Skeptic: no findings. |

**Round 2 verdict:** Blockers were unambiguous copies of today's code. Fixed in `docs/specs/book-seams.md`. No hand-back. No Round 3.

**Pass.**

Spec SHA-256: `b0040437e940ee1551ee3e823c670a7484a113c964f3417c77690a13c6459391`

Fixes applied: forecast keeps `allReadyRecipes`; `takeReady` stays on `useRun()`; drop calls are limited to a real slot hit; inspect and the empty-slot click are spelled out; scale constants are named; unmatched keys return `ignore`; fusion-on-self stays ignore.

