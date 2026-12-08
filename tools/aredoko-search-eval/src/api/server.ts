import { AredokoClient, SERVER_FLAGS } from "aredoko-protocol";
import { Duration, Effect, Schedule } from "effect";
import { ChildProcess } from "effect/process";

/** @hime5 aredoko-search-eval.server.server-entry */
const SERVER_ENTRY = "../../apps/aredoko-server/src/main.ts";

/** @hime5 aredoko-search-eval.server.ready-interval */
const READY_INTERVAL = Duration.fromInputUnsafe("1 second");

/** @hime5 aredoko-search-eval.server.ready-attempts */
const READY_ATTEMPTS = 120;

/** @internal */
export const startServer = Effect.fn("startServer")(function* startServer(dataDirectory: string) {
  yield* ChildProcess.make(
    globalThis.process.execPath,
    [SERVER_ENTRY, `--${SERVER_FLAGS.dataDirectory}`, dataDirectory],
    { stdout: "ignore", stderr: "inherit" },
  );
  const { GetStatus: getStatus } = yield* AredokoClient;
  yield* getStatus().pipe(
    Effect.retry({ schedule: Schedule.spaced(READY_INTERVAL), times: READY_ATTEMPTS }),
  );
});
