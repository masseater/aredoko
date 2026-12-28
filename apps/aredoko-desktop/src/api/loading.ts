import { Layer } from "effect";

import { listingAssets } from "./list-assets.ts";
import { listingPackages } from "./list-packages.ts";
import { listingSources } from "./list-sources.ts";
import { loadingStatus } from "./load-status.ts";

/**
 * @hime5 aredoko-desktop.loading.loading-library
 * @stability experimental
 */
export const loadingLibrary = Layer.mergeAll(
  loadingStatus,
  listingSources,
  listingPackages,
  listingAssets,
);
