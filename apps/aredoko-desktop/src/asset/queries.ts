import {
  infiniteQueryOptions,
  queryOptions,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import type { UseInfiniteQueryResult, UseQueryResult, InfiniteData } from "@tanstack/react-query";
import type { assetKindSchema, packageSchema, searchResultSchema } from "aredoko-protocol";
import { Array, Effect, Number, Option, String, pipe } from "effect";
import { useCallback } from "react";

import {
  ASSETS_KEY,
  LIBRARY_POLL,
  PACKAGES_KEY,
  getPreview,
  listAssets,
  listPackages,
  search,
} from "#/api/index.ts";

/** @hime5 aredoko-desktop.queries.search-limit */
const SEARCH_LIMIT = 120;

/** @hime5 aredoko-desktop.queries.page-size */
const PAGE_SIZE = 120;

/** @hime5 aredoko-desktop.queries.first-page */
const FIRST_PAGE = 0;

export type Kind = ReturnType<typeof assetKindSchema>["Type"];

/** @hime5 aredoko-desktop.queries.asset-page */
export interface AssetPage {
  readonly assets: readonly ReturnType<typeof searchResultSchema>["Type"][];
  readonly total: number;
}

export const usePackages = (): UseQueryResult<
  readonly ReturnType<typeof packageSchema>["Type"][]
> =>
  useQuery(
    queryOptions({
      queryKey: PACKAGES_KEY,
      queryFn: listPackages,
      ...LIBRARY_POLL,
    }),
  );

export const usePackage = (
  id: Option.Option<number>,
): Option.Option<ReturnType<typeof packageSchema>["Type"]> => {
  const { data } = usePackages();
  return pipe(
    id,
    Option.flatMap((wanted) =>
      pipe(
        Option.fromUndefinedOr(data),
        Option.flatMap(Array.findFirst((candidate) => candidate.id === wanted)),
      ),
    ),
  );
};

const nextOffset = ({ total }: AssetPage, pages: readonly AssetPage[]): number | undefined => {
  const loaded = pipe(
    pages,
    Array.map(({ assets }) => assets.length),
    Number.sumAll,
  );
  return pipe(
    Option.some(loaded),
    Option.filter((count) => count < total),
    Option.getOrUndefined,
  );
};

export const useAssets = ({
  packageId,
  kinds,
}: Readonly<{
  packageId: Option.Option<number>;
  kinds: readonly Kind[];
}>): UseInfiniteQueryResult<InfiniteData<AssetPage, number>> =>
  useInfiniteQuery(
    infiniteQueryOptions({
      queryKey: [...ASSETS_KEY, Option.getOrNull(packageId), kinds],
      queryFn: ({ pageParam }) =>
        listAssets({
          packageId: Option.getOrNull(packageId),
          kinds,
          offset: pageParam,
          limit: PAGE_SIZE,
        }),
      initialPageParam: FIRST_PAGE,
      getNextPageParam: nextOffset,
      ...LIBRARY_POLL,
    }),
  );

export const useLoadNext = ({
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
}: Readonly<{
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => Promise<unknown>;
}>): (() => void) =>
  useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      Effect.runFork(Effect.promise(fetchNextPage));
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

export const useSearch = ({
  query,
  kinds,
  packageId,
}: Readonly<{
  query: string;
  kinds: readonly Kind[];
  packageId: Option.Option<number>;
}>): UseQueryResult<readonly ReturnType<typeof searchResultSchema>["Type"][]> => {
  const enabled = String.isNonEmpty(String.trim(query));
  const scope = Option.getOrNull(packageId);
  return useQuery(
    queryOptions({
      queryKey: ["search", query, kinds, scope],
      queryFn: () => search({ query, kinds, limit: SEARCH_LIMIT, packageId: scope }),
      enabled,
    }),
  );
};

export const usePreview = (assetId: number): UseQueryResult<string> =>
  useQuery(
    queryOptions({
      queryKey: ["preview", assetId],
      queryFn: () => getPreview(assetId),
      staleTime: globalThis.Number.POSITIVE_INFINITY,
    }),
  );
