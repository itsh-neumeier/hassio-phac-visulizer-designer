import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    target: "es2022",
    outDir: "../phac_visulizer_designer/web",
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      input: {
        designer: "designer.html",
      },
    },
  },
});
