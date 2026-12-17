import { useEffect, useRef, useState } from "react";
import { byId, catalog, picture } from "./assets";
import type { CatalogItem, Recipe } from "./assets";
import { useBookState } from "./bookState";
import {
  allReadyRecipes,
  depthOf,
  displayName,
  effectLine,
  norm,
  oneAway,
  satisfied,
  tokenIds,
  tokenLabel,
  twoAway,
  visibleItems,
} from "./engine";
import { useSplitPane } from "./useSplitPane";

function EqPiece({
  id,
  name,
  src,
  word,
  either,
  klass,
  compact,
  onPick,
}: {
  name: string;
  src: string;
  word: string;
  either: boolean;
  klass: "this" | "makes" | "have" | "miss";
  compact: boolean;
  onPick: ((id: string) => void) | null;
  id: string;
}) {
  const className = `eq-piece ${klass}${compact ? " compact" : ""}`;
  const body = (
    <>
      <span className="eq-art">{src ? <img src={src} alt="" /> : <span>{name.slice(0, 1)}</span>}</span>
      <span className="eq-name">{name}</span>
      <span className="eq-flag">{word}</span>
      {either ? <span className="eq-either">Either</span> : null}
    </>
  );
  if (onPick === null) return <span className={className}>{body}</span>;
  return (
    <button type="button" className={className} onClick={() => onPick(id)}>
      {body}
    </button>
  );
}

function RecipeList({
  recipes,
  held,
  onPick,
  orBetween,
  resultRole,
  thisId,
  compact,
  grid,
}: {
  recipes: Recipe[];
  held?: string[];
  onPick: (id: string) => void;
  orBetween?: boolean;
  resultRole?: "this" | "makes" | "check";
  thisId?: string;
  compact?: boolean;
  grid?: boolean;
}) {
  if (recipes.length === 0) return null;
  const tight = compact === true;
  const rows = recipes.map((recipe, recipeIndex) => {
        const resultSrc = picture(byId.get(recipe.result)?.image ?? "");
        const resultHeld = held?.includes(recipe.result) ?? false;
        const resultKlass = resultRole === "this" ? "this" : resultRole === "makes" ? "makes" : resultHeld ? "have" : "miss";
        const resultWord = resultRole === "this" ? "This" : resultRole === "makes" ? "Makes" : resultHeld ? "Have" : "Need";
        return (
          <div key={recipe.id} className={grid ? "eq-card" : undefined}>
            {orBetween && recipeIndex > 0 ? <span className="eq-or">or</span> : null}
            <div className="eq-row">
              {recipe.ingredients.map((token, index) => {
                const pieceId = typeof token === "string" ? token : token.any[0] ?? "";
                const src = picture(byId.get(pieceId)?.image ?? "");
                const isThis = thisId !== undefined && tokenIds(token).includes(thisId);
                const have = held ? satisfied(token, held) : false;
                const klass = isThis ? "this" : have ? "have" : "miss";
                const word = isThis ? "This" : have ? "Have" : "Need";
                return (
                  <span key={`${recipe.id}-${index}`} className="eq-slot">
                    {index > 0 ? <span className="op">+</span> : null}
                    <EqPiece
                      id={pieceId}
                      name={tokenLabel(catalog, token)}
                      src={src}
                      word={word}
                      either={typeof token === "object"}
                      klass={klass}
                      compact={tight}
                      onPick={isThis || pieceId === "" ? null : onPick}
                    />
                  </span>
                );
              })}
              <span className="op">=</span>
              <EqPiece
                id={recipe.result}
                name={displayName(catalog, recipe.result)}
                src={resultSrc}
                word={resultWord}
                either={false}
                klass={resultKlass}
                compact={tight}
                onPick={resultRole === "this" ? null : onPick}
              />
            </div>
          </div>
        );
      });
  return grid ? <div className="eq-grid">{rows}</div> : <>{rows}</>;
}

function stepNodes(id: string, seen: Set<string>, out: string[]): string[] {
  if (seen.has(id)) return out;
  const item = catalog.items.find((entry) => entry.id === id);
  const recipes = catalog.recipes.filter((recipe) => recipe.result === id);
  if (!item || item.tier === "base" || recipes.length === 0) return out;
  seen.add(id);
  for (const recipe of recipes) {
    for (const token of recipe.ingredients) {
      for (const piece of tokenIds(token)) stepNodes(piece, seen, out);
    }
  }
  out.push(id);
  return out;
}

export function Lookup() {
  const { shelfSort, selectedId, setSelectedId, query, filter, rank, hideRisen, held, toggleHeld, setFilter } = useBookState();
  const shelfPane = useSplitPane({ initialPx: 480 });
  const [recipeFilter, setRecipeFilter] = useState<"all" | "in-run" | "non-dlc">("all");
  const items = visibleItems(catalog, { query, filter, rank, hideRisen, sort: shelfSort }, "lookup");
  const visibleKey = items.map((item) => item.id).join("\n");
  const didInitSelect = useRef(false);
  useEffect(() => {
    if (selectedId && items.some((item) => item.id === selectedId)) {
      didInitSelect.current = true;
      return;
    }
    if (didInitSelect.current && selectedId === null) return;
    const hash = location.hash.replace(/^#/, "");
    if (!selectedId && catalog.items.some((item) => item.id === hash)) return;
    const pick = items.find((item) => item.image) ?? items[0];
    if (pick) {
      didInitSelect.current = true;
      setSelectedId(pick.id);
    }
  }, [selectedId, setSelectedId, visibleKey]);
  const needle = norm(query.trim());
  const readyList = allReadyRecipes(catalog, held);
  const readyIds = new Set(readyList.map((recipe) => recipe.result));
  const reach = held.length === 0 ? null : new Set(held);
  if (reach) {
    for (const recipe of catalog.recipes) {
      const missing = recipe.ingredients.filter((token) => !satisfied(token, held));
      if (missing.length === 0) reach.add(recipe.result);
      const token = missing[0];
      if (missing.length === 1 && token) {
        reach.add(recipe.result);
        for (const id of tokenIds(token)) reach.add(id);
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
    setRecipeFilter("all");
    if (!selectedId) return;
    const well = document.querySelector(`[data-shelf-item="${CSS.escape(selectedId)}"]`);
    if (well instanceof HTMLElement) well.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  const awayGroups = oneAway(catalog, held);
  const twoAwayList = twoAway(catalog, held);

  return (
    <div className="stage">
      <div className="shelf-wrap" data-shelf-wrap style={{ width: shelfPane.sizePx, flex: `0 0 ${shelfPane.sizePx}px` }}>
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
                    {item.dlc ? <span className="risen-mark" title="Risen Ballbylon"><span className="sr">Risen Ballbylon</span></span> : null}
                    {picture(item.image) ? <img src={picture(item.image)} alt="" /> : null}
                  </span>
                  <span className="well-name">{displayName(catalog, item.id)}</span>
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
                        {item.dlc ? <span className="risen-mark" title="Risen Ballbylon"><span className="sr">Risen Ballbylon</span></span> : null}
                        {picture(item.image) ? <img src={picture(item.image)} alt="" /> : null}
                      </span>
                      <span className="well-name">{displayName(catalog, item.id)}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <div className="gutter" role="separator" aria-orientation="vertical" aria-label="Resize lookup" tabIndex={0} onPointerDown={shelfPane.onPointerDown} onKeyDown={shelfPane.onKeyDown} />
      <div className={selected ? "bench open font-['Atkinson']" : "bench font-['Atkinson']"} data-bench>
        <button type="button" className="narrow-close" onClick={() => setSelectedId(null)}>Close</button>
        {!selected && held.length === 0 ? <p className="empty-bench">Click the balls you have. What you can make, and what you are one piece from, shows up here.</p> : null}
        {!selected && held.length > 0 ? (
          <div className="forecast">
            {readyList.length > 0 ? <h2 className="group-label">Ready Now</h2> : <p className="bench-desc quiet">Nothing is ready yet. The next picks are below.</p>}
            {readyList.map((recipe) => {
              const src = picture(byId.get(recipe.result)?.image ?? "");
              return (
                <button key={recipe.id} type="button" onClick={() => openItem(recipe.result)}>
                  {src ? <img className="forecast-pic" src={src} alt="" /> : null}
                  {displayName(catalog, recipe.result)}
                </button>
              );
            })}
            {awayGroups.length > 0 ? <h2 className="group-label">One Away</h2> : null}
            {awayGroups.map((group) => {
              const id = typeof group.token === "string" ? group.token : group.token.any[0] ?? "";
              const src = typeof group.token === "string" ? picture(byId.get(id)?.image ?? "") : "";
              return (
                <div className="pick-group" key={tokenLabel(catalog, group.token)}>
                  <span className="recipe-label">If You Pick</span>
                  <button type="button" onClick={() => openItem(id)}>
                    {src ? <img className="forecast-pic" src={src} alt="" /> : null}
                    {tokenLabel(catalog, group.token)}
                  </button>
                  <div>
                    {group.recipes.map((recipe) => (
                      <button key={recipe.id} type="button" onClick={() => openItem(recipe.result)}>{displayName(catalog, recipe.result)}</button>
                    ))}
                  </div>
                </div>
              );
            })}
            {twoAwayList.length > 0 ? <h2 className="group-label">Two Away</h2> : null}
            {twoAwayList.map(({ recipe, missing }) => (
              <p key={recipe.id}>
                <button type="button" onClick={() => openItem(recipe.result)}>{displayName(catalog, recipe.result)}</button>
                Needs {missing.map((token, index) => {
                  const id = typeof token === "string" ? token : token.any[0] ?? "";
                  const src = id ? picture(byId.get(id)?.image ?? "") : "";
                  return (
                    <span key={`${recipe.id}-${tokenLabel(catalog, token)}`}>
                      {index > 0 ? " And " : ""}
                      <button type="button" className="miss" onClick={() => { if (id) openItem(id); }}>
                        {src ? <img className="forecast-pic" src={src} alt="" style={{ opacity: 0.62 }} /> : null}
                        {tokenLabel(catalog, token)}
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
            <h2 className="bench-name">{displayName(catalog, selected.id)}{selected.dlc ? <span className="risen-word">Risen</span> : null}</h2>
            <p className="bench-desc">{selected.description.trim() ? effectLine(selected.description) : "The source pages list what this becomes, not what it does on its own."}</p>
            <div className="bench-actions">
              <button type="button" className="add-run" aria-pressed={held.includes(selected.id)} onClick={() => toggleHeld(selected.id)}>{held.includes(selected.id) ? "Drop" : "Add to Run"}</button>
            </div>
            <p className="bench-desc quiet">Level each piece to 3, then take it at a Fusion Reactor.</p>
            {depthOf(catalog, selected.id) >= 2 || catalog.recipes.some((recipe) => recipe.result === selected.id) || catalog.recipes.some((recipe) => recipe.ingredients.some((token) => tokenIds(token).includes(selected.id))) ? (
              <p className="eq-key">Green is in this run. Rose is not. This is the ball above.</p>
            ) : null}
            {depthOf(catalog, selected.id) >= 2 ? (
              <div className="steps">
                <span className="recipe-label">Steps</span>
                <p className="eq-caption">Do these in order. The last line is this ball.</p>
                <ol className="step-list">
                  {stepNodes(selected.id, new Set(), []).map((nodeId, index) => (
                    <li key={`${selected.id}-step-${nodeId}`}>
                      <span className="step-num">{index + 1}</span>
                      <RecipeList
                        recipes={catalog.recipes.filter((recipe) => recipe.result === nodeId)}
                        held={held}
                        onPick={openItem}
                        orBetween
                        compact
                        resultRole={nodeId === selected.id ? "this" : "check"}
                      />
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
            {catalog.recipes.some((recipe) => recipe.result === selected.id) && depthOf(catalog, selected.id) < 2 ? (
              <div className="wiki-eq">
                <span className="recipe-label">These make this</span>
                <p className="eq-caption">The two on the left make the ball above.</p>
                <RecipeList recipes={catalog.recipes.filter((recipe) => recipe.result === selected.id)} held={held} onPick={openItem} orBetween resultRole="this" />
              </div>
            ) : null}
            {(() => {
              const uses = catalog.recipes.filter((recipe) =>
                recipe.ingredients.some((token) => tokenIds(token).includes(selected.id)),
              );
              if (uses.length === 0) return null;
              const showChips = uses.length >= 4;
              const filteredUses = !showChips || recipeFilter === "all"
                ? uses
                : recipeFilter === "in-run"
                  ? uses.filter((recipe) =>
                      recipe.ingredients.some((token) => !tokenIds(token).includes(selected.id) && satisfied(token, held)),
                    )
                  : uses.filter((recipe) => !recipe.dlc && !byId.get(recipe.result)?.dlc);
              return (
                <div className="wiki-eq">
                  <span className="recipe-label">This plus that ({uses.length})</span>
                  <p className="eq-caption">The ball above, plus the partner, makes the evolution on the right.</p>
                  {showChips ? (
                    <div className="chip-row recipe-filter-row" role="group" aria-label="Filter recipes">
                      <button type="button" className="chip" aria-pressed={recipeFilter === "all"} onClick={() => setRecipeFilter("all")}>All ({uses.length})</button>
                      <button type="button" className="chip" aria-pressed={recipeFilter === "in-run"} onClick={() => setRecipeFilter("in-run")}>In Run</button>
                      <button type="button" className="chip" aria-pressed={recipeFilter === "non-dlc"} onClick={() => setRecipeFilter("non-dlc")}>Non-DLC</button>
                    </div>
                  ) : null}
                  {filteredUses.length === 0 ? (
                    <p className="eq-caption">No recipes match that filter.</p>
                  ) : (
                    <RecipeList
                      recipes={filteredUses}
                      held={held}
                      onPick={openItem}
                      thisId={selected.id}
                      resultRole="makes"
                      compact
                      grid
                    />
                  )}
                </div>
              );
            })()}
          </>
        ) : null}
      </div>
    </div>
  );
}
