import { defineConfig } from "vite";
export default defineConfig({
  esbuild: { jsx: "automatic" },
  server: {
    allowedHosts: true,
    proxy: { "/api/guide": "http://127.0.0.1:4174" },
  },
  build: { chunkSizeWarningLimit: 650 },
});
