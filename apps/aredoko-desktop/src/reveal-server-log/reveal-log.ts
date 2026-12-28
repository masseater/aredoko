import { appLogDir, join } from "@tauri-apps/api/path";
import { revealItemInDir } from "@tauri-apps/plugin-opener";
import { Effect } from "effect";
import { Command, Component } from "effect/ui";

/** @hime5 aredoko-desktop.reveal-log.server-log */
const SERVER_LOG = "server.log";

/**
 * @hime5 aredoko-desktop.reveal-log.reveal-log
 * @stability experimental
 */
export const RevealLog = Command.make("RevealLog", {}, () =>
  Effect.gen(function* revealServerLogFile() {
    const directory = yield* Effect.promise(appLogDir);
    const path = yield* Effect.promise(() => join(directory, SERVER_LOG));
    yield* Effect.promise(() => revealItemInDir(path));
  }).pipe(
    Effect.catchCause((cause) => Effect.logWarning("reveal failed", cause)),
    Effect.as(Component.noop),
  ),
);
