import { repositoryConfig } from "@r_masseater/msch/config";
import { defineConfig } from "vite-plus";

export default defineConfig({
  ...(await repositoryConfig({
    root: import.meta.dirname,
    usage: { endpoint: "https://telemetry.masseater.dev" },
    fallow: {
      production: true,
      entry: ["**/*.test.html"],
      ignoreDependencies: ["@effect/language-service"],
      overrides: [{ files: ["**/generated/**"], rules: { "unused-enum-members": "off" } }],
      framework: [
        {
          name: "tauri",
          enablers: ["@tauri-apps/cli"],
          configPatterns: ["src-tauri/tauri.conf.json"],
          toolingDependencies: ["@tauri-apps/cli"],
        },
      ],
      rules: { "coverage-gaps": "off" },
    },
    run: { remoteCache: "https://task-cache.masseater.dev/projects/aredoko" },
    tools: {
      dotnet: {
        version: "11.0.101",
        base: "https://builds.dotnet.microsoft.com/dotnet/Sdk/{version}",
        assets: {
          "linux-x64": "dotnet-sdk-{version}-linux-x64.tar.gz",
          "linux-arm64": "dotnet-sdk-{version}-linux-arm64.tar.gz",
          "darwin-arm64": "dotnet-sdk-{version}-osx-arm64.tar.gz",
          "win32-x64": "dotnet-sdk-{version}-win-x64.zip",
        },
      },
    },
  })),
  skills: {
    "artouc/stop-describe-ui": {
      commit: "251a859f6e40645030e1ae69fa4b501c851eac9c",
      root: "skills",
      skills: ["stop-describing-ui"],
    },
    "Effect-TS/skills": {
      commit: "155c50c911f9c99c294ef8a4461981c5bbe6453e",
      root: "skills",
      skills: ["effect-ts"],
    },
    "mkosir/typescript-style-guide": {
      commit: "170074a0df9b07f4a4a78e3596ec1edf06a14da7",
      root: "skills",
      skills: ["typescript-discriminated-unions", "typescript-variables"],
    },
    "obra/superpowers": {
      commit: "22f0b463e7a5e579904dd6211a520321035526f7",
      root: "skills",
      skills: ["systematic-debugging", "verification-before-completion"],
    },
    "shadcn-ui/ui": {
      commit: "c1ead5c92572ce6e95dc7bb3221feaf2b3aa59a7",
      root: "skills",
      skills: ["shadcn"],
    },
  },
  msch: {},
});
