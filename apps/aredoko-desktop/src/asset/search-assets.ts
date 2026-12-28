import { assetKindSchema, searchResultSchema } from "aredoko-protocol";
import { Option, Schema } from "effect";
import { Query } from "effect/ui";

import { ServerError, persistent, search } from "#/api/index.ts";

/** @hime5 aredoko-desktop.search-assets.search-limit */
const SEARCH_LIMIT = 120;

/** @stability experimental */
export class SearchAssets extends Query.Service<SearchAssets>()("aredoko/SearchAssets", {
  args: {
    query: Schema.String,
    kinds: Schema.Array(assetKindSchema()),
    packageId: Schema.Option(Schema.Int),
  },
  success: Schema.Array(searchResultSchema()),
  error: ServerError,
  staleTime: 0,
}) {}

/**
 * @hime5 aredoko-desktop.search-assets.searching-assets
 * @stability experimental
 */
export const searchingAssets = SearchAssets.toLayer(({ query, kinds, packageId }) =>
  persistent(search({ query, kinds, limit: SEARCH_LIMIT, packageId: Option.getOrNull(packageId) })),
);
