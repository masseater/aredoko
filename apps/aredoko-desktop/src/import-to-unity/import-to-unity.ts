import { openPath } from "@tauri-apps/plugin-opener";
import { Effect, Schema } from "effect";
import { Command } from "effect/ui";

import { ServerError, extract, withServer } from "#/api/index.ts";

import { OpenFailed } from "./open-failed.ts";

/** @hime5 aredoko-desktop.import-to-unity.cannot-open */
const CANNOT_OPEN = "Unity で開けませんでした";

const opened = (path: string): Effect.Effect<void, OpenFailed> =>
  Effect.tryPromise({
    try: () => openPath(path),
    catch: (cause) => OpenFailed.make({ message: CANNOT_OPEN, cause }),
  }).pipe(Effect.tapError(({ cause }) => Effect.logWarning("open failed", path, cause)));

/** @stability experimental */
export class ImportToUnity extends Command.Service<ImportToUnity>()("aredoko/ImportToUnity", {
  args: { assetId: Schema.Int },
  success: Schema.Int,
  error: Schema.Union([ServerError, OpenFailed]),
}) {}

/**
 * @hime5 aredoko-desktop.import-to-unity.importing-to-unity
 * @stability experimental
 */
export const importingToUnity = ImportToUnity.toLayer(
  withServer(({ assetId }: Readonly<{ assetId: number }>) =>
    extract([assetId]).pipe(
      Effect.flatMap(({ path, assets }) => opened(path).pipe(Effect.as(assets))),
      Effect.uninterruptible,
    ),
  ),
);
