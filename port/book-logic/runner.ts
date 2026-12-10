type Ingredient = string | { any: string[] };
type Character = {
  id: string;
  neverPartner?: boolean;
  partnerOnlyByVote?: boolean;
  bans?: string[];
  allowsAllExcept?: string[];
};
type Recipe = { kind: string; ingredients: Ingredient[] };
type Core = {
  satisfied: (token: Ingredient, held: Set<string>) => boolean;
  isReady: (ingredients: Ingredient[], held: Set<string>) => boolean;
  slotCap: (loadout: string, kind: "ball" | "passive") => number;
  pairStatus: (primary: Character | undefined, second: Character | undefined) => string;
  mustEvolve: (recipes: Recipe[], a: string, b: string) => boolean;
};

declare global {
  var PitBook: Core;
}

const requestLimit = 1_048_576;

function fail(message: string): never {
  process.stdout.write(`${JSON.stringify({ ok: false, error: message })}\n`);
  process.exit(1);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function ingredient(value: unknown): Ingredient | null {
  if (typeof value === "string") return value;
  if (!isRecord(value) || !isStringArray(value.any)) return null;
  return { any: value.any };
}

function stringList(value: unknown): string[] | undefined | null {
  if (value === undefined) return undefined;
  if (!isStringArray(value)) return null;
  return value;
}

function flag(value: unknown): boolean | undefined | null {
  if (value === undefined) return undefined;
  if (typeof value !== "boolean") return null;
  return value;
}

function character(value: unknown): Character | undefined | null {
  if (value === null || value === undefined) return undefined;
  if (!isRecord(value) || typeof value.id !== "string") return null;
  const bans = stringList(value.bans);
  const allows = stringList(value.allowsAllExcept);
  const neverPartner = flag(value.neverPartner);
  const partnerOnlyByVote = flag(value.partnerOnlyByVote);
  if (bans === null || allows === null || neverPartner === null || partnerOnlyByVote === null) return null;
  const parsed: Character = { id: value.id };
  if (bans !== undefined) parsed.bans = bans;
  if (allows !== undefined) parsed.allowsAllExcept = allows;
  if (neverPartner !== undefined) parsed.neverPartner = neverPartner;
  if (partnerOnlyByVote !== undefined) parsed.partnerOnlyByVote = partnerOnlyByVote;
  return parsed;
}

function heldSet(value: unknown): Set<string> | null {
  if (!isStringArray(value)) return null;
  return new Set(value);
}

const input = await new Response(process.stdin).text();
if (input.length > requestLimit) fail("request is too large");

let request: unknown;
try {
  request = JSON.parse(input);
} catch {
  fail("request is not json");
}
if (!isRecord(request) || typeof request.op !== "string") fail("request is missing op");

await import("../../src/book_logic.ts");
const core = globalThis.PitBook;

let value: boolean | number | string;
if (request.op === "satisfied") {
  const token = ingredient(request.token);
  const held = heldSet(request.held);
  if (token === null || held === null) fail("bad satisfied request");
  value = core.satisfied(token, held);
} else if (request.op === "isReady") {
  if (!Array.isArray(request.ingredients)) fail("bad isReady request");
  const ingredients: Ingredient[] = [];
  for (const item of request.ingredients) {
    const token = ingredient(item);
    if (token === null) fail("bad isReady request");
    ingredients.push(token);
  }
  const held = heldSet(request.held);
  if (held === null) fail("bad isReady request");
  value = core.isReady(ingredients, held);
} else if (request.op === "slotCap") {
  if (typeof request.loadout !== "string") fail("bad slotCap request");
  if (request.kind !== "ball" && request.kind !== "passive") fail("bad slotCap request");
  value = core.slotCap(request.loadout, request.kind);
} else if (request.op === "pairStatus") {
  const primary = character(request.primary);
  const second = character(request.second);
  if (primary === null || second === null) fail("bad pairStatus request");
  value = core.pairStatus(primary, second);
} else if (request.op === "mustEvolve") {
  if (!Array.isArray(request.recipes) || typeof request.a !== "string" || typeof request.b !== "string") {
    fail("bad mustEvolve request");
  }
  const recipes: Recipe[] = [];
  for (const item of request.recipes) {
    if (!isRecord(item) || typeof item.kind !== "string" || !Array.isArray(item.ingredients)) {
      fail("bad mustEvolve request");
    }
    const ingredients: Ingredient[] = [];
    for (const token of item.ingredients) {
      const parsed = ingredient(token);
      if (parsed === null) fail("bad mustEvolve request");
      ingredients.push(parsed);
    }
    recipes.push({ kind: item.kind, ingredients });
  }
  value = core.mustEvolve(recipes, request.a, request.b);
} else {
  fail("unknown book operation");
}

process.stdout.write(`${JSON.stringify({ ok: true, value })}\n`);
