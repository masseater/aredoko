import { sqliteLayer } from "@r_masseater/masseater-utils/local-server/node";
import { Effect, Layer } from "effect";
import { getLoadablePath } from "sqlite-vec";

import { Settings } from "#/settings/index.ts";

import { migrations } from "./migrations.ts";

/**
 * @hime5 aredoko-server.database.database-layer
 * @internal
 */
export const databaseLayer = Layer.unwrap(
  Effect.gen(function* database() {
    const { dataDirectory } = yield* Settings;
    return sqliteLayer({
      directory: dataDirectory,
      file: "aredoko.db",
      migrations,
      extensions: [getLoadablePath()],
    });
  }),
);
