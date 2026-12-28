import { sourceKindSchema } from "aredoko-protocol";
import { Effect, Schema } from "effect";
import { Command } from "effect/ui";

import { ServerError, addSource, libraryQueries, withServer } from "#/api/index.ts";

/** @stability experimental */
export class AddFolder extends Command.Service<AddFolder>()("aredoko/AddFolder", {
  args: { path: Schema.String },
  error: ServerError,
  group: ["path"],
  invalidates: libraryQueries,
}) {}

/**
 * @hime5 aredoko-desktop.add-folder.adding-folder
 * @stability experimental
 */
export const addingFolder = AddFolder.toLayer(
  withServer(({ path }: Readonly<{ path: string }>) =>
    addSource({ path, kind: sourceKindSchema().enums.folder }).pipe(
      Effect.asVoid,
      Effect.uninterruptible,
    ),
  ),
);
