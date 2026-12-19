import { open } from "@tauri-apps/plugin-dialog";
import { ARCHIVE_EXTENSIONS, LOOSE_EXTENSIONS } from "aredoko-protocol";
import { Array, Effect, Option, pipe } from "effect";

/** @hime5 aredoko-desktop.pickers.pickable-extensions */
const PICKABLE_EXTENSIONS = [
  ...ARCHIVE_EXTENSIONS,
  ...LOOSE_EXTENSIONS.texture,
  ...LOOSE_EXTENSIONS.model,
  ...LOOSE_EXTENSIONS.audio,
];

/** @hime5 aredoko-desktop.pickers.filter */
const FILTER = { name: "アセット", extensions: PICKABLE_EXTENSIONS };

/** @hime5 aredoko-desktop.pickers.folder-title */
const FOLDER_TITLE = "アセットを置いているフォルダ";

export const pickFiles = (): Promise<Option.Option<Array.NonEmptyReadonlyArray<string>>> =>
  Effect.runPromise(
    Effect.promise(() => open({ multiple: true, directory: false, filters: [FILTER] })).pipe(
      Effect.map((picked) => pipe(Option.fromNullOr(picked), Option.filter(Array.isArrayNonEmpty))),
    ),
  );

export const pickFolder = (): Promise<Option.Option<string>> =>
  Effect.runPromise(
    Effect.promise(() => open({ directory: true, multiple: false, title: FOLDER_TITLE })).pipe(
      Effect.map(Option.fromNullOr),
    ),
  );
