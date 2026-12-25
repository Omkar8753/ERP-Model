import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@erp/types": decodeURIComponent(
        new URL("../../packages/types/src/index.ts", import.meta.url).pathname
      ).replace(/^\/([A-Za-z]:)/, "$1")
    }
  },
  server: { port: 5173, strictPort: true }
});
