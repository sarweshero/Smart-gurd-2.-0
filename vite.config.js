import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The PWA parts (manifest, service worker, icons) live in /public and are copied as-is.
// Hash routing is used so the app works from any static host without server rewrites.
export default defineConfig({
  plugins: [react()],
  base: "./",
  server: { port: 5173 },
  build: { sourcemap: false, chunkSizeWarningLimit: 900 },
});
