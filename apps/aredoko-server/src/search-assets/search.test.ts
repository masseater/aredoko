import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { assetKindSchema } from "aredoko-protocol";
import { Array, Effect, FileSystem, Layer, Option, pipe } from "effect";
import { SqlClient } from "effect/sql";

import { EMBEDDING, databaseLayer, vectorBytes } from "#/database/index.ts";
import { Embedder } from "#/embedding/index.ts";
import { Settings } from "#/settings/index.ts";
import { firstId } from "#/sql/index.ts";

import { search } from "./search.ts";

/** @hime5 aredoko-server.search-test.dimensions */
const DIMENSIONS = 768;

/** @hime5 aredoko-server.search-test.squared-length */
const SQUARED_LENGTH = 256;

/** @hime5 aredoko-server.search-test.first */
const FIRST = 0;

/** @hime5 aredoko-server.search-test.unit */
const UNIT = 1;

/** @hime5 aredoko-server.search-test.nearest */
const NEAREST = 15;

/** @hime5 aredoko-server.search-test.near */
const NEAR = 8;

/** @hime5 aredoko-server.search-test.far */
const FAR = 4;

/** @hime5 aredoko-server.search-test.crowd */
const CROWD = 250;

/** @hime5 aredoko-server.search-test.mixed */
const MIXED = 260;
/** @hime5 aredoko-server.search-test.limit */
const LIMIT = 10;
/** @hime5 aredoko-server.search-test.most */
const MOST = 200;

/** @hime5 aredoko-server.search-test.no-size */
const NO_SIZE = 0;

/** @hime5 aredoko-server.search-test.text-step */
const TEXT_STEP = 7;

/** @hime5 aredoko-server.search-test.image-step */
const IMAGE_STEP = 11;

/** @hime5 aredoko-server.search-test.image-every */
const IMAGE_EVERY = 3;

/** @hime5 aredoko-server.search-test.named-every */
const NAMED_EVERY = 5;

/** @hime5 aredoko-server.search-test.packages */
const PACKAGES = 3;

/** @hime5 aredoko-server.search-test.library */
const LIBRARY = "/library";

/** @hime5 aredoko-server.search-test.kinds */
const KINDS = [
  assetKindSchema().enums.texture,
  assetKindSchema().enums.model,
  assetKindSchema().enums.material,
] as const;

/** @hime5 aredoko-server.search-test.everywhere */
const EVERYWHERE = Option.getOrNull(Option.none<number>());

/** @hime5 aredoko-server.search-test.asset */
interface Asset {
  readonly packageId: number;
  readonly pathname: string;
  readonly kind: string;
  readonly text: string;
  readonly textNearness: Option.Option<number>;
  readonly imageNearness: Option.Option<number>;
}

const vectorOf = (nearness: number): readonly number[] =>
  Array.makeBy(DIMENSIONS, (index) => {
    if (index === FIRST) {
      return nearness;
    }
    return Number(index <= SQUARED_LENGTH - nearness * nearness);
  });

/** @hime5 aredoko-server.search-test.query */
const QUERY = Array.makeBy(DIMENSIONS, (index) => Number(index === FIRST));

/** @hime5 aredoko-server.search-test.embedder-layer */
const embedderLayer = Layer.succeed(
  Embedder,
  Embedder.of({
    device: "test",
    embedQuery: () => Effect.succeed(QUERY),
    embedDocuments: () => Effect.succeed([]),
    embedImages: () => Effect.succeed([]),
  }),
);

/** @hime5 aredoko-server.search-test.index-in-temporary-folder */
const indexInTemporaryFolder = Layer.unwrap(
  Effect.gen(function* indexInTemporaryFolder() {
    const fileSystem = yield* FileSystem.FileSystem;
    const dataDirectory = yield* fileSystem.makeTempDirectoryScoped();
    const settings = Layer.succeed(Settings, {
      dataDirectory,
      modelDirectory: Option.none<string>(),
      embedderWorker: new URL("file:///unused"),
    });
    return Layer.merge(databaseLayer.pipe(Layer.provide(settings)), embedderLayer);
  }),
).pipe(Layer.provideMerge(nodeServices));

const addPackage = Effect.fn(function* addPackage(name: string) {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`insert into sources(path, kind) values (${LIBRARY}, 'folder')
    on conflict(path) do nothing`;
  return yield* firstId(
    sql`insert into packages(source_id, kind, path, name, size, modified_at, summary)
      select id, 'unitypackage', ${`${LIBRARY}/${name}`}, ${name}, ${NO_SIZE}, ${NO_SIZE}, '{}'
      from sources where path = ${LIBRARY} returning id`,
  );
});

const addImageVector = Effect.fn(function* addImageVector(assetId: number, nearness: number) {
  const sql = yield* SqlClient.SqlClient;
  const imageId = yield* firstId(
    sql`insert into images(asset_id, png, embedded)
      values (${assetId}, ${new Uint8Array()}, ${EMBEDDING.done}) returning id`,
  );
  yield* sql`insert into image_vectors(rowid, embedding)
    values (cast(${imageId} as integer), ${vectorBytes(vectorOf(nearness))})`;
});

const addAsset = Effect.fn(function* addAsset({
  packageId,
  pathname,
  kind,
  text,
  textNearness,
  imageNearness,
}: Asset) {
  const sql = yield* SqlClient.SqlClient;
  const id = yield* firstId(
    sql`insert into assets(package_id, guid, pathname, kind, text)
      values (${packageId}, ${pathname}, ${pathname}, ${kind}, ${text}) returning id`,
  );
  yield* textNearness.pipe(
    Option.match({
      onNone: () => Effect.void,
      onSome: (nearness) =>
        sql`insert into text_vectors(rowid, embedding)
          values (cast(${id} as integer), ${vectorBytes(vectorOf(nearness))})`,
    }),
  );
  yield* imageNearness.pipe(
    Option.match({
      onNone: () => Effect.void,
      onSome: (nearness) => addImageVector(id, nearness),
    }),
  );
});

const addAssets = Effect.fn(function* addAssets(assets: readonly Asset[]) {
  const sql = yield* SqlClient.SqlClient;
  yield* sql.withTransaction(Effect.forEach(assets, addAsset, { concurrency: 1 }));
});

const pathnamesOf = (results: readonly { readonly pathname: string }[]): readonly string[] =>
  pipe(
    results,
    Array.map(({ pathname }) => pathname),
  );

const crowdOf = (packageId: number, asset: (index: number) => Omit<Asset, "packageId">): Asset[] =>
  Array.makeBy(CROWD, (index) => ({ packageId, ...asset(index) }));

/** @hime5 aredoko-server.search-test.seed-vectors */
const seedVectors = Effect.gen(function* seedVectors() {
  const kit = yield* addPackage("Kit");
  const cabin = yield* addPackage("Cabin");
  yield* addAssets([
    ...crowdOf(kit, (index) => ({
      pathname: `Assets/Kit/${index.toString()}.png`,
      kind: "texture",
      text: "kit",
      textNearness: Option.some(NEAREST),
      imageNearness: Option.some(NEAREST),
    })),
    {
      packageId: cabin,
      pathname: "Assets/Cabin/wall.png",
      kind: "texture",
      text: "wall",
      textNearness: Option.some(NEAR),
      imageNearness: Option.none(),
    },
    {
      packageId: cabin,
      pathname: "Assets/Cabin/roof.fbx",
      kind: "model",
      text: "roof",
      textNearness: Option.none(),
      imageNearness: Option.some(NEAR),
    },
    {
      packageId: cabin,
      pathname: "Assets/Cabin/door.fbx",
      kind: "model",
      text: "door",
      textNearness: Option.some(FAR),
      imageNearness: Option.none(),
    },
  ]);
  return cabin;
});

/** @hime5 aredoko-server.search-test.seed-names */
const seedNames = Effect.gen(function* seedNames() {
  const kit = yield* addPackage("Kit");
  const cabin = yield* addPackage("Cabin");
  yield* addAssets([
    ...crowdOf(kit, (index) => ({
      pathname: `Assets/${index.toString()}`,
      kind: "texture",
      text: "needle",
      textNearness: Option.none(),
      imageNearness: Option.none(),
    })),
    {
      packageId: cabin,
      pathname: "Assets/Cabin/Textures/needle.png",
      kind: "texture",
      text: "needle",
      textNearness: Option.none(),
      imageNearness: Option.none(),
    },
  ]);
  return cabin;
});

const nearnessOf = (index: number, step: number): number => ((index * step) % NEAREST) + UNIT;

const mixedAsset =
  (packageIds: readonly number[]) =>
  (index: number): Asset => ({
    packageId: Array.getUnsafe(packageIds, index % packageIds.length),
    pathname: `Assets/${index.toString()}`,
    kind: Array.getUnsafe(KINDS, index % KINDS.length),
    text: pipe(
      Option.liftPredicate("cube", () => index % NAMED_EVERY === FIRST),
      Option.getOrElse(() => "ball"),
    ),
    textNearness: Option.some(nearnessOf(index, TEXT_STEP)),
    imageNearness: Option.liftPredicate(
      nearnessOf(index, IMAGE_STEP),
      () => index % IMAGE_EVERY === FIRST,
    ),
  });

/** @hime5 aredoko-server.search-test.seed-mixed */
const seedMixed = Effect.gen(function* seedMixed() {
  const packageIds = yield* Effect.forEach(
    Array.makeBy(PACKAGES, (index) => `Package${index.toString()}`),
    addPackage,
    { concurrency: 1 },
  );
  yield* addAssets(Array.makeBy(MIXED, mixedAsset(packageIds)));
});

layer(indexInTemporaryFolder, { excludeTestServices: true })(
  "search in a scope with nearer vectors outside it",
  (it) => {
    it.effect("パッケージの外に近いアセットが 200 個を超えてあっても、中のアセットを返す", () =>
      Effect.gen(function* findsInPackage() {
        const cabin = yield* seedVectors;
        const inPackage = yield* search({
          query: "zzz",
          limit: LIMIT,
          kinds: [],
          packageId: cabin,
        });

        expect(pathnamesOf(inPackage)).toStrictEqual([
          "Assets/Cabin/roof.fbx",
          "Assets/Cabin/wall.png",
          "Assets/Cabin/door.fbx",
        ]);

        const ofKind = yield* search({
          query: "zzz",
          limit: LIMIT,
          kinds: ["model"],
          packageId: EVERYWHERE,
        });

        expect(pathnamesOf(ofKind)).toStrictEqual([
          "Assets/Cabin/roof.fbx",
          "Assets/Cabin/door.fbx",
        ]);
      }),
    );
  },
);

layer(indexInTemporaryFolder, { excludeTestServices: true })(
  "search in a scope with better name matches outside it",
  (it) => {
    it.effect(
      "パッケージの外に名前の合うアセットが 200 個を超えてあっても、中のアセットを返す",
      () =>
        Effect.gen(function* findsByName() {
          const cabin = yield* seedNames;
          const found = yield* search({
            query: "needle",
            limit: LIMIT,
            kinds: [],
            packageId: cabin,
          });

          expect(pathnamesOf(found)).toStrictEqual(["Assets/Cabin/Textures/needle.png"]);
        }),
    );
  },
);

layer(indexInTemporaryFolder, { excludeTestServices: true })("search without a scope", (it) => {
  it.effect("範囲を絞らない検索は、範囲の絞り込みを直す前と同じアセットを同じ得点で返す", () =>
    Effect.gen(function* keepsRanking() {
      yield* seedMixed;
      const found = yield* search({
        query: "cube",
        limit: MOST,
        kinds: [],
        packageId: EVERYWHERE,
      });
      const ranked = pipe(
        found,
        Array.map(({ assetId, score }) => `${assetId.toString()} ${score.toString()}`),
      );

      expect(ranked).toHaveLength(MOST);
      expect(ranked).toMatchSnapshot();
    }),
  );
});
