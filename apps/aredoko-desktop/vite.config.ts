import {
  bundleCollect,
  tauriAppConfig,
  tauriAppTasks,
  tauriCargoTest,
} from "@r_masseater/desktop-shell/vite";
import { browserTest } from "@r_masseater/msch/browser-test";
import { cargoInputs } from "@r_masseater/msch/cargo-inputs";
import { lapse } from "@r_masseater/workers-otel/lapse";
import { defineConfig, mergeConfig } from "vite-plus";

/** @hime5 aredoko-desktop.vite-config.app */
const app = mergeConfig(
  tauriAppConfig({ devPort: 1420 }),
  browserTest({ width: 1200, height: 800 }),
);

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
  ...mergeConfig(app, { plugins: [lapse()] }),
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
