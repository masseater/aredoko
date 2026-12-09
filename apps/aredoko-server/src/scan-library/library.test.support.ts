import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { Array, Effect, FileSystem, Layer, Option, Path, Ref, Schema, pipe } from "effect";
import { SqlClient } from "effect/sql";

import { databaseLayer } from "#/database/index.ts";
import { Embedder } from "#/embedding/index.ts";
import { Settings } from "#/settings/index.ts";
import { decodeRows, firstId } from "#/sql/index.ts";
import { writePackage } from "#/unitypackage/index.ts";
import type { LooseFile } from "#/unitypackage/index.ts";

/** @hime5 aredoko-server.library-test-support.vector-dimensions */
const VECTOR_DIMENSIONS = 768;

/** @hime5 aredoko-server.library-test-support.unit */
const UNIT = 1;

/** @hime5 aredoko-server.library-test-support.no-size */
const NO_SIZE = 0;

/** @hime5 aredoko-server.library-test-support.library */
const LIBRARY = "/library";

/** @hime5 aredoko-server.library-test-support.package */
const PACKAGE = "/library/Cabin.unitypackage";

/** @hime5 aredoko-server.library-test-support.vector */
const VECTOR = Array.makeBy(VECTOR_DIMENSIONS, () => UNIT);

/** @hime5 aredoko-server.library-test-support.count-row */
const CountRow = Schema.Struct({ total: Schema.Int });

/** @hime5 aredoko-server.library-test-support.state-row */
const StateRow = Schema.Struct({ embedded: Schema.Int });

export const vectorsFor = (
  inputs: readonly unknown[],
): Effect.Effect<readonly (readonly number[])[]> =>
  Effect.succeed(
    pipe(
      inputs,
      Array.map(() => VECTOR),
    ),
  );

export const embedderOf = (overrides: Partial<typeof Embedder.Service>): typeof Embedder.Service =>
  Embedder.of({
    device: "test",
    embedQuery: () => Effect.succeed(VECTOR),
    embedDocuments: vectorsFor,
    embedImages: vectorsFor,
    ...overrides,
  });

/** @hime5 aredoko-server.library-test-support.recording-embedder */
export const recordingEmbedder = Effect.gen(function* recordingEmbedder() {
  const texts = yield* Ref.make<readonly string[]>([]);
  const embedder = embedderOf({
    embedDocuments: (batch) =>
      Ref.update(texts, Array.appendAll(batch)).pipe(Effect.andThen(vectorsFor(batch))),
  });
  return { embedder, texts: Ref.get(texts) };
});

/**
 * @hime5 aredoko-server.library-test-support.index-in-temporary-folder
 * @internal
 */
export const indexInTemporaryFolder = Layer.unwrap(
  Effect.gen(function* indexInTemporaryFolder() {
    const fileSystem = yield* FileSystem.FileSystem;
    const dataDirectory = yield* fileSystem.makeTempDirectoryScoped();
    const settings = Layer.succeed(Settings, {
      dataDirectory,
      modelDirectory: Option.none<string>(),
      embedderWorker: new URL("file:///unused"),
    });
    return databaseLayer.pipe(Layer.provide(settings));
  }),
).pipe(Layer.provideMerge(nodeServices));

/**
 * @hime5 aredoko-server.library-test-support.add-package
 * @internal
 */
export const addPackage = Effect.gen(function* addPackage() {
  const sql = yield* SqlClient.SqlClient;
  const sourceId = yield* firstId(
    sql`insert into sources(path, kind) values (${LIBRARY}, 'folder') returning id`,
  );
  return yield* firstId(
    sql`insert into packages(source_id, kind, path, name, size, modified_at, summary)
      values (${sourceId}, 'unitypackage', ${PACKAGE}, 'Cabin', ${NO_SIZE}, ${NO_SIZE}, '{}')
      returning id`,
  );
});

const addImage = Effect.fn("addImage")(function* addImageOfNewAsset(
  packageId: number,
  png: Uint8Array,
  index: number,
) {
  const sql = yield* SqlClient.SqlClient;
  const name = index.toString();
  const assetId = yield* firstId(
    sql`insert into assets(package_id, guid, pathname, kind, text)
      values (${packageId}, ${name}, ${`Assets/${name}.png`}, 'texture', ${name}) returning id`,
  );
  return yield* firstId(
    sql`insert into images(asset_id, png) values (${assetId}, ${png}) returning id`,
  );
});

/** @internal */
export const addImages = Effect.fn("addImages")(function* addImagesOfNewAssets({
  packageId,
  offset,
  pngs,
}: {
  readonly packageId: number;
  readonly offset: number;
  readonly pngs: readonly Uint8Array[];
}) {
  return yield* Effect.forEach(pngs, (png, index) => addImage(packageId, png, offset + index), {
    concurrency: 1,
  });
});

/**
 * @hime5 aredoko-server.library-test-support.image-states
 * @internal
 */
export const imageStates = Effect.gen(function* imageStates() {
  const sql = yield* SqlClient.SqlClient;
  const rows = yield* decodeRows(StateRow)(sql`select embedded from images order by id`);
  return pipe(
    rows,
    Array.map(({ embedded }) => embedded),
  );
});

/** @internal */
export const countOf = Effect.fn("countOf")(function* countRows(
  table: "image_vectors" | "text_vectors",
) {
  const sql = yield* SqlClient.SqlClient;
  const rows = yield* decodeRows(CountRow)(sql`select count(*) as total from ${sql(table)}`);
  return pipe(
    rows,
    Array.map(({ total }) => total),
  );
});

/** @internal */
export const addFolderSource = Effect.fn("addFolderSource")(function* addFolderSourceWithPackage(
  relativeFile: string,
  files: readonly LooseFile[],
) {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const sql = yield* SqlClient.SqlClient;
  const folder = yield* fileSystem.makeTempDirectoryScoped();
  const file = path.join(folder, relativeFile);
  yield* fileSystem.makeDirectory(path.dirname(file), { recursive: true });
  yield* writePackage([], files, file);
  yield* sql`insert into sources(path, kind) values (${folder}, 'folder')`;
  return folder;
});
