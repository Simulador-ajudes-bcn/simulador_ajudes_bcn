import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  envPrefix: ["VITE_", "FORM_", "I18N_", "SIMULATION_"],
  build: {
    rollupOptions: {
      output: {
        entryFileNames: "assets/lma-client.js",
        chunkFileNames: "assets/lma-client-[name].js",
        assetFileNames: (assetInfo) => {
          if (assetInfo.name.endsWith(".css")) {
            return "assets/lma-client.css";
          }
          return "assets/[name][extname]";
        },
      },
    },
  },
});
