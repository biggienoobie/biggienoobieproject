import { defineConfig } from "vite";

export default defineConfig({
  base: "/biggienoobieproject/",
  root: ".",
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true
  },
  build: {
    outDir: "dist",
    emptyOutDir: true
  }
});