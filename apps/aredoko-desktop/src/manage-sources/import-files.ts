import { Effect, Schema } from "effect";
import { Command } from "effect/ui";

import { ServerError, importFiles, libraryQueries, withServer } from "#/api/index.ts";

/** @stability experimental */
export class ImportFiles extends Command.Service<ImportFiles>()("aredoko/ImportFiles", {
  args: { paths: Schema.Array(Schema.String) },
  success: Schema.Int,
  error: ServerError,
  mode: "queue",
  invalidates: libraryQueries,
}) {}

/**
 * @hime5 aredoko-desktop.import-files.importing-files
 * @stability experimental
 */
export const importingFiles = ImportFiles.toLayer(
  withServer(({ paths }: Readonly<{ paths: readonly string[] }>) =>
    importFiles(paths).pipe(Effect.uninterruptible),
  ),
);
