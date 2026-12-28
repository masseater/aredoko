import { Effect, Schema } from "effect";
import { Command } from "effect/ui";

import { ServerError, libraryQueries, removeSource, withServer } from "#/api/index.ts";

/** @stability experimental */
export class RemoveSource extends Command.Service<RemoveSource>()("aredoko/RemoveSource", {
  args: { id: Schema.Int },
  error: ServerError,
  group: ["id"],
  invalidates: libraryQueries,
}) {}

/**
 * @hime5 aredoko-desktop.remove-source.removing-source
 * @stability experimental
 */
export const removingSource = RemoveSource.toLayer(
  withServer(({ id }: Readonly<{ id: number }>) => removeSource(id).pipe(Effect.uninterruptible)),
);
