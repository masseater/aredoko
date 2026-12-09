import { Effect, FileSystem, Schema } from "effect";

/** @hime5 aredoko-search-eval.fixtures.library-file */
const LIBRARY_FILE = "fixtures/library.json";

/** @hime5 aredoko-search-eval.fixtures.queries-file */
const QUERIES_FILE = "fixtures/queries.json";

/** @hime5 aredoko-search-eval.fixtures.library */
const Library = Schema.Struct({
  models: Schema.Array(Schema.String),
  textures: Schema.Array(Schema.String),
});

/** @hime5 aredoko-search-eval.fixtures.query-schema */
const QuerySchema = Schema.Struct({
  query: Schema.String,
  expected: Schema.NonEmptyArray(Schema.String),
});

/** @hime5 aredoko-search-eval.fixtures.queries */
const Queries = Schema.Array(QuerySchema);

/**
 * @hime5 aredoko-search-eval.fixtures.read-library
 * @internal
 */
export const readLibrary = Effect.gen(function* readLibrary() {
  const fileSystem = yield* FileSystem.FileSystem;
  const text = yield* fileSystem.readFileString(LIBRARY_FILE);
  return yield* Schema.decodeEffect(Schema.fromJsonString(Library))(text);
});

/**
 * @hime5 aredoko-search-eval.fixtures.read-queries
 * @internal
 */
export const readQueries = Effect.gen(function* readQueries() {
  const fileSystem = yield* FileSystem.FileSystem;
  const text = yield* fileSystem.readFileString(QUERIES_FILE);
  return yield* Schema.decodeEffect(Schema.fromJsonString(Queries))(text);
});

export type Query = typeof QuerySchema.Type;
