import { useEffect, useRef } from "react";
import type { FormEvent } from "react";
import "./App.css";
import { byId, catalog, characters, picture } from "./assets";
import { BookStateProvider, useBookState } from "./bookState";
import type { BookView, GraphicsMode } from "./bookState";
import { displayName, kindCount, norm, rankOf, readyRecipes, slotCap, visibleItems } from "./engine";
import { HomeBanner } from "./HomeBanner";
import { Lookup } from "./Lookup";
import { PitView } from "./PitView";
import { Roster } from "./Roster";
import { HelpDialog, UiScaleStepper } from "./Help";
import { UI_SCALE_DEFAULT, UI_SCALE_MAX, UI_SCALE_MIN, UI_SCALE_STEP } from "./storage";

const flies = [
  { id: "bleed", left: "10%", top: "16%" },
  { id: "burn", left: "86%", top: "18%" },
  { id: "iron", left: "8%", top: "76%" },
  { id: "ghost", left: "88%", top: "74%" },
];

function Tray() {
  const {
    held,
    clearHeld,
    fusions,
    loadout,
    trayExpanded,
    setTrayExpanded,
    setView,
    setSelectedId,
    setRunFocus,
    toggleHeld,
  } = useBookState();
  const ready = readyRecipes(catalog, held);
  const empty = held.length === 0 && fusions.length === 0;
  const ballCap = slotCap(loadout, "ball");
  const passiveCap = slotCap(loadout, "passive");
  const ballsHeld = kindCount(catalog, held, "ball", fusions);
  const passivesHeld = kindCount(catalog, held, "passive", fusions);
  const summaryCounts = passiveCap > 0
    ? `Balls ${ballsHeld}/${ballCap} · Passives ${passivesHeld}/${passiveCap}`
    : `Balls ${ballsHeld}/${ballCap}`;

  return (
    <footer className={`tray-footer${trayExpanded ? " is-expanded" : ""}`}>
      <div className="tray-bar">
        <button type="button" className="tray-label" onClick={() => setView("run")}>In the Pit</button>
        <span className="tray-counts">{summaryCounts}</span>
        {!trayExpanded ? (
          <div className="tray-preview">
            {empty ? <span className="tray-empty">No items in run yet</span> : null}
            {fusions.map((fuse) => {
              const left = picture(byId.get(fuse.a)?.image ?? "");
              const right = picture(byId.get(fuse.b)?.image ?? "");
              const label = `${displayName(catalog, fuse.a)} + ${displayName(catalog, fuse.b)}`;
              return (
                <button
                  key={fuse.id}
                  type="button"
                  className="pit-frame tray-mini tray-fuse"
                  aria-label={label}
                  title={`${label} · Click to inspect in Pit`}
                  onClick={() => { setView("run"); setRunFocus(fuse.id); }}
                >
                  {left ? <img src={left} alt="" /> : null}
                  {right ? <img src={right} alt="" /> : null}
                </button>
              );
            })}
            {held.map((id) => {
              const item = byId.get(id);
              const src = item ? picture(item.image) : "";
              const name = displayName(catalog, id);
              return (
                <button
                  key={id}
                  type="button"
                  className="pit-frame tray-mini"
                  aria-label={name}
                  title={`${name} · Click to inspect · Shift+Click to remove`}
                  onClick={(event) => {
                    if (event.shiftKey) toggleHeld(id);
                    else { setSelectedId(id); setRunFocus(id); }
                  }}
                >
                  {src ? <img src={src} alt="" /> : null}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="tray-preview" />
        )}
        {ready.length > 0 ? (
          <button type="button" className="tray-ready-badge" onClick={() => setView("run")}>
            ★ {ready.length} Ready
          </button>
        ) : null}
        <button type="button" className="text-toggle" onClick={clearHeld}>Clear</button>
        <button
          type="button"
          className="chip tray-expand-btn"
          aria-expanded={trayExpanded}
          aria-controls="pit-tray-body"
          onClick={() => setTrayExpanded(!trayExpanded)}
        >
          {trayExpanded ? "Collapse ▼" : "Expand ▲"}
        </button>
      </div>

      <div id="pit-tray-body" className="tray-body" hidden={!trayExpanded}>
        <div className="tray-cards">
          {empty ? <span className="tray-empty">Click any ball or passive to start tracking your run.</span> : null}
          {fusions.map((fuse) => {
            const left = picture(byId.get(fuse.a)?.image ?? "");
            const right = picture(byId.get(fuse.b)?.image ?? "");
            const label = `${displayName(catalog, fuse.a)} + ${displayName(catalog, fuse.b)}`;
            return (
              <button
                key={fuse.id}
                type="button"
                className="tray-card"
                title={`${label} · Click to inspect in Pit`}
                onClick={() => { setView("run"); setRunFocus(fuse.id); }}
              >
                <span className="pit-frame tray-well tray-fuse">
                  {left ? <img src={left} alt="" /> : null}
                  {right ? <img src={right} alt="" /> : null}
                </span>
                <span className="tray-card-name">{label}</span>
              </button>
            );
          })}
          {held.map((id) => {
            const item = byId.get(id);
            const src = item ? picture(item.image) : "";
            const name = displayName(catalog, id);
            return (
              <button
                key={id}
                type="button"
                className="tray-card"
                title={`${name} · Click to inspect · Shift+Click to remove`}
                onClick={(event) => {
                  if (event.shiftKey) toggleHeld(id);
                  else { setSelectedId(id); setRunFocus(id); }
                }}
              >
                <span className="pit-frame tray-well">
                  {src ? <img src={src} alt="" /> : null}
                </span>
                <span className="tray-card-name">{name}</span>
              </button>
            );
          })}
        </div>
        {ready.length > 0 ? (
          <div className="tray-ready-strip">
            <span className="tray-label">Ready</span>
            <div className="tray-cards">
              {ready.map((recipe) => {
                const item = byId.get(recipe.result);
                const src = item ? picture(item.image) : "";
                const name = displayName(catalog, recipe.result);
                return (
                  <button
                    key={recipe.id}
                    type="button"
                    className="tray-card is-ready"
                    onClick={() => { setView("lookup"); setSelectedId(recipe.result); }}
                  >
                    <span className="pit-frame tray-well">
                      {src ? <img src={src} alt="" /> : null}
                    </span>
                    <span className="tray-card-name">{name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </footer>
  );
}

function SettingsPanel() {
  const {
    version,
    updateState,
    updateStatus,
    updateBusy,
    updateEndpoint,
    checkForUpdate,
    installUpdate,
    lowFx,
    setLowFx,
    uiScale,
    setUiScale,
    graphicsInfo,
    graphicsNotice,
    graphicsRestartNeeded,
    saveGraphicsMode,
    restartApp,
  } = useBookState();

  const graphicsOptions: { id: GraphicsMode; label: string; hint: string }[] = [
    { id: "auto", label: "Auto (Recommended)", hint: "Wayland GPU on desktops; XWayland GPU on hybrid NVIDIA laptops." },
    { id: "wayland-gpu", label: "Wayland GPU", hint: "Native Wayland DMA-BUF rendering." },
    { id: "xwayland-gpu", label: "XWayland GPU", hint: "Uses GDK_BACKEND=x11 — 60fps GPU without Wayland DMA-BUF freezes." },
    { id: "compat", label: "Software Compat", hint: "WEBKIT_DISABLE_DMABUF_RENDERER=1 + Low-FX safe fallback." },
  ];

  return (
    <section className="settings-panel">
      <p className="home-ver">{version}</p>
      <div className="settings-actions">
        <button type="button" className="door" onClick={checkForUpdate} disabled={updateBusy} aria-busy={updateBusy}>
          <span className="door-name">{updateState.kind === "checking" ? "Checking..." : "Check for Updates"}</span>
          <span className="door-line">Check GitHub Releases for a signed build.</span>
        </button>
        {updateState.kind === "available" ? (
          <button type="button" className="door settings-install" onClick={installUpdate} disabled={updateBusy}>
            <span className="door-name">Install v{updateState.version} &amp; Restart</span>
            <span className="door-line">Download, verify signature, and relaunch.</span>
          </button>
        ) : null}
      </div>
      <p role="status" className={updateState.kind === "error" ? "status-error" : updateState.kind === "available" || updateState.kind === "up-to-date" ? "status-ok" : undefined}>
        {updateStatus}
      </p>
      {updateState.kind === "available" && updateState.notes ? (
        <div className="settings-release-notes">
          <h3>What&apos;s New in v{updateState.version}</h3>
          <pre>{updateState.notes}</pre>
        </div>
      ) : null}

      <div className="settings-card">
        <h3>Performance &amp; Display</h3>
        <div className="settings-row settings-scale-row">
          <div>
            <label htmlFor="settings-ui-scale"><strong>UI Scale ({uiScale}%)</strong></label>
            <p className="settings-hint">Scales all fonts, orb icons, Hero Loadout slots, and the bottom tray together (85%–150%, or use Ctrl+ / Ctrl− / Ctrl0).</p>
          </div>
          <div className="settings-scale-controls">
            <input
              id="settings-ui-scale"
              type="range"
              min={UI_SCALE_MIN}
              max={UI_SCALE_MAX}
              step={UI_SCALE_STEP}
              value={uiScale}
              aria-valuetext={`${uiScale}%`}
              onChange={(event) => setUiScale(Number(event.currentTarget.value))}
            />
            <button type="button" className="chip" disabled={uiScale === UI_SCALE_DEFAULT} onClick={() => setUiScale(UI_SCALE_DEFAULT)}>
              Reset 100%
            </button>
          </div>
        </div>
        <div className="settings-row">
          <div>
            <strong>Reduced Visual Effects (Low-FX)</strong>
            <p className="settings-hint">Strips blurred shadows and decorative motion for crisp rendering on software/low-power GPUs.</p>
          </div>
          <button
            type="button"
            className="chip"
            aria-pressed={lowFx}
            onClick={() => setLowFx(!lowFx)}
          >
            {lowFx ? "On" : "Off"}
          </button>
        </div>

        {graphicsInfo?.isLinux ? (
          <div className="settings-graphics">
            <div className="settings-gfx-head">
              <strong>Linux Graphics Mode</strong>
              <span className="settings-gfx-pill">
                Active: {graphicsInfo.activeMode}{graphicsInfo.hybridDetected ? " · Hybrid GPU detected" : ""}
              </span>
            </div>
            <div className="settings-gfx-grid" role="group" aria-label="Linux Graphics Mode">
              {graphicsOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className="settings-gfx-btn"
                  aria-pressed={graphicsInfo.configuredMode === opt.id}
                  onClick={() => saveGraphicsMode(opt.id)}
                >
                  <strong>{opt.label}</strong>
                  <span>{opt.hint}</span>
                </button>
              ))}
            </div>
            {graphicsNotice ? <p className="settings-hint" role="status">{graphicsNotice}</p> : null}
            {graphicsRestartNeeded ? (
              <button type="button" className="add-run" onClick={restartApp}>
                Restart to Apply
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      <details>
        <summary>Updater Details</summary>
        <p>Status</p>
        <p>{updateStatus}</p>
        <p>Endpoint</p>
        <p>{updateEndpoint}</p>
        <p>Reason</p>
        <p>The installed app downloads a release signed with the embedded minisign public key.</p>
      </details>
    </section>
  );
}

const modes: { view: BookView; label: string }[] = [
  { view: "home", label: "Home" },
  { view: "lookup", label: "Ball Pit" },
  { view: "run", label: "In the Pit" },
  { view: "cast", label: "Roster" },
  { view: "settings", label: "Settings" },
];

function Page() {
  const {
    view, setView, setHelpOpen, setHelpTab, helpOpen, query, setQuery, setFilter, filter, rank, setRank,
    hideRisen, setHideRisen, shelfSort, setShelfSort, selectedId, setSelectedId, toggleHeld, held,
    dropAsk, setDropAsk, pitSort, searchInputRef, homeSearchRef, uiScale, setUiScale,
  } = useBookState();
  const helpButton = useRef<HTMLButtonElement>(null);
  const helpWasOpen = useRef(false);

  useEffect(() => {
    if (helpWasOpen.current && !helpOpen) helpButton.current?.focus();
    helpWasOpen.current = helpOpen;
  }, [helpOpen]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && !event.altKey) {
        if (event.key === "+" || event.key === "=" || event.code === "NumpadAdd") {
          if (uiScale < UI_SCALE_MAX) {
            event.preventDefault();
            setUiScale((prev) => prev + UI_SCALE_STEP);
          }
          return;
        }
        if (event.key === "-" || event.key === "_" || event.code === "NumpadSubtract") {
          if (uiScale > UI_SCALE_MIN) {
            event.preventDefault();
            setUiScale((prev) => prev - UI_SCALE_STEP);
          }
          return;
        }
        if (event.key === "0" || event.code === "Numpad0") {
          if (uiScale !== UI_SCALE_DEFAULT) {
            event.preventDefault();
            setUiScale(UI_SCALE_DEFAULT);
          }
          return;
        }
      }
      const target = event.target;
      const tag = target instanceof HTMLElement ? target.tagName : "";
      const typing = tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA";
      if (event.key === "Escape") {
        if (dropAsk) {
          setDropAsk(null);
          return;
        }
        if (helpOpen) return;
        if (query) {
          setQuery("");
          return;
        }
        setSelectedId(null);
        return;
      }
      if (event.key === "?" && !typing) {
        event.preventDefault();
        if (helpOpen) setHelpOpen(false);
        else {
          setHelpTab(helpTabForView());
          setHelpOpen(true);
        }
        return;
      }
      if (helpOpen || typing) return;
      if (target instanceof HTMLElement && target.getAttribute("role") === "separator") return;
      if (event.key === "/") {
        event.preventDefault();
        if (view === "home" && homeSearchRef.current) {
          homeSearchRef.current.focus();
          homeSearchRef.current.select();
          return;
        }
        setView("lookup");
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (searchInputRef.current) {
              searchInputRef.current.focus();
              searchInputRef.current.select();
            }
          });
        });
        return;
      }
      if (event.key === "1") setFilter("all");
      else if (event.key === "2") setFilter("balls");
      else if (event.key === "3") setFilter("passives");
      else if ((event.key === "h" || event.key === "H" || event.key === " ") && selectedId && !event.ctrlKey && !event.metaKey) {
        if (event.key === " " && (tag === "BUTTON" || tag === "A" || tag === "SUMMARY")) return;
        event.preventDefault();
        toggleHeld(selectedId);
      } else if (event.key === "Backspace" && query === "" && selectedId && held.includes(selectedId)) {
        event.preventDefault();
        toggleHeld(selectedId);
      } else if (event.key === "Enter" && view === "lookup" && !selectedId) {
        const first = document.querySelector("[data-shelf-item]");
        const id = first instanceof HTMLElement ? first.getAttribute("data-shelf-item") : null;
        if (id) setSelectedId(id);
      } else if (view === "lookup" && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
        event.preventDefault();
        const shelf = document.querySelector("[data-shelf]");
        if (!(shelf instanceof HTMLElement)) return;
        const buttons = Array.from(shelf.querySelectorAll("[data-shelf-item]"));
        const firstTile = buttons[0];
        const tileWidth = firstTile instanceof HTMLElement && firstTile.offsetWidth > 0 ? firstTile.offsetWidth + 8 : 108;
        const columns = Math.max(1, Math.round(shelf.offsetWidth / tileWidth) || 1);
        const index = buttons.findIndex((button) => button.getAttribute("data-shelf-item") === selectedId);
        const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : event.key === "ArrowUp" ? -columns : columns;
        const next = Math.max(0, Math.min(buttons.length - 1, (index < 0 ? 0 : index) + step));
        const id = buttons[next]?.getAttribute("data-shelf-item");
        if (id) setSelectedId(id);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dropAsk, held, helpOpen, homeSearchRef, query, searchInputRef, selectedId, setDropAsk, setFilter, setHelpOpen, setHelpTab, setQuery, setSelectedId, setUiScale, setView, toggleHeld, uiScale, view]);

  const count = view === "cast"
    ? characters.filter((row) => {
        const needle = norm(query.trim());
        return !needle || norm(row.name).includes(needle) || norm(row.ball).includes(needle);
      }).length
    : view === "run"
      ? visibleItems(catalog, { query, filter, rank, hideRisen, sort: pitSort }, "pit").length
      : visibleItems(catalog, { query, filter, rank, hideRisen, sort: shelfSort }, "lookup").length;

  function focusSearch() {
    requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
  }

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    const first = document.querySelector("[data-shelf-item]");
    const id = first instanceof HTMLElement ? first.getAttribute("data-shelf-item") : null;
    setSelectedId(id);
  }

  function helpTabForView(): "home" | "pit" | "run" | "roster" | "keys" {
    if (view === "lookup") return "pit";
    if (view === "run") return "run";
    if (view === "cast") return "roster";
    return "home";
  }

  return (
    <div className={`book${view === "run" ? " is-run" : ""}${view === "lookup" ? " is-lookup" : ""}${view === "home" ? " is-home" : ""}${view === "settings" ? " is-settings" : ""}${view === "cast" ? " is-cast" : ""}`}>
      <header className="top">
        <div className="modes" role="group" aria-label="Page">
          {modes.map((mode) => (
            <button key={mode.view} type="button" className="mode" aria-pressed={view === mode.view} onClick={() => { setView(mode.view); if (mode.view !== "home" && mode.view !== "settings") focusSearch(); }}>
              {mode.label}
            </button>
          ))}
        </div>
        <form role="search" onSubmit={submitSearch}>
          <label>
            <span className="sr">Find a ball or passive</span>
            <input
              ref={searchInputRef}
              id="book-search"
              type="search"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              placeholder={view === "cast" ? "Type a character" : "Type a ball"}
              value={query}
              onChange={(event) => {
                setQuery(event.currentTarget.value);
                setSelectedId(null);
              }}
            />
          </label>
        </form>
        <div className="controls">
          <div className="filters">
            <div className="show-set" role="group" aria-label="Show">
              <button type="button" className="filter chip" aria-pressed={filter === "all"} onClick={() => { setFilter("all"); focusSearch(); }}>All</button>
              <button type="button" className="filter chip" aria-pressed={filter === "balls"} onClick={() => { setFilter("balls"); focusSearch(); }}>Balls</button>
              <button type="button" className="filter chip" aria-pressed={filter === "passives"} onClick={() => { setFilter("passives"); focusSearch(); }}>Passives</button>
            </div>
            <button type="button" id="hide-risen" className="chip" aria-pressed={hideRisen} onClick={() => setHideRisen(!hideRisen)}>Hide Risen</button>
            <label className="chip-label">
              Rank
              <select className="chip" value={rank} onChange={(event) => setRank(rankOf(event.currentTarget.value))}>
                <option value="all">All ranks</option>
                <option value="base">Base</option>
                <option value="evolved">Evolved</option>
                <option value="deep">Top line</option>
              </select>
            </label>
            <span className="chip-row wiki-sort" role="group" aria-label="Wiki sort">
              <span>Sort</span>
              <button type="button" className="chip" aria-pressed={shelfSort === "game"} onClick={() => setShelfSort("game")}>Game</button>
              <button type="button" className="chip" aria-pressed={shelfSort === "az"} onClick={() => setShelfSort("az")}>A to Z</button>
            </span>
          </div>
          <span className="count" aria-live="polite">{count}</span>
          <button ref={helpButton} type="button" className="chip" onClick={() => { setHelpTab(helpTabForView()); setHelpOpen(true); }}>Help</button>
          <UiScaleStepper />
        </div>
      </header>
      <main>
        {view === "home" ? <HomeBanner logoAlt="BALL x PIT" flies={flies} /> : null}
        {view === "lookup" ? <Lookup /> : null}
        {view === "run" ? <PitView /> : null}
        {view === "cast" ? <Roster /> : null}
        {view === "settings" ? <SettingsPanel /> : null}
      </main>
      {view === "lookup" || view === "cast" ? <Tray /> : null}
      <HelpDialog />
    </div>
  );
}

function App() {
  return (
    <BookStateProvider>
      <Page />
    </BookStateProvider>
  );
}

export default App;
