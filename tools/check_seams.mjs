import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const context = {};
vm.createContext(context);
for (const name of ["text.js", "store.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, name), "utf8"), context);
}

const { escapeHTML, safeSrc } = context.PitText;
const { idList, rows } = context.PitStore;

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

assert(escapeHTML(`"><img>`) === "&quot;&gt;&lt;img&gt;", "escape quotes and brackets");
assert(escapeHTML(null) === "", "escape null");
assert(safeSrc("images/voluptuous-egg-sac.png?v=2") === "images/voluptuous-egg-sac.png?v=2", "cache query");
assert(safeSrc("characters/warrior.jpg") === "characters/warrior.jpg", "portrait");
assert(safeSrc("javascript:alert(1)") === "", "javascript url");
assert(safeSrc("../secrets.png") === "", "parent path");
assert(safeSrc("https://example.invalid/a.png") === "", "absolute url");
assert(safeSrc("images/a.png\" onerror=\"alert(1)") === "", "attribute breakout");
assert(safeSrc("characters/%2e%2e/%2e%2e/etc/passwd") === "", "encoded dots");

function mem(entries) {
  const map = new Map(Object.entries(entries));
  return { getItem: (key) => (map.has(key) ? map.get(key) : null) };
}

assert(JSON.stringify(idList(mem({ held: "{not json" }), "held")) === "[]", "corrupt held");
assert(JSON.stringify(idList(mem({ held: '{"a":1}' }), "held")) === "[]", "object held");
assert(JSON.stringify(idList(mem({ held: '["bleed", 1, null]' }), "held")) === '["bleed"]', "mixed held");
assert(JSON.stringify(rows(mem({ fuse: "null" }), "fuse")) === "[]", "null fusions");
assert(rows(mem({ fuse: '[{"a":"bleed","b":"burn"}]' }), "fuse").length === 1, "fusion row");

console.log("seams ok");
