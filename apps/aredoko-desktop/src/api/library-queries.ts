import { ListAssets } from "./list-assets.ts";
import { ListPackages } from "./list-packages.ts";
import { ListSources } from "./list-sources.ts";
import { LoadStatus } from "./load-status.ts";

/** @stability experimental */
export const libraryQueries = (): readonly [
  typeof ListSources,
  typeof ListPackages,
  typeof ListAssets,
  typeof LoadStatus,
] => [ListSources, ListPackages, ListAssets, LoadStatus];
