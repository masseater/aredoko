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
      commit: "ff191de7d903788eceaf516a514ae7d3b56b924a",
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
      commit: "5e95aaebb84541742686e56352b7569acf4306f1",
      skills: ["feature-sliced-design"],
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
    "philtzjp/skills": {
      commit: "c564444ab816e9f1eb69f6625831ceb3a4bcadad",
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
      commit: "10b5cd071dbddba63e0cf14f651a0dea529eae53",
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
      commit: "c1ead5c92572ce6e95dc7bb3221feaf2b3aa59a7",
      root: "skills",
      skills: ["shadcn"],
    },
  },
  msch: {},
});
