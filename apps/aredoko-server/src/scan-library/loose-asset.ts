import type { FileSystem } from "effect";
import { Effect, Option } from "effect";

import { blendPreview } from "#/blend/index.ts";
import { hasExtension, kindOf } from "#/package/index.ts";
import { imagePreview } from "#/preview/index.ts";

import { plainAsset } from "./insert-assets.ts";
import type { AssetInput } from "./insert-assets.ts";
import type { Member } from "./loose-files.ts";

/** @hime5 aredoko-server.loose-asset.blend-extension */
const BLEND_EXTENSION = ".blend";

/** @hime5 aredoko-server.loose-asset.preview */
interface Preview {
  readonly previews: readonly Uint8Array[];
  readonly render: boolean;
}

/** @hime5 aredoko-server.loose-asset.no-preview */
const NO_PREVIEW: Preview = { previews: [], render: false };

/** @hime5 aredoko-server.loose-asset.render-only */
const RENDER_ONLY: Preview = { previews: [], render: true };

const isBlend = hasExtension(BLEND_EXTENSION);

const previewOf = ({
  pathname,
  file,
}: Member): Effect.Effect<Preview, never, FileSystem.FileSystem> => {
  const kind = kindOf(pathname);
  if (kind === "texture") {
    return imagePreview(file).pipe(
      Effect.map((png): Preview => ({ previews: [png], render: false })),
      Effect.catchCause((cause) =>
        Effect.logDebug("no image preview", file, cause).pipe(Effect.as(NO_PREVIEW)),
      ),
    );
  }
  if (kind !== "model") {
    return Effect.succeed(NO_PREVIEW);
  }
  if (!isBlend(pathname)) {
    return Effect.succeed(RENDER_ONLY);
  }
  return blendPreview(file).pipe(
    Effect.map((png): Preview => ({ previews: Option.toArray(png), render: true })),
    Effect.catchCause((cause) =>
      Effect.logDebug("no blend thumbnail", file, cause).pipe(Effect.as(RENDER_ONLY)),
    ),
  );
};

/** @internal */
export const looseAsset = Effect.fn("looseAsset")(function* looseAsset(member: Member) {
  const { previews, render } = yield* previewOf(member);
  return {
    ...plainAsset({ guid: member.pathname, pathname: member.pathname, previews }),
    file: Option.some(member.file),
    render,
  } satisfies AssetInput;
});
