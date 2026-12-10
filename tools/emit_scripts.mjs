import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const emit = path.join(root, "build", "emit");
const needed = ["text.js", "store.js", "update.js", "book_logic.js", "app.js"];
const missing = needed.filter((name) => !fs.existsSync(path.join(emit, name)));
if (missing.length) {
  console.error("missing emit files: " + missing.join(", "));
  process.exit(1);
}
for (const name of ["text.js", "store.js", "update.js"]) {
  fs.copyFileSync(path.join(emit, name), path.join(root, name));
}
const app = fs.readFileSync(path.join(emit, "book_logic.js"), "utf8")
  + "\n"
  + fs.readFileSync(path.join(emit, "app.js"), "utf8");
fs.writeFileSync(path.join(root, "app.js"), app);
