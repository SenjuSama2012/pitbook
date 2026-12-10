import { spawnSync } from "node:child_process";
import { isReady, mustEvolve, pairStatus, satisfied, slotCap } from "./binding.ts";

const built = spawnSync(
  "cargo",
  ["build", "--manifest-path", "port/book-logic/Cargo.toml", "--message-format=json"],
  { encoding: "utf8" },
);
if (built.status !== 0) {
  throw new Error("book logic sidecar did not build");
}

let bin = "";
for (const line of built.stdout.split("\n")) {
  if (!line.startsWith("{")) continue;
  const parsed: unknown = JSON.parse(line);
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) continue;
  if (!("reason" in parsed) || parsed.reason !== "compiler-artifact") continue;
  if (!("executable" in parsed) || typeof parsed.executable !== "string") continue;
  if (!("target" in parsed) || typeof parsed.target !== "object" || parsed.target === null) continue;
  if (!("name" in parsed.target) || parsed.target.name !== "pitbook-book-logic") continue;
  bin = parsed.executable;
}
if (!bin) throw new Error("book logic sidecar binary was not produced");
process.env.PITBOOK_BOOK_LOGIC_BIN = bin;

function assert(cond: boolean, message: string) {
  if (!cond) throw new Error(message);
}

const held = ["bleed", "vampire"];
assert(satisfied("bleed", held), "string held");
assert(!satisfied("iron", held), "string missing");
assert(satisfied({ any: ["laser-horizontal", "vampire"] }, held), "any hit");
assert(!satisfied({ any: ["laser-horizontal", "laser-vertical"] }, held), "any miss");
assert(isReady(["bleed", "vampire"], held), "ready pair");
assert(!isReady(["bleed", "iron"], held), "not ready");

assert(slotCap("standard", "ball") === 5, "standard balls");
assert(slotCap("ballbearer", "passive") === 0, "ballbearer passives");
assert(slotCap("hoary", "passive") === 8, "hoary passives");
assert(slotCap("other", "ball") === 5, "unknown loadout");

const lead = { id: "false-messiah", partnerOnlyByVote: true, bans: ["tactician"] };
const banned = { id: "tactician", bans: [] };
const never = { id: "tactician", neverPartner: true };
const open = { id: "shade" };
assert(pairStatus(lead, undefined) === "", "missing partner");
assert(pairStatus(lead, lead) === "", "same id");
assert(pairStatus(lead, never) === "refused", "never partner");
assert(pairStatus(lead, banned) === "vote", "vote before ban");
assert(pairStatus({ id: "warrior", allowsAllExcept: ["tactician"] }, open) === "works", "allows");
assert(pairStatus({ id: "warrior" }, open) === "unknown", "unknown pair");

const recipes = [{ kind: "ball", ingredients: ["bleed", "vampire"] }];
assert(mustEvolve(recipes, "", "vampire") === true, "empty evolves");
assert(mustEvolve(recipes, "bleed", "bleed") === true, "same id evolves");
assert(mustEvolve(recipes, "bleed", "vampire") === true, "recipe match");
assert(mustEvolve(recipes, "bleed", "iron") === false, "no recipe");

console.log("book logic binding ok");
