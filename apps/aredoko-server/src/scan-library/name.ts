import { fileNameOf } from "aredoko-protocol";
import type { boothItemSchema } from "aredoko-protocol";
import { Array, Option, String, pipe } from "effect";

/** @hime5 aredoko-server.name.package-extension */
const PACKAGE_EXTENSION = ".unitypackage";

/** @hime5 aredoko-server.name.start-index */
const START = 0;

export const nameOf = (path: string): string => {
  const fileName = fileNameOf(path);
  if (String.endsWith(PACKAGE_EXTENSION)(String.toLowerCase(fileName))) {
    return String.slice(START, fileName.length - PACKAGE_EXTENSION.length)(fileName);
  }
  return fileName;
};

const boothWords = ({
  name,
  shop,
  tags,
}: ReturnType<typeof boothItemSchema>["Type"]): readonly string[] => [name, shop, ...tags];

export const labelOf = ({
  name,
  booth,
}: {
  readonly name: string;
  readonly booth: Option.Option<ReturnType<typeof boothItemSchema>["Type"]>;
}): string =>
  pipe(
    booth,
    Option.map(boothWords),
    Option.getOrElse((): readonly string[] => []),
    Array.prepend(name),
    Array.join(" "),
  );
