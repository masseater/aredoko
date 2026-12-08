import {
  bundleCollect,
  tauriAppConfig,
  tauriAppTasks,
  tauriCargoTest,
} from "@r_masseater/masseater-utils/desktop-shell/vite";
import { lapse } from "@r_masseater/masseater-utils/lapse";
import { cargoInputs } from "@r_masseater/msch/cargo-inputs";
import { Option } from "effect";
import { defineConfig, mergeConfig } from "vite-plus";

/** @hime5 aredoko-desktop.vite-config.app */
const app = tauriAppConfig({ devPort: 1420, viewport: Option.none() });

/** @hime5 aredoko-desktop.vite-config.crate */
const crate = {
  crate: "aredoko-desktop",
  input: await cargoInputs({ directory: import.meta.dirname }),
};

export default defineConfig({
  msch: {
    dependencies: {
      "Browsers are auto-instrumented only by the official OpenTelemetry Browser SDK": {
        use: ["instrumentation"],
      },
    },
  },
  ...mergeConfig(app, {
    plugins: [lapse()],
    test: { server: { deps: { inline: ["@effect/vitest"] } } },
  }),
  run: {
    tasks: {
      ...tauriAppTasks(),
      "cargo-test": tauriCargoTest(crate),
      verify: { command: [], dependsOn: ["screen"] },
      installer: {
        command: "tauri build --config src-tauri/tauri.release.conf.json",
        dependsOn: ["aredoko-server#installer:resources"],
        cache: false,
      },
      "release:windows": {
        command: bundleCollect(["nsis"]),
        dependsOn: ["installer"],
        cache: false,
      },
      "dev:app": {
        command:
          "set WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222&& tauri dev",
        cache: false,
      },
    },
  },
});
