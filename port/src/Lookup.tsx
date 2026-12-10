import { useEffect, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import { catalog } from "./data";
import type { CatalogItem, Ingredient, Recipe } from "./data";
import { depthOf } from "./depth";
import { isReady } from "./core";
import { useBookState } from "./bookState";
import { picture } from "./picture";
import { displayName, effectLine, norm, oneAway, twoAway, visibleShelf } from "./run";

function ingredientIds(token: Ingredient): string[] {
  return typeof token === "string" ? [token] : token.any;
}

function tokenLabel(token: Ingredient): string {
  if (typeof token !== "string") return "Laser";
  return displayName(token);
}

function resultName(id: string): string {
  return displayName(id);
}

function ingredientHeld(token: Ingredient, held: string[]): boolean {
  return ingredientIds(token).some((id) => held.includes(id));
}

function RecipeList({
  recipes,
  held,
  onPick,
  orBetween,
  resultRole,
  thisId,
}: {
  recipes: Recipe[];
  held?: string[];
  onPick: (id: string) => void;
  orBetween?: boolean;
  resultRole?: "this" | "makes" | "check";
  thisId?: string;
}) {
  if (recipes.length === 0) return <p></p>;
  return (
    <ul>
      {recipes.map((recipe, recipeIndex) => {
        const resultHeld = held?.includes(recipe.result) ?? false;
        const resultMark = resultRole === "this" ? "piece-this" : resultRole === "makes" ? "piece-makes" : resultRole === "check" ? (resultHeld ? "have" : "miss") : "";
        const resultClass = `ingredient ${resultMark}`;
        const resultWord = resultRole === "this" ? " This" : resultRole === "makes" ? " Makes" : resultRole === "check" ? (resultHeld ? " Have" : " Need") : "";
        const resultSrc = picture(catalog.items.find((item) => item.id === recipe.result)?.image ?? "");
        const resultBody = <>{resultSrc ? <img src={resultSrc} alt="" /> : null}{resultName(recipe.result)}{resultWord}</>;
        return (
          <li key={recipe.id}>
            {orBetween && recipeIndex > 0 ? "or " : null}
            {recipe.ingredients.map((token, index) => {
              const label = tokenLabel(token);
              const pieceId = typeof token === "string" ? token : token.any[0] ?? "";
              const src = picture(catalog.items.find((item) => item.id === pieceId)?.image ?? "");
              const prefix = index > 0 ? " + " : "";
              if (!held) return <span key={`${recipe.id}-${index}`}>{prefix}{label}</span>;
              const isThis = thisId !== undefined && ingredientIds(token).includes(thisId);
              const have = ingredientHeld(token, held);
              const mark = isThis ? "piece-this" : have ? "have" : "miss";
              const word = isThis ? "This" : have ? "Have" : "Need";
              const body = <>{prefix}{src ? <img src={src} alt="" /> : null}{label} {typeof token === "object" ? "Either " : ""}{word}</>;
              if (isThis) return <span key={`${recipe.id}-${index}`} className={`ingredient ${mark}`}>{body}</span>;
              return (
                <button
                  key={`${recipe.id}-${index}`}
                  type="button"
                  className={`ingredient ${mark}`}
                  onClick={() => {
                    const id = typeof token === "string" ? token : token.any[0];
                    if (id) onPick(id);
                  }}
                >
                  {body}
                </button>
              );
            })}
            {" → "}
            {resultRole === "this" ? <span className={resultClass}>{resultBody}</span> : (
              <button type="button" className={resultClass} onClick={() => onPick(recipe.result)}>{resultBody}</button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function stepNodes(id: string, seen: Set<string>, out: string[]): string[] {
  if (seen.has(id)) return out;
  const item = catalog.items.find((entry) => entry.id === id);
  const recipes = catalog.recipes.filter((recipe) => recipe.result === id);
  if (!item || item.tier === "base" || recipes.length === 0) return out;
  seen.add(id);
  for (const recipe of recipes) {
    for (const token of recipe.ingredients) {
      for (const piece of ingredientIds(token)) stepNodes(piece, seen, out);
    }
  }
  out.push(id);
  return out;
}

export function Lookup() {
  const { shelfSort, selectedId, setSelectedId, query, filter, rank, hideRisen, held, toggleHeld, setFilter } = useBookState();
  const [shelfPx, setShelfPx] = useState(480);
  const items = visibleShelf(query, filter, rank, hideRisen, shelfSort);
  const visibleKey = items.map((item) => item.id).join("\n");
  useEffect(() => {
    if (!selectedId) return;
    if (items.some((item) => item.id === selectedId)) return;
    const pick = items.find((item) => item.image) ?? items[0];
    if (pick) setSelectedId(pick.id);
  }, [items, selectedId, setSelectedId, visibleKey]);
  const needle = norm(query.trim());
  const readyIds = new Set(catalog.recipes.filter((recipe) => isReady(recipe.ingredients, held)).map((recipe) => recipe.result));
  const reach = held.length === 0 ? null : new Set(held);
  if (reach) {
    for (const recipe of catalog.recipes) {
      const missing = recipe.ingredients.filter((token) => !ingredientHeld(token, held));
      if (missing.length === 0) reach.add(recipe.result);
      const token = missing[0];
      if (missing.length === 1 && token) {
        reach.add(recipe.result);
        for (const id of ingredientIds(token)) reach.add(id);
      }
    }
  }
  function shelfClass(item: CatalogItem): string {
    const dim = reach !== null && !reach.has(item.id);
    const ready = readyIds.has(item.id);
    return `ball${item.id === selectedId ? " selected" : ""}${held.includes(item.id) ? " held" : ""}${dim ? " dim" : ""}${ready ? " ready" : ""}`;
  }
  const bands: { label: string; test: (item: CatalogItem) => boolean }[] = [
    { label: "Ready Now", test: (item) => readyIds.has(item.id) },
    { label: "Base Balls", test: (item) => item.kind === "ball" && item.tier === "base" && !readyIds.has(item.id) },
    { label: "Evolutions", test: (item) => item.kind === "ball" && item.tier === "evolved" && !readyIds.has(item.id) },
    { label: "Passives", test: (item) => item.kind === "passive" && item.tier === "base" && !readyIds.has(item.id) },
    { label: "Passive Evolutions", test: (item) => item.kind === "passive" && item.tier === "evolved" && !readyIds.has(item.id) },
  ];
  const shelfGroups = needle
    ? []
    : bands.flatMap((band) => {
        const group = items.filter(band.test).sort((a, b) => a.name.localeCompare(b.name));
        return group.length ? [{ label: band.label, group }] : [];
      });
  const selected = catalog.items.find((item) => item.id === selectedId) ?? null;

  function openItem(id: string) {
    const item = catalog.items.find((entry) => entry.id === id);
    if (item && filter === "balls" && item.kind === "passive") setFilter("passives");
    if (item && filter === "passives" && item.kind === "ball") setFilter("balls");
    setSelectedId(id);
  }

  useEffect(() => {
    if (!selectedId) return;
    const well = document.querySelector(`[data-shelf-item="${CSS.escape(selectedId)}"]`);
    if (well instanceof HTMLElement) well.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  function nudgeShelf(event: ReactKeyboardEvent<HTMLDivElement>) {
    const delta = event.key === "ArrowLeft" ? -16 : event.key === "ArrowRight" ? 16 : 0;
    if (!delta) return;
    event.preventDefault();
    event.stopPropagation();
    const stage = event.currentTarget.parentElement;
    const max = stage ? stage.clientWidth - 12 - 200 : Number.POSITIVE_INFINITY;
    setShelfPx((width) => Math.max(140, Math.min(max, width + delta)));
  }

  function resize(event: ReactPointerEvent<HTMLDivElement>) {
    const stage = event.currentTarget.parentElement;
    if (!stage) return;
    const pane = stage;
    const startX = event.clientX;
    const startW = shelfPx;
    const handle = event.currentTarget;
    try {
      handle.setPointerCapture(event.pointerId);
    } catch {
      /* A synthetic pointer has no capture. */
    }
    function move(ev: PointerEvent) {
      const gutter = 12;
      const max = pane.clientWidth - gutter - 200;
      const next = Math.max(140, Math.min(max, startW + (ev.clientX - startX)));
      setShelfPx(next);
    }
    function up() {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
    }
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
  }

  return (
    <div className="stage">
      <div className="shelf-wrap" data-shelf-wrap style={{ width: shelfPx, flex: `0 0 ${shelfPx}px` }}>
        <div data-shelf className="shelf-scroll" role="listbox" aria-label="Balls and passives">
          {items.length === 0 ? <p>Nothing named that.</p> : null}
          {shelfGroups.length === 0 ? (
            <div className="shelf-grid">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-shelf-item={item.id}
                  role="option"
                  aria-selected={item.id === selectedId}
                  aria-pressed={item.id === selectedId}
                  className={shelfClass(item)}
                  onClick={(event) => {
                    if (event.shiftKey) toggleHeld(item.id);
                    else setSelectedId(item.id);
                  }}
                >
                  <span className="well-frame">
                    {item.dlc ? <span className="risen-mark" title="Risen Ballbylon"></span> : null}
                    {picture(item.image) ? <img src={picture(item.image)} alt="" /> : null}
                  </span>
                  <span className="well-name">{displayName(item.id)}</span>
                </button>
              ))}
            </div>
          ) : (
            shelfGroups.map((band) => (
              <div key={band.label}>
                <h2 className="group-label">{band.label}</h2>
                <div className="shelf-grid">
                  {band.group.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      data-shelf-item={item.id}
                      role="option"
                      aria-selected={item.id === selectedId}
                      aria-pressed={item.id === selectedId}
                      className={shelfClass(item)}
                      onClick={(event) => {
                        if (event.shiftKey) toggleHeld(item.id);
                        else setSelectedId(item.id);
                      }}
                    >
                      <span className="well-frame">
                        {item.dlc ? <span className="risen-mark" title="Risen Ballbylon"></span> : null}
                        {picture(item.image) ? <img src={picture(item.image)} alt="" /> : null}
                      </span>
                      <span className="well-name">{displayName(item.id)}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <div className="gutter" role="separator" aria-orientation="vertical" aria-label="Resize lookup" tabIndex={0} onPointerDown={resize} onKeyDown={nudgeShelf} />
      <div className={selected ? "bench open font-['Atkinson']" : "bench font-['Atkinson']"} data-bench>
        <button type="button" className="narrow-close" onClick={() => setSelectedId(null)}>Close</button>
        {!selected && held.length === 0 ? <p>Click the balls you have. What you can make, and what you are one piece from, shows up here.</p> : null}
        {!selected && held.length > 0 ? (
          <div>
            {catalog.recipes.some((recipe) => isReady(recipe.ingredients, held)) ? <h2>Ready Now</h2> : <p>Nothing is ready yet. The next picks are below.</p>}
            {catalog.recipes.filter((recipe) => isReady(recipe.ingredients, held)).map((recipe) => {
              const src = picture(catalog.items.find((item) => item.id === recipe.result)?.image ?? "");
              return (
                <button key={recipe.id} type="button" onClick={() => openItem(recipe.result)}>
                  {src ? <img className="forecast-pic" src={src} alt="" /> : null}
                  {displayName(recipe.result)}
                </button>
              );
            })}
            {oneAway(held).length > 0 ? <h2>One Away</h2> : null}
            {oneAway(held).map((group) => {
              const id = typeof group.token === "string" ? group.token : group.token.any[0] ?? "";
              const src = typeof group.token === "string" ? picture(catalog.items.find((item) => item.id === id)?.image ?? "") : "";
              return (
                <div key={tokenLabel(group.token)}>
                  <p>If You Pick</p>
                  <button type="button" onClick={() => openItem(id)}>
                    {src ? <img className="forecast-pic" src={src} alt="" /> : null}
                    {tokenLabel(group.token)}
                  </button>
                  <div>
                    {group.recipes.map((recipe) => (
                      <button key={recipe.id} type="button" onClick={() => openItem(recipe.result)}>{displayName(recipe.result)}</button>
                    ))}
                  </div>
                </div>
              );
            })}
            {twoAway(held).length > 0 ? <h2>Two Away</h2> : null}
            {twoAway(held).map(({ recipe, missing }) => (
              <p key={recipe.id}>
                <button type="button" onClick={() => openItem(recipe.result)}>{displayName(recipe.result)}</button>
                Needs {missing.map((token, index) => {
                  const id = typeof token === "string" ? token : token.any[0] ?? "";
                  const src = id ? picture(catalog.items.find((item) => item.id === id)?.image ?? "") : "";
                  return (
                    <span key={`${recipe.id}-${tokenLabel(token)}`}>
                      {index > 0 ? " And " : ""}
                      <button type="button" className="miss" onClick={() => { if (id) openItem(id); }}>
                        {src ? <img className="forecast-pic" src={src} alt="" style={{ opacity: 0.62 }} /> : null}
                        {tokenLabel(token)}
                      </button>
                    </span>
                  );
                })}
              </p>
            ))}
          </div>
        ) : null}
        {selected ? (
          <>
            {picture(selected.image) ? (
              <span key={selected.id} className="portrait">
                <img src={picture(selected.image)} alt="" />
              </span>
            ) : null}
            <h2 className="bench-name">{displayName(selected.id)}{selected.dlc ? <span className="risen-word">Risen</span> : null}</h2>
            <p className="bench-desc">{selected.description.trim() ? effectLine(selected.description) : "The source pages list what this becomes, not what it does on its own."}</p>
            <div className="bench-actions">
              <button type="button" className="add-run" aria-pressed={held.includes(selected.id)} onClick={() => toggleHeld(selected.id)}>{held.includes(selected.id) ? "Drop" : "Add to Run"}</button>
            </div>
            <p className="bench-desc quiet">Level each piece to 3, then take it at a Fusion Reactor.</p>
            {depthOf(selected.id) >= 2 || catalog.recipes.some((recipe) => recipe.result === selected.id) || catalog.recipes.some((recipe) => recipe.ingredients.some((token) => ingredientIds(token).includes(selected.id))) ? (
              <p>Green is in this run. Rose is not. This is the ball above.</p>
            ) : null}
            {depthOf(selected.id) >= 2 ? (
              <>
                <h3>Steps</h3>
                <p>Do these in order. The last line is this ball.</p>
                <ol>
                  {stepNodes(selected.id, new Set(), []).map((nodeId, index) => (
                    <li key={`${selected.id}-step-${nodeId}`}>
                      <span>{index + 1}</span>
                      <RecipeList
                        recipes={catalog.recipes.filter((recipe) => recipe.result === nodeId)}
                        held={held}
                        onPick={openItem}
                        orBetween
                        resultRole={nodeId === selected.id ? "this" : "check"}
                      />
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
            {catalog.recipes.some((recipe) => recipe.result === selected.id) && depthOf(selected.id) < 2 ? (
              <>
                <h3>These make this</h3>
                <p>The two on the left make the ball above.</p>
                <RecipeList recipes={catalog.recipes.filter((recipe) => recipe.result === selected.id)} held={held} onPick={openItem} orBetween resultRole="this" />
              </>
            ) : null}
            {catalog.recipes.some((recipe) => recipe.ingredients.some((token) => ingredientIds(token).includes(selected.id))) ? (
              <>
                <h3>This plus that</h3>
                <p>The ball above, plus the middle one, makes the one on the right.</p>
                <RecipeList
                  recipes={catalog.recipes.filter((recipe) =>
                    recipe.ingredients.some((token) => ingredientIds(token).includes(selected.id)),
                  )}
                  held={held}
                  onPick={openItem}
                  thisId={selected.id}
                  resultRole="makes"
                />
              </>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
