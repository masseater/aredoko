import { Array, String, pipe } from "effect";

/** @hime5 aredoko-server.file-name.package-extension */
const PACKAGE_EXTENSION = ".unitypackage";

/** @hime5 aredoko-server.file-name.zip-extension */
const ZIP_EXTENSION = ".zip";

export const hasExtension =
  (...extensions: readonly string[]) =>
  (name: string): boolean => {
    const lower = String.toLowerCase(name);
    return pipe(
      extensions,
      Array.some((extension) => pipe(lower, String.endsWith(extension))),
    );
  };

export const isPackage = hasExtension(PACKAGE_EXTENSION);

export const isZip = hasExtension(ZIP_EXTENSION);
