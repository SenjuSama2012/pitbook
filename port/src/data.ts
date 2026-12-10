import catalogSource from "../../catalog.js?raw";
import charactersSource from "../../characters.js?raw";

export type CatalogItem = {
  id: string;
  name: string;
  kind: "ball" | "passive";
  tier: "base" | "evolved";
  dlc: boolean;
  description: string;
  image: string;
};

export type Ingredient = string | { any: string[] };

export type Recipe = {
  id: string;
  result: string;
  kind: string;
  ingredients: Ingredient[];
};

export type Catalog = {
  items: CatalogItem[];
  recipes: Recipe[];
  dropped?: string[];
};

export type Character = {
  id: string;
  name: string;
  flavor: string;
  ability: string;
  ball: string;
  set: string;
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

function assigned(source: string, prefix: string): unknown {
  if (!source.startsWith(prefix)) throw new Error("bad book data");
  const body = source.slice(prefix.length).replace(/;\s*$/, "");
  return JSON.parse(body);
}

function isCatalog(value: unknown): value is Catalog {
  return typeof value === "object" && value !== null && "items" in value && "recipes" in value;
}

function isCharacterBook(value: unknown): value is CharacterBook {
  return typeof value === "object" && value !== null && "characters" in value && "guides" in value;
}

const catalogValue = assigned(catalogSource, "window.CATALOG = ");
const characterValue = assigned(charactersSource, "window.CHARACTERS = ");

if (!isCatalog(catalogValue) || !isCharacterBook(characterValue)) {
  throw new Error("bad book data");
}

export const catalog = catalogValue;
export const characters = characterValue.characters;
export const guides = characterValue.guides;
