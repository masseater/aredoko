import type { sourceSchema } from "aredoko-protocol";
import { Array as Arr, Option, pipe } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Library, Store } from "lucide";
import type { IconNode } from "lucide";

import type { LibraryInfoSchema } from "#/api/index.ts";

type LibraryInfo = typeof LibraryInfoSchema.Type;
type Source = ReturnType<typeof sourceSchema>["Type"];

/** @hime5 aredoko-desktop.known-folders.named-folder */
export type NamedFolder = Readonly<{ name: string; removable: boolean }>;

/** @hime5 aredoko-desktop.known-folders.library */
const LIBRARY: NamedFolder = { name: "aredoko", removable: false };

/** @hime5 aredoko-desktop.known-folders.known-folder */
type KnownFolder = Readonly<{
  located: (library: LibraryInfo) => Option.Option<string>;
  named: NamedFolder;
  label: string;
  icon: IconNode;
}>;

/** @hime5 aredoko-desktop.known-folders.known */
const KNOWN: readonly KnownFolder[] = [
  {
    located: ({ assetStore }) => assetStore,
    named: { name: "Unity Asset Store", removable: true },
    label: "Unity Asset Store を追加",
    icon: Store,
  },
  {
    located: ({ blm }) => blm,
    named: { name: "BOOTH Library Manager", removable: true },
    label: "BOOTH Library Manager を追加",
    icon: Library,
  },
];

export const folderName = (library: LibraryInfo, path: string): Option.Option<NamedFolder> => {
  if (path === library.path) {
    return Option.some(LIBRARY);
  }
  return pipe(
    KNOWN,
    Arr.findFirst(({ located }) => Option.contains(located(library), path)),
    Option.map(({ named }) => named),
  );
};

/** @hime5 aredoko-desktop.known-folders.addable */
type Addable = Readonly<{ path: string; label: string; icon: IconNode }>;

const addableTo = (library: LibraryInfo, sources: readonly Source[]): readonly Addable[] => {
  const registered = pipe(
    sources,
    Arr.map(({ path }) => path),
  );
  return pipe(
    KNOWN,
    Arr.map(({ located, label, icon }) =>
      Option.map(located(library), (path) => ({ path, label, icon })),
    ),
    Arr.getSomes,
    Arr.filter(({ path }) => !Arr.contains(registered, path)),
  );
};

/** @stability experimental */
export const addableFolders = (
  library: AsyncResult.AsyncResult<LibraryInfo, unknown>,
  sources: AsyncResult.AsyncResult<readonly Source[], unknown>,
): readonly Addable[] =>
  pipe(
    AsyncResult.all([library, sources]),
    AsyncResult.map(([known, registered]) => addableTo(known, registered)),
    AsyncResult.getOrElse(() => []),
  );
