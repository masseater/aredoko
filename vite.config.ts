import { defineConfig } from "@r_masseater/msch";

export default defineConfig({
  msch: { usage: { endpoint: "https://telemetry.masseater.dev" } },
  fallow: {
    production: true,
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
  run: { cache: { remote: { url: "https://task-cache.masseater.dev/projects" } } },
  dependencies: {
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
      commit: "522986dabe61efd8bee711a6ffe30df679cf6195",
      root: "skills",
      skills: ["systematic-debugging", "verification-before-completion"],
    },
    "shadcn-ui/ui": {
      commit: "3f0c4acdb926c227e3d39f500802815f8de261c3",
      root: "skills",
      skills: ["shadcn"],
    },
  },
});
