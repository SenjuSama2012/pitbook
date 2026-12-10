import { useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { catalog } from "./data";
import type { Ingredient, Recipe } from "./data";
import { depthOf } from "./depth";
import { isReady } from "./core";
import { useBookState } from "./bookState";
import { picture } from "./picture";
import { displayName, oneAway, sentence, twoAway, visibleShelf } from "./run";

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

function RecipeList({ recipes, held }: { recipes: Recipe[]; held?: string[] }) {
  if (recipes.length === 0) return <p></p>;
  return (
    <ul>
      {recipes.map((recipe) => (
        <li key={recipe.id}>
          {recipe.ingredients.map((token, index) => {
            const label = tokenLabel(token);
            if (!held) return <span key={`${recipe.id}-${index}`}>{index > 0 ? " + " : ""}{label}</span>;
            const color = ingredientHeld(token, held) ? "#7dffb3" : "#ffb4b8";
            return (
              <span key={`${recipe.id}-${index}`} style={{ color }}>
                {index > 0 ? " + " : ""}
                {label}
              </span>
            );
          })}
          {" → "}
          {resultName(recipe.result)}
        </li>
      ))}
    </ul>
  );
}

function stepNames(id: string, seen: Set<string>): string[] {
  if (seen.has(id)) return [];
  const recipe = catalog.recipes.find((entry) => entry.result === id);
  if (!recipe) return [];
  seen.add(id);
  const names: string[] = [];
  for (const token of recipe.ingredients) {
    if (typeof token === "string") {
      const child = stepNames(token, seen);
      names.push(...child);
      if (child.length === 0) names.push(tokenLabel(token));
    } else {
      names.push(tokenLabel(token));
    }
  }
  names.push(resultName(id));
  return names;
}

export function Lookup() {
  const { shelfSort, selectedId, setSelectedId, query, filter, rank, hideRisen, held } = useBookState();
  const [shelfPx, setShelfPx] = useState(480);
  const items = visibleShelf(query, filter, rank, hideRisen, shelfSort);
  const selected = catalog.items.find((item) => item.id === selectedId) ?? null;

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
        <div data-shelf className="shelf-grid">
          {items.length === 0 ? <p>Nothing named that.</p> : null}
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              data-shelf-item={item.id}
              aria-pressed={item.id === selectedId}
              className={`well${item.id === selectedId ? " selected" : ""}${held.includes(item.id) ? " held" : ""}`}
              onClick={() => setSelectedId(item.id)}
            >
              {item.dlc ? <span className="risen-mark" title="Risen Ballbylon"></span> : null}
              {picture(item.image) ? <img src={picture(item.image)} alt="" /> : null}
              {displayName(item.id)}
            </button>
          ))}
        </div>
      </div>
      <div className="gutter" role="separator" aria-orientation="vertical" aria-label="Resize lookup" tabIndex={0} onPointerDown={resize} />
      <div className="bench font-['Atkinson']" data-bench>
        {held.length === 0 ? <p>Click the balls you have. What you can make, and what you are one piece from, shows up here.</p> : (
          <div>
            {catalog.recipes.some((recipe) => isReady(recipe.ingredients, held)) ? <h2>Ready Now</h2> : <p>Nothing is ready yet. The next picks are below.</p>}
            {catalog.recipes.filter((recipe) => isReady(recipe.ingredients, held)).map((recipe) => (
              <button key={recipe.id} type="button" onClick={() => setSelectedId(recipe.result)}>{displayName(recipe.result)}</button>
            ))}
            {oneAway(held).length > 0 ? <h2>One Away</h2> : null}
            {oneAway(held).map((group) => (
              <div key={tokenLabel(group.token)}>
                <p>If You Pick</p>
                <button type="button" onClick={() => setSelectedId(typeof group.token === "string" ? group.token : group.token.any[0] ?? "")}>{tokenLabel(group.token)}</button>
              </div>
            ))}
            {twoAway(held).length > 0 ? <h2>Two Away</h2> : null}
            {twoAway(held).map(({ recipe, missing }) => (
              <p key={recipe.id}>
                <button type="button" onClick={() => setSelectedId(recipe.result)}>{displayName(recipe.result)}</button>
                Needs {missing.map((token) => tokenLabel(token)).join(" And ")}
              </p>
            ))}
          </div>
        )}
        {selected ? (
          <>
            <p className="font-['Besley']">{selected.name}</p>
            {picture(selected.image) ? <img src={picture(selected.image)} alt="" /> : null}
            <p>{selected.kind}</p>
            <p>{selected.tier}</p>
            <p>{sentence(selected.description)}</p>
            {depthOf(selected.id) >= 2 ? (
              <ol>
                {stepNames(selected.id, new Set()).map((name, index) => (
                  <li key={`${selected.id}-step-${index}`}>{name}</li>
                ))}
              </ol>
            ) : null}
            <h3>Made from</h3>
            <RecipeList recipes={catalog.recipes.filter((recipe) => recipe.result === selected.id)} held={held} />
            <h3>Used in</h3>
            <RecipeList
              recipes={catalog.recipes.filter((recipe) =>
                recipe.ingredients.some((token) => ingredientIds(token).includes(selected.id)),
              )}
            />
          </>
        ) : null}
      </div>
    </div>
  );
}
