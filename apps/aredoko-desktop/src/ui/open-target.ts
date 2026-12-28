import { openPath, openUrl, revealItemInDir } from "@tauri-apps/plugin-opener";
import { Effect, Schema } from "effect";
import { Command, UiSchema } from "effect/ui";

import { DesktopRefused, refusedBy } from "#/api/index.ts";

/**
 * @hime5 aredoko-desktop.open-target.target
 * @stability experimental
 */
export const TargetSchema = UiSchema.TaggedEnum({
  Booth: { url: Schema.String },
  File: { path: Schema.String },
  Folder: { path: Schema.String },
});

export type Target = typeof TargetSchema.Type;

const opened = TargetSchema.match({
  Booth: ({ url }) => openUrl(url),
  File: ({ path }) => openPath(path),
  Folder: ({ path }) => revealItemInDir(path),
});

/** @stability experimental */
export class OpenTarget extends Command.Service<OpenTarget>()("aredoko/OpenTarget", {
  args: { target: TargetSchema },
  error: DesktopRefused,
}) {}

/**
 * @hime5 aredoko-desktop.open-target.opening-target
 * @stability experimental
 */
export const openingTarget = OpenTarget.toLayer(({ target }) =>
  Effect.tryPromise({ try: () => opened(target), catch: refusedBy }),
);
