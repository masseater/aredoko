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
    "better-auth/skills": {
      commit: "20c9e88a5c007461a703f1c213572b073196113e",
      skills: [
        "better-auth-best-practices",
        "better-auth-security-best-practices",
        "email-and-password-best-practices",
      ],
    },
    "cloudflare/skills": {
      commit: "632f781b4a1f889050af7dbf70e83375135ba1ad",
      root: "skills",
      skills: ["cloudflare", "workers-best-practices"],
    },
    "Effect-TS/skills": {
      commit: "155c50c911f9c99c294ef8a4461981c5bbe6453e",
      root: "skills",
      skills: ["effect-ts"],
    },
    "elysiajs/skills": {
      commit: "1466d85aa4f2a0fec91f71311e65bbfa91aa7dc5",
      skills: ["elysiajs"],
    },
    "feature-sliced/skills": {
      commit: "0707f9e409bffaec0a1e8ae7ed7e629b03b981c0",
      skills: ["feature-sliced-design"],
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
    "philtzjp/skills": {
      commit: "c1342d827cb4a5ae8e7db4fae922732822e848a5",
      root: ".agents/skills",
      skills: [
        "analytics",
        "db",
        "e2etest",
        "errorpage",
        "japanese",
        "knowledge-elicitation",
        "m4l-project",
      ],
    },
    "remotion-dev/skills": {
      commit: "5aa7ec5dea3e3f8dcb97345393b05a4f43648e1a",
      root: "skills",
      skills: [
        "remotion-best-practices",
        "remotion-captions",
        "remotion-markup",
        "remotion-multimedia",
        "remotion-render",
        "remotion-studio",
      ],
    },
    "shadcn-ui/ui": {
      commit: "b37b8de86abf8da35698ac8a0249118959330ed6",
      root: "skills",
      skills: ["shadcn"],
    },
  },
  msch: {},
});
