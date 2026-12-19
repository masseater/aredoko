import { Effect, FileSystem, HashMap, Option, Schema, Stream, String as Str } from "effect";
import type { PlatformError } from "effect";
import type { Tar } from "effect/encoding";

import { tarEntries, withoutDotSlash } from "./tar-stream.ts";
import type { UnityPackageUnreadable } from "./unity-package-unreadable.ts";

/** @hime5 aredoko-server.extract-assets.asset-segment */
const ASSET_SEGMENT = "asset";

/** @hime5 aredoko-server.extract-assets.entry-parts */
const ENTRY_PARTS = 2;

/** @hime5 aredoko-server.extract-assets.guid */
const Guid = Schema.String.check(Schema.isPattern(/^[0-9a-f]{32}$/u));
const isGuid = Schema.is(Guid);

const assetGuidOf = ({ header }: Tar.Entry<UnityPackageUnreadable>): Option.Option<string> => {
  if (header.type !== "File") {
    return Option.none();
  }
  const parts = Str.split(withoutDotSlash(header.path), "/");
  if (parts.length !== ENTRY_PARTS) {
    return Option.none();
  }
  const [guid, file = ""] = parts;
  if (file === ASSET_SEGMENT && isGuid(guid)) {
    return Option.some(guid);
  }
  return Option.none();
};

const writeBody = (
  entry: Tar.Entry<UnityPackageUnreadable>,
  destination: string,
): Effect.Effect<
  void,
  UnityPackageUnreadable | PlatformError.PlatformError,
  FileSystem.FileSystem
> =>
  Effect.gen(function* writeAsset() {
    const fileSystem = yield* FileSystem.FileSystem;
    yield* Stream.run(entry.body, fileSystem.sink(destination));
  });

/** @internal */
export const extractAssets = Effect.fn("extractAssets")(function* extractAssets({
  path,
  destinations,
}: {
  readonly path: string;
  readonly destinations: HashMap.HashMap<string, string>;
}) {
  const entries = yield* tarEntries(path);
  yield* entries.pipe(
    Stream.mapEffect((entry) =>
      assetGuidOf(entry).pipe(
        Option.flatMap((guid) => HashMap.get(destinations, guid)),
        Option.match({
          onNone: () => Effect.void,
          onSome: (destination) => writeBody(entry, destination),
        }),
      ),
    ),
    Stream.runDrain,
  );
});
