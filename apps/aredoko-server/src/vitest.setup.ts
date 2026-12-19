import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { Array, Effect, FileSystem, Layer, Option, Path, Ref, Result, Schema, pipe } from "effect";
import { Base64 } from "effect/encoding";
import { SqlClient } from "effect/sql";

import { RENDER, databaseLayer } from "#/database/index.ts";
import { Embedder } from "#/embedding/index.ts";
import { Settings } from "#/settings/index.ts";
import { decodeRows, firstId } from "#/sql/index.ts";
import { writePackage } from "#/unitypackage/index.ts";
import type { LooseFile } from "#/unitypackage/index.ts";

/** @hime5 aredoko-server.vitest-setup.render-no-size */
const RENDER_NO_SIZE = 0;

/** @hime5 aredoko-server.vitest-setup.render-first */
const FIRST = 0;

/** @hime5 aredoko-server.vitest-setup.render-texture */
const TEXTURE = "wall.png";

/** @hime5 aredoko-server.vitest-setup.render-material */
const MATERIAL = "wall.mtl";

/** @hime5 aredoko-server.vitest-setup.render-main-file */
const MAIN_FILE = Option.getOrNull(Option.none<string>());

/** @hime5 aredoko-server.vitest-setup.render-red-pixel */
const RED_PIXEL = Result.getOrThrow(
  Base64.decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAADElEQVQImWP4z8AAAAMBAQCc479ZAAAAAElFTkSuQmCC",
  ),
);

/** @hime5 aredoko-server.vitest-setup.render-state-row */
const RenderStateRow = Schema.Struct({ render: Schema.Int, images: Schema.Int });

const encoded = (text: string): Uint8Array => new TextEncoder().encode(text);

/** @hime5 aredoko-server.vitest-setup.render-data-in-temporary-folder */
const dataInTemporaryFolder = Layer.unwrap(
  Effect.gen(function* temporaryData() {
    const fileSystem = yield* FileSystem.FileSystem;
    const dataDirectory = yield* fileSystem.makeTempDirectoryScoped();
    const settings = Layer.succeed(Settings, {
      dataDirectory,
      modelDirectory: Option.none<string>(),
      embedderWorker: new URL("file:///unused"),
    });
    return databaseLayer.pipe(Layer.provideMerge(settings));
  }),
).pipe(Layer.provideMerge(nodeServices));

const stateOf = Effect.fn("stateOf")(function* stateOf(assetId: number) {
  const sql = yield* SqlClient.SqlClient;
  const rows = yield* decodeRows(RenderStateRow)(
    sql`select render, (select count(*) from images where asset_id = a.id) as images
      from assets a where id = ${assetId}`,
  );
  return yield* Effect.fromOption(Array.head(rows));
});

const addRenderPackage = Effect.fn("addRenderPackage")(function* addRenderPackage(
  files: readonly LooseFile[],
) {
  const sql = yield* SqlClient.SqlClient;
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const folder = yield* fileSystem.makeTempDirectoryScoped();
  const file = path.join(folder, "wall.unitypackage");
  yield* writePackage([], files, file);
  yield* sql`insert into sources(path, kind) values (${folder}, 'folder')`;
  const packageId = yield* firstId(
    sql`insert into packages(source_id, kind, path, name, size, modified_at, summary)
      select id, 'unitypackage', ${file}, 'wall', ${RENDER_NO_SIZE}, ${RENDER_NO_SIZE}, '{}'
      from sources where path = ${folder} returning id`,
  );
  return yield* Effect.forEach(
    files,
    ({ guid, pathname }) =>
      firstId(
        sql`insert into assets(package_id, guid, pathname, kind, text, render)
          values (${packageId}, ${guid}, ${pathname}, 'model', ${pathname}, ${RENDER.pending})
          returning id`,
      ),
    { concurrency: 1 },
  );
});

/** @hime5 aredoko-server.vitest-setup.render-staging-exists */
const stagingExists = Effect.gen(function* stagingExists() {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const { dataDirectory } = yield* Settings;
  const entries = yield* fileSystem.readDirectory(path.join(dataDirectory, "render"));
  return entries.length > FIRST;
});

/** @hime5 aredoko-server.vitest-setup.library-vector-dimensions */
const VECTOR_DIMENSIONS = 768;

/** @hime5 aredoko-server.vitest-setup.library-unit */
const UNIT = 1;

/** @hime5 aredoko-server.vitest-setup.library-no-size */
const LIBRARY_NO_SIZE = 0;

/** @hime5 aredoko-server.vitest-setup.library-library */
const LIBRARY = "/library";

/** @hime5 aredoko-server.vitest-setup.library-package */
const PACKAGE = "/library/Cabin.unitypackage";

/** @hime5 aredoko-server.vitest-setup.library-vector */
const VECTOR = Array.makeBy(VECTOR_DIMENSIONS, () => UNIT);

/** @hime5 aredoko-server.vitest-setup.library-count-row */
const CountRow = Schema.Struct({ total: Schema.Int });

/** @hime5 aredoko-server.vitest-setup.library-state-row */
const ImageStateRow = Schema.Struct({ embedded: Schema.Int });

const vectorsFor = (inputs: readonly unknown[]): Effect.Effect<readonly (readonly number[])[]> =>
  Effect.succeed(
    pipe(
      inputs,
      Array.map(() => VECTOR),
    ),
  );

const embedderOf = (overrides: Partial<typeof Embedder.Service>): typeof Embedder.Service =>
  Embedder.of({
    device: "test",
    embedQuery: () => Effect.succeed(VECTOR),
    embedDocuments: vectorsFor,
    embedImages: vectorsFor,
    ...overrides,
  });

/** @hime5 aredoko-server.vitest-setup.library-recording-embedder */
const recordingEmbedder = Effect.gen(function* recordingEmbedder() {
  const texts = yield* Ref.make<readonly string[]>([]);
  const embedder = embedderOf({
    embedDocuments: (batch) =>
      Ref.update(texts, Array.appendAll(batch)).pipe(Effect.andThen(vectorsFor(batch))),
  });
  return { embedder, texts: Ref.get(texts) };
});

/** @hime5 aredoko-server.vitest-setup.library-add-package */
const addLibraryPackage = Effect.gen(function* addLibraryPackage() {
  const sql = yield* SqlClient.SqlClient;
  const sourceId = yield* firstId(
    sql`insert into sources(path, kind) values (${LIBRARY}, 'folder') returning id`,
  );
  return yield* firstId(
    sql`insert into packages(source_id, kind, path, name, size, modified_at, summary)
      values (${sourceId}, 'unitypackage', ${PACKAGE}, 'Cabin', ${LIBRARY_NO_SIZE}, ${LIBRARY_NO_SIZE}, '{}')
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

const addImages = Effect.fn("addImages")(function* addImagesOfNewAssets({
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

/** @hime5 aredoko-server.vitest-setup.library-image-states */
const imageStates = Effect.gen(function* imageStates() {
  const sql = yield* SqlClient.SqlClient;
  const rows = yield* decodeRows(ImageStateRow)(sql`select embedded from images order by id`);
  return pipe(
    rows,
    Array.map(({ embedded }) => embedded),
  );
});

const countOf = Effect.fn("countOf")(function* countRows(table: "image_vectors" | "text_vectors") {
  const sql = yield* SqlClient.SqlClient;
  const rows = yield* decodeRows(CountRow)(sql`select count(*) as total from ${sql(table)}`);
  return pipe(
    rows,
    Array.map(({ total }) => total),
  );
});

const addFolderSource = Effect.fn("addFolderSource")(function* addFolderSourceWithPackage(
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

/** @hime5 aredoko-server.vitest-setup.aredoko */
const environment = {
  render: {
    NO_SIZE: RENDER_NO_SIZE,
    FIRST,
    TEXTURE,
    MATERIAL,
    MAIN_FILE,
    RED_PIXEL,
    encoded,
    dataInTemporaryFolder,
    stateOf,
    addPackage: addRenderPackage,
    stagingExists,
  },
  library: {
    vectorsFor,
    embedderOf,
    recordingEmbedder,
    indexInTemporaryFolder: dataInTemporaryFolder,
    addPackage: addLibraryPackage,
    addImages,
    imageStates,
    countOf,
    addFolderSource,
  },
} as const;

declare global {
  var aredoko: typeof environment;
}

globalThis.aredoko = environment;
