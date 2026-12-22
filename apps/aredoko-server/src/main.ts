import { start } from "@r_masseater/node-repo/command";
import { serverFlags } from "aredoko-protocol";
import { Effect, Option, String, pipe } from "effect";
import { Command, Flag } from "effect/cli";

import { Settings } from "#/settings/index.ts";

import { VERSION, serve } from "./rpc/index.ts";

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
    dataDirectory: Flag.String(serverFlags().dataDirectory),
    modelDirectory: Flag.String(serverFlags().modelDirectory).pipe(Flag.optional),
    parentPid: Flag.String(serverFlags().parentPid).pipe(Flag.optional),
  },
  ({ parentPid, ...settings }) =>
    serve(parentPid).pipe(
      Effect.provideService(Settings, { ...settings, embedderWorker: EMBEDDER_WORKER }),
    ),
);

start({ version: VERSION }, { command });
