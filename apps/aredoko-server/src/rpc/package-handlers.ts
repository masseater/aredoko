import { failed } from "@r_masseater/masseater-utils/local-server";
import { RequestFailed } from "aredoko-protocol";
import type { ProjectAsset } from "aredoko-protocol";
import { Array, Effect, Option, Path, pipe } from "effect";

import { fetchItem } from "#/booth/index.ts";
import { extract } from "#/extract-assets/index.ts";
import { findAssetStore } from "#/import-assets/index.ts";
import { packagesWhere } from "#/package/index.ts";
import { Blm, Library, linkBooth, pruneProject, putProjectAssets } from "#/scan-library/index.ts";
import { Settings } from "#/settings/index.ts";

import { firstOr } from "./request-failed.ts";

/** @hime5 aredoko-server.package-handlers.extracted-directory */
const EXTRACTED_DIRECTORY = "extracted";

/** @hime5 aredoko-server.package-handlers.no-package */
const NO_PACKAGE = "パッケージが見つかりません";

/** @hime5 aredoko-server.package-handlers.invalid-booth-url */
const INVALID_BOOTH_URL = "BOOTH の商品ページの URL を入力してください";

/** @internal */
export const listPackages = Effect.fn("ListPackages")(function* listRequest() {
  const packages = yield* failed(Option.none<number>().pipe(packagesWhere));
  return { packages };
});

/** @internal */
export const packageById = Effect.fn("packageById")(function* selectPackage(id: number) {
  return yield* firstOr(NO_PACKAGE)(Option.some(id).pipe(packagesWhere));
});

/** @internal */
export const extractAssets = Effect.fn("Extract")(function* extractRequest({
  assetIds,
}: {
  readonly assetIds: readonly number[];
}) {
  const { dataDirectory } = yield* Settings;
  const path = yield* Path.Path;
  return yield* failed(extract(assetIds, path.join(dataDirectory, EXTRACTED_DIRECTORY)));
});

/** @internal */
export const linkBoothItem = Effect.fn("LinkBooth")(function* linkRequest({
  packageId,
  url,
}: {
  readonly packageId: number;
  readonly url: string;
}) {
  const item = yield* fetchItem(url).pipe(
    Effect.catchTag("InvalidBoothUrl", () =>
      Effect.fail(RequestFailed.make({ reason: "Invalid", message: INVALID_BOOTH_URL })),
    ),
    failed,
  );
  yield* failed(linkBooth({ packageId, item }));
  return yield* packageById(packageId);
});

/** @internal */
export const putAssets = Effect.fn("PutProjectAssets")(function* putRequest({
  projectPath,
  assets,
  complete,
}: {
  readonly projectPath: string;
  readonly assets: readonly (typeof ProjectAsset.Type)[];
  readonly complete: boolean;
}) {
  const library = yield* Library;
  const packageId = yield* failed(putProjectAssets({ projectPath, assets }));
  const guids = pipe(
    assets,
    Array.map(({ guid }) => guid),
  );
  const seen = yield* library.remember({ projectPath, guids });
  if (complete) {
    yield* failed(pruneProject({ packageId, projectPath, seen }));
    yield* library.forget(projectPath);
    yield* library.requestScan;
  }
});

/** @internal */
export const libraryInfo = Effect.fn("GetLibrary")(function* libraryInfo(libraryPath: string) {
  const blm = yield* Blm;
  const [assetStore, blmLibrary] = yield* failed(
    Effect.all([findAssetStore(), blm.library], { concurrency: 1 }),
  );
  return {
    path: libraryPath,
    assetStore: Option.getOrNull(assetStore),
    blm: pipe(
      blmLibrary,
      Option.map(({ itemDirectory }) => itemDirectory),
      Option.getOrNull,
    ),
  };
});
