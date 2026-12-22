import { lockedCache } from "@r_masseater/msch/locked-inputs";
import { lapse } from "@r_masseater/workers-otel/lapse";
import { defineConfig } from "vite-plus";

export default defineConfig({
  plugins: [lapse()],
  test: { setupFiles: ["./src/vitest.setup.ts"], server: { deps: { inline: ["@effect/vitest"] } } },
  pack: {
    entry: { main: "src/main.ts", "embedder-worker": "src/embedder-worker.ts" },
    outDir: "dist",
    platform: "node",
    format: "esm",
    deps: {
      alwaysBundle: [/./u],
      onlyBundle: false,
      neverBundle: ["@huggingface/transformers", "sqlite-vec"],
    },
  },
  run: {
    tasks: {
      build: { command: "vp pack", cache: lockedCache() },
      "fetch-model": "node bin/fetch-model.ts",
      "installer:resources": {
        command: "node bin/installer-resources.ts",
        dependsOn: ["build"],
        cache: false,
      },
      serve: {
        command: "node src/main.ts",
        cache: false,
      },
    },
  },
});
