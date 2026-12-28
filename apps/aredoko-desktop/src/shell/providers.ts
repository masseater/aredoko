import { Layer } from "effect";

import { loadingLibrary } from "#/api/index.ts";
import { Finding, findingAssets } from "#/asset/index.ts";
import { Scanned } from "#/follow-indexing/index.ts";
import { importingToUnity } from "#/import-to-unity/index.ts";
import { BoothDraft, linkingBooth } from "#/link-booth/index.ts";
import { Imports, managingSources } from "#/manage-sources/index.ts";
import { renderingModels } from "#/render-models/index.ts";
import { autostarting } from "#/settings/index.ts";
import { openingTarget } from "#/ui/index.ts";

/**
 * @hime5 aredoko-desktop.providers.providers
 * @stability experimental
 */
export const PROVIDERS = [
  Finding,
  BoothDraft,
  Imports,
  Scanned,
  Layer.mergeAll(
    loadingLibrary,
    findingAssets,
    importingToUnity,
    linkingBooth,
    managingSources,
    autostarting,
    openingTarget,
    renderingModels,
  ),
] as const;
