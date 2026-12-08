import type { AssetKind } from "aredoko-protocol";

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

/** @hime5 aredoko-desktop.asset-kinds.searchable-kinds */
export const SEARCHABLE_KINDS: readonly (typeof AssetKind.Type)[] = [
  "texture",
  "model",
  "material",
  "prefab",
  "shader",
  "animation",
  "audio",
  "scene",
  "script",
];
