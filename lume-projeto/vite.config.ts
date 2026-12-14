import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  base: "./",
  plugins: [react(), tailwind()],
  server: { allowedHosts: true },
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 1250 },
});
