/// <reference types="vitest" />
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { configDefaults } from "vitest/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  // Obligatoriu pentru GitHub Pages (proiect pe subcalea /mintea-rapida/):
  // URL-uri RELATIVE la asset-uri, ca să meargă din orice rădăcină.
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: true,
  },
  test: {
    // skills-upstream/ = clone-uri de skill-uri (conțin fișiere-test străine)
    exclude: [...configDefaults.exclude, "skills-upstream/**"],
  },
  build: {
    // Code-splitting real (nu mai folosim vite-plugin-singlefile):
    // ecranele grele se încarcă lazy, vendor-ul e separat în chunk-uri proprii.
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules/react") || id.includes("node_modules/scheduler")) return "vendor-react";
          if (id.includes("node_modules/@supabase")) return "vendor-supabase";
          if (id.includes("node_modules/lucide-react")) return "vendor-icons";
          return undefined;
        },
      },
    },
  },
});
