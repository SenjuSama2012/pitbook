import type { Catalog, CatalogItem, Character, Ingredient, Recipe } from "./assets";

export type Loadout = "standard" | "ballbearer" | "hoary";
export type Rank = "all" | "base" | "evolved" | "deep";
export type ShowFilter = "all" | "balls" | "passives";
export type ShelfSort = "game" | "az";
export type Fusion = { id: string; a: string; b: string };
export type Plan = { ok: boolean; picks: number; depth: number; peakB: number; peakP: number };

export type RunState = {
  held: string[];
  fusions: Fusion[];
  fusedIds: string[];
  parked: string[];
  loadout: Loadout;
  runFocus: string | null;
};

export type TransitionResult = {
  state: RunState;
  slotNote: string | null;
  applied?: boolean;
};

export type FilterOptions = {
  query: string;
  filter: ShowFilter;
  rank: Rank;
  hideRisen: boolean;
  sort: ShelfSort;
};

const NAMES: Record<string, string> = { "tormenters-mask": "Tormentor's Mask" };

const depthCache = new WeakMap<Catalog, Map<string, number>>();
const byIdCache = new WeakMap<Catalog, Map<string, CatalogItem>>();

function catalogMap(catalog: Catalog): Map<string, CatalogItem> {
  let map = byIdCache.get(catalog);
  if (!map) {
    map = new Map(catalog.items.map((item) => [item.id, item]));
    byIdCache.set(catalog, map);
  }
  return map;
}

export function itemById(catalog: Catalog, id: string): CatalogItem | undefined {
  return catalogMap(catalog).get(id);
}

export function displayName(catalog: Catalog, id: string): string {
  const item = itemById(catalog, id);
  if (!item) return id;
  return NAMES[item.id] ?? item.name;
}

export function sentence(text: string): string {
  const value = text.trim();
  if (!value) return "";
  const capped = value[0].toUpperCase() + value.slice(1);
  return /[.!?]$/.test(capped) ? capped : `${capped}.`;
}

export function effectLine(text: string): string {
  return sentence(text) || "The pages list the recipe, not a separate effect.";
}

export function norm(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export function rankOf(value: string | null): Rank {
  if (value === "base" || value === "evolved" || value === "deep") return value;
  return "all";
}

export function tokenIds(token: Ingredient): string[] {
  return typeof token === "string" ? [token] : token.any;
}

export function tokenLabel(catalog: Catalog, token: Ingredient): string {
  return typeof token === "string" ? displayName(catalog, token) : "Laser";
}

export function satisfied(token: Ingredient, held: readonly string[] | ReadonlySet<string>): boolean {
  const has = (id: string) => ("has" in held ? held.has(id) : held.includes(id));
  if (typeof token === "object") return token.any.some(has);
  return has(token);
}

export function isReady(ingredients: readonly Ingredient[], held: readonly string[] | ReadonlySet<string>): boolean {
  return ingredients.every((token) => satisfied(token, held));
}

export function slotCap(loadout: string, kind: "ball" | "passive"): number {
  const table: Record<string, { ball: number; passive: number }> = {
    standard: { ball: 5, passive: 5 },
    ballbearer: { ball: 10, passive: 0 },
    hoary: { ball: 2, passive: 8 },
  };
  const layout = table[loadout] ?? table.standard;
  return layout[kind];
}

export function pairStatus(primary: Character | undefined, second: Character | undefined): "" | "refused" | "vote" | "works" {
  if (!primary || !second || primary.id === second.id) return "";
  if (second.neverPartner) return "refused";
  if ((primary.bans ?? []).includes(second.id) || (second.bans ?? []).includes(primary.id)) return "refused";
  if (primary.partnerOnlyByVote) return "vote";
  return "works";
}

export function duoLoadout(primary: Character | undefined, second: Character | undefined): Loadout {
  if (primary?.id === "ballbearer" || second?.id === "ballbearer") return "ballbearer";
  if (primary?.id === "hoary-hoarder" || second?.id === "hoary-hoarder") return "hoary";
  return "standard";
}

export function duoStarterRecipes(
  catalog: Catalog,
  primary: Character | undefined,
  second: Character | undefined,
): Recipe[] {
  const starters: string[] = [];
  for (const ch of [primary, second]) {
    if (!ch || !ch.ball) continue;
    const ball = ballByName(catalog, ch.ball);
    if (ball && !starters.includes(ball.id)) starters.push(ball.id);
  }
  if (starters.length < 2) return [];
  return readyRecipes(catalog, starters);
}

export function applyDuoToRun(
  catalog: Catalog,
  state: RunState,
  primary: Character | undefined,
  second: Character | undefined,
): TransitionResult {
  const nextLoadout = duoLoadout(primary, second);
  const starters: string[] = [];
  for (const ch of [primary, second]) {
    if (!ch || !ch.ball) continue;
    const ball = ballByName(catalog, ch.ball);
    if (ball && !starters.includes(ball.id)) starters.push(ball.id);
  }
  return {
    state: {
      ...state,
      loadout: nextLoadout,
      held: starters,
      fusions: [],
      fusedIds: [],
      parked: [],
      runFocus: starters[0] ?? null,
    },
    slotNote: "",
  };
}

export function mustEvolve(recipes: readonly Recipe[], a: string, b: string): boolean {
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

export function depthOf(catalog: Catalog, id: string): number {
  let memo = depthCache.get(catalog);
  if (!memo) {
    memo = new Map<string, number>();
    depthCache.set(catalog, memo);
  }
  const cache = memo;

  function compute(nodeId: string, stack: Set<string>): { value: number; cyclic: boolean } {
    const cached = cache.get(nodeId);
    if (cached !== undefined) return { value: cached, cyclic: false };
    const item = itemById(catalog, nodeId);
    if (!item || item.tier === "base") {
      cache.set(nodeId, 0);
      return { value: 0, cyclic: false };
    }
    const recipes = catalog.recipes.filter((recipe) => recipe.result === nodeId);
    if (recipes.length === 0) {
      cache.set(nodeId, 0);
      return { value: 0, cyclic: false };
    }
    if (stack.has(nodeId)) return { value: 1, cyclic: true };
    stack.add(nodeId);
    let best = 99;
    let sawCycle = false;
    try {
      for (const recipe of recipes) {
        let worst = 0;
        for (const token of recipe.ingredients) {
          const choices = tokenIds(token);
          let low = 99;
          for (const choice of choices) {
            const sub = compute(choice, stack);
            if (sub.cyclic) sawCycle = true;
            if (sub.value < low) low = sub.value;
          }
          if (low > worst) worst = low;
        }
        if (worst + 1 < best) best = worst + 1;
      }
    } finally {
      stack.delete(nodeId);
    }
    const result = best === 99 ? 1 : best;
    if (!sawCycle) cache.set(nodeId, result);
    return { value: result, cyclic: sawCycle };
  }

  return compute(id, new Set()).value;
}

function searchRank(item: CatalogItem, query: string): number {
  const name = norm(item.name);
  if (name.startsWith(query)) return 0;
  if (name.includes(query)) return 1;
  if (norm(item.description).includes(query)) return 2;
  return 3;
}

export function visibleItems(catalog: Catalog, filters: FilterOptions, scope: "lookup" | "pit"): CatalogItem[] {
  const needle = norm(filters.query.trim());
  const filtered = catalog.items.filter((item) => {
    if (filters.filter === "balls" && item.kind !== "ball") return false;
    if (filters.filter === "passives" && item.kind !== "passive") return false;
    if (filters.hideRisen && item.dlc) return false;
    const depth = depthOf(catalog, item.id);
    if (filters.rank === "base" && depth !== 0) return false;
    if (filters.rank === "evolved" && depth !== 1) return false;
    if (filters.rank === "deep" && depth < 2) return false;
    if (!needle) return true;
    if (norm(item.name).includes(needle) || norm(item.description).includes(needle)) return true;
    return catalog.recipes.some(
      (recipe) =>
        recipe.result === item.id &&
        recipe.ingredients.some((token) => norm(tokenLabel(catalog, token)).includes(needle)),
    );
  });
  if (scope === "lookup" && needle) {
    return [...filtered].sort((a, b) => searchRank(a, needle) - searchRank(b, needle) || a.name.localeCompare(b.name));
  }
  if (filters.sort === "az") return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  return filtered;
}

export function missingTokens(recipe: Recipe, held: readonly string[]): Ingredient[] {
  return recipe.ingredients.filter((token) => !satisfied(token, held));
}

export function allReadyRecipes(catalog: Catalog, held: readonly string[]): Recipe[] {
  return catalog.recipes.filter((recipe) => isReady(recipe.ingredients, held));
}

export function readyRecipes(catalog: Catalog, held: readonly string[]): Recipe[] {
  const seen = new Set<string>();
  const out: Recipe[] = [];
  for (const recipe of catalog.recipes) {
    if (!isReady(recipe.ingredients, held) || seen.has(recipe.result)) continue;
    seen.add(recipe.result);
    out.push(recipe);
  }
  return out;
}

export function madeFrom(catalog: Catalog, id: string): string {
  return catalog.recipes
    .filter((recipe) => recipe.result === id)
    .slice(0, 2)
    .map((recipe) => recipe.ingredients.map((token) => tokenLabel(catalog, token)).join(" + "))
    .join(" or ");
}

export function pairedHeld(catalog: Catalog, held: readonly string[]): string[] {
  const ids: string[] = [];
  for (const recipe of catalog.recipes) {
    if (missingTokens(recipe, held).length !== 0) continue;
    for (const token of recipe.ingredients) {
      const choices = tokenIds(token);
      const have = choices.find((id) => held.includes(id));
      if (have && !ids.includes(have)) ids.push(have);
    }
  }
  return ids;
}

export function loadoutLine(loadout: string): string {
  if (loadout === "ballbearer") return "All balls. No passive slots.";
  if (loadout === "hoary") return "Two ball slots. The rest are passive.";
  return "Five ball slots. Five passive slots.";
}

export function kindCount(catalog: Catalog, held: readonly string[], kind: "ball" | "passive", fusions: readonly Fusion[]): number {
  const mine = held.filter((id) => itemById(catalog, id)?.kind === kind).length;
  return kind === "ball" ? mine + fusions.length : mine;
}

export function fusionFrom(catalog: Catalog, row: unknown): Fusion | null {
  if (!row || typeof row !== "object") return null;
  const aDesc = Object.getOwnPropertyDescriptor(row, "a");
  const bDesc = Object.getOwnPropertyDescriptor(row, "b");
  const a = aDesc && "value" in aDesc ? aDesc.value : undefined;
  const b = bDesc && "value" in bDesc ? bDesc.value : undefined;
  if (typeof a !== "string" || typeof b !== "string" || a === b) return null;
  const left = itemById(catalog, a);
  const right = itemById(catalog, b);
  if (!left || !right || left.kind !== "ball" || right.kind !== "ball") return null;
  return { id: `fuse:${a}+${b}`, a, b };
}

export function droppedIds(catalog: Catalog): string[] {
  if (!Array.isArray(catalog.dropped)) return [];
  return catalog.dropped.filter((id): id is string => typeof id === "string");
}

function recipesOf(catalog: Catalog, id: string): Recipe[] {
  return catalog.recipes.filter((recipe) => recipe.result === id);
}

export function oneAway(catalog: Catalog, held: readonly string[]): { token: Ingredient; recipes: Recipe[] }[] {
  const groups = new Map<string, { token: Ingredient; recipes: Recipe[] }>();
  const seen = new Set<string>();
  for (const recipe of catalog.recipes) {
    const missing = missingTokens(recipe, held);
    const token = missing[0];
    if (missing.length !== 1 || !token) continue;
    const key = tokenLabel(catalog, token);
    const stamp = `${recipe.result}:${key}`;
    if (seen.has(stamp)) continue;
    seen.add(stamp);
    const group = groups.get(key);
    if (!group) groups.set(key, { token, recipes: [recipe] });
    else group.recipes.push(recipe);
  }
  return [...groups.values()].sort(
    (a, b) => b.recipes.length - a.recipes.length || tokenLabel(catalog, a.token).localeCompare(tokenLabel(catalog, b.token)),
  );
}

export function twoAway(catalog: Catalog, held: readonly string[]): { recipe: Recipe; missing: Ingredient[] }[] {
  const seen = new Set<string>();
  const out: { recipe: Recipe; missing: Ingredient[] }[] = [];
  for (const recipe of catalog.recipes) {
    const missing = missingTokens(recipe, held);
    if (missing.length !== 2 || seen.has(recipe.result)) continue;
    if (!recipe.ingredients.some((token) => satisfied(token, held))) continue;
    seen.add(recipe.result);
    out.push({ recipe, missing });
  }
  return out.slice(0, 16);
}

function chainTouches(catalog: Catalog, id: string, held: readonly string[], seen = new Set<string>()): boolean {
  if (seen.has(id)) return false;
  seen.add(id);
  if (held.includes(id)) return true;
  const item = itemById(catalog, id);
  if (!item || item.tier === "base" || recipesOf(catalog, id).length === 0) return false;
  return recipesOf(catalog, id).some((recipe) =>
    recipe.ingredients.some((token) => tokenIds(token).some((piece) => chainTouches(catalog, piece, held, seen))),
  );
}

function resolveToken(catalog: Catalog, token: Ingredient, held: readonly string[]): string {
  const ids = tokenIds(token);
  const have = ids.find((id) => held.includes(id));
  if (have) return have;
  const ranked = [...ids].sort((a, b) => {
    const aBase = itemById(catalog, a)?.tier === "base" ? 0 : 1;
    const bBase = itemById(catalog, b)?.tier === "base" ? 0 : 1;
    return aBase - bBase;
  });
  return ranked[0] ?? "";
}

export function shortestMissing(catalog: Catalog, id: string, held: readonly string[], seen = new Set<string>()): string[] {
  if (held.includes(id) || seen.has(id)) return [];
  const item = itemById(catalog, id);
  if (!item) return [];
  if (item.tier === "base" || recipesOf(catalog, id).length === 0) return [id];
  seen.add(id);
  let best: string[] | null = null;
  for (const recipe of recipesOf(catalog, id)) {
    const bag: string[] = [];
    const branch = new Set(seen);
    for (const token of recipe.ingredients) {
      const piece = resolveToken(catalog, token, held);
      if (!piece || held.includes(piece)) continue;
      bag.push(...shortestMissing(catalog, piece, held, branch));
    }
    if (!best || bag.length < best.length) best = bag;
  }
  return best ?? [];
}

function roomOk(peakB: number, peakP: number, fusions: number, loadout: string): boolean {
  return peakB + fusions <= slotCap(loadout, "ball") && peakP <= slotCap(loadout, "passive");
}

export function analyze(catalog: Catalog, targetId: string, held: readonly string[], fusions: readonly Fusion[], loadout: string): Plan {
  const fusionCount = fusions.length;
  function craft(id: string, bag: string[], visiting: Set<string>): Plan {
    const item = itemById(catalog, id);
    const fail = { ok: false, picks: 99, depth: 9, peakB: 9, peakP: 9 };
    if (!item || visiting.has(id)) return fail;
    if (bag.includes(id)) {
      return { ok: true, picks: 0, depth: 0, peakB: kindCount(catalog, bag, "ball", []), peakP: kindCount(catalog, bag, "passive", []) };
    }
    if (item.tier === "base") {
      const next = [...bag, id];
      const peakB = kindCount(catalog, next, "ball", []);
      const peakP = kindCount(catalog, next, "passive", []);
      return { ok: roomOk(peakB, peakP, fusionCount, loadout), picks: 1, depth: 0, peakB, peakP };
    }
    let best: Plan | null = null;
    for (const recipe of recipesOf(catalog, id)) {
      const snapshot = [...bag];
      let picks = 0;
      let depth = 1;
      let peakB = kindCount(catalog, snapshot, "ball", []);
      let peakP = kindCount(catalog, snapshot, "passive", []);
      let ok = true;
      const seen = new Set(visiting);
      seen.add(id);
      for (const token of recipe.ingredients) {
        const ing = resolveToken(catalog, token, snapshot);
        if (!ing || snapshot.includes(ing)) continue;
        const sub = craft(ing, snapshot, seen);
        if (!sub.ok) {
          ok = false;
          break;
        }
        picks += sub.picks;
        depth = Math.max(depth, sub.depth + 1);
        peakB = Math.max(peakB, sub.peakB, kindCount(catalog, snapshot, "ball", []));
        peakP = Math.max(peakP, sub.peakP, kindCount(catalog, snapshot, "passive", []));
        snapshot.push(ing);
        peakB = Math.max(peakB, kindCount(catalog, snapshot, "ball", []));
        peakP = Math.max(peakP, kindCount(catalog, snapshot, "passive", []));
      }
      if (!ok || !roomOk(peakB, peakP, fusionCount, loadout)) continue;
      const plan = { ok: true, picks, depth, peakB, peakP };
      if (!best || plan.picks < best.picks || (plan.picks === best.picks && plan.depth < best.depth)) best = plan;
    }
    return best ?? fail;
  }
  return craft(targetId, [...held], new Set());
}

export function reachPercent(plan: Plan): number {
  if (!plan.ok) return 0;
  if (plan.picks === 0) return 100;
  const score = 100 * Math.pow(0.78, plan.picks) * Math.pow(0.62, Math.max(0, plan.depth - 1));
  return Math.max(1, Math.min(99, Math.round(score)));
}

export function reachLine(ready: boolean, plan: Plan): string {
  if (!plan.ok) return "No Room";
  const pct = reachPercent(plan);
  return ready ? `Ready ${pct}%` : `Reach ${pct}%`;
}

export function furtherTargets(
  catalog: Catalog,
  held: readonly string[],
  fusions: readonly Fusion[],
  loadout: string,
): { item: CatalogItem; plan: Plan }[] {
  const ready = readyRecipes(catalog, held).map((recipe) => recipe.result);
  const away = oneAway(catalog, held).flatMap((group) => group.recipes.map((recipe) => recipe.result));
  const shown = new Set([...ready, ...away]);
  const out: { item: CatalogItem; plan: Plan }[] = [];
  for (const item of catalog.items) {
    if (depthOf(catalog, item.id) < 2 || held.includes(item.id) || shown.has(item.id)) continue;
    if (!chainTouches(catalog, item.id, held)) continue;
    out.push({ item, plan: analyze(catalog, item.id, held, fusions, loadout) });
  }
  out.sort((a, b) => a.plan.picks - b.plan.picks || a.item.name.localeCompare(b.item.name));
  return out;
}

export function canFreeFuse(catalog: Catalog, a: string, b: string): boolean {
  const left = itemById(catalog, a);
  const right = itemById(catalog, b);
  if (!left || !right || left.kind !== "ball" || right.kind !== "ball" || a === b) return false;
  return !mustEvolve(catalog.recipes, a, b);
}

export function ballByName(catalog: Catalog, name: string): CatalogItem | undefined {
  const want = name.toLowerCase();
  return catalog.items.find((item) => item.name.toLowerCase() === want);
}

export function stepPieces(catalog: Catalog, id: string, seen = new Set<string>()): { id: string; name: string }[] {
  if (seen.has(id)) return [];
  const recipe = catalog.recipes.find((entry) => entry.result === id);
  if (!recipe) return [];
  seen.add(id);
  const pieces: { id: string; name: string }[] = [];
  for (const token of recipe.ingredients) {
    if (typeof token === "string") {
      const child = stepPieces(catalog, token, seen);
      pieces.push(...child);
      if (child.length === 0) pieces.push({ id: token, name: tokenLabel(catalog, token) });
    } else {
      const anyId = token.any[0] ?? "";
      if (anyId) pieces.push({ id: anyId, name: tokenLabel(catalog, token) });
    }
  }
  pieces.push({ id, name: displayName(catalog, id) });
  return pieces;
}

// --- Pure Run State Transitions ---

function slotFullMessage(cap: number, kind: "ball" | "passive"): string {
  if (cap === 0) {
    return kind === "ball" ? "This character has no ball slots." : "This character has no passive slots.";
  }
  return kind === "ball" ? "Ball slots are full." : "Passive slots are full.";
}

export function toggleHeld(catalog: Catalog, state: RunState, id: string): TransitionResult {
  const item = itemById(catalog, id);
  if (!item) return { state, slotNote: null };
  if (state.held.includes(id)) {
    return {
      state: { ...state, held: state.held.filter((entry) => entry !== id) },
      slotNote: "",
    };
  }
  const count = kindCount(catalog, state.held, item.kind, state.fusions);
  const cap = slotCap(state.loadout, item.kind);
  if (count >= cap) {
    return { state, slotNote: slotFullMessage(cap, item.kind) };
  }
  return {
    state: { ...state, held: [...state.held, id] },
    slotNote: "",
  };
}

export function clearRun(state: RunState): TransitionResult {
  return {
    state: {
      ...state,
      held: [],
      fusions: [],
      fusedIds: [],
      parked: [],
      runFocus: null,
    },
    slotNote: "",
  };
}

export function swapPair(state: RunState, first: string, second: string): TransitionResult {
  const i = state.held.indexOf(first);
  const j = state.held.indexOf(second);
  if (i < 0 || j < 0) return { state, slotNote: null };
  const next = [...state.held];
  next[i] = second;
  next[j] = first;
  return { state: { ...state, held: next }, slotNote: null };
}

export function fuseOrEvolve(catalog: Catalog, state: RunState, first: string, second: string): TransitionResult {
  const ballRecipes = catalog.recipes.filter((recipe) => recipe.kind === "ball");
  const match = ballRecipes.find((recipe) => {
    if (recipe.ingredients.length !== 2) return false;
    const left = recipe.ingredients[0];
    const right = recipe.ingredients[1];
    if (typeof left !== "string" || typeof right !== "string") return false;
    return (left === first && right === second) || (left === second && right === first);
  });
  if (!match || !mustEvolve(ballRecipes, first, second)) {
    if (canFreeFuse(catalog, first, second) && state.held.includes(first) && state.held.includes(second)) {
      const id = `fuse:${first}+${second}`;
      const nextFusions = state.fusions.some((fuse) => fuse.id === id)
        ? state.fusions
        : [...state.fusions, { id, a: first, b: second }];
      return {
        state: {
          ...state,
          fusions: nextFusions,
          held: state.held.filter((item) => item !== first && item !== second),
        },
        slotNote: "Fused. One ball slot opened.",
      };
    }
    if (mustEvolve(ballRecipes, first, second)) {
      return { state, slotNote: "Those two have an evolution. Take that, not a fusion." };
    }
    return { state, slotNote: null };
  }
  const nextHeld = state.held.filter((id) => id !== first && id !== second);
  if (!nextHeld.includes(match.result)) nextHeld.push(match.result);
  const nextFusedIds = state.fusedIds.includes(match.result) ? state.fusedIds : [...state.fusedIds, match.result];
  return {
    state: { ...state, held: nextHeld, fusedIds: nextFusedIds },
    slotNote: null,
  };
}

export function splitFusion(catalog: Catalog, state: RunState, id: string): TransitionResult {
  const fuse = state.fusions.find((entry) => entry.id === id);
  if (!fuse) return { state, slotNote: null };
  const rest = state.fusions.filter((entry) => entry.id !== id);
  const nextHeld = [...state.held];
  const nextParked = [...state.parked];
  for (const part of [fuse.a, fuse.b]) {
    if (kindCount(catalog, nextHeld, "ball", rest) < slotCap(state.loadout, "ball")) nextHeld.push(part);
    else if (!nextParked.includes(part)) nextParked.push(part);
  }
  return {
    state: {
      ...state,
      fusions: rest,
      held: nextHeld,
      parked: nextParked,
      runFocus: state.runFocus === id ? fuse.a : state.runFocus,
    },
    slotNote: "Split. Both balls are back, if a slot was open.",
  };
}

export function restoreParked(catalog: Catalog, state: RunState, id: string): TransitionResult {
  const item = itemById(catalog, id);
  if (!item || !state.parked.includes(id)) return { state, slotNote: null };
  if (kindCount(catalog, state.held, item.kind, state.fusions) >= slotCap(state.loadout, item.kind)) {
    return {
      state: { ...state, runFocus: id },
      slotNote: "No room for that on this character.",
    };
  }
  return {
    state: {
      ...state,
      parked: state.parked.filter((entry) => entry !== id),
      held: [...state.held, id],
    },
    slotNote: "",
  };
}

export function noteDrop(catalog: Catalog, dragId: string, targetKind: "ball" | "passive", targetId: string): string | null {
  if (dragId.startsWith("fuse:") && targetKind !== "ball") return "Fusions go in a ball slot.";
  if (dragId.startsWith("fuse:") && targetId && targetId !== dragId) return "A fused ball cannot fuse again.";
  if (targetId.startsWith("fuse:")) return "That slot is a fusion. Double-click it to split it.";
  const item = itemById(catalog, dragId);
  if (item && item.kind !== targetKind) return "Balls go in the ball row. Passives go in the passive row.";
  return null;
}

export function placeHeld(
  catalog: Catalog,
  state: RunState,
  dragId: string,
  targetKind: "ball" | "passive",
  targetId: string,
): TransitionResult {
  if (dragId.startsWith("fuse:") || targetId.startsWith("fuse:")) {
    return { state, slotNote: noteDrop(catalog, dragId, targetKind, targetId) };
  }
  const item = itemById(catalog, dragId);
  if (!item) return { state, slotNote: null };
  if (item.kind !== targetKind) {
    return { state, slotNote: "Balls go in the ball row. Passives go in the passive row." };
  }
  const order = [...state.held];
  const from = order.indexOf(dragId);
  const to = targetId ? order.indexOf(targetId) : -1;
  if (from >= 0 && to >= 0) {
    const left = order[from];
    const right = order[to];
    if (left === undefined || right === undefined) return { state, slotNote: null };
    order[from] = right;
    order[to] = left;
  } else if (to >= 0) {
    order[to] = dragId;
  } else if (from < 0) {
    const cap = slotCap(state.loadout, item.kind);
    if (kindCount(catalog, state.held, item.kind, state.fusions) >= cap) {
      return { state, slotNote: slotFullMessage(cap, item.kind) };
    }
    order.push(dragId);
  } else {
    return { state, slotNote: null };
  }
  return {
    state: { ...state, held: order, runFocus: dragId },
    slotNote: "",
  };
}

export function takeReady(catalog: Catalog, state: RunState, resultId: string, anchorId: string): TransitionResult {
  const recipe = catalog.recipes.find((entry) => entry.result === resultId && missingTokens(entry, state.held).length === 0);
  if (!recipe) return { state, slotNote: null, applied: false };
  const eat: string[] = [];
  for (const token of recipe.ingredients) {
    const choices = tokenIds(token);
    const have = choices.find((id) => state.held.includes(id));
    if (have && !eat.includes(have)) eat.push(have);
  }
  if (eat.length < 2 && recipe.ingredients.length > 1) return { state, slotNote: null, applied: false };
  if (eat.length === 0) return { state, slotNote: null, applied: false };
  const anchor = eat.includes(anchorId) ? anchorId : eat[0] ?? "";
  const anchorAt = state.held.indexOf(anchor);
  const kept = state.held.filter((id) => !eat.includes(id) && id !== resultId);
  const place = anchorAt < 0 ? kept.length : state.held.filter((id, index) => index < anchorAt && !eat.includes(id)).length;
  kept.splice(place, 0, resultId);
  const nextFusedIds = state.fusedIds.includes(resultId) ? state.fusedIds : [...state.fusedIds, resultId];
  return {
    state: { ...state, held: kept, fusedIds: nextFusedIds },
    slotNote: "",
    applied: true,
  };
}

export function chooseLoadout(catalog: Catalog, state: RunState, nextLoadout: Loadout): TransitionResult {
  const nextHeld = [...state.held];
  const nextFusions = [...state.fusions];
  const back: string[] = [];
  for (const id of state.parked) {
    const item = itemById(catalog, id);
    if (!item) continue;
    if (kindCount(catalog, nextHeld, item.kind, nextFusions) < slotCap(nextLoadout, item.kind)) nextHeld.push(id);
    else back.push(id);
  }
  const ballRoom = Math.max(0, slotCap(nextLoadout, "ball") - nextFusions.length);
  const balls = nextHeld.filter((id) => itemById(catalog, id)?.kind === "ball");
  if (balls.length > ballRoom) {
    for (const id of balls.slice(ballRoom)) {
      const at = nextHeld.indexOf(id);
      if (at >= 0) nextHeld.splice(at, 1);
      back.push(id);
    }
  }
  while (kindCount(catalog, nextHeld, "ball", nextFusions) > slotCap(nextLoadout, "ball") && nextFusions.length) {
    const fuse = nextFusions.pop();
    if (!fuse) break;
    back.push(fuse.a, fuse.b);
  }
  const passiveCap = slotCap(nextLoadout, "passive");
  const passives = nextHeld.filter((id) => itemById(catalog, id)?.kind === "passive");
  if (passives.length > passiveCap) {
    for (const id of passives.slice(passiveCap)) {
      const at = nextHeld.indexOf(id);
      if (at >= 0) nextHeld.splice(at, 1);
      back.push(id);
    }
  }
  const parkedNext = [...new Set(back.filter((id) => Boolean(itemById(catalog, id)) && !nextHeld.includes(id)))];
  return {
    state: { ...state, loadout: nextLoadout, held: nextHeld, parked: parkedNext, fusions: nextFusions },
    slotNote: "",
  };
}

export type DropHit = {
  dragId: string;
  slotId: string;
  slotKind: "ball" | "passive";
};

export type DropResolution =
  | { kind: "ignore" }
  | { kind: "apply"; result: TransitionResult; clearAsk: boolean }
  | { kind: "confirm"; first: string; second: string };

export function resolveDrop(catalog: Catalog, state: RunState, hit: DropHit): DropResolution {
  const { dragId, slotId, slotKind } = hit;
  if (slotId === dragId) return { kind: "ignore" };
  const dragItem = itemById(catalog, dragId);
  if (dragItem && dragItem.kind === slotKind) {
    const taken = takeReady(catalog, state, dragId, slotId);
    if (taken.applied === true) return { kind: "apply", result: taken, clearAsk: true };
  }
  if (
    slotId !== "" &&
    dragItem !== undefined &&
    dragItem.kind === "ball" &&
    slotKind === "ball" &&
    state.held.includes(dragId) &&
    state.held.includes(slotId) &&
    !slotId.startsWith("fuse:")
  ) {
    const ballRecipes = catalog.recipes.filter((recipe) => recipe.kind === "ball");
    if (mustEvolve(ballRecipes, dragId, slotId)) {
      return { kind: "apply", result: swapPair(state, dragId, slotId), clearAsk: true };
    }
    return { kind: "confirm", first: dragId, second: slotId };
  }
  return {
    kind: "apply",
    result: placeHeld(catalog, state, dragId, slotKind, slotId),
    clearAsk: false,
  };
}

export function shelfReach(catalog: Catalog, held: readonly string[]): Set<string> | null {
  if (held.length === 0) return null;
  const reach = new Set(held);
  for (const recipe of catalog.recipes) {
    const missing = recipe.ingredients.filter((token) => !satisfied(token, held));
    if (missing.length === 0) reach.add(recipe.result);
    const token = missing[0];
    if (missing.length === 1 && token) {
      reach.add(recipe.result);
      for (const id of tokenIds(token)) reach.add(id);
    }
  }
  return reach;
}

export function benchSteps(catalog: Catalog, id: string): string[] {
  const out: string[] = [];
  walkBench(catalog, id, new Set<string>(), out);
  return out;
}

function walkBench(catalog: Catalog, id: string, seen: Set<string>, out: string[]): void {
  if (seen.has(id)) return;
  const item = itemById(catalog, id);
  const recipes = catalog.recipes.filter((recipe) => recipe.result === id);
  if (!item || item.tier === "base" || recipes.length === 0) return;
  seen.add(id);
  for (const recipe of recipes) {
    for (const token of recipe.ingredients) {
      for (const piece of tokenIds(token)) walkBench(catalog, piece, seen, out);
    }
  }
  out.push(id);
}

export function slotSummary(
  catalog: Catalog,
  held: readonly string[],
  fusions: readonly Fusion[],
  loadout: Loadout,
): { ballCount: number; ballCap: number; passiveCount: number; passiveCap: number } {
  return {
    ballCount: kindCount(catalog, held, "ball", fusions),
    ballCap: slotCap(loadout, "ball"),
    passiveCount: kindCount(catalog, held, "passive", fusions),
    passiveCap: slotCap(loadout, "passive"),
  };
}

export function freeFusePairs(catalog: Catalog, held: readonly string[]): { a: string; b: string }[] {
  const balls = held.map((id) => itemById(catalog, id)).filter((item) => item !== undefined && item.kind === "ball");
  const pairs: { a: string; b: string }[] = [];
  for (let i = 0; i < balls.length; i += 1) {
    for (let j = i + 1; j < balls.length; j += 1) {
      const left = balls[i];
      const right = balls[j];
      if (!left || !right || !canFreeFuse(catalog, left.id, right.id)) continue;
      pairs.push({ a: left.id, b: right.id });
    }
  }
  return pairs;
}

// --- Updater Error Redaction ---

export function redactUpdateError(error: unknown): string {
  const raw = typeof error === "string" ? error : error instanceof Error ? error.message : "";
  const trimmed = raw.trim();
  if (!trimmed) return "Could not check for updates right now.";
  const lower = trimmed.toLowerCase();
  if (lower.includes("network") || lower.includes("dns") || lower.includes("timed out") || lower.includes("timeout") || lower.includes("fetch") || lower.includes("connection")) {
    return "Could not reach the update server. Check your internet connection and try again.";
  }
  if (lower.includes("signature") || lower.includes("minisign") || lower.includes("verify") || lower.includes("pubkey")) {
    return "The update signature could not be verified.";
  }
  if (lower.includes("permission") || lower.includes("not allowed") || lower.includes("acl")) {
    return "The app does not have permission to complete this update action.";
  }
  return "The update check failed. Try again in a moment.";
}
