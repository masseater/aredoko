import { assetKindSchema } from "aredoko-protocol";
import { Array, String, pipe } from "effect";

import type { AssetType } from "./images.ts";

/** @hime5 aredoko-search-eval.conditions.conditions */
export const CONDITIONS = ["named", "anonymous"] as const;

export type Condition = (typeof CONDITIONS)[number];

/** @hime5 aredoko-search-eval.conditions.guid-length */
const GUID_LENGTH = 32;

/** @hime5 aredoko-search-eval.conditions.hex */
const HEX = 16;

/** @hime5 aredoko-search-eval.conditions.library-asset */
export interface LibraryAsset {
  readonly id: string;
  readonly type: AssetType;
}

/** @hime5 aredoko-search-eval.conditions.placed */
export interface Placed {
  readonly asset: LibraryAsset;
  readonly index: number;
}

/** @hime5 aredoko-search-eval.conditions.extensions */
const EXTENSIONS: Readonly<Record<AssetType, string>> = { model: "fbx", texture: "jpg" };

/** @hime5 aredoko-search-eval.conditions.folders */
const FOLDERS: Readonly<Record<AssetType, string>> = { model: "Models", texture: "Textures" };

/** @hime5 aredoko-search-eval.conditions.pathnames */
const PATHNAMES: Readonly<Record<Condition, (placed: Placed) => string>> = {
  named: ({ asset: { id, type } }) => `Assets/PolyHaven/${id}/${id}.${EXTENSIONS[type]}`,
  anonymous: ({ asset: { type }, index }) =>
    `Assets/${FOLDERS[type]}/asset_${index.toString()}.${EXTENSIONS[type]}`,
};

export const guidOf = (index: number): string =>
  pipe(index.toString(HEX), String.padStart(GUID_LENGTH, "0"));

export const pathnameOf =
  (condition: Condition) =>
  (placed: Placed): string =>
    PATHNAMES[condition](placed);

export const libraryAssets = (library: {
  readonly models: readonly string[];
  readonly textures: readonly string[];
}): readonly LibraryAsset[] => [
  ...pipe(
    library.models,
    Array.map((id): LibraryAsset => ({ id, type: assetKindSchema().enums.model })),
  ),
  ...pipe(
    library.textures,
    Array.map((id): LibraryAsset => ({ id, type: assetKindSchema().enums.texture })),
  ),
];
