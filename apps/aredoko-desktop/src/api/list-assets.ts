import { assetKindSchema, searchResultSchema } from "aredoko-protocol";
import { Array as Arr, Number as Num, Option, Schema, pipe } from "effect";
import { Query } from "effect/ui";

import { listAssets } from "./aredoko.ts";
import { ServerError } from "./server-error.ts";

/** @hime5 aredoko-desktop.list-assets.page-size */
const PAGE_SIZE = 120;

/** @hime5 aredoko-desktop.list-assets.first-page */
const FIRST_PAGE = 0;

/** @hime5 aredoko-desktop.list-assets.asset-page */
const AssetPageSchema = Schema.Struct({
  assets: Schema.Array(searchResultSchema()),
  total: Schema.Int,
});

type AssetPage = typeof AssetPageSchema.Type;

const nextOffset = ({ total }: AssetPage, pages: readonly AssetPage[]): Option.Option<number> => {
  const loaded = pipe(
    pages,
    Arr.map(({ assets }) => assets.length),
    Num.sumAll,
  );
  return pipe(
    Option.some(loaded),
    Option.filter((count) => count < total),
  );
};

/** @stability experimental */
export class ListAssets extends Query.InfiniteService<ListAssets>()("aredoko/ListAssets", {
  args: { packageId: Schema.Option(Schema.Int), kinds: Schema.Array(assetKindSchema()) },
  page: AssetPageSchema,
  items: ({ assets }) => assets,
  key: ({ assetId }) => assetId.toString(),
  error: ServerError,
  cursor: Schema.Int,
  next: nextOffset,
  staleTime: 0,
  refetchInterval: "5 seconds",
}) {}

/**
 * @hime5 aredoko-desktop.list-assets.listing-assets
 * @stability experimental
 */
export const listingAssets = ListAssets.toLayer(({ packageId, kinds }, cursor) =>
  listAssets({
    packageId: Option.getOrNull(packageId),
    kinds,
    offset: Option.getOrElse(cursor, () => FIRST_PAGE),
    limit: PAGE_SIZE,
  }),
);
