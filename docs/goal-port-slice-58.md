/goal
# Goal: Pitbook port, slice 58

Hand this prompt to `skills/grill-with-senju/SKILL.md`. Decisions are recorded. Do not reopen them unless blocked.

Repo: `$HOME/Projects/pitbook`
Branch: `rebuild`
Previous goal: `docs/goal-port-slice-57.md`

After this report, open `docs/goal-port-slice-59.md` and execute it. Do not wait for a paste.

Run earlier goals first if Enter in the search box does not select a well. Do not wait for a paste.

Write a short spec, run Goldfish, then implement. The rule is the search form submit handler in `src/app.ts`. Do not edit that file.

## Phase 1

Submitting the search selects the first visible shelf well. Enter inside the search box does that and does not also toggle `held`. An empty result still says `Nothing named that.` and selects nothing. Arrow keys, Space, and `H` outside the search box still work. `?` still toggles Help.

## Phase 2

Verify in `docs/specs/port-slice-58-report.md` with the usual four commands. Search `vamp` and press Enter. The selected name is Vampire. Search `zzzz-not-a-ball`. The empty sentence is shown and nothing is selected.

Do not push. Do not open a pull request. Local commits of this slice are allowed.

Then open `docs/goal-port-slice-59.md` and execute it. The update host URL and the minisign public key are still missing.

## Out of scope

A new search index, an update host, a signing key, replacing `index.html`, and a new CI workflow.
