import { catalog } from "./data";
import type { Ingredient } from "./data";

function tokenId(token: Ingredient): string {
  return typeof token === "string" ? token : (token.any[0] ?? "");
}

const memo = new Map<string, number>();

export function depthOf(id: string, stack: Set<string> = new Set()): number {
  const cached = memo.get(id);
  if (cached !== undefined) return cached;
  const item = catalog.items.find((entry) => entry.id === id);
  if (!item || item.tier === "base") {
    memo.set(id, 0);
    return 0;
  }
  if (stack.has(id)) return 1;
  stack.add(id);
  const recipes = catalog.recipes.filter((recipe) => recipe.result === id);
  if (recipes.length === 0) {
    memo.set(id, 1);
    return 1;
  }
  let best = 9;
  for (const recipe of recipes) {
    let step = 0;
    for (const token of recipe.ingredients) {
      step = Math.max(step, depthOf(tokenId(token), stack));
    }
    best = Math.min(best, step + 1);
  }
  memo.set(id, best);
  return best;
}
