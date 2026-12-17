<div align="center">
  <img src="docs/screenshots/pitbook-icon.png" alt="Pit X Book Icon" width="128" height="128" />
  <h1>⚔️ Pit X Book</h1>
  <p><strong>The 100% Offline Desktop Codex, Matchmaker Planner, &amp; Live Run Companion for <em>BALL x PIT</em></strong></p>
  <p><em>Includes Regal, Shadow, Naturalist, and Risen Ballbylon DLCs — zero ads, zero telemetry, zero wiki tab-hunting mid-run.</em></p>

  <p>
    <a href="https://github.com/SenjuSama2012/pitbook/releases/latest">
      <img src="https://img.shields.io/github/v/release/SenjuSama2012/pitbook?style=for-the-badge&color=e8c872&labelColor=1a1216&label=Latest%20Release" alt="Latest Release" />
    </a>
    <img src="https://img.shields.io/badge/Balls-114-c1742c?style=for-the-badge&labelColor=1a1216" alt="114 Balls" />
    <img src="https://img.shields.io/badge/Passives-116-7dffb3?style=for-the-badge&labelColor=1a1216" alt="116 Passives" />
    <img src="https://img.shields.io/badge/Recipes-148-f7b57f?style=for-the-badge&labelColor=1a1216" alt="148 Recipes" />
    <img src="https://img.shields.io/badge/Characters-31-7eb6ff?style=for-the-badge&labelColor=1a1216" alt="31 Characters" />
  </p>

  <p>
    <a href="https://github.com/SenjuSama2012/pitbook/releases/latest"><strong>⬇️ Download for Windows · Linux (AppImage / .deb / .rpm) · macOS</strong></a>
  </p>
</div>

---

## ✨ What's Inside

Pit X Book is a fast, native desktop app built with **Tauri v2 + React + TypeScript + Rust** designed to sit right beside your game while you descend into the Pit.

| Room | What It Does |
| --- | --- |
| 🏛️ **Codex Vault (Home)** | Instant search bar right on the landing screen, live active-run resume strip, and centered 2×2 doors showing live catalog counts. |
| 🔮 **Ball Pit** | Browse all **114 balls**, **116 passives**, and **148 evolution recipes** with a compact **2-column recipe grid**, `All / In Run / Non-DLC` filter chips, and multi-step chains for top-line evolutions (*Nosferatu, Satan, Nuclear Bomb, Armageddon*). |
| 🔥 **In the Pit** | Adaptive **Live Run Companion** — spacious 2-column Companion Deck on standard screens, automatic **3-column panoramic spread on ultrawides (`≥ 1600px`)**, **1-click Evolve** buttons, One-Piece-Away pickup radar, drag-and-drop free fusions, and character loadout caps (*Standard 5/5, Ball Bearer 10/0, Hoary Hoarder 2/8*). |
| 🤝 **Roster (Matchmaker)** | Full **Visual Duo Matchmaker Workbench** powered by all **45 confirmed symmetric in-game pairing bans** across 31 characters — see instant **Valid / Incompatible** verdicts, preview **Instant Starter-Ball Evolutions** (like *Warrior + Shieldbearer → Hemorrhage*), and click **Send Duo to Pit** to start tracking immediately. |
| ⚙️ **Settings & Perf** | Cryptographically signed **in-app auto-updates** (GitHub Releases + minisign), **Reduced Visual Effects (Low-FX)** toggle, and **Linux Graphics Mode** (`Auto` with hybrid AMD/Intel+NVIDIA Wayland detection, `Wayland GPU`, `XWayland GPU`, and `Software Compat`). |

---

## 📸 Screenshots

### 🏛️ Codex Vault — Instant Search & Live Counts
![Pit X Book Codex Vault Home](docs/screenshots/home-codex-vault.png)

### 🔮 Ball Pit — Compact 2-Column Recipe Grid & Filter Chips
![Pit X Book Ball Pit](docs/screenshots/ball-pit-grid.png)

### 🤝 Roster — Visual Duo Matchmaker Workbench & Starter Synergy
![Pit X Book Roster Matchmaker](docs/screenshots/roster-matchmaker.png)

### 🔥 In the Pit — Adaptive Companion Deck & 1-Click Evolve
![Pit X Book In the Pit Companion](docs/screenshots/in-the-pit-companion.png)

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `/` | Focus search (from anywhere) |
| `↑` `↓` `←` `→` | Navigate balls in Ball Pit |
| `Enter` | Open highlighted item / jump to Ball Pit from Home |
| `H` or `Space` | Add or drop the selected ball in your active run |
| `Shift + Click` | Quick-add to run (Ball Pit) or set Matchmaker Partner (Roster) |
| `1` / `2` / `3` | Filter All / Balls / Passives |
| `Esc` | Clear search or close modal |
| `?` | Open the built-in Help book |

---

## 🐧 Linux / Omarchy / Hyprland Notes

Pit X Book ships with built-in WebKitGTK & NVIDIA Wayland hardening out of the box:
- Sets `__NV_DISABLE_EXPLICIT_SYNC=1` automatically when unset (prevents NVIDIA Wayland `Gdk Error 71`).
- In **Auto** mode, detects hybrid AMD/Intel + NVIDIA Wayland laptops and seamlessly switches to **XWayland GPU (`GDK_BACKEND=x11`)** when XWayland is available (60fps GPU, zero DMA-BUF freeze).
- Need a manual override? Open **Settings → Linux Graphics Mode** to pick `Auto`, `Wayland GPU`, `XWayland GPU`, or `Software Compat` + **Reduced Visual Effects (Low-FX)** and click **Restart to Apply**.
- **Auto-updates on Linux:** Launch the `.AppImage` from a stable path (e.g. `~/Applications/PitXBook.AppImage`) so Tauri's signed updater can replace it in-place seamlessly.

---

## 🛠️ Development

```sh
bun run dev                                      # Start Vite dev server on http://localhost:1420
bun run check                                    # TypeScript check + Bun unit & catalog/ban tests
bun run build                                    # Production build + verify all 263 bundled assets
cargo test --manifest-path port/src-tauri/Cargo.toml   # Rust graphics/security unit tests
```

See [docs/catalog-sources.md](docs/catalog-sources.md) for the Ball x Pit wiki & DLC audit checklist.
