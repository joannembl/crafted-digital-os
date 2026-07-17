import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

// Default to root path for local sandbox; override with VITE_BASE for GitHub Pages
const base = process.env.VITE_BASE || "/";

export default defineConfig({
  base,
  server: {
    port: 3000,
    host: true,
    allowedHosts: true,
  },
  plugins: [
    tailwindcss(),
    tsConfigPaths({
      projects: ["./tsconfig.json"],
    }),
    viteReact(),
  ],
  build: {
    outDir: "dist",
  },
});
