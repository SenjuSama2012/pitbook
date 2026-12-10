import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = fs.mkdtempSync(path.join(os.tmpdir(), "pitbook-logic-"));
execFileSync("bun", [
  "./node_modules/typescript/bin/tsc",
  "--pretty",
  "false",
  "--module",
  "ES2022",
  "--target",
  "ES2022",
  "--lib",
  "ES2022,DOM",
  "--outDir",
  out,
  "src/book_logic.ts",
], { cwd: root, stdio: "inherit" });

const context = {};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(out, "book_logic.js"), "utf8"), context);
const book = context.PitBook;

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

const held = new Set(["bleed", "vampire"]);
assert(book.satisfied("bleed", held), "string held");
assert(!book.satisfied("iron", held), "string missing");
assert(book.satisfied({ any: ["laser-horizontal", "vampire"] }, held), "any hit");
assert(!book.satisfied({ any: ["laser-horizontal", "laser-vertical"] }, held), "any miss");
assert(book.isReady(["bleed", "vampire"], held), "ready pair");
assert(!book.isReady(["bleed", "iron"], held), "not ready");

assert(book.slotCap("standard", "ball") === 5, "standard balls");
assert(book.slotCap("ballbearer", "passive") === 0, "ballbearer passives");
assert(book.slotCap("hoary", "passive") === 8, "hoary passives");
assert(book.slotCap("other", "ball") === 5, "unknown loadout");

const lead = { id: "false-messiah", partnerOnlyByVote: true, bans: ["tactician"] };
const banned = { id: "tactician", bans: [] };
const never = { id: "tactician", neverPartner: true };
const open = { id: "shade" };
assert(book.pairStatus(lead, undefined) === "", "missing partner");
assert(book.pairStatus(lead, lead) === "", "same id");
assert(book.pairStatus(lead, never) === "refused", "never partner");
assert(book.pairStatus(lead, banned) === "vote", "vote before ban");
assert(book.pairStatus({ id: "warrior", allowsAllExcept: ["tactician"] }, open) === "works", "allows");
assert(book.pairStatus({ id: "warrior" }, open) === "unknown", "unknown pair");

const recipes = [{ kind: "ball", ingredients: ["bleed", "vampire"] }];
assert(book.mustEvolve(recipes, "", "vampire") === true, "empty evolves");
assert(book.mustEvolve(recipes, "bleed", "bleed") === true, "same id evolves");
assert(book.mustEvolve(recipes, "bleed", "vampire") === true, "recipe match");
assert(book.mustEvolve(recipes, "bleed", "iron") === false, "no recipe");

console.log("book logic ok");
