import { AssetKind } from "aredoko-protocol";
import { Array, Record, pipe } from "effect";

/** @hime5 aredoko-desktop.asset-kinds.kind-labels */
export const KIND_LABELS: Readonly<Record<typeof AssetKind.Type, string>> = {
  texture: "テクスチャ",
  model: "3D モデル",
  material: "マテリアル",
  prefab: "プレハブ",
  shader: "シェーダー",
  animation: "アニメーション",
  audio: "オーディオ",
  scene: "シーン",
  script: "スクリプト",
  other: "その他",
};

export const SEARCHABLE_KINDS: readonly (typeof AssetKind.Type)[] = pipe(
  Record.values(AssetKind.enums),
  Array.filter((kind) => kind !== AssetKind.enums.other),
);
