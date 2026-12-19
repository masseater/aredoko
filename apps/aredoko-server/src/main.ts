import { runMain, whileParentAlive } from "@r_masseater/masseater-utils/node-main";
import { SERVER_FLAGS } from "aredoko-protocol";
import { Effect, Layer, Option, String, pipe } from "effect";
import { Command, Flag } from "effect/cli";

import { Settings } from "#/settings/index.ts";

import { VERSION, serverLayer } from "./rpc/index.ts";

const extensionOf = (url: string): string => {
  const { pathname } = new URL(url);
  return pipe(
    String.lastIndexOf(".")(pathname),
    Option.map((index) => String.slice(index)(pathname)),
    Option.getOrElse(() => ""),
  );
};

/** @hime5 aredoko-server.main.embedder-worker */
const EMBEDDER_WORKER = new URL(
  `./embedder-worker${extensionOf(import.meta.url)}`,
  import.meta.url,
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

command.pipe(Command.run({ version: VERSION }), runMain("aredoko-server"));
