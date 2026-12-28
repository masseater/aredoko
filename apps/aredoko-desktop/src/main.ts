import { startScreenTelemetry } from "@r_masseater/desktop-shell/telemetry";
import { Effect, Layer } from "effect";
import { BrowserHost } from "effect/ui/html";

import { server } from "#/api/index.ts";

import { App } from "./shell/index.ts";

startScreenTelemetry("aredoko-desktop-screen");

/** @hime5 aredoko-desktop.main.root */
const root = document.querySelector("#root");

if (root !== null) {
  BrowserHost.mount(App, {}, root).pipe(Layer.provide(server), Layer.launch, Effect.runFork);
}
