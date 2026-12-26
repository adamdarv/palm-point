import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import wasmModule from "vite-plugin-wasm";

const wasm = ("default" in wasmModule
  ? wasmModule.default
  : wasmModule) as unknown as () => import("vite").PluginOption;

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), wasm()],
  build: { target: "esnext", outDir: "../../build/static" },
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
});
