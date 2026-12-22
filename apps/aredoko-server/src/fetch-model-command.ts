import { Command, Flag } from "effect/cli";

import { fetchModel } from "#/embedding/index.ts";

/**
 * @hime5 aredoko-server.fetch-model-command.command
 * @internal
 */
export const command = Command.make(
  "fetch-model",
  { modelDirectory: Flag.String("model-dir") },
  ({ modelDirectory }) => fetchModel(modelDirectory),
);
