import path from "node:path";
import fs from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

declare global {
  interface ImportMeta {
    readonly dirname: string;
  }
}

const portDir = import.meta.dirname;
const fontsDir = path.resolve(portDir, "../fonts");
const catalogFile = path.resolve(portDir, "../catalog.js");
const charactersFile = path.resolve(portDir, "../characters.js");
const bookFile = path.resolve(portDir, "../src/book_logic.ts");
const storeFile = path.resolve(portDir, "../src/store.ts");
const textFile = path.resolve(portDir, "../src/text.ts");
const imagesDir = path.resolve(portDir, "../images");
const charactersDir = path.resolve(portDir, "../characters");

function serveDir(urlPrefix: string, dir: string, reqUrl: string | undefined): string | null {
  const url = reqUrl?.split("?")[0] ?? "";
  if (!url.startsWith(urlPrefix)) return null;
  const name = decodeURIComponent(url.slice(urlPrefix.length));
  if (!name || name.includes("..") || name.includes("/") || name.includes("\\")) return null;
  const file = path.resolve(dir, name);
  if (!file.startsWith(`${dir}${path.sep}`)) return null;
  if (!fs.existsSync(file)) return null;
  return file;
}

function repoAssets(): Plugin {
  const roots = [
    { prefix: "/images/", dir: imagesDir },
    { prefix: "/characters/", dir: charactersDir },
  ];
  function attach(middlewares: { use: (fn: (req: { url?: string }, res: { setHeader: (name: string, value: string) => void; end: (body: Buffer) => void }, next: () => void) => void) => void }) {
    middlewares.use((req, res, next) => {
      for (const root of roots) {
        const file = serveDir(root.prefix, root.dir, req.url);
        if (!file) continue;
        res.setHeader("Content-Type", "image/png");
        res.end(fs.readFileSync(file));
        return;
      }
      next();
    });
  }
  return {
    name: "repo-assets",
    configureServer(server) {
      attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), repoAssets()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: false,
    cors: false,
    fs: {
      strict: true,
      allow: [portDir, fontsDir, catalogFile, charactersFile, bookFile, storeFile, textFile, imagesDir, charactersDir],
    },
    watch: {
      ignored: ["**/src-tauri/**"],
    },
  },
});
