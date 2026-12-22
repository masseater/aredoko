import { Schema } from "effect";

/** @hime5 aredoko-protocol.models.no-id */
const NO_ID = 0;

/** @hime5 aredoko-protocol.models.id */
export const Id = Schema.Int.check(Schema.isGreaterThan(NO_ID));

export const idSchema = (): typeof Id => Id;

/** @hime5 aredoko-protocol.models.source-kind */
export const SourceKind = Schema.Enum({
  folder: "folder",
  project: "project",
} as const).annotate({
  identifier: "SourceKind",
});

export const sourceKindSchema = (): typeof SourceKind => SourceKind;

/** @hime5 aredoko-protocol.models.package-kind */
const PackageKind = Schema.Enum({
  unitypackage: "unitypackage",
  project: "project",
  files: "files",
} as const).annotate({
  identifier: "PackageKind",
});

export const packageKindSchema = (): typeof PackageKind => PackageKind;

/** @hime5 aredoko-protocol.models.asset-kind */
export const AssetKind = Schema.Enum({
  texture: "texture",
  model: "model",
  material: "material",
  prefab: "prefab",
  shader: "shader",
  animation: "animation",
  audio: "audio",
  scene: "scene",
  script: "script",
  other: "other",
} as const).annotate({ identifier: "AssetKind" });

export const assetKindSchema = (): typeof AssetKind => AssetKind;

/** @hime5 aredoko-protocol.models.source */
export const Source = Schema.Struct({
  id: Id,
  path: Schema.String,
  kind: SourceKind,
  packages: Schema.Int,
}).annotate({ identifier: "Source" });

export const sourceSchema = (): typeof Source => Source;

/** @hime5 aredoko-protocol.models.kind-count */
const KindCount = Schema.Struct({ kind: AssetKind, count: Schema.Int }).annotate({
  identifier: "KindCount",
});

/** @hime5 aredoko-protocol.models.summary */
const Summary = Schema.Struct({
  counts: Schema.Array(KindCount),
  shaders: Schema.Array(Schema.String),
  avatars: Schema.Array(Schema.String),
  colors: Schema.Array(Schema.String),
}).annotate({ identifier: "Summary" });

export const summarySchema = (): typeof Summary => Summary;

/** @hime5 aredoko-protocol.models.booth-item */
const BoothItem = Schema.Struct({
  id: Id,
  url: Schema.String,
  name: Schema.String,
  shop: Schema.String,
  price: Schema.String,
  tags: Schema.Array(Schema.String),
}).annotate({ identifier: "BoothItem" });

export const boothItemSchema = (): typeof BoothItem => BoothItem;

/** @hime5 aredoko-protocol.models.package */
export const Package = Schema.Struct({
  id: Id,
  kind: PackageKind,
  path: Schema.String,
  name: Schema.String,
  assets: Schema.Int,
  summary: Summary,
  booth: Schema.NullOr(BoothItem),
}).annotate({ identifier: "Package" });

export const packageSchema = (): typeof Package => Package;

/** @hime5 aredoko-protocol.models.search-result */
export const SearchResult = Schema.Struct({
  assetId: Id,
  guid: Schema.String,
  pathname: Schema.String,
  kind: AssetKind,
  packageId: Id,
  packageName: Schema.String,
  packageKind: PackageKind,
  score: Schema.Finite,
  hasPreview: Schema.Boolean,
  analyzing: Schema.Boolean,
  file: Schema.NullOr(Schema.String),
}).annotate({ identifier: "SearchResult" });

export const searchResultSchema = (): typeof SearchResult => SearchResult;

/** @hime5 aredoko-protocol.models.progress */
const Progress = Schema.Struct({ done: Schema.Int, total: Schema.Int }).annotate({
  identifier: "Progress",
});

/** @hime5 aredoko-protocol.models.status */
export const Status = Schema.Struct({
  version: Schema.String,
  device: Schema.String,
  indexing: Schema.Boolean,
  current: Schema.NullOr(Schema.String),
  analyzingAssetIds: Schema.Array(Id),
  packages: Schema.Int,
  step: Progress,
  images: Progress,
}).annotate({ identifier: "Status" });

export const statusSchema = (): typeof Status => Status;

/** @hime5 aredoko-protocol.models.project-asset */
export const ProjectAsset = Schema.Struct({
  guid: Schema.String,
  pathname: Schema.String,
  previews: Schema.Array(Schema.Uint8ArrayFromBase64),
}).annotate({ identifier: "ProjectAsset" });

export const projectAssetSchema = (): typeof ProjectAsset => ProjectAsset;
