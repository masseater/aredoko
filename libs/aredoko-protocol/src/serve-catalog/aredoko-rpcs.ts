import { Schema } from "effect";
import { Rpc, RpcGroup } from "effect/rpc";

import {
  AssetKind,
  Id,
  Package,
  ProjectAsset,
  SearchResult,
  Source,
  SourceKind,
  Status,
} from "#/catalog/index.ts";

import { RequestFailed } from "./request-failed.ts";

/** @hime5 aredoko-protocol.aredoko-rpcs.max-results */
const MAX_RESULTS = 200;

/** @hime5 aredoko-protocol.aredoko-rpcs.first-offset */
const FIRST_OFFSET = 0;

/** @hime5 aredoko-protocol.aredoko-rpcs.sources */
const Sources = Schema.Struct({ sources: Schema.Array(Source) });

/** @hime5 aredoko-protocol.aredoko-rpcs.packages */
const Packages = Schema.Struct({ packages: Schema.Array(Package) });

/** @hime5 aredoko-protocol.aredoko-rpcs.limit */
const Limit = Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: MAX_RESULTS }));

/** @hime5 aredoko-protocol.aredoko-rpcs.search-query */
const SearchQuery = {
  query: Schema.String,
  limit: Limit,
  kinds: Schema.Array(AssetKind),
  packageId: Schema.NullOr(Id),
};

/** @hime5 aredoko-protocol.aredoko-rpcs.browse-query */
const BrowseQuery = {
  packageId: Schema.NullOr(Id),
  kinds: Schema.Array(AssetKind),
  offset: Schema.Int.check(Schema.isGreaterThanOrEqualTo(FIRST_OFFSET)),
  limit: Limit,
};

/** @hime5 aredoko-protocol.aredoko-rpcs.browsed */
const Browsed = Schema.Struct({ assets: Schema.Array(SearchResult), total: Schema.Int });

/** @hime5 aredoko-protocol.aredoko-rpcs.search-results */
const SearchResults = Schema.Struct({ results: Schema.Array(SearchResult) });

/** @hime5 aredoko-protocol.aredoko-rpcs.preview */
const Preview = Schema.Struct({ png: Schema.Uint8ArrayFromBase64 });

/** @hime5 aredoko-protocol.aredoko-rpcs.extracted */
const Extracted = Schema.Struct({
  path: Schema.String,
  assets: Schema.Int,
  missing: Schema.Array(Schema.String),
});

/** @hime5 aredoko-protocol.aredoko-rpcs.library */
const Library = Schema.Struct({
  path: Schema.String,
  assetStore: Schema.NullOr(Schema.String),
  blm: Schema.NullOr(Schema.String),
});

/** @hime5 aredoko-protocol.aredoko-rpcs.render-job */
const RenderJob = Schema.Struct({ assetId: Id, pathname: Schema.String }).annotate({
  identifier: "RenderJob",
});

/** @hime5 aredoko-protocol.aredoko-rpcs.render-jobs */
const RenderJobs = Schema.Struct({ jobs: Schema.Array(RenderJob) });

/** @hime5 aredoko-protocol.aredoko-rpcs.size */
const Size = Schema.Int.check(Schema.isGreaterThanOrEqualTo(FIRST_OFFSET));

/** @hime5 aredoko-protocol.aredoko-rpcs.model-file */
const ModelFile = Schema.Struct({ name: Schema.String, size: Size }).annotate({
  identifier: "ModelFile",
});

/** @hime5 aredoko-protocol.aredoko-rpcs.model-files */
const ModelFiles = Schema.Struct({
  name: Schema.String,
  size: Size,
  files: Schema.Array(ModelFile),
});

/** @hime5 aredoko-protocol.aredoko-rpcs.model-part-query */
const ModelPartQuery = { assetId: Id, file: Schema.NullOr(Schema.String), offset: Size };

/** @hime5 aredoko-protocol.aredoko-rpcs.model-part */
const ModelPart = Schema.Struct({ data: Schema.Uint8ArrayFromBase64 });

/** @hime5 aredoko-protocol.aredoko-rpcs.rendered */
const Rendered = {
  assetId: Id,
  pngs: Schema.Array(Schema.Uint8ArrayFromBase64),
};

/** @hime5 aredoko-protocol.aredoko-rpcs.imported */
const Imported = Schema.Struct({ packages: Schema.Int });

/** @hime5 aredoko-protocol.aredoko-rpcs.project-assets */
const ProjectAssets = {
  projectPath: Schema.String,
  assets: Schema.Array(ProjectAsset),
  complete: Schema.Boolean,
};

/** @internal */
export class AredokoRpcs extends RpcGroup.make(
  Rpc.make("GetStatus", { success: Status, error: RequestFailed }),
  Rpc.make("ListSources", { success: Sources, error: RequestFailed }),
  Rpc.make("AddSource", {
    payload: { path: Schema.String, kind: SourceKind },
    success: Source,
    error: RequestFailed,
  }),
  Rpc.make("RemoveSource", { payload: { id: Id }, error: RequestFailed }),
  Rpc.make("GetLibrary", { success: Library, error: RequestFailed }),
  Rpc.make("ImportFiles", {
    payload: { paths: Schema.Array(Schema.String) },
    success: Imported,
    error: RequestFailed,
  }),
  Rpc.make("Reindex", { error: RequestFailed }),
  Rpc.make("ListPackages", { success: Packages, error: RequestFailed }),
  Rpc.make("GetPackage", { payload: { id: Id }, success: Package, error: RequestFailed }),
  Rpc.make("ListAssets", { payload: BrowseQuery, success: Browsed, error: RequestFailed }),
  Rpc.make("Search", { payload: SearchQuery, success: SearchResults, error: RequestFailed }),
  Rpc.make("GetPreview", { payload: { assetId: Id }, success: Preview, error: RequestFailed }),
  Rpc.make("Extract", {
    payload: { assetIds: Schema.Array(Id) },
    success: Extracted,
    error: RequestFailed,
  }),
  Rpc.make("LinkBooth", {
    payload: { packageId: Id, url: Schema.String },
    success: Package,
    error: RequestFailed,
  }),
  Rpc.make("PutProjectAssets", { payload: ProjectAssets, error: RequestFailed }),
  Rpc.make("ListRenderJobs", { success: RenderJobs, error: RequestFailed }),
  Rpc.make("ReadModel", { payload: { assetId: Id }, success: ModelFiles, error: RequestFailed }),
  Rpc.make("ReadModelPart", {
    payload: ModelPartQuery,
    success: ModelPart,
    error: RequestFailed,
  }),
  Rpc.make("PutRender", { payload: Rendered, error: RequestFailed }),
  Rpc.make("FailRender", {
    payload: { assetId: Id, reason: Schema.String },
    error: RequestFailed,
  }),
  Rpc.make("PutAssetStore", { payload: { path: Schema.String }, error: RequestFailed }),
) {}

/** @internal */
export const aredokoRpcs = (): typeof AredokoRpcs => AredokoRpcs;
