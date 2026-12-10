type Ingredient = string | { any: string[] };
type LogicRecipe = { kind: string; ingredients: Ingredient[] };
type LogicCharacter = {
  id: string;
  neverPartner?: boolean;
  partnerOnlyByVote?: boolean;
  bans?: string[];
  allowsAllExcept?: string[];
};

function satisfied(token: Ingredient, held: Set<string>): boolean {
  if (typeof token === "object") return token.any.some((id) => held.has(id));
  return held.has(token);
}

function isReady(ingredients: Ingredient[], held: Set<string>): boolean {
  return ingredients.every((token) => satisfied(token, held));
}

function slotCap(loadout: string, kind: "ball" | "passive"): number {
  const table: Record<string, { ball: number; passive: number }> = {
    standard: { ball: 5, passive: 5 },
    ballbearer: { ball: 10, passive: 0 },
    hoary: { ball: 2, passive: 8 },
  };
  const layout = table[loadout] ?? table.standard;
  return layout[kind];
}

function pairStatus(primary: LogicCharacter | undefined, second: LogicCharacter | undefined): string {
  if (!primary || !second || primary.id === second.id) return "";
  if (second.neverPartner) return "refused";
  if (primary.partnerOnlyByVote) return "vote";
  if ((primary.bans || []).includes(second.id) || (second.bans || []).includes(primary.id)) return "refused";
  if (primary.allowsAllExcept && !primary.allowsAllExcept.includes(second.id)) return "works";
  if (second.allowsAllExcept && !second.allowsAllExcept.includes(primary.id)) return "works";
  return "unknown";
}

function tokenIds(token: Ingredient): string[] {
  return typeof token === "object" ? token.any : [token];
}

function mustEvolve(recipes: LogicRecipe[], a: string, b: string): boolean {
  if (!a || !b || a === b) return true;
  for (const recipe of recipes) {
    if (recipe.kind !== "ball" || recipe.ingredients.length !== 2) continue;
    const t0 = recipe.ingredients[0];
    const t1 = recipe.ingredients[1];
    if (!t0 || !t1) continue;
    const hit = (token: Ingredient, id: string) => tokenIds(token).includes(id);
    if ((hit(t0, a) && hit(t1, b)) || (hit(t0, b) && hit(t1, a))) return true;
  }
  return false;
}

globalThis.PitBook = { satisfied, isReady, slotCap, pairStatus, mustEvolve };
