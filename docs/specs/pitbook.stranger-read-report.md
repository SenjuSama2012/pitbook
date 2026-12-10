# Stranger read: Pit X Book baseline

Spec: `docs/specs/pitbook.md`

## Round 1

Fence: existing local codex only. No new pages, data, accounts, or online play.

Readers: Naive ran, Skeptic ran, Hostile ran.

### Findings

| ID | Severity | Move | What |
| --- | --- | --- | --- |
| GS-1 / HS-4 | Blocker | Fix | Corrupt saved JSON threw during boot. `PitStore` drops it and uses the empty list. |
| GS-2 / GS-3 / HS-1 | Blocker | Fix | Names, ids, and image paths entered `innerHTML` without `escapeHTML` or a relative-path check. `PitText` now owns both. |
| GS-4 / HS-5 | Blocker | Fix | `pitbook.desktop` contained a home path. `Exec` is `pitbook` on `PATH`. |
| GS-5 / HS-2 | Blocker | Fix | Windows shortcut paths were spliced into `powershell -Command`. They are environment variables now. |
| GS-6 / HS-3 | Blocker | Fix | Unpack wrote through symlinks. A symlink at the unpack directory or a target file is skipped. |
| GS-7 / GF-10 | Major | Fix | The spec said the Twitch vote could make The False Messiah the second character. The sheet and `neverPartner` say they can never be second. The spec now matches the sheet. |
| GS-8 | Minor | Fix | `?` opens help for the current page, not the Keys tab directly. The spec now says that. |
| GF-01–GF-09, GF-11–GF-17 | Major | Fix | The spec named behavior the code already had but did not pin down. The spec now states holds (not levels), freeform fusion versus catalog evolution, rank, search, keys, and the Windows unpack path. |

Out of fence: new features, a vote switch, and splitting the page renderer further.

## Round 2

Readers: Naive ran, Skeptic ran, Hostile ran.

Skeptic: no Blocker or Major. Trust section matches `PitText`, `PitStore`, `Exec=pitbook`, and the shortcut environment variables.

Naive: three spec sentences still disagreed with the code (type-to-focus, drop-always-asks, symlink on the unpack folder aborts launch). Fixed in the spec. No code change for those, because the book already behaved that way.

Hostile: an intermediate unpack folder that is a symlink was still followed. The walk now skips that folder and checks the resolved parent stays inside the unpack directory. `safeSrc` rejected a literal `..` but allowed a percent-encoded one. Percent signs are rejected. A cache query such as `?v=2` still passes.

**Pass.** No third round. Fixes applied: `text.js` (no `%` in image paths), `winlaunch.go` (intermediate symlink skip), `docs/specs/pitbook.md` (three wording fixes).

## Deferred follow-ups

No issue tracker is configured for this repo, so nothing was filed.

- A symlink swapped into the unpack path in the moment between the check and the write can still be followed. This is a local launcher writing into the current user's app-data folder.
