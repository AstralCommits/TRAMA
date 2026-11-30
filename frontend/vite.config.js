import path from "node:path";
import { fileURLToPath } from "node:url";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));

// O plugin do TanStack Router gera src/routeTree.gen.ts a partir de src/routes/ a cada dev e build
// (mesma configuração do tsr.config.json, usado pelo npm run typecheck).
export default defineConfig({
  plugins: [
    tanstackRouter({ target: "react", routesDirectory: "./src/routes", generatedRouteTree: "./src/routeTree.gen.ts", autoCodeSplitting: true }),
    react(),
  ],
  resolve: { alias: { "@": path.join(root, "src") } },
  build: { outDir: "dist", chunkSizeWarningLimit: 900 },
  test: { environment: "node", include: ["src/**/*.test.{js,jsx}"] },
});
