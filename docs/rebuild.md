# Rebuild

The chosen stack for the Pitbook port is Rust, Tauri, Bun, Vite, React, and Tailwind. This branch exists to explore that port. It is not a rewrite of the Stage 1 book, and no application code from that work is meant to be replaced here until the port is discussed on its own.

## State and components

Use React context for shared shelf and home-banner state. Do not add a heavier store. Move banner layout into component props, and keep the visual styling in CSS through Tailwind.

## Distribution

Use Tauri's built-in updater with one simple update channel so a new version can be pulled without a reinstall. Move the existing test harness to Bun so CI matches the runtime.
