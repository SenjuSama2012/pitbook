# Stranger read: port-finish

## Round 1

Fence: This goal closes the sidecar port in `port/`. It does not replace the Stage 1 book. It does not add a screen, a store, or an update host. The update host URL and the minisign public key stay missing.

Readers: Naive, Skeptic, and Hostile ran.

Verdict: not a pass. One Blocker and the Majors were unambiguous. They were fixed in `docs/specs/port-finish.md` before Round 2.

Deduplicated findings:

- **Blocker.** A failed check had no owning slice. `docs/specs/port-slice-N.md` exists only for slices 1 through 5, and `docs/goal-port-slice-2.md` does not exist. Fixed: a failed command or bullet is written into the finish report, and the goal stops. It does not repair and it does not invent a slice.
- **Major.** Two builders could disagree on whether to re-run after a repair, which file `index.html` meant, and whether a repair could edit a frozen file. Fixed: there is no repair branch. Frozen names mean the repo-root files. `port/index.html` and `port/src/App.css` are named as different files and are not edited.
- **Major.** Home could fail because `localStorage` key `pitbook-view` restored another page. Fixed: the Home bullet removes that key and reloads before it counts the logo, the flies, and the doors.
- **Major.** Settings lines sit inside a closed `details` element, and the Roster bullet said the sheet "may" be The Warrior. Fixed: the check opens the Details summary. Roster requires a portrait. The Warrior is required only when `pitbook-cast` is empty.
- **Major.** The dev server command was unnamed, and "stop it" could kill a server this goal did not start. Fixed: the command is `bun run dev --host 127.0.0.1 --port 1420` in `port/`. An existing listener on 1420 is left alone. This goal stops only a server it started.
- **Minor.** The fence said all eight decisions were satisfied except the host and the key. Decision 2 in `docs/rebuild.md` asks for a thin TypeScript binding over a Rust library. The window still imports `src/book_logic.ts`. Fixed: the fence states that split, and decision 7 stays fail-closed.
- **Minor.** In the Pit titles are `h2.pit-title`, not inside `.pane-body`. Fixed: the bullet names both.
- **Minor.** The report lines and the words "application source" were loose. Fixed: the report lines are exact, and application source is every tracked file except the three docs this goal writes.

Nits and out-of-fence notes were dropped. Those included the Update button's label, the capability `windows` key, and Vite symlink follow on the loopback dev server. This goal does not edit those files.

## Round 2

Readers: Naive, Skeptic, and Hostile ran. This is the final round. No Round 3.

Verdict before the fixes below: not a pass. One Blocker and the Majors were unambiguous. They were fixed in `docs/specs/port-finish.md`. Skeptic raised no Blocker and no Major.

Deduplicated findings:

- **Blocker.** "Stop and ask" had no person, no question, and no report shape, and it fought the success report's two `missing:` lines. Fixed: this goal does not read `docs/rebuild.md` for a host or a key, does not wire the updater, and always writes both `missing:` lines.
- **Major.** The words "Settings button whose visible name is Update" could mean a home door. Fixed: Update is the control inside `.settings-panel`. The four home doors stay Ball Pit, In the Pit, Roster, and Settings.
- **Major.** "The bench", hash selection, Enter's starting state, and a busy port 1420 were undefined. Fixed: the bench is `[data-bench]`. Hash requires `aria-pressed="true"` on `[data-shelf-item="bleed"]` and class `is-lookup`. Each bullet is a fresh load. Port 1420 is used only when `document.title` is `Pit X Book`.
- **Major.** A failed command's observed result could paste this machine's home directory into the report and then into a commit. Fixed: a failure line is `failed: <command> exit <integer>` or `failed: <bullet or gate name>`. Stdout, stderr, and filesystem paths are not written.
- **Major.** `bun run emit` can rewrite tracked root scripts while the success path says to change no application source. Fixed: if `text.js`, `store.js`, `update.js`, or `app.js` differ from `HEAD`, restore those four files and do not commit them.
- **Minor.** "Seven of the eight" did not name which decision was aside. Fixed: all eight are accounted for, and decision 7 is the one that stays unwired.
- **Minor.** Roster still mentioned The Warrior when `pitbook-cast` is empty. Fixed: the check counts `.roster-sheet img` and does not read `pitbook-cast`.

**Pass.**

Fixes applied: the list above, in `docs/specs/port-finish.md`. No `goldfish-followup` issue. `docs/agents/issue-tracker.md` is absent, and every Round 2 finding was an unambiguous spec fix, so nothing was left for a follow-up.
