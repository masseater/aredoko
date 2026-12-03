import { defineConfig } from "vite-plus";

export default defineConfig({
  run: {
    tasks: {
      codegen: { command: "node bin/codegen.ts", cache: false },
      "codegen:check": { command: "node bin/codegen.ts --check" },
      verify: { command: [], dependsOn: ["codegen:check"] },
    },
  },
});
