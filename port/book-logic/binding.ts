import { spawnSync } from "node:child_process";

type Ingredient = string | { any: string[] };
type Character = {
  id: string;
  neverPartner?: boolean;
  partnerOnlyByVote?: boolean;
  bans?: string[];
  allowsAllExcept?: string[];
};
type Recipe = { kind: string; ingredients: Ingredient[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function call(body: Record<string, unknown>): unknown {
  const bin = process.env.PITBOOK_BOOK_LOGIC_BIN;
  if (!bin) throw new Error("PITBOOK_BOOK_LOGIC_BIN is not set");
  const proc = spawnSync(bin, [], {
    input: JSON.stringify(body),
    encoding: "utf8",
  });
  if (proc.status !== 0) throw new Error("book logic sidecar failed");
  const parsed: unknown = JSON.parse(proc.stdout);
  if (!isRecord(parsed) || parsed.ok !== true || !("value" in parsed)) {
    throw new Error("book logic sidecar failed");
  }
  return parsed.value;
}

function asBoolean(value: unknown): boolean {
  if (typeof value !== "boolean") throw new Error("book logic sidecar failed");
  return value;
}

function asNumber(value: unknown): number {
  if (typeof value !== "number") throw new Error("book logic sidecar failed");
  return value;
}

function asString(value: unknown): string {
  if (typeof value !== "string") throw new Error("book logic sidecar failed");
  return value;
}

export function satisfied(token: Ingredient, held: string[]): boolean {
  return asBoolean(call({ op: "satisfied", token, held }));
}

export function isReady(ingredients: Ingredient[], held: string[]): boolean {
  return asBoolean(call({ op: "isReady", ingredients, held }));
}

export function slotCap(loadout: string, kind: "ball" | "passive"): number {
  return asNumber(call({ op: "slotCap", loadout, kind }));
}

export function pairStatus(primary: Character | undefined, second: Character | undefined): string {
  return asString(call({ op: "pairStatus", primary: primary ?? null, second: second ?? null }));
}

export function mustEvolve(recipes: Recipe[], a: string, b: string): boolean {
  return asBoolean(call({ op: "mustEvolve", recipes, a, b }));
}
