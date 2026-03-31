import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  envPrefix: ["VITE_", "FORM_", "I18N_"],
  build: {
    rollupOptions: {
      output: {
        entryFileNames: "assets/lma-editor.js",
        chunkFileNames: "assets/lma-editor-[name].js",
        assetFileNames: (assetInfo) => {
          if (assetInfo.name.endsWith(".css")) {
            return "assets/lma-editor.css";
          }
          return "assets/[name][extname]";
        },
      },
    },
  },
});
