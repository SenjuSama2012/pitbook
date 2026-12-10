# 02: Local font proof

**What to build:** The shell page shows Besley, Silkscreen, Atkinson, and Atkinson Bold from the repo font files, and a browser check on the built page confirms the faces loaded.

**Blocked by:** 01: Tauri shell scaffold

**Status:** done

- [x] `port/src/fonts.css` names the four faces from `fonts/`
- [x] Built `.ttf` SHA-256 digests match the four source files
- [x] `http://127.0.0.1:4174/` reports four loaded faces
- [x] `bun run tauri dev` opens a window titled Pit X Book
