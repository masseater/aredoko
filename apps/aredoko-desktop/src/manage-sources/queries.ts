import { queryOptions, useMutation, useMutationState, useQuery } from "@tanstack/react-query";
import type { UseMutationResult, UseQueryResult } from "@tanstack/react-query";
import { sourceKindSchema } from "aredoko-protocol";
import type { sourceSchema } from "aredoko-protocol";
import { Array, Option, pipe } from "effect";

import {
  LIBRARY_POLL,
  SOURCES_KEY,
  addSource,
  getLibrary,
  importFiles,
  listSources,
  removeSource,
  useRefreshLibrary,
} from "#/api/index.ts";
import type { LibraryInfo } from "#/api/index.ts";
import { NO_IMPORT, lastImportOf } from "#/manage-sources/last-import.ts";
import type { LastImport } from "#/manage-sources/last-import.ts";

/** @hime5 aredoko-desktop.queries.library-key */
const LIBRARY_KEY = ["library"];

/** @hime5 aredoko-desktop.queries.import-key */
const IMPORT_KEY = ["import"];

export const useSources = (): UseQueryResult<readonly ReturnType<typeof sourceSchema>["Type"][]> =>
  useQuery(
    queryOptions({
      queryKey: SOURCES_KEY,
      queryFn: listSources,
      ...LIBRARY_POLL,
    }),
  );

const addFolder = (path: string): Promise<ReturnType<typeof sourceSchema>["Type"]> =>
  addSource({ path, kind: sourceKindSchema().enums.folder });

export const useAddFolder = (): UseMutationResult<
  ReturnType<typeof sourceSchema>["Type"],
  Error,
  string
> => {
  const refresh = useRefreshLibrary();
  return useMutation({ mutationFn: addFolder, onSuccess: refresh });
};

export const useRemoveSource = (): UseMutationResult<void, Error, number> => {
  const refresh = useRefreshLibrary();
  return useMutation({ mutationFn: removeSource, onSuccess: refresh });
};

const useLibrary = (): UseQueryResult<LibraryInfo> =>
  useQuery(queryOptions({ queryKey: LIBRARY_KEY, queryFn: getLibrary, retry: false }));

/** @hime5 aredoko-desktop.queries.named-folder */
export interface NamedFolder {
  readonly name: string;
  readonly removable: boolean;
}

/** @hime5 aredoko-desktop.queries.library */
const LIBRARY: NamedFolder = { name: "aredoko", removable: false };

/** @hime5 aredoko-desktop.queries.known-folders */
const KNOWN_FOLDERS: Readonly<Record<KnownFolder, NamedFolder>> = {
  assetStore: { name: "Unity Asset Store", removable: true },
  blm: { name: "BOOTH Library Manager", removable: true },
};

/** @hime5 aredoko-desktop.queries.known */
const KNOWN = ["assetStore", "blm"] as const;

export type KnownFolder = (typeof KNOWN)[number];

const NOT_NAMED = (): Option.Option<NamedFolder> => Option.none();

export const useFolderName = (): ((path: string) => Option.Option<NamedFolder>) => {
  const library = useLibrary();
  if (!library.isSuccess) {
    return NOT_NAMED;
  }
  const { data } = library;
  return (path) => {
    if (path === data.path) {
      return Option.some(LIBRARY);
    }
    return pipe(
      KNOWN,
      Array.findFirst((known) => Option.contains(data[known], path)),
      Option.map((known) => KNOWN_FOLDERS[known]),
    );
  };
};

export const useKnownFolder = (known: KnownFolder): Option.Option<string> => {
  const library = useLibrary();
  const sources = useSources();
  if (!library.isSuccess || !sources.isSuccess) {
    return Option.none();
  }
  const registered = sources.data;
  return pipe(
    library.data[known],
    Option.filter(
      (folder) =>
        !pipe(
          registered,
          Array.some(({ path }) => path === folder),
        ),
    ),
  );
};

export const useImportFiles = (): UseMutationResult<number, Error, readonly string[]> => {
  const refresh = useRefreshLibrary();
  return useMutation({ mutationKey: IMPORT_KEY, mutationFn: importFiles, onSuccess: refresh });
};

export const useLastImport = (): LastImport =>
  pipe(
    useMutationState({
      filters: { mutationKey: IMPORT_KEY },
      select: ({ state: { status, data, error } }) => lastImportOf({ status, data, error }),
    }),
    Array.last,
    Option.getOrElse(() => NO_IMPORT),
  );
