import { runMain, whileParentAlive } from "@r_masseater/masseater-utils/node-main";
import { SERVER_FLAGS } from "aredoko-protocol";
import { Effect, Layer, String, pipe } from "effect";
import { Command, Flag } from "effect/cli";

import { Settings } from "#/settings/index.ts";

import { VERSION, serverLayer } from "./rpc/index.ts";

/** @hime5 aredoko-server.main.embedder-worker */
const EMBEDDER_WORKER = new URL(
  pipe(import.meta.url, String.replace(/main(?<extension>\.\w+)$/u, "embedder-worker$<extension>")),
);

/** @hime5 aredoko-server.main.command */
const command = Command.make(
  "aredoko-server",
  {
    dataDirectory: Flag.String(SERVER_FLAGS.dataDirectory),
    modelDirectory: Flag.String(SERVER_FLAGS.modelDirectory).pipe(Flag.optional),
    parentPid: Flag.String(SERVER_FLAGS.parentPid).pipe(Flag.optional),
  },
  ({ parentPid, ...settings }) => {
    const server = Layer.launch(serverLayer).pipe(
      Effect.provideService(Settings, { ...settings, embedderWorker: EMBEDDER_WORKER }),
    );
    return whileParentAlive(parentPid)(server);
  },
);

runMain("aredoko-server")(Command.run(command, { version: VERSION }));
