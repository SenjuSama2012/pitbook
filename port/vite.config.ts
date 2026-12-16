import path from "node:path";
import fs from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const portDir = import.meta.dirname;
const fontsDir = path.resolve(portDir, "../fonts");
const dataDir = path.resolve(portDir, "../data");
const imagesDir = path.resolve(portDir, "../images");
const charactersDir = path.resolve(portDir, "../characters");

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

function mimeFor(filename: string): string | null {
  const ext = path.extname(filename).toLowerCase();
  return MIME_BY_EXT[ext] ?? null;
}

function serveDir(urlPrefix: string, dir: string, reqUrl: string | undefined): { file: string; mime: string } | null {
  const url = reqUrl?.split("?")[0] ?? "";
  if (!url.startsWith(urlPrefix)) return null;
  let name: string;
  try {
    name = decodeURIComponent(url.slice(urlPrefix.length));
  } catch {
    return null;
  }
  if (!name || name.startsWith(".") || name.includes("..") || name.includes("/") || name.includes("\\") || name.includes("\0")) {
    return null;
  }
  const mime = mimeFor(name);
  if (!mime) return null;
  const candidate = path.resolve(dir, name);
  try {
    const stat = fs.lstatSync(candidate);
    if (!stat.isFile() || stat.isSymbolicLink()) return null;
    const realRoot = fs.realpathSync(dir);
    const realFile = fs.realpathSync(candidate);
    if (!realFile.startsWith(`${realRoot}${path.sep}`)) return null;
    return { file: realFile, mime };
  } catch {
    return null;
  }
}

function copyAssetDir(srcDir: string, destDir: string): void {
  if (!fs.existsSync(srcDir) || !fs.statSync(srcDir).isDirectory()) {
    throw new Error(`Missing required asset directory: ${srcDir}`);
  }
  const realRoot = fs.realpathSync(srcDir);
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir)) {
    if (entry.startsWith(".") || !mimeFor(entry)) continue;
    const srcPath = path.join(srcDir, entry);
    const stat = fs.lstatSync(srcPath);
    if (!stat.isFile() || stat.isSymbolicLink()) continue;
    const realFile = fs.realpathSync(srcPath);
    if (!realFile.startsWith(`${realRoot}${path.sep}`)) continue;
    fs.copyFileSync(realFile, path.join(destDir, entry));
  }
}

function repoAssets(): Plugin {
  const roots = [
    { prefix: "/images/", folder: "images", dir: imagesDir },
    { prefix: "/characters/", folder: "characters", dir: charactersDir },
  ];
  let resolvedOutDir = path.resolve(portDir, "dist");

  function attach(middlewares: { use: (fn: (req: { url?: string }, res: { setHeader: (name: string, value: string) => void; end: (body: Buffer) => void }, next: () => void) => void) => void }) {
    middlewares.use((req, res, next) => {
      for (const root of roots) {
        const hit = serveDir(root.prefix, root.dir, req.url);
        if (!hit) continue;
        res.setHeader("Content-Type", hit.mime);
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.end(fs.readFileSync(hit.file));
        return;
      }
      next();
    });
  }

  return {
    name: "repo-assets",
    configResolved(config) {
      resolvedOutDir = path.resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    },
    writeBundle(options) {
      const outDir = options.dir ? path.resolve(options.dir) : resolvedOutDir;
      for (const root of roots) {
        copyAssetDir(root.dir, path.join(outDir, root.folder));
      }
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
      allow: [portDir, fontsDir, dataDir, imagesDir, charactersDir],
    },
    watch: {
      ignored: ["**/src-tauri/**"],
    },
  },
});
