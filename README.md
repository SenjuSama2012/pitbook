# Pitbook

A local Ball x Pit codex. Search a ball, see what it does, what makes it, and what it becomes. Hold what you have this run and the ready evolutions light up.

Open it from the launcher (Super + Space, "Pitbook") or `bin/pitbook`. Close and reopen if it was already open, so this pass loads.

For a local dev server, from this folder:

```
python3 -m http.server 4173 --bind 127.0.0.1
```

Then open http://127.0.0.1:4173/.

On Windows, `winlaunch.go` embeds the site and opens it in Edge or Chrome.

The source remote is Forgejo. GitHub is the public mirror.

## The book

These pictures are the app's own pages. The Ball x Pit website is a store page, not this catalog.

![Home](docs/screenshots/pitbook-home.png)

Home. Ball Pit, In the Pit, and Roster.

![Ball Pit](docs/screenshots/pitbook-ball-pit.png)

Ball Pit. The catalog is on the left. Beast is open on the right.

![Beast recipes](docs/screenshots/pitbook-beast.png)

Beast's recipes. What it is made from, and what it makes.

## Releases

Current version is in `VERSION` (1.7 on the home page).

Say the version out loud, or in chat, and push the branch. The next step is a tag `v` plus that version, pushed to Forgejo, then the same tag pushed to GitHub.

Example: you say "1.6" and the branch is pushed. Tag `v1.6` on that commit, push the tag to Forgejo, then push the tag to GitHub.

GitHub Actions builds the tag and attaches the files to the GitHub release:

- source tarball
- Debian `.deb`
- AppImage
- Windows 10/11 exe from `winlaunch.go`
- macOS zip that opens `index.html`

Forgejo Actions is turned on, and the same Linux, Debian, AppImage, and Windows builds are in `.forgejo/workflows/release.yml`. This instance has no runner registered, so those jobs will not start until a runner labeled `ubuntu-latest` exists. The macOS zip is built on GitHub only.

## Wiki

Both repos have wikis turned on. The Forgejo wiki has a Home page. `scripts/sync-wiki.sh` copies that wiki onto GitHub. It uses the Forgejo host and token already on this machine, and the GitHub login already configured for git. A timer on this machine runs it every 30 minutes.

GitHub does not create the wiki git repository until someone who is signed in saves the first wiki page in the browser. Until that page exists, the sync has nowhere to push. After it exists, the timer keeps GitHub matched to Forgejo. GitHub's runners cannot reach the Forgejo host, so the sync does not run in GitHub Actions.

Look Up is the shelf. Click a ball and the right side shows what it does and every recipe, centered. This Run is the other page: click the balls you have, and the right side lists what is ready now and what you are one piece from.

## Keys

| Key | Action |
| --- | --- |
| Type, or `/` | Find |
| Arrows | Move |
| Enter | Open |
| H | Hold for this run |
| Shift-click | Hold or drop |
| Esc | Clear search, then close the open ball |
| 1 / 2 / 3 | Balls, passives, all |
| ? | Keys |

Level each piece to 3, then take the evolution at a Fusion Reactor. Two level-3 balls with no evolution still fuse and keep both effects. The pit can show that pair as one ball. The shelf does not list them. There are thousands.

Pictures and recipe text are from the Dexerto Ball x Pit pages (including Risen Ballbylon, 12 Nov 2026). Base-ball effects that those pages never state are from the wiki.gg balls page. Some evolutions have more than one recipe. Inferno is Burn with Wind, or Burn with Time.
