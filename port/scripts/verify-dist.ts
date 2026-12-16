import fs from "node:fs";
import path from "node:path";
import { catalog, characters, safeSrc } from "../src/assets";

const distDir = path.resolve(import.meta.dirname, "../dist");

const required = new Set<string>(["index.html", "images/logo-pit.png"]);

for (const item of catalog.items) {
  const safe = safeSrc(item.image);
  if (!safe) {
    throw new Error(`Invalid catalog image path for ${item.id}: ${item.image}`);
  }
  required.add(safe);
}

for (const character of characters) {
  if (!character.portrait) continue;
  const safe = safeSrc(character.portrait);
  if (!safe) {
    throw new Error(`Invalid character portrait path for ${character.id}: ${character.portrait}`);
  }
  required.add(safe);
}

const missing: string[] = [];
for (const rel of required) {
  const full = path.join(distDir, rel);
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) {
    missing.push(rel);
  }
}

if (missing.length > 0) {
  console.error(`verify-dist failed: ${missing.length} missing files in ${distDir}:`);
  for (const rel of missing.slice(0, 20)) console.error(`  - ${rel}`);
  process.exit(1);
}

console.log(`verify-dist ok: ${required.size} required files present in ${distDir}`);
