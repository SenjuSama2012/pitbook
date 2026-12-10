import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const emit = path.join(root, "build", "emit");
for (const name of ["text.js", "store.js", "update.js", "app.js"]) {
  const from = path.join(emit, name);
  if (!fs.existsSync(from)) continue;
  fs.copyFileSync(from, path.join(root, name));
}
