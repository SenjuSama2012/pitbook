import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, "catalog.js"), "utf8"), context);
vm.runInContext(fs.readFileSync(path.join(root, "characters.js"), "utf8"), context);

const catalog = context.window.CATALOG;
const book = context.window.CHARACTERS;
const kinds = new Set(["ball", "passive"]);
const tiers = new Set(["base", "evolved"]);
const sets = new Set(["base", "risen"]);

function fail(message) {
  throw new Error(message);
}

function strings(value) {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

if (!catalog || !Array.isArray(catalog.items) || !Array.isArray(catalog.recipes) || !strings(catalog.dropped)) {
  fail("catalog shape");
}

for (const item of catalog.items) {
  for (const key of ["id", "name", "description", "image"]) {
    if (typeof item[key] !== "string") fail("item " + key);
  }
  if (!kinds.has(item.kind) || !tiers.has(item.tier) || typeof item.dlc !== "boolean") {
    fail("item union " + item.id);
  }
}

for (const recipe of catalog.recipes) {
  if (typeof recipe.id !== "string" || typeof recipe.result !== "string") fail("recipe id");
  if (!kinds.has(recipe.kind) || typeof recipe.dlc !== "boolean" || !Array.isArray(recipe.ingredients)) {
    fail("recipe union " + recipe.id);
  }
  for (const token of recipe.ingredients) {
    if (typeof token === "string") continue;
    if (!token || !strings(token.any) || Object.keys(token).length !== 1) fail("ingredient " + recipe.id);
  }
}

if (!book || typeof book.note !== "string" || !Array.isArray(book.characters) || !Array.isArray(book.guides)) {
  fail("character book");
}
for (const pair of book.guides) {
  if (!strings(pair)) fail("guides");
}
for (const character of book.characters) {
  for (const key of ["id", "name", "flavor", "ability", "ball", "unlock", "portrait"]) {
    if (typeof character[key] !== "string") fail("character " + key);
  }
  if (!sets.has(character.set)) fail("character set " + character.id);
  if (character.allowsAllExcept != null && !strings(character.allowsAllExcept)) fail("allows " + character.id);
  if (character.bans != null && !strings(character.bans)) fail("bans " + character.id);
  if (character.neverPartner != null && typeof character.neverPartner !== "boolean") fail("neverPartner");
  if (character.partnerOnlyByVote != null && typeof character.partnerOnlyByVote !== "boolean") fail("partnerOnlyByVote");
}

console.log("data shape ok");
