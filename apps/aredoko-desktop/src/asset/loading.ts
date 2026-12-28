import { Layer } from "effect";

import { loadingPreview } from "./load-preview.ts";
import { searchingAssets } from "./search-assets.ts";

/**
 * @hime5 aredoko-desktop.loading.finding-assets
 * @stability experimental
 */
export const findingAssets = Layer.mergeAll(loadingPreview, searchingAssets);
