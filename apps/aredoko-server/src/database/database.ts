import { SqliteClient, SqliteMigrator } from "@effect/sql-sqlite-node";
import { Effect, FileSystem, Layer, Path } from "effect";
import { Migrator } from "effect/sql";
import { getLoadablePath } from "sqlite-vec";

import { Settings } from "#/settings/index.ts";

import { migrations } from "./migrations.ts";

/** @hime5 aredoko-server.database.client-layer */
const clientLayer = Layer.unwrap(
  Effect.gen(function* databaseClient() {
    const { dataDirectory } = yield* Settings;
    const path = yield* Path.Path;
    const fileSystem = yield* FileSystem.FileSystem;
    yield* fileSystem.makeDirectory(dataDirectory, { recursive: true });
    return SqliteClient.layer({ filename: path.join(dataDirectory, "aredoko.db") });
  }),
);

/** @hime5 aredoko-server.database.prepared-layer */
const preparedLayer = Layer.effectDiscard(
  Effect.gen(function* prepare() {
    const sql = yield* SqliteClient.SqliteClient;
    yield* sql.loadExtension(getLoadablePath());
    yield* sql`pragma foreign_keys = on`;
  }),
);

/**
 * @hime5 aredoko-server.database.database-layer
 * @internal
 */
export const databaseLayer = SqliteMigrator.layer({
  loader: Migrator.fromRecord(migrations),
}).pipe(Layer.provide(preparedLayer), Layer.provideMerge(clientLayer));
