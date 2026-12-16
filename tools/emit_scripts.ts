const root = `${import.meta.dir}/..`;
const emitDir = `${root}/build/emit`;
const needed = ["text.js", "store.js", "update.js", "book_logic.js", "app.js"];
const missing: string[] = [];

for (const name of needed) {
  const file = Bun.file(`${emitDir}/${name}`);
  if (!(await file.exists())) missing.push(name);
}

if (missing.length > 0) {
  console.error("missing emit files: " + missing.join(", "));
  process.exit(1);
}

for (const name of ["text.js", "store.js", "update.js"]) {
  await Bun.write(`${root}/${name}`, Bun.file(`${emitDir}/${name}`));
}

const book = await Bun.file(`${emitDir}/book_logic.js`).text();
const app = await Bun.file(`${emitDir}/app.js`).text();
await Bun.write(`${root}/app.js`, `${book}\n${app}`);
