import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { catalog, characters, guides, safeSrc } from "../src/assets";

const repoRoot = path.resolve(import.meta.dirname, "../..");

describe("catalog and asset integrity", () => {
  test("every catalog item has a valid safeSrc image that exists on disk", () => {
    expect(catalog.items.length).toBeGreaterThan(100);
    for (const item of catalog.items) {
      const safe = safeSrc(item.image);
      expect(safe, `safeSrc failed for ${item.id}: ${item.image}`).toBe(item.image);
      const full = path.join(repoRoot, safe);
      expect(fs.existsSync(full), `missing disk image for ${item.id}: ${safe}`).toBe(true);
    }
  });

  test("every recipe result and ingredient resolves to a real catalog item", () => {
    const ids = new Set(catalog.items.map((item) => item.id));
    expect(catalog.recipes.length).toBeGreaterThan(100);
    for (const recipe of catalog.recipes) {
      expect(ids.has(recipe.result), `missing recipe result ${recipe.result}`).toBe(true);
      for (const token of recipe.ingredients) {
        const choices = typeof token === "string" ? [token] : token.any;
        expect(choices.length).toBeGreaterThan(0);
        for (const id of choices) {
          expect(ids.has(id), `missing ingredient ${id} in recipe ${recipe.id}`).toBe(true);
        }
      }
    }
  });

  test("every character portrait passes safeSrc and exists on disk, and guides reference real characters", () => {
    const charIds = new Set(characters.map((c) => c.id));
    expect(characters.length).toBeGreaterThan(20);
    for (const character of characters) {
      if (!character.portrait) continue;
      const safe = safeSrc(character.portrait);
      expect(safe, `safeSrc failed for ${character.id}: ${character.portrait}`).toBe(character.portrait);
      const full = path.join(repoRoot, safe);
      expect(fs.existsSync(full), `missing portrait for ${character.id}: ${safe}`).toBe(true);
    }
    for (const pair of guides) {
      for (const id of pair) {
        expect(charIds.has(id), `unknown guide character ${id}`).toBe(true);
      }
    }
  });

  test("logo-pit.png exists on disk", () => {
    expect(fs.existsSync(path.join(repoRoot, "images/logo-pit.png"))).toBe(true);
  });

  test("Matchmaker ban matrix has 45 symmetric edges and zero banned guide pairs", () => {
    const byChar = new Map(characters.map((c) => [c.id, c]));
    const uniqueEdges = new Set<string>();
    for (const c of characters) {
      for (const bannedId of c.bans ?? []) {
        const other = byChar.get(bannedId);
        expect(other, `unknown banned character ${bannedId} on ${c.id}`).toBeDefined();
        expect(other?.bans ?? [], `asymmetric ban ${c.id} -> ${bannedId}`).toContain(c.id);
        const key = [c.id, bannedId].sort().join("+");
        uniqueEdges.add(key);
      }
    }
    expect(uniqueEdges.size).toBe(45);
    for (const pair of guides) {
      const a = byChar.get(pair[0] ?? "");
      const b = byChar.get(pair[1] ?? "");
      expect(a && b).toBeTruthy();
      expect((a?.bans ?? []).includes(b?.id ?? ""), `guide pair ${pair.join("+")} is banned`).toBe(false);
    }
  });
});
