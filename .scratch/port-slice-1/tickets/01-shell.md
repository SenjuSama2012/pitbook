# 01: Tauri shell scaffold

**What to build:** A sidecar window at `port/` that builds with Bun, Vite, React, Tailwind, and Tauri 2, sized 1440 by 900 and titled Pit X Book, with no opener plugin and an empty capability list.

**Blocked by:** None (can start immediately).

**Status:** done

- [x] `bunx create-tauri-app@4` wrote `port/` with template `react-ts`, manager bun, identifier `app.pitbook.shell`
- [x] Tailwind 4 is registered in `port/vite.config.ts`
- [x] CSP is the policy in `docs/specs/port-slice-1.md`
- [x] `bun run build` in `port/` exits 0
- [x] `cargo check` in `port/src-tauri` exits 0
