import { startScreenTelemetry } from "@r_masseater/masseater-utils/desktop-shell/telemetry";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { AppShell, Providers } from "./shell/index.ts";

startScreenTelemetry("aredoko-desktop-screen");

/** @hime5 aredoko-desktop.main.root */
const root = document.querySelector("#root");

if (root !== null) {
  createRoot(root).render(
    <StrictMode>
      <Providers>
        <AppShell />
      </Providers>
    </StrictMode>,
  );
}
