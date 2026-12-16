import { catalog } from "./data";
import type { CatalogItem, Ingredient, Recipe } from "./data";
import { depthOf } from "./depth";
import { mustEvolve, satisfied, slotCap } from "./core";

export type Fusion = { id: string; a: string; b: string };

export type Plan = { ok: boolean; picks: number; depth: number; peakB: number; peakP: number };

const NAMES: Record<string, string> = { "tormenters-mask": "Tormentor's Mask" };

export function itemById(id: string): CatalogItem | undefined {
  return catalog.items.find((item) => item.id === id);
}

export function displayName(id: string): string {
  const item = itemById(id);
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

export function searchRank(item: CatalogItem, query: string): number {
  const name = norm(item.name);
  if (name.startsWith(query)) return 0;
  if (name.includes(query)) return 1;
  if (norm(item.description).includes(query)) return 2;
  return 3;
}

export function visibleShelf(query: string, filter: string, rank: string, hideRisen: boolean, sort: string): CatalogItem[] {
  const needle = norm(query.trim());
  const filtered = catalog.items.filter((item) => {
    if (filter === "balls" && item.kind !== "ball") return false;
    if (filter === "passives" && item.kind !== "passive") return false;
    if (hideRisen && item.dlc) return false;
    const depth = depthOf(item.id);
    if (rank === "base" && depth !== 0) return false;
    if (rank === "evolved" && depth !== 1) return false;
    if (rank === "deep" && depth < 2) return false;
    if (!needle) return true;
    if (norm(item.name).includes(needle) || norm(item.description).includes(needle)) return true;
    return catalog.recipes.some((recipe) => recipe.result === item.id && recipe.ingredients.some((token) => norm(tokenLabel(token)).includes(needle)));
  });
  if (needle) return [...filtered].sort((a, b) => searchRank(a, needle) - searchRank(b, needle) || a.name.localeCompare(b.name));
  if (sort === "az") return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  return filtered;
}

export function visiblePit(query: string, filter: string, rank: string, hideRisen: boolean, sort: string): CatalogItem[] {
  const needle = norm(query.trim());
  const filtered = catalog.items.filter((item) => {
    if (filter === "balls" && item.kind !== "ball") return false;
    if (filter === "passives" && item.kind !== "passive") return false;
    if (hideRisen && item.dlc) return false;
    const depth = depthOf(item.id);
    if (rank === "base" && depth !== 0) return false;
    if (rank === "evolved" && depth !== 1) return false;
    if (rank === "deep" && depth < 2) return false;
    if (!needle) return true;
    if (norm(item.name).includes(needle) || norm(item.description).includes(needle)) return true;
    return catalog.recipes.some((recipe) => recipe.result === item.id && recipe.ingredients.some((token) => norm(tokenLabel(token)).includes(needle)));
  });
  if (sort === "az") return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  return filtered;
}

export function pairedHeld(held: string[]): string[] {
  const ids: string[] = [];
  for (const recipe of catalog.recipes) {
    if (missingTokens(recipe, held).length !== 0) continue;
    for (const token of recipe.ingredients) {
      const choices = typeof token === "string" ? [token] : token.any;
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

export function kindCount(held: string[], kind: "ball" | "passive", fusions: Fusion[]): number {
  const mine = held.filter((id) => itemById(id)?.kind === kind).length;
  return kind === "ball" ? mine + fusions.length : mine;
}

export function fusionFrom(row: unknown): Fusion | null {
  if (!row || typeof row !== "object") return null;
  const aDesc = Object.getOwnPropertyDescriptor(row, "a");
  const bDesc = Object.getOwnPropertyDescriptor(row, "b");
  const a = aDesc && "value" in aDesc ? aDesc.value : undefined;
  const b = bDesc && "value" in bDesc ? bDesc.value : undefined;
  if (typeof a !== "string" || typeof b !== "string" || a === b) return null;
  const left = itemById(a);
  const right = itemById(b);
  if (!left || !right || left.kind !== "ball" || right.kind !== "ball") return null;
  return { id: `fuse:${a}+${b}`, a, b };
}

export function droppedIds(): string[] {
  if (!("dropped" in catalog) || !Array.isArray(catalog.dropped)) return [];
  return catalog.dropped.filter((id) => typeof id === "string");
}

function recipesOf(id: string): Recipe[] {
  return catalog.recipes.filter((recipe) => recipe.result === id);
}

function tokenIds(token: Ingredient): string[] {
  return typeof token === "string" ? [token] : token.any;
}

export function missingTokens(recipe: Recipe, held: string[]): Ingredient[] {
  return recipe.ingredients.filter((token) => !satisfied(token, held));
}

export function oneAway(held: string[]): { token: Ingredient; recipes: Recipe[] }[] {
  const groups = new Map<string, { token: Ingredient; recipes: Recipe[] }>();
  const seen = new Set<string>();
  for (const recipe of catalog.recipes) {
    const missing = missingTokens(recipe, held);
    const token = missing[0];
    if (missing.length !== 1 || !token) continue;
    const key = typeof token === "string" ? displayName(token) : "Laser";
    const stamp = `${recipe.result}:${key}`;
    if (seen.has(stamp)) continue;
    seen.add(stamp);
    const group = groups.get(key);
    if (!group) groups.set(key, { token, recipes: [recipe] });
    else group.recipes.push(recipe);
  }
  return [...groups.values()].sort((a, b) => b.recipes.length - a.recipes.length || label(a.token).localeCompare(label(b.token)));
}

export function twoAway(held: string[]): { recipe: Recipe; missing: Ingredient[] }[] {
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

function label(token: Ingredient): string {
  return typeof token === "string" ? displayName(token) : "Laser";
}

export function tokenLabel(token: Ingredient): string {
  return label(token);
}

function chainTouches(id: string, held: string[], seen = new Set<string>()): boolean {
  if (seen.has(id)) return false;
  seen.add(id);
  if (held.includes(id)) return true;
  const item = itemById(id);
  if (!item || item.tier === "base" || recipesOf(id).length === 0) return false;
  return recipesOf(id).some((recipe) =>
    recipe.ingredients.some((token) => tokenIds(token).some((piece) => chainTouches(piece, held, seen))),
  );
}

function resolveToken(token: Ingredient, held: string[]): string {
  const ids = tokenIds(token);
  const have = ids.find((id) => held.includes(id));
  if (have) return have;
  const ranked = [...ids].sort((a, b) => {
    const aBase = itemById(a)?.tier === "base" ? 0 : 1;
    const bBase = itemById(b)?.tier === "base" ? 0 : 1;
    return aBase - bBase;
  });
  return ranked[0] ?? "";
}

export function shortestMissing(id: string, held: string[], seen = new Set<string>()): string[] {
  if (held.includes(id) || seen.has(id)) return [];
  const item = itemById(id);
  if (!item) return [];
  if (item.tier === "base" || recipesOf(id).length === 0) return [id];
  seen.add(id);
  let best: string[] | null = null;
  for (const recipe of recipesOf(id)) {
    const bag: string[] = [];
    const branch = new Set(seen);
    for (const token of recipe.ingredients) {
      const piece = resolveToken(token, held);
      if (!piece || held.includes(piece)) continue;
      bag.push(...shortestMissing(piece, held, branch));
    }
    if (!best || bag.length < best.length) best = bag;
  }
  return best ?? [];
}

function roomOk(peakB: number, peakP: number, fusions: number, loadout: string): boolean {
  return peakB + fusions <= slotCap(loadout, "ball") && peakP <= slotCap(loadout, "passive");
}

export function analyze(targetId: string, held: string[], fusions: Fusion[], loadout: string): Plan {
  const fusionCount = fusions.length;
  function craft(id: string, bag: string[], visiting: Set<string>): Plan {
    const item = itemById(id);
    const fail = { ok: false, picks: 99, depth: 9, peakB: 9, peakP: 9 };
    if (!item || visiting.has(id)) return fail;
    if (bag.includes(id)) {
      return { ok: true, picks: 0, depth: 0, peakB: kindCount(bag, "ball", []), peakP: kindCount(bag, "passive", []) };
    }
    if (item.tier === "base") {
      const next = [...bag, id];
      const peakB = kindCount(next, "ball", []);
      const peakP = kindCount(next, "passive", []);
      return { ok: roomOk(peakB, peakP, fusionCount, loadout), picks: 1, depth: 0, peakB, peakP };
    }
    let best: Plan | null = null;
    for (const recipe of recipesOf(id)) {
      const snapshot = [...bag];
      let picks = 0;
      let depth = 1;
      let peakB = kindCount(snapshot, "ball", []);
      let peakP = kindCount(snapshot, "passive", []);
      let ok = true;
      const seen = new Set(visiting);
      seen.add(id);
      for (const token of recipe.ingredients) {
        const ing = resolveToken(token, snapshot);
        if (!ing || snapshot.includes(ing)) continue;
        const sub = craft(ing, snapshot, seen);
        if (!sub.ok) {
          ok = false;
          break;
        }
        picks += sub.picks;
        depth = Math.max(depth, sub.depth + 1);
        peakB = Math.max(peakB, sub.peakB, kindCount(snapshot, "ball", []));
        peakP = Math.max(peakP, sub.peakP, kindCount(snapshot, "passive", []));
        snapshot.push(ing);
        peakB = Math.max(peakB, kindCount(snapshot, "ball", []));
        peakP = Math.max(peakP, kindCount(snapshot, "passive", []));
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

function shownResults(held: string[]): Set<string> {
  const ready = catalog.recipes.filter((recipe) => missingTokens(recipe, held).length === 0).map((recipe) => recipe.result);
  const away = oneAway(held).flatMap((group) => group.recipes.map((recipe) => recipe.result));
  return new Set([...ready, ...away]);
}

export function furtherTargets(held: string[], fusions: Fusion[], loadout: string): { item: CatalogItem; plan: Plan }[] {
  const shown = shownResults(held);
  const out: { item: CatalogItem; plan: Plan }[] = [];
  for (const item of catalog.items) {
    if (depthOf(item.id) < 2 || held.includes(item.id) || shown.has(item.id)) continue;
    if (!chainTouches(item.id, held)) continue;
    out.push({ item, plan: analyze(item.id, held, fusions, loadout) });
  }
  out.sort((a, b) => a.plan.picks - b.plan.picks || a.item.name.localeCompare(b.item.name));
  return out;
}

export function refit(held: string[], parked: string[], fusions: Fusion[], loadout: string): { held: string[]; parked: string[]; fusions: Fusion[] } {
  const nextHeld = [...held];
  const nextFusions = [...fusions];
  const back: string[] = [];
  for (const id of parked) {
    const item = itemById(id);
    if (!item) continue;
    if (kindCount(nextHeld, item.kind, nextFusions) < slotCap(loadout, item.kind)) nextHeld.push(id);
    else back.push(id);
  }
  const ballRoom = Math.max(0, slotCap(loadout, "ball") - nextFusions.length);
  const balls = nextHeld.filter((id) => itemById(id)?.kind === "ball");
  if (balls.length > ballRoom) {
    for (const id of balls.slice(ballRoom)) {
      const at = nextHeld.indexOf(id);
      if (at >= 0) nextHeld.splice(at, 1);
      back.push(id);
    }
  }
  while (kindCount(nextHeld, "ball", nextFusions) > slotCap(loadout, "ball") && nextFusions.length) {
    const fuse = nextFusions.pop();
    if (!fuse) break;
    back.push(fuse.a, fuse.b);
  }
  const passiveCap = slotCap(loadout, "passive");
  const passives = nextHeld.filter((id) => itemById(id)?.kind === "passive");
  if (passives.length > passiveCap) {
    for (const id of passives.slice(passiveCap)) {
      const at = nextHeld.indexOf(id);
      if (at >= 0) nextHeld.splice(at, 1);
      back.push(id);
    }
  }
  const parkedNext = [...new Set(back.filter((id) => itemById(id) && !nextHeld.includes(id)))];
  return { held: nextHeld, parked: parkedNext, fusions: nextFusions };
}

export function eatReady(resultId: string, anchorId: string, held: string[]): string[] | null {
  const recipe = catalog.recipes.find((entry) => entry.result === resultId && missingTokens(entry, held).length === 0);
  if (!recipe) return null;
  const eat: string[] = [];
  for (const token of recipe.ingredients) {
    const choices = typeof token === "string" ? [token] : token.any;
    const have = choices.find((id) => held.includes(id));
    if (have && !eat.includes(have)) eat.push(have);
  }
  if (eat.length < 2 && recipe.ingredients.length > 1) return null;
  if (eat.length === 0) return null;
  const anchor = eat.includes(anchorId) ? anchorId : eat[0] ?? "";
  const anchorAt = held.indexOf(anchor);
  const kept = held.filter((id) => !eat.includes(id) && id !== resultId);
  const place = anchorAt < 0 ? kept.length : held.filter((id, index) => index < anchorAt && !eat.includes(id)).length;
  kept.splice(place, 0, resultId);
  return kept;
}

export function canFreeFuse(a: string, b: string): boolean {
  const left = itemById(a);
  const right = itemById(b);
  if (!left || !right || left.kind !== "ball" || right.kind !== "ball" || a === b) return false;
  return !mustEvolve(catalog.recipes, a, b);
}

export function ballByName(name: string): CatalogItem | undefined {
  const want = name.toLowerCase();
  return catalog.items.find((item) => item.name.toLowerCase() === want);
}

export function stepPieces(id: string, seen = new Set<string>()): { id: string; name: string }[] {
  if (seen.has(id)) return [];
  const recipe = catalog.recipes.find((entry) => entry.result === id);
  if (!recipe) return [];
  seen.add(id);
  const pieces: { id: string; name: string }[] = [];
  for (const token of recipe.ingredients) {
    if (typeof token === "string") {
      const child = stepPieces(token, seen);
      pieces.push(...child);
      if (child.length === 0) pieces.push({ id: token, name: tokenLabel(token) });
    } else {
      const anyId = token.any[0] ?? "";
      if (anyId) pieces.push({ id: anyId, name: tokenLabel(token) });
    }
  }
  pieces.push({ id, name: displayName(id) });
  return pieces;
}
