import "../../src/book_logic.ts";

type Ingredient = string | { any: string[] };
type Recipe = { id: string; result: string; kind: string; ingredients: Ingredient[] };
type Character = {
  id: string;
  neverPartner?: boolean;
  partnerOnlyByVote?: boolean;
  bans?: string[];
  allowsAllExcept?: string[];
};

type Book = {
  satisfied: (token: Ingredient, held: Set<string>) => boolean;
  slotCap: (loadout: string, kind: "ball" | "passive") => number;
  isReady: (ingredients: Ingredient[], held: Set<string>) => boolean;
  mustEvolve: (recipes: Recipe[], a: string, b: string) => boolean;
  pairStatus: (primary: Character | undefined, second: Character | undefined) => string;
};

declare global {
  var PitBook: Book;
}

function book(): Book {
  const value = globalThis.PitBook;
  if (!value) throw new Error("missing PitBook");
  return value;
}

export function slotCap(loadout: string, kind: "ball" | "passive"): number {
  return book().slotCap(loadout, kind);
}

export function isReady(ingredients: Ingredient[], held: string[]): boolean {
  return book().isReady(ingredients, new Set(held));
}

export function satisfied(token: Ingredient, held: string[]): boolean {
  return book().satisfied(token, new Set(held));
}

export function mustEvolve(recipes: Recipe[], a: string, b: string): boolean {
  return book().mustEvolve(recipes, a, b);
}

export function pairStatus(primary: Character | undefined, second: Character | undefined): string {
  return book().pairStatus(primary, second);
}
