import { Layer } from "effect";

import { addingFolder } from "./add-folder.ts";
import { importingFiles } from "./import-files.ts";
import { loadingFolders } from "./load-library.ts";
import { removingSource } from "./remove-source.ts";

/**
 * @hime5 aredoko-desktop.loading.managing-sources
 * @stability experimental
 */
export const managingSources = Layer.mergeAll(
  addingFolder,
  importingFiles,
  loadingFolders,
  removingSource,
);
