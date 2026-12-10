import { useEffect, useRef } from "react";
import { catalog } from "./data";
import type { Ingredient, Recipe } from "./data";
import { useBookState } from "./bookState";
import type { Loadout } from "./bookState";
import { depthOf } from "./depth";
import { isReady, mustEvolve, slotCap } from "./core";
import { picture } from "./picture";

function isStringPair(ingredients: Ingredient[]): ingredients is [string, string] {
  return ingredients.length === 2 && typeof ingredients[0] === "string" && typeof ingredients[1] === "string";
}

function itemName(id: string): string {
  return catalog.items.find((item) => item.id === id)?.name ?? id;
}

export function readyNames(held: string[], recipes: Recipe[]): string[] {
  const ballRecipes = recipes.filter((recipe) => recipe.kind === "ball");
  const seen = new Set<string>();
  const names: string[] = [];
  for (const recipe of recipes) {
    if (!isReady(recipe.ingredients, held)) continue;
    if (recipe.kind === "ball" && isStringPair(recipe.ingredients)) {
      const [a, b] = recipe.ingredients;
      if (held.includes(a) && held.includes(b) && !mustEvolve(ballRecipes, a, b)) continue;
    }
    if (seen.has(recipe.result)) continue;
    seen.add(recipe.result);
    names.push(itemName(recipe.result));
  }
  return names;
}

function rankOf(value: string): "all" | "base" | "evolved" | "deep" {
  if (value === "base" || value === "evolved" || value === "deep") return value;
  return "all";
}

export function PitView() {
  const {
    held,
    toggleHeld,
    clearHeld,
    loadout,
    setLoadout,
    pitSort,
    setPitSort,
    pitRank,
    setPitRank,
    makeView,
    setMakeView,
    makeKind,
    setMakeKind,
    fuseFrom,
    setFuseFrom,
    dropAsk,
    setDropAsk,
    fusedIds,
    swapPair,
    fusePair,
  } = useBookState();
  const balls = catalog.items.filter((item) => item.kind === "ball" || item.kind === "passive");
  const ranked = balls.filter((item) => {
    const depth = depthOf(item.id);
    if (pitRank === "base") return depth === 0;
    if (pitRank === "evolved") return depth === 1;
    if (pitRank === "deep") return depth >= 2;
    return true;
  });
  const listed = pitSort === "az" ? [...ranked].sort((a, b) => a.name.localeCompare(b.name)) : ranked;
  const names = held.map(itemName);
  const ready = readyNames(held, catalog.recipes);
  const cards = catalog.recipes.filter((recipe) => {
    if (!isReady(recipe.ingredients, held)) return false;
    if (makeView === "one" && recipe.kind !== makeKind) return false;
    return true;
  });
  const seenCards = new Set<string>();
  const uniqueCards = cards.filter((recipe) => {
    if (seenCards.has(recipe.result)) return false;
    seenCards.add(recipe.result);
    return true;
  });

  useEffect(() => {
    if (!dropAsk) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setDropAsk(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dropAsk, setDropAsk]);

  function onLoadout(value: string) {
    if (value === "ballbearer" || value === "hoary" || value === "standard") setLoadout(value);
  }

  const fuseRef = useRef<string | null>(null);

  function pickFuse(id: string) {
    const item = catalog.items.find((entry) => entry.id === id);
    if (!item || item.kind !== "ball" || !held.includes(id)) return;
    if (fuseRef.current && !held.includes(fuseRef.current)) fuseRef.current = null;
    const current = fuseRef.current;
    if (!current) {
      if (fusedIds.includes(id)) return;
      fuseRef.current = id;
      setFuseFrom(id);
      return;
    }
    if (current === id) {
      fuseRef.current = null;
      setFuseFrom(null);
      return;
    }
    setDropAsk({ first: current, second: id });
    fuseRef.current = null;
    setFuseFrom(null);
  }

  return (
    <div className="font-['Atkinson']">
      <h2>Mark What You Have</h2>
      <div>
        <button type="button" aria-pressed={pitSort === "game"} onClick={() => setPitSort("game")}>
          Game
        </button>
        <button type="button" aria-pressed={pitSort === "az"} onClick={() => setPitSort("az")}>
          A to Z
        </button>
        <label>
          Rank
          <select value={pitRank} onChange={(event) => setPitRank(rankOf(event.currentTarget.value))}>
            <option value="all">All ranks</option>
            <option value="base">Base</option>
            <option value="evolved">Evolved</option>
            <option value="deep">Top line</option>
          </select>
        </label>
      </div>
      <label>
        Character
        <select value={loadout} onChange={(event) => onLoadout(event.currentTarget.value)}>
          <option value="standard">Standard</option>
          <option value="ballbearer">Ballbearer</option>
          <option value="hoary">Hoary</option>
        </select>
      </label>
      <p>Ball slots {slotCap(loadout, "ball")}</p>
      <p>Passive slots {slotCap(loadout, "passive")}</p>
      <button type="button" onClick={clearHeld}>
        Clear
      </button>
      <div className="max-h-64 overflow-auto">
        {listed.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={held.includes(item.id)}
            onClick={() => toggleHeld(item.id)}
          >
            {picture(item.image) ? <img src={picture(item.image)} alt="" /> : null}
            {item.name}
          </button>
        ))}
      </div>
      <p>Held {names.join(", ")}</p>
      <div>
        {held.map((id) => (
          <button key={id} type="button" aria-pressed={fuseFrom === id} onClick={() => pickFuse(id)}>
            Fuse {itemName(id)}
          </button>
        ))}
      </div>
      <p>Ready {ready.join(", ")}</p>
      <h2>You Can Make</h2>
      <p>Green is ready. Drop one ball on another to fuse them.</p>
      <div>
        <button type="button" aria-pressed={makeView === "split"} onClick={() => setMakeView("split")}>
          Split
        </button>
        <button type="button" aria-pressed={makeView === "one"} onClick={() => setMakeView("one")}>
          One
        </button>
      </div>
      {makeView === "one" ? (
        <div>
          <button type="button" aria-pressed={makeKind === "ball"} onClick={() => setMakeKind("ball")}>
            Balls
          </button>
          <button type="button" aria-pressed={makeKind === "passive"} onClick={() => setMakeKind("passive")}>
            Passives
          </button>
        </div>
      ) : null}
      <ul>
        {uniqueCards.map((recipe) => (
          <li key={recipe.result}>{itemName(recipe.result)}</li>
        ))}
      </ul>
      {dropAsk ? (
        <div role="dialog" aria-modal="true" aria-labelledby="fuse-title">
          <h2 id="fuse-title">Confirm</h2>
          <p>
            {itemName(dropAsk.first)} on {itemName(dropAsk.second)}. Fuse them, or just swap?
          </p>
          <button type="button" onClick={() => fusePair(dropAsk.first, dropAsk.second)}>
            Fuse
          </button>
          <button type="button" onClick={() => swapPair(dropAsk.first, dropAsk.second)}>
            Swap
          </button>
          <button type="button" onClick={() => setDropAsk(null)}>Cancel</button>
        </div>
      ) : null}
    </div>
  );
}

export type { Loadout };
