import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { apiServer } from "./vite.api.js";
import { rubberJsx, rubberPostcss } from "./vite.rubber.js";
import { earlyStart, plainTexts, translatedTexts } from "./vite.i18n.js";
import { scopedNames } from "./vite.names.js";
import { securityHeaders } from "./vite.headers.js";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), rubberJsx(), translatedTexts(), plainTexts(), earlyStart(), securityHeaders(), apiServer()],
  css: {
    modules: {
      generateScopedName: scopedNames(),
    },
    postcss: {
      plugins: [rubberPostcss()],
    },
  },
  server: {
    warmup: {
      clientFiles: ["./src/main.jsx", "./src/start.jsx"],
    },
    watch: {
      awaitWriteFinish: {
        stabilityThreshold: 250,
        pollInterval: 50,
      },
    },
  },
  build: {
    sourcemap: false,
  }
});
