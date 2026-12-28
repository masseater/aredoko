import { Schema } from "effect";
import { Query } from "effect/ui";

import { ServerError, getPreview, persistent } from "#/api/index.ts";

/** @stability experimental */
export class LoadPreview extends Query.Service<LoadPreview>()("aredoko/LoadPreview", {
  args: { assetId: Schema.Int },
  success: Schema.String,
  error: ServerError,
  staleTime: "Infinity",
}) {}

/**
 * @hime5 aredoko-desktop.load-preview.loading-preview
 * @stability experimental
 */
export const loadingPreview = LoadPreview.toLayer(({ assetId }) => persistent(getPreview(assetId)));
