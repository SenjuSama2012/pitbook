import { catalog } from "./data";
import type { Ingredient, Recipe } from "./data";
import { useBookState } from "./bookState";
import type { Loadout } from "./bookState";
import { isReady, mustEvolve, slotCap } from "./core";

function isStringPair(ingredients: Ingredient[]): ingredients is [string, string] {
  return ingredients.length === 2 && typeof ingredients[0] === "string" && typeof ingredients[1] === "string";
}

function readyNames(held: string[], recipes: Recipe[]): string[] {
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
    const named = catalog.items.find((item) => item.id === recipe.result);
    names.push(named ? named.name : recipe.result);
  }
  return names;
}

export function PitView() {
  const { held, toggleHeld, clearHeld, loadout, setLoadout } = useBookState();
  const balls = catalog.items.filter((item) => item.kind === "ball" || item.kind === "passive");
  const names = held.map((id) => catalog.items.find((item) => item.id === id)?.name ?? id);
  const ready = readyNames(held, catalog.recipes);

  function onLoadout(value: string) {
    if (value === "ballbearer" || value === "hoary" || value === "standard") setLoadout(value);
  }

  return (
    <div className="font-['Atkinson']">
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
        {balls.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={held.includes(item.id)}
            onClick={() => toggleHeld(item.id)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <p>Held {names.join(", ")}</p>
      <p>Ready {ready.join(", ")}</p>
    </div>
  );
}

export type { Loadout };
