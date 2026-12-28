import { disable, enable } from "@tauri-apps/plugin-autostart";
import { Effect, Schema } from "effect";
import { Command } from "effect/ui";

import { DesktopRefused, refusedBy } from "#/api/index.ts";

import { LoadAutostart } from "./load-autostart.ts";

/** @stability experimental */
export class SetAutostart extends Command.Service<SetAutostart>()("aredoko/SetAutostart", {
  args: { enabled: Schema.Boolean },
  error: DesktopRefused,
  invalidates: () => [LoadAutostart],
}) {}

const switched = (enabled: boolean): Promise<void> => {
  if (enabled) {
    return enable();
  }
  return disable();
};

/**
 * @hime5 aredoko-desktop.set-autostart.setting-autostart
 * @stability experimental
 */
export const settingAutostart = SetAutostart.toLayer(({ enabled }) =>
  Effect.tryPromise({ try: () => switched(enabled), catch: refusedBy }).pipe(
    Effect.uninterruptible,
  ),
);
