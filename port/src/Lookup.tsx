import { catalog } from "./data";
import type { Ingredient, Recipe } from "./data";
import { depthOf } from "./depth";
import { useBookState } from "./bookState";

function ingredientIds(token: Ingredient): string[] {
  return typeof token === "string" ? [token] : token.any;
}

function tokenLabel(token: Ingredient): string {
  if (typeof token !== "string") return "Laser";
  return catalog.items.find((item) => item.id === token)?.name ?? token;
}

function resultName(id: string): string {
  return catalog.items.find((item) => item.id === id)?.name ?? id;
}

function RecipeList({ recipes }: { recipes: Recipe[] }) {
  if (recipes.length === 0) return <p></p>;
  return (
    <ul>
      {recipes.map((recipe) => (
        <li key={recipe.id}>
          {recipe.ingredients.map(tokenLabel).join(" + ")} → {resultName(recipe.result)}
        </li>
      ))}
    </ul>
  );
}

function rankOf(value: string): "all" | "base" | "evolved" | "deep" {
  if (value === "base" || value === "evolved" || value === "deep") return value;
  return "all";
}

export function Lookup() {
  const { shelfSort, selectedId, setSelectedId, query, setQuery, filter, setFilter, rank, setRank, hideRisen, setHideRisen } =
    useBookState();
  const needle = query.trim().toLowerCase();
  const filtered = catalog.items.filter((item) => {
    if (filter === "balls" && item.kind !== "ball") return false;
    if (filter === "passives" && item.kind !== "passive") return false;
    if (hideRisen && item.dlc) return false;
    const depth = depthOf(item.id);
    if (rank === "base" && depth !== 0) return false;
    if (rank === "evolved" && depth !== 1) return false;
    if (rank === "deep" && depth < 2) return false;
    if (!needle) return true;
    return item.name.toLowerCase().includes(needle) || item.description.toLowerCase().includes(needle);
  });
  const items = shelfSort === "az" ? [...filtered].sort((a, b) => a.name.localeCompare(b.name)) : filtered;
  const selected = catalog.items.find((item) => item.id === selectedId) ?? null;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <label>
          Find a ball or passive
          <input
            type="search"
            placeholder="Type a ball"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
        </label>
        <div>
          <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
            All
          </button>
          <button type="button" aria-pressed={filter === "balls"} onClick={() => setFilter("balls")}>
            Balls
          </button>
          <button type="button" aria-pressed={filter === "passives"} onClick={() => setFilter("passives")}>
            Passives
          </button>
          <button type="button" aria-pressed={hideRisen} onClick={() => setHideRisen(!hideRisen)}>
            Hide Risen
          </button>
          <label>
            Rank
            <select value={rank} onChange={(event) => setRank(rankOf(event.currentTarget.value))}>
              <option value="all">All ranks</option>
              <option value="base">Base</option>
              <option value="evolved">Evolved</option>
              <option value="deep">Top line</option>
            </select>
          </label>
          <p>{items.length}</p>
        </div>
        <div className="max-h-80 overflow-auto font-['Atkinson']">
          {items.length === 0 ? <p>Nothing named that.</p> : null}
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === selectedId}
              className={item.id === selectedId ? "underline" : undefined}
              onClick={() => setSelectedId(item.id)}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>
      <div className="font-['Atkinson']">
        {selected ? (
          <>
            <p className="font-['Besley']">{selected.name}</p>
            <p>{selected.kind}</p>
            <p>{selected.tier}</p>
            <p>{selected.description}</p>
            <h3>Made from</h3>
            <RecipeList recipes={catalog.recipes.filter((recipe) => recipe.result === selected.id)} />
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
