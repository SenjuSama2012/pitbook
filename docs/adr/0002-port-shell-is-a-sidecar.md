# The port shell is a sidecar, not a replacement of the Stage 1 book

`docs/rebuild.md` chooses Rust, Tauri, Bun, Vite, React, and Tailwind for a port. The Stage 1 book is the page the launcher and the release packager already ship.

The shell lives in `port/` with its own Bun manifest. The root `package.json` and the book sources stay. A builder can open the window without changing what an existing install runs.

The cost is two apps in one repo until a later slice says the shell replaces the book. The gain is that this slice can fail without taking the book with it.
