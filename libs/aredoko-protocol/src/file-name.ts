import { Array, Option, String, pipe } from "effect";

/** @hime5 aredoko-protocol.file-name.slash */
const SLASH = "/";

/** @hime5 aredoko-protocol.file-name.backslash */
const BACKSLASH = "\\";

export const pathPartsOf = (path: string): readonly string[] =>
  pipe(path, String.replaceAll(BACKSLASH, SLASH), String.split(SLASH));

export const fileNameOf = (path: string): string =>
  pipe(
    pathPartsOf(path),
    Array.last,
    Option.getOrElse(() => path),
  );
