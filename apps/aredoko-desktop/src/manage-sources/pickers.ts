import { open } from "@tauri-apps/plugin-dialog";
import { sourceExtensions } from "aredoko-protocol";
import { Array as Arr, Effect, Option, pipe } from "effect";

/** @hime5 aredoko-desktop.pickers.filter */
const FILTER = { name: "アセット", extensions: sourceExtensions() };

/** @hime5 aredoko-desktop.pickers.folder-title */
const FOLDER_TITLE = "アセットを置いているフォルダ";

/** @hime5 aredoko-desktop.pickers.pick-files */
export const pickFiles = Effect.promise(() =>
  open({ multiple: true, directory: false, filters: [FILTER] }),
).pipe(Effect.map((picked) => pipe(Option.fromNullOr(picked), Option.filter(Arr.isArrayNonEmpty))));

/** @hime5 aredoko-desktop.pickers.pick-folder */
export const pickFolder = Effect.promise(() =>
  open({ directory: true, multiple: false, title: FOLDER_TITLE }),
).pipe(Effect.map(Option.fromNullOr));
