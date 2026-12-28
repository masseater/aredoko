import { Query } from "effect/ui";

import { LibraryInfoSchema, ServerError, getLibrary } from "#/api/index.ts";

/** @stability experimental */
export class LoadLibrary extends Query.Service<LoadLibrary>()("aredoko/LoadLibrary", {
  success: LibraryInfoSchema,
  error: ServerError,
  staleTime: 0,
}) {}

/**
 * @hime5 aredoko-desktop.load-library.loading-folders
 * @stability experimental
 */
export const loadingFolders = LoadLibrary.toLayer(() => getLibrary);
