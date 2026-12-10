# Glossary

- **Book**: the local Pitbook page. Home, Ball Pit, In the Pit, Roster, and Settings.
- **Painted book**: the current look in `app.css` and the markup in `index.html`. Frozen during the TypeScript migration.
- **Catalog**: `window.CATALOG`. Items, recipes, and dropped ids. Generated into `catalog.js`.
- **Character book**: `window.CHARACTERS`. Characters and guide pairs. Stored in `characters.js`.
- **Emitted script**: the root `.js` file `tsc` writes so the page, launcher, and release packager keep the same filename.
- **Port shell**: the sidecar app in `port/`. It is the Tauri window for the port. It is not the Stage 1 book.
