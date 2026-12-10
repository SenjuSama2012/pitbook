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
      allow: [portDir, fontsDir],
    },
    watch: {
      ignored: ["**/src-tauri/**"],
    },
  },
});
