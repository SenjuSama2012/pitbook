# Emit TypeScript as the root scripts the page already loads

The book has no bundler. `index.html` requests `text.js`, `store.js`, `app.js`, and `update.js` from the repo root, and the release workflows copy those files by name.

TypeScript sources live under `src/`. When a phase emits, `tsc` writes the same root filename. The page does not learn a new URL. A bundler would change the packager and the launcher in the same step as the type migration, which is a separate decision.

The cost is that the repo holds both the `.ts` source and the emitted `.js` until a later decision says otherwise. The gain is that an install built from the tree still runs without a compile step on the user's machine.
