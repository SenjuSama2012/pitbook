import { useState } from "react";
import type { FormEvent } from "react";
import { catalog, characters, guides, picture } from "./assets";
import { useBookState } from "./bookState";
import type { BookView } from "./bookState";
import { readyRecipes } from "./engine";

type FlyLayout = { id: string; left: string; top: string };

export function HomeBanner({
  logoAlt,
  flies,
}: {
  logoAlt: string;
  flies: FlyLayout[];
}) {
  const { appVersion, setView, query, setQuery, setSelectedId, held, fusions, searchInputRef, homeSearchRef } = useBookState();
  const [logoFailed, setLogoFailed] = useState(false);
  const logo = picture("images/logo-pit.png");

  const ballCount = catalog.items.filter((item) => item.kind === "ball").length;
  const passiveCount = catalog.items.filter((item) => item.kind === "passive").length;
  const recipeCount = catalog.recipes.length;
  const activeCount = held.length + fusions.length;
  const readyCount = readyRecipes(catalog, held).length;

  const doors: { view: BookView; name: string; line: string; meta: string }[] = [
    {
      view: "lookup",
      name: "Ball Pit",
      line: "Look up any ball, passive, or evolution chain.",
      meta: `${ballCount} Balls · ${passiveCount} Passives · ${recipeCount} Recipes`,
    },
    {
      view: "run",
      name: "In the Pit",
      line: "Track your live slots, fusions, and next evolutions.",
      meta: activeCount > 0 ? `${activeCount} in pit · ${readyCount} ready now` : "5 ball & 5 passive slots",
    },
    {
      view: "cast",
      name: "Roster",
      line: "Browse characters, starter balls, and partner compatibility.",
      meta: `${characters.length} Characters · ${guides.length} Guide Pairs`,
    },
    {
      view: "settings",
      name: "Settings",
      line: "Text size & signed desktop updates.",
      meta: `v${appVersion} · Offline Codex`,
    },
  ];

  function openDoor(target: BookView) {
    setView(target);
    if (target === "settings") return;
    requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
  }

  function submitHomeSearch(event: FormEvent) {
    event.preventDefault();
    homeSearchRef.current?.blur();
    setSelectedId(null);
    requestAnimationFrame(() => {
      setView("lookup");
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    });
  }

  return (
    <div className="home-banner">
      <div className="gilt" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      {flies.map((fly) => {
        const src = picture(`images/${fly.id}.png`);
        return src ? (
          <img
            key={fly.id}
            className="fly"
            src={src}
            alt=""
            aria-hidden="true"
            style={{ left: fly.left, top: fly.top }}
          />
        ) : null;
      })}

      <div className="vault-shell">
        <section className="vault-hero" aria-label="Pit X Book">
          <div className="vault-brand">
            {logo && !logoFailed ? (
              <img
                className="home-logo"
                src={logo}
                alt={logoAlt}
                onError={() => setLogoFailed(true)}
              />
            ) : (
              <h1 className="vault-fallback-title">PIT X BOOK</h1>
            )}
            <span className="vault-version-pill">v{appVersion}</span>
          </div>

          <form className="vault-search" role="search" onSubmit={submitHomeSearch}>
            <label className="vault-search-label">
              <span className="sr">Search balls, passives, and evolutions</span>
              <input
                ref={homeSearchRef}
                type="search"
                className="vault-search-input"
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="search"
                placeholder="Search balls, passives, or evolutions... (Enter)"
                value={query}
                onChange={(event) => setQuery(event.currentTarget.value)}
              />
            </label>
            <button type="submit" className="vault-search-btn">Search</button>
          </form>
        </section>

        {activeCount > 0 ? (
          <section className="vault-resume" aria-label="Active run">
            <div className="vault-resume-stats">
              <span className="vault-resume-dot" aria-hidden="true">◆</span>
              <strong>Active Run:</strong>
              <span>{activeCount} {activeCount === 1 ? "slot" : "slots"} in pit</span>
              <span className="vault-sep" aria-hidden="true">·</span>
              <span className={readyCount > 0 ? "vault-ready-pill" : "vault-muted-pill"}>
                {readyCount > 0 ? `★ ${readyCount} Ready Evolution${readyCount === 1 ? "" : "s"}` : "0 Ready"}
              </span>
            </div>
            <button type="button" className="vault-resume-btn" onClick={() => openDoor("run")}>
              Resume Run
            </button>
          </section>
        ) : null}

        <nav className="doors vault-doors" aria-label="Book sections">
          {doors.map((door) => (
            <button
              key={door.view}
              type="button"
              className="door vault-door"
              onClick={() => openDoor(door.view)}
            >
              <span className="door-name">{door.name}</span>
              <span className="door-line">{door.line}</span>
              <span className="door-meta">{door.meta}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
