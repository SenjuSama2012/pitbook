import rawCatalog from "../../data/catalog.json";
import rawCharacters from "../../data/characters.json";

export type Ingredient = string | { any: string[] };

export type CatalogItem = {
  id: string;
  name: string;
  kind: "ball" | "passive";
  tier: "base" | "evolved";
  description: string;
  image: string;
  dlc?: boolean;
};

export type Recipe = {
  id: string;
  result: string;
  kind: "ball" | "passive";
  ingredients: Ingredient[];
  dlc?: boolean;
};

export type Catalog = {
  items: CatalogItem[];
  recipes: Recipe[];
  dropped?: string[];
};

export type Character = {
  id: string;
  name: string;
  ball: string;
  ability: string;
  flavor: string;
  unlock?: string;
  portrait?: string;
  neverPartner?: boolean;
  partnerOnlyByVote?: boolean;
  bans?: string[];
  allowsAllExcept?: string[];
};

export type CharacterBook = {
  characters: Character[];
  guides: string[][];
};

const SAFE_SRC_RE = /^(images|characters)\/[a-zA-Z0-9][a-zA-Z0-9._-]*\.(png|jpe?g|webp)$/;

export function safeSrc(src: unknown): string {
  if (typeof src !== "string") return "";
  const value = src.trim();
  if (!value || value.includes("..")) return "";
  return SAFE_SRC_RE.test(value) ? value : "";
}

export function picture(src: string): string {
  const safe = safeSrc(src);
  return safe ? `/${safe}` : "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function parseIngredient(value: unknown): Ingredient | null {
  if (typeof value === "string" && value.length > 0) return value;
  if (isRecord(value) && Array.isArray(value.any)) {
    const ids = value.any.filter((entry): entry is string => typeof entry === "string" && entry.length > 0);
    if (ids.length > 0) return { any: ids };
  }
  return null;
}

function parseCatalog(value: unknown): Catalog {
  if (!isRecord(value) || !Array.isArray(value.items) || !Array.isArray(value.recipes)) {
    throw new Error("Invalid catalog.json structure");
  }
  const items: CatalogItem[] = [];
  for (const row of value.items) {
    if (!isRecord(row)) continue;
    if (
      typeof row.id !== "string" ||
      typeof row.name !== "string" ||
      (row.kind !== "ball" && row.kind !== "passive") ||
      (row.tier !== "base" && row.tier !== "evolved") ||
      typeof row.description !== "string" ||
      typeof row.image !== "string"
    ) {
      throw new Error(`Invalid catalog item: ${String(row.id)}`);
    }
    const item: CatalogItem = {
      id: row.id,
      name: row.name,
      kind: row.kind,
      tier: row.tier,
      description: row.description,
      image: row.image,
      ...(typeof row.dlc === "boolean" ? { dlc: row.dlc } : {}),
    };
    items.push(item);
  }
  const recipes: Recipe[] = [];
  for (const row of value.recipes) {
    if (!isRecord(row)) continue;
    if (
      typeof row.id !== "string" ||
      typeof row.result !== "string" ||
      (row.kind !== "ball" && row.kind !== "passive") ||
      !Array.isArray(row.ingredients)
    ) {
      throw new Error(`Invalid catalog recipe: ${String(row.id)}`);
    }
    const ingredients: Ingredient[] = [];
    for (const token of row.ingredients) {
      const parsed = parseIngredient(token);
      if (!parsed) throw new Error(`Invalid recipe ingredient in ${row.id}`);
      ingredients.push(parsed);
    }
    recipes.push({
      id: row.id,
      result: row.result,
      kind: row.kind,
      ingredients,
      ...(typeof row.dlc === "boolean" ? { dlc: row.dlc } : {}),
    });
  }
  const dropped = Array.isArray(value.dropped)
    ? value.dropped.filter((entry): entry is string => typeof entry === "string")
    : [];
  return { items, recipes, dropped };
}

function stringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.filter((entry): entry is string => typeof entry === "string");
}

function parseCharacters(value: unknown): CharacterBook {
  if (!isRecord(value) || !Array.isArray(value.characters) || !Array.isArray(value.guides)) {
    throw new Error("Invalid characters.json structure");
  }
  const list: Character[] = [];
  for (const row of value.characters) {
    if (!isRecord(row)) continue;
    if (
      typeof row.id !== "string" ||
      typeof row.name !== "string" ||
      typeof row.ball !== "string" ||
      typeof row.ability !== "string" ||
      typeof row.flavor !== "string"
    ) {
      throw new Error(`Invalid character entry: ${String(row.id)}`);
    }
    list.push({
      id: row.id,
      name: row.name,
      ball: row.ball,
      ability: row.ability,
      flavor: row.flavor,
      ...(typeof row.unlock === "string" ? { unlock: row.unlock } : {}),
      ...(typeof row.portrait === "string" ? { portrait: row.portrait } : {}),
      ...(typeof row.neverPartner === "boolean" ? { neverPartner: row.neverPartner } : {}),
      ...(typeof row.partnerOnlyByVote === "boolean" ? { partnerOnlyByVote: row.partnerOnlyByVote } : {}),
      ...(stringArray(row.bans) ? { bans: stringArray(row.bans) } : {}),
      ...(stringArray(row.allowsAllExcept) ? { allowsAllExcept: stringArray(row.allowsAllExcept) } : {}),
    });
  }
  const guides: string[][] = [];
  for (const pair of value.guides) {
    if (Array.isArray(pair)) {
      const ids = pair.filter((entry): entry is string => typeof entry === "string");
      if (ids.length > 0) guides.push(ids);
    }
  }
  return { characters: list, guides };
}

export const catalog: Catalog = parseCatalog(rawCatalog);
const characterBook: CharacterBook = parseCharacters(rawCharacters);
export const characters: Character[] = characterBook.characters;
export const guides: string[][] = characterBook.guides;
export const byId: ReadonlyMap<string, CatalogItem> = new Map(catalog.items.map((item) => [item.id, item]));
