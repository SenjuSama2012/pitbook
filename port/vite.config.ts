import path from "node:path";
import { defineConfig } from "vite";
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

export default defineConfig({
  plugins: [react(), tailwindcss()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: false,
    cors: false,
    fs: {
      strict: true,
      allow: [portDir, fontsDir, catalogFile, charactersFile, bookFile],
    },
    watch: {
      ignored: ["**/src-tauri/**"],
    },
  },
});
