import { catalog } from "./data";
import type { Ingredient, Recipe } from "./data";
import { depthOf } from "./depth";
import { isReady } from "./core";
import { useBookState } from "./bookState";
import { picture } from "./picture";
import { displayName, norm, oneAway, searchRank, sentence, twoAway } from "./run";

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

function matchesQuery(id: string, name: string, description: string, needle: string): boolean {
  if (!needle) return true;
  const query = norm(needle);
  if (norm(name).includes(query) || norm(description).includes(query)) return true;
  return catalog.recipes.some((recipe) => {
    if (recipe.result !== id) return false;
    return recipe.ingredients.some((token) => norm(tokenLabel(token)).includes(query));
  });
}

function rankOf(value: string): "all" | "base" | "evolved" | "deep" {
  if (value === "base" || value === "evolved" || value === "deep") return value;
  return "all";
}

export function Lookup() {
  const { shelfSort, selectedId, setSelectedId, query, setQuery, filter, setFilter, rank, setRank, hideRisen, setHideRisen, held } =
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
    return matchesQuery(item.id, item.name, item.description, needle);
  });
  const items = needle
    ? [...filtered].sort((a, b) => searchRank(a, norm(needle)) - searchRank(b, norm(needle)) || a.name.localeCompare(b.name))
    : shelfSort === "az"
      ? [...filtered].sort((a, b) => a.name.localeCompare(b.name))
      : filtered;
  const selected = catalog.items.find((item) => item.id === selectedId) ?? null;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <label>
          Find a ball or passive
          <input
            id="book-search"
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
        <div data-shelf className="max-h-80 overflow-auto font-['Atkinson']">
          {items.length === 0 ? <p>Nothing named that.</p> : null}
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              data-shelf-item={item.id}
              aria-pressed={item.id === selectedId}
              className={item.id === selectedId ? "underline" : undefined}
              onClick={() => setSelectedId(item.id)}
            >
              {item.dlc ? <span title="Risen Ballbylon"></span> : null}
              {picture(item.image) ? <img src={picture(item.image)} alt="" /> : null}
              {item.name}
            </button>
          ))}
        </div>
      </div>
      <div className="font-['Atkinson']">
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
