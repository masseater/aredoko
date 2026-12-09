import { Schema } from "effect";

/** @hime5 aredoko-server.rows.package-file-row */
export const PackageFileRow = Schema.Struct({
  id: Schema.Int,
  source_id: Schema.Int,
  path: Schema.String,
  size: Schema.Int,
  modified_at: Schema.Int,
});

/** @hime5 aredoko-server.rows.asset-text-row */
export const AssetTextRow = Schema.Struct({ id: Schema.Int, text: Schema.String });

/** @hime5 aredoko-server.rows.image-row */
export const ImageRow = Schema.Struct({ id: Schema.Int, png: Schema.Uint8Array });

/** @hime5 aredoko-server.rows.pending-image-row */
export const PendingImageRow = Schema.Struct({
  id: Schema.Int,
  asset_id: Schema.Int,
  pathname: Schema.String,
});

/** @hime5 aredoko-server.rows.source-path-row */
export const SourcePathRow = Schema.Struct({ id: Schema.Int, path: Schema.String });

/** @hime5 aredoko-server.rows.asset-guid-row */
export const AssetGuidRow = Schema.Struct({
  id: Schema.Int,
  guid: Schema.String,
  pathname: Schema.String,
});
