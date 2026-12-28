import { Effect } from "effect";
import { Command, Component } from "effect/ui";

import { ListAssets } from "#/api/index.ts";

/**
 * @hime5 aredoko-desktop.refresh-assets.refresh-assets
 * @stability experimental
 */
export const RefreshAssets = Command.make("RefreshAssets", {}, () =>
  ListAssets.invalidate().pipe(Effect.as(Component.noop)),
);
