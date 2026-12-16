# Pit X Book

An offline desktop reference book and live run tracker for **Ball x Pit**, built with Tauri v2, React, TypeScript, and Bun.

## Features
- **Codex Vault Home:** Instant search across all balls, passives, and evolutions, live active-run resume banner, and quick navigation doors.
- **Ball Pit:** Filterable codex of 114 balls, 116 passives, and 148 recipes (including Risen Ballbylon), with step-by-step evolution chains.
- **In the Pit:** Live run slot tracker (Standard, Ball Bearer, Hoary Hoarder), drag-and-drop evolutions/fusions, and reach forecasting.
- **Roster:** 31 playable characters, starter balls, partner compatibility rules, and guide pairings.
- **Signed Desktop Updates:** Built and signed automatically via GitHub Releases (`latest.json`).

## Development

```sh
bun run dev          # Start Vite dev server on http://localhost:1420
bun run check        # Run TypeScript check + Bun unit & asset tests
bun run build        # Build port/dist and verify all bundled images
```

See [docs/catalog-sources.md](docs/catalog-sources.md) for the Ball x Pit data audit checklist when new DLCs release.
