import { openPath } from "@tauri-apps/plugin-opener";
import { Effect } from "effect";

import { extract } from "#/api/index.ts";

import { OpenFailed } from "./open-failed.ts";

/** @hime5 aredoko-desktop.import-to-unity.cannot-open */
const CANNOT_OPEN = "Unity で開けませんでした";

export const importToUnity = (assetId: number): Promise<number> =>
  Effect.runPromise(
    Effect.promise(() => extract([assetId])).pipe(
      Effect.flatMap(({ path, assets }) =>
        Effect.tryPromise({
          try: () => openPath(path),
          catch: (cause) => OpenFailed.make({ message: CANNOT_OPEN, cause }),
        }).pipe(
          Effect.tapError(({ cause }) => Effect.logWarning("open failed", path, cause)),
          Effect.as(assets),
        ),
      ),
    ),
  );
