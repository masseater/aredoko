import { isEnabled } from "@tauri-apps/plugin-autostart";
import { Effect, Schema } from "effect";
import { Query } from "effect/ui";

import { DesktopRefused, persistent, refusedBy } from "#/api/index.ts";

/** @stability experimental */
export class LoadAutostart extends Query.Service<LoadAutostart>()("aredoko/LoadAutostart", {
  success: Schema.Boolean,
  error: DesktopRefused,
  staleTime: 0,
}) {}

/**
 * @hime5 aredoko-desktop.load-autostart.loading-autostart
 * @stability experimental
 */
export const loadingAutostart = LoadAutostart.toLayer(() =>
  persistent(Effect.tryPromise({ try: isEnabled, catch: refusedBy })),
);
