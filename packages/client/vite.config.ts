import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type PluginOption } from "vite";
import wasmModule from "vite-plugin-wasm";

const wasm = ("default" in wasmModule
  ? wasmModule.default
  : wasmModule) as unknown as () => import("vite").PluginOption;

// Preloads the Latin font subset using its hashed build filename
const preloadFonts = (): PluginOption => ({
  name: "preload-fonts",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler(_html, ctx) {
      return Object.keys(ctx.bundle ?? {})
        .filter((file) => /noto-sans-latin-wght-normal-.*\.woff2$/.test(file))
        .map((file) => ({
          tag: "link",
          attrs: {
            rel: "preload",
            as: "font",
            type: "font/woff2",
            href: `/${file}`,
            crossorigin: "",
          },
          injectTo: "head-prepend" as const,
        }));
    },
  },
});

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), wasm(), preloadFonts()],
  build: {
    target: "esnext",
    outDir: "../../build/static",
    sourcemap: true,
    emptyOutDir: true,
  },
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
});
