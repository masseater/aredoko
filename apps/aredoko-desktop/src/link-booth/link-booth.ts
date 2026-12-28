import { Effect, Schema } from "effect";
import { Command } from "effect/ui";

import { ServerError, libraryQueries, linkBooth, withServer } from "#/api/index.ts";

/** @stability experimental */
export class LinkBooth extends Command.Service<LinkBooth>()("aredoko/LinkBooth", {
  args: { packageId: Schema.Int, url: Schema.String },
  error: ServerError,
  invalidates: libraryQueries,
}) {}

/**
 * @hime5 aredoko-desktop.link-booth.linking-booth
 * @stability experimental
 */
export const linkingBooth = LinkBooth.toLayer(
  withServer((link: Readonly<{ packageId: number; url: string }>) =>
    linkBooth(link).pipe(Effect.asVoid, Effect.uninterruptible),
  ),
);
