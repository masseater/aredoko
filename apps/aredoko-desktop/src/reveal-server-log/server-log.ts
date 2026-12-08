import { appLogDir, join } from "@tauri-apps/api/path";
import { revealItemInDir } from "@tauri-apps/plugin-opener";
import { Effect } from "effect";

/** @hime5 aredoko-desktop.server-log.server-log */
const SERVER_LOG = "server.log";

export const revealServerLog = (): Promise<void> =>
  Effect.runPromise(
    Effect.gen(function* revealServerLogFile() {
      const directory = yield* Effect.promise(appLogDir);
      const path = yield* Effect.promise(() => join(directory, SERVER_LOG));
      yield* Effect.promise(() => revealItemInDir(path));
    }),
  );
