import { runMain } from "@r_masseater/masseater-utils/node-main";
import { Command, Flag } from "effect/cli";

import { fetchModel } from "#/embedding/index.ts";
import { VERSION } from "#/rpc/index.ts";

/** @hime5 aredoko-server.fetch-model-command.command */
const command = Command.make(
  "aredoko-fetch-model",
  { modelDirectory: Flag.String("model-dir") },
  ({ modelDirectory }) => fetchModel(modelDirectory),
);

export const runFetchModel = (): void => {
  command.pipe(Command.run({ version: VERSION }), runMain("aredoko-fetch-model"));
};
